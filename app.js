(() => {
  'use strict';
  const canvas = document.getElementById('orb');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduce.matches, angle = .45, tilt = -.25, width = 0, height = 0, last = 0, dragging = false, prevX = 0, prevY = 0;
  const motion = document.getElementById('motion');
  function syncMotion() {
    motion.textContent = playing ? 'Ⅱ' : '▶';
    motion.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    motion.setAttribute('aria-pressed', String(!playing));
  }
  syncMotion();
  motion.addEventListener('click', () => { playing = !playing; syncMotion(); });
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { dragging = true; prevX = e.clientX; prevY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    angle += (e.clientX - prevX) * .009;
    tilt = Math.max(-1.1, Math.min(1.1, tilt + (e.clientY - prevY) * .006));
    prevX = e.clientX; prevY = e.clientY;
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event, () => { dragging = false; });
  const rings = 17, segments = 36;
  function project(x, y, z) {
    const a = x * Math.cos(angle) - z * Math.sin(angle);
    const b = x * Math.sin(angle) + z * Math.cos(angle);
    const c = y * Math.cos(tilt) - b * Math.sin(tilt);
    const d = y * Math.sin(tilt) + b * Math.cos(tilt);
    const scale = Math.min(width * .34, height * .42) * 3.8 / (3.8 - d);
    return [width / 2 + a * scale, height / 2 + c * scale, d];
  }
  function draw(t) {
    const dt = Math.min(40, t - (last || t)); last = t;
    if (playing && !dragging) angle += dt * .00016;
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2, cy = height / 2, r = Math.min(width * .34, height * .42);
    const glow = ctx.createRadialGradient(cx,cy,r*.15,cx,cy,r*1.5);
    glow.addColorStop(0,'rgba(55,205,192,.11)'); glow.addColorStop(.65,'rgba(40,136,173,.07)'); glow.addColorStop(1,'rgba(20,80,120,0)');
    ctx.fillStyle = glow; ctx.fillRect(0,0,width,height);
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(-.22);
    for (const factor of [1.12,1.23]) {
      ctx.beginPath(); ctx.ellipse(0,0,r*factor,r*factor*.34,0,0,Math.PI*2);
      ctx.strokeStyle = 'rgba(99,185,203,.18)'; ctx.lineWidth=1; ctx.stroke();
    }
    ctx.restore();
    const points = [];
    for (let i=1;i<=rings;i++) {
      const lat = -Math.PI/2 + Math.PI * i / (rings+1);
      const row = [];
      for(let j=0;j<segments;j++) {
        const lon = Math.PI*2*j/segments;
        row.push(project(Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)));
      }
      points.push(row);
    }
    function edge(p,q) {
      const depth = (p[2]+q[2])/2;
      ctx.strokeStyle = 'rgba(77,220,205,' + (.07 + (depth+1)*.19).toFixed(3) + ')';
      ctx.lineWidth = .75; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.stroke();
    }
    for(let i=0;i<rings;i++) for(let j=0;j<segments;j++) {
      edge(points[i][j],points[i][(j+1)%segments]);
      if(i<rings-1) edge(points[i][j],points[i+1][j]);
    }
    for(let i=1;i<rings;i+=2) for(let j=0;j<segments;j+=3) {
      const p=points[i][j]; if(p[2]<-.2) continue;
      ctx.beginPath(); ctx.arc(p[0],p[1],p[2]>.5?2:1.25,0,Math.PI*2);
      ctx.fillStyle = p[2]>.5?'#9ff9e8':'#52c9c5'; ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  reduce.addEventListener('change', () => { playing = !reduce.matches; syncMotion(); });
  const menu = document.querySelector('.menu-toggle'), nav = document.getElementById('navigation');
  menu.addEventListener('click', () => { const open=nav.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open)); });
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
  const sections = ['home','lab','about'];
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) if(entry.isIntersecting) {
      nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));
    }
  },{rootMargin:'-25% 0px -55% 0px'});
  sections.forEach(id=>observer.observe(document.getElementById(id)));
  document.getElementById('year').textContent = new Date().getFullYear();
  const content = document.getElementById('lab-content');
  let active='visual', chartType='line', cleaned=false;
  const series = [32,45,39,58,53,71,66,82,75,90,86,98];
  function chart() {
    const x=i=>48+i*43, y=v=>210-v*1.8;
    const pts=series.map((v,i)=>[x(i),y(v)]);
    const path=pts.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ');
    const grid=[0,25,50,75,100].map(v=>'<line x1="48" y1="'+y(v)+'" x2="530" y2="'+y(v)+'" stroke="#26374b"/><text x="36" y="'+(y(v)+4)+'" text-anchor="end" fill="#93a8bd" font-size="11">'+v+'</text>').join('');
    const labels=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i)=>'<text x="'+x(i)+'" y="233" fill="#93a8bd" font-size="10" text-anchor="middle">'+m+'</text>').join('');
    const marks=chartType==='line'
      ? '<path d="'+path+' L 521 210 L 48 210 Z" fill="url(#area)"/><path d="'+path+'" fill="none" stroke="#56e3cf" stroke-width="3" stroke-linejoin="round"/>'+pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="#a4f8eb"/>').join('')
      : pts.map(p=>'<rect x="'+(p[0]-10)+'" y="'+p[1]+'" width="20" height="'+(210-p[1])+'" rx="3" fill="#56e3cf" opacity=".85"/>').join('');
    return '<svg class="chart" viewBox="0 0 550 245" role="img" aria-label="Sample monthly index from 32 in January to 98 in December"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#56e3cf" stop-opacity=".28"/><stop offset="1" stop-color="#56e3cf" stop-opacity=".01"/></linearGradient></defs>'+grid+marks+labels+'</svg>';
  }
  function render() {
    if(active==='visual') {
      content.innerHTML='<div class="lab-grid"><div class="lab-card"><h3>Monthly performance index</h3><p class="muted">Illustrative values · 12 months</p>'+chart()+'<div class="chart-controls"><button data-chart="line" aria-pressed="'+(chartType==='line')+'">Line</button><button data-chart="bar" aria-pressed="'+(chartType==='bar')+'">Bar</button></div></div><div class="code-card"><div class="mini-label" style="color:#56e3cf">PYTHON / MATPLOTLIB</div><h3>Visualize a trend</h3><p class="muted">A simple approach to plotting monthly observations.</p><pre>import matplotlib.pyplot as plt\n\nvalues = [32, 45, 39, 58, 53, 71,\n          66, 82, 75, 90, 86, 98]\nplt.plot(range(1, 13), values)\nplt.xlabel("Month")\nplt.ylabel("Index")\nplt.show()</pre></div></div>';
    } else if(active==='clean') {
      content.innerHTML='<div class="lab-grid"><div class="lab-card"><h3>Clean a sample dataset</h3><p class="muted">Remove duplicate records and standardize city labels.</p><table class="data-table"><thead><tr><th>ID</th><th>City</th><th>Value</th></tr></thead><tbody>'+(cleaned?'<tr><td>1</td><td>Delhi</td><td>42</td></tr><tr><td>2</td><td>Lucknow</td><td>58</td></tr>':'<tr><td>1</td><td> delhi </td><td>42</td></tr><tr><td>2</td><td>LUCKNOW</td><td>58</td></tr><tr><td>1</td><td> delhi </td><td>42</td></tr>')+'</tbody></table><button class="clean-btn" id="clean-toggle">'+(cleaned?'Reset sample':'Apply cleaning')+'</button></div><div class="code-card"><div class="mini-label" style="color:#56e3cf">PYTHON / PANDAS</div><h3>Clean and transform</h3><pre>df["city"] = (df["city"]\n    .str.strip()\n    .str.title())\ndf = df.drop_duplicates()</pre><p class="muted">Review duplicates and missing values before removing records in a real dataset.</p></div></div>';
    } else {
      content.innerHTML='<div class="lab-grid"><div class="lab-card"><h3>Revenue by category</h3><p class="muted">Illustrative SQL aggregation result</p><table class="data-table"><thead><tr><th>Category</th><th>Revenue</th></tr></thead><tbody><tr><td>Electronics</td><td>₹ 12,400</td></tr><tr><td>Books</td><td>₹ 8,200</td></tr><tr><td>Accessories</td><td>₹ 5,600</td></tr></tbody></table></div><div class="code-card"><div class="mini-label" style="color:#56e3cf">SQL / GROUP BY</div><h3>Aggregate sales</h3><pre>SELECT category,\n       SUM(amount) AS revenue\nFROM sales\nGROUP BY category\nORDER BY revenue DESC;</pre></div></div>';
    }
    content.querySelectorAll('[data-chart]').forEach(b=>b.addEventListener('click',()=>{chartType=b.dataset.chart;render();content.querySelector('[data-chart="'+chartType+'"]').focus();}));
    const toggle=document.getElementById('clean-toggle');
    if(toggle) toggle.addEventListener('click',()=>{cleaned=!cleaned;render();document.getElementById('clean-toggle').focus();});
  }
  const tabs=[...document.querySelectorAll('[data-tab]')];
  function selectTab(b) {
    active=b.dataset.tab; tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===b));t.tabIndex=t===b?0:-1;}); render();
  }
  tabs.forEach((b,i)=>{
    b.tabIndex=i===0?0:-1;
    b.addEventListener('click',()=>selectTab(b));
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      selectTab(tabs[next]);tabs[next].focus();
    });
  });
  render();
})();
