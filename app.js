(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  $('year').textContent = new Date().getFullYear();
  const menu = $('menu-trigger'), nav = $('nav');
  function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e => { if(e.key==='Escape') closeMenu(); });
  const sections = ['home','projects','lab','skills','journey','faq','contact'];
  const sectionObserver = new IntersectionObserver(entries => {
    for(const entry of entries) if(entry.isIntersecting) {
      nav.querySelectorAll('a').forEach(a => {
        if(a.hash === '#' + entry.target.id) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
  }, {rootMargin:'-15% 0px -65% 0px'});
  sections.forEach(id => sectionObserver.observe($(id)));

  // A deterministic point field interpolates into an ordered chart.
  const canvas = $('signal'), ctx = canvas.getContext('2d');
  let w=0,h=0, progress=0, visible=true, paused=motion.matches, raf=0, pointer=null, start=performance.now();
  const points = Array.from({length:52},(_,i) => {
    const rand = n => { const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
    const x=i/51;
    const value=.12+.67*x+.08*Math.sin(x*12)+.035*Math.sin(x*31);
    return {sx:rand(i+1),sy:rand(i+80),tx:x,ty:1-value, size:1.4+rand(i+160)*1.4};
  });
  function resize() {
    const r=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    w=r.width; h=r.height;
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    schedule();
  }
  function target() {
    const hero=$('home').getBoundingClientRect();
    const scroll=Math.max(0,Math.min(1,-hero.top/Math.max(1,hero.height*.65)));
    const intro=paused?1:Math.min(1,(performance.now()-start)/1200);
    return Math.min(1,.68*intro+.32*scroll);
  }
  function schedule() { if(!raf && visible) raf=requestAnimationFrame(draw); }
  function draw() {
    raf=0;
    if(!w||!h||!visible) return;
    const goal=paused?1:target();
    progress=paused?goal:progress+(goal-progress)*.12;
    ctx.clearRect(0,0,w,h);
    const pad=Math.max(22,w*.065), top=14, bottom=h-22, span=w-pad*2;
    ctx.strokeStyle='rgba(106,160,190,.18)'; ctx.lineWidth=1;
    for(let i=0;i<=5;i++){
      const y=top+(bottom-top)*i/5;
      ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke();
    }
    for(let i=0;i<=8;i++){
      const x=pad+span*i/8;
      ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();
    }
    const projected=points.map(p => {
      let x=pad+span*(p.sx*(1-progress)+p.tx*progress);
      let y=top+(bottom-top)*(p.sy*(1-progress)+p.ty*progress);
      if(pointer&&!paused){
        const dx=x-pointer.x,dy=y-pointer.y,dist=Math.hypot(dx,dy);
        if(dist<65 && dist>0){const f=(65-dist)*.27;x+=dx/dist*f;y+=dy/dist*f;}
      }
      return [x,y,p.size];
    });
    if(progress>.5){
      ctx.beginPath();
      projected.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
      ctx.strokeStyle='rgba(80,229,255,'+((progress-.5)*1.25)+')';ctx.lineWidth=1.8;ctx.stroke();
    }
    projected.forEach((p,i)=>{
      ctx.beginPath();ctx.arc(p[0],p[1],p[2],0,Math.PI*2);
      ctx.fillStyle=i%11===0?'#ae9dff':'#50e5ff';ctx.fill();
    });
    ctx.fillStyle='#9ab0c8';ctx.font='9px monospace';
    ctx.fillText('OBSERVATIONS',pad,h-5);
    if(!paused && (performance.now()-start<1500 || Math.abs(goal-progress)>.001)) schedule();
  }
  function syncMotion(){
    $('motion-toggle').textContent=paused?'Play animation':'Pause animation';
    $('motion-toggle').setAttribute('aria-pressed',String(paused));
    $('signal-state').textContent=paused?'STATIC':'LIVE';
  }
  $('motion-toggle').addEventListener('click',()=>{paused=!paused;syncMotion();schedule();});
  motion.addEventListener('change',()=>{paused=motion.matches;syncMotion();schedule();});
  $('visual').addEventListener('pointermove',e=>{
    const r=canvas.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};schedule();
  });
  $('visual').addEventListener('pointerleave',()=>{pointer=null;schedule();});
  addEventListener('scroll',schedule,{passive:true});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();}).observe($('visual'));
  syncMotion();resize();

  const {datasets,queries,normalize}=PortfolioLab;
  let cleaned=false, engine=null, enginePromise=null, revision=0;
  const raw=()=>datasets[$('dataset').value];
  function showRows(rows){
    const body=$('records');body.replaceChildren();
    rows.forEach(row=>{
      const tr=document.createElement('tr');
      row.forEach(value=>{const td=document.createElement('td');td.textContent=value===null?'Missing':String(value);tr.append(td);});
      body.append(tr);
    });
  }
  function resetResult(){
    revision++;
    $('result').innerHTML='<p class="muted">Run a query to update the chart.</p>';
    $('query-status').textContent=cleaned?'Ready to run a preset query.':'Clean the data, then run a query.';
    $('run-query').disabled=!cleaned;
    $('sql-code').textContent=queries[$('query').value];
  }
  function showData(){
    const rows=cleaned?normalize(raw()):raw();
    showRows(rows);
    $('clean').textContent=cleaned?'Reset data':'Clean data';
    $('clean-status').textContent=cleaned
      ? 'After · '+rows.length+' valid rows. Labels standardized, duplicates and missing amounts removed.'
      : 'Before · '+rows.length+' raw rows. Includes a duplicate and a missing amount.';
    resetResult();
  }
  $('dataset').addEventListener('change',()=>{cleaned=false;showData();});
  $('clean').addEventListener('click',()=>{cleaned=!cleaned;showData();});
  $('query').addEventListener('change',resetResult);
  document.querySelectorAll('[data-open-lab]').forEach(a=>a.addEventListener('click',()=>{$('query').value='totals';resetResult();}));
  function loadEngine(){
    if(enginePromise)return enginePromise;
    enginePromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/sql-wasm.js';
      script.onload=()=>window.initSqlJs({locateFile:file=>'assets/'+file}).then(resolve,reject);
      script.onerror=()=>reject(new Error('SQL engine could not load.'));
      document.head.append(script);
    }).catch(e=>{enginePromise=null;throw e;});
    return enginePromise;
  }
  function showResult(rows){
    const target=$('result');target.replaceChildren();
    if(!rows.length){target.textContent='No rows returned.';return;}
    const max=Math.max(...rows.map(r=>Number(r[1])),1);
    const bars=document.createElement('div');bars.className='result-bars';
    rows.forEach(([name,value])=>{
      const row=document.createElement('div');row.className='bar-row';
      const label=document.createElement('span');label.textContent=name;
      const track=document.createElement('div');track.className='bar-track';track.setAttribute('aria-hidden','true');
      const fill=document.createElement('div');fill.className='bar-fill';fill.style.width=(Number(value)/max*100)+'%';track.append(fill);
      const number=document.createElement('span');number.textContent=String(value);
      row.append(label,track,number);bars.append(row);
    });
    target.append(bars);
  }
  $('run-query').addEventListener('click',async()=>{
    if(!cleaned)return;
    const current=revision, rows=normalize(raw()), sql=queries[$('query').value];
    $('run-query').disabled=true;$('query-status').textContent='Loading local SQLite engine…';
    let db;
    try{
      engine=engine||await loadEngine();
      db=new engine.Database();
      db.run('CREATE TABLE records (id INTEGER, category TEXT, amount REAL)');
      const stmt=db.prepare('INSERT INTO records VALUES (?, ?, ?)');
      try{rows.forEach(row=>stmt.run(row));}finally{stmt.free();}
      const result=db.exec(sql);
      if(current!==revision)return;
      showResult(result.length?result[0].values:[]);
      $('query-status').textContent='Query completed in local SQLite.';
    }catch(e){
      if(current===revision)$('query-status').textContent='Unable to load the SQL engine. Open this site through GitHub Pages or a local web server.';
    }finally{if(db)db.close();if(current===revision)$('run-query').disabled=!cleaned;}
  });
  showData();

  const palette=$('palette'), search=$('command-search'), list=$('command-list');
  const destinations=[['Overview','home'],['Projects','projects'],['Data Lab','lab'],['Skills','skills'],['Journey','journey'],['Ask about me','faq'],['Contact','contact']];
  let previousFocus=null;
  function renderCommands(){
    const term=search.value.trim().toLowerCase();list.replaceChildren();
    destinations.filter(([name])=>name.toLowerCase().includes(term)).forEach(([name,id])=>{
      const a=document.createElement('a');a.href='#'+id;a.textContent=name+' →';
      a.addEventListener('click',()=>{palette.close();$(id).setAttribute('tabindex','-1');$(id).focus({preventScroll:true});});
      list.append(a);
    });
    if(!list.children.length)list.textContent='No matching sections.';
  }
  function openPalette(){
    if(palette.open)return;
    previousFocus=document.activeElement;search.value='';renderCommands();palette.showModal();search.focus();
  }
  $('command-trigger').addEventListener('click',openPalette);
  $('close-palette').addEventListener('click',()=>palette.close());
  palette.addEventListener('close',()=>{if(previousFocus && !palette.dataset.jumping)previousFocus.focus();delete palette.dataset.jumping;});
  list.addEventListener('click',e=>{if(e.target.closest('a'))palette.dataset.jumping='1';});
  search.addEventListener('input',renderCommands);
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=list.querySelector('a');if(a){e.preventDefault();a.click();}}});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();}
  });

  let faqPromise;
  function getFaq(){
    if(!faqPromise)faqPromise=fetch('faq.json').then(r=>{if(!r.ok)throw new Error();return r.json();}).catch(e=>{faqPromise=null;throw e;});
    return faqPromise;
  }
  async function answer(question){
    $('question').value=question;$('answer').textContent='Looking in the local FAQ…';
    try{
      const faq=await getFaq(), words=question.toLowerCase().match(/[a-z0-9]+/g)||[];
      const ranked=faq.map(item=>({item,score:item.keywords.reduce((n,k)=>n+(question.toLowerCase().includes(k)?(k.includes(' ')?3:1):0),0)})).sort((a,b)=>b.score-a.score);
      $('answer').textContent=words.length && ranked[0].score>0?ranked[0].item.answer:'I do not have that information in the local FAQ. Try asking about tools, internship, education or projects.';
    }catch(e){$('answer').textContent='The local FAQ could not be loaded. Please open the site through a web server.';}
  }
  $('faq-form').addEventListener('submit',e=>{e.preventDefault();answer($('question').value);});
  document.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>answer(b.dataset.question)));
})();
