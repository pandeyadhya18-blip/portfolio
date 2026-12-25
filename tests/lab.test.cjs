const assert = require('node:assert/strict');
const {datasets,queries,normalize} = require('../lab-core.js');
const initSqlJs = require('../assets/sql-wasm.js');
(async () => {
  const SQL = await initSqlJs();
  assert.equal(normalize(datasets.retail).length,5);
  assert.deepEqual(normalize(datasets.retail).map(r=>r[1]),['North','South','North','East','South']);
  for(const [name,rows] of Object.entries(datasets)) {
    const clean=normalize(rows);
    assert.equal(clean.length,5,name+' row count');
    assert.equal(new Set(clean.map(r=>r[0])).size,clean.length);
    assert(clean.every(r=>Number.isFinite(r[2])));
    const db=new SQL.Database();
    db.run('CREATE TABLE records (id INTEGER, category TEXT, amount REAL)');
    const stmt=db.prepare('INSERT INTO records VALUES (?, ?, ?)');
    try{clean.forEach(row=>stmt.run(row));}finally{stmt.free();}
    for(const [query,sql] of Object.entries(queries)){
      const result=db.exec(sql);
      assert.equal(result.length,1,name+' '+query);
      assert.equal(result[0].values.length,3);
      assert(result[0].values.every(r=>Number.isFinite(r[1])));
      if(name==='retail'&&query==='totals')assert.deepEqual(result[0].values,[['South',195],['North',184],['East',93]]);
      if(query==='counts')assert.equal(result[0].values.reduce((s,r)=>s+r[1],0),clean.length);
    }
    db.close();
    console.log('PASS',name,'cleaning and all SQL presets');
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
