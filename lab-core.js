'use strict';
(function(root){
  const datasets={
    retail:[[1,' north ',120],[2,'SOUTH',85],[3,'North',64],[2,'SOUTH',85],[4,'East',null],[5,' east ',93],[6,'South',110]],
    support:[[1,' billing ',18],[2,'TECHNICAL',32],[3,'Billing',14],[2,'TECHNICAL',32],[4,'Account',null],[5,' account ',21],[6,'Technical',25]],
    inventory:[[1,' hardware ',42],[2,'SOFTWARE',30],[3,'Hardware',17],[2,'SOFTWARE',30],[4,'Accessories',null],[5,' accessories ',24],[6,'Software',19]]
  };
  const queries={
    totals:'SELECT category, SUM(amount) AS value\nFROM records\nGROUP BY category\nORDER BY value DESC;',
    counts:'SELECT category, COUNT(*) AS value\nFROM records\nGROUP BY category\nORDER BY value DESC;',
    average:'SELECT category, ROUND(AVG(amount), 1) AS value\nFROM records\nGROUP BY category\nORDER BY value DESC;'
  };
  function normalize(rows){
    const seen=new Set(), out=[];
    for(const [id,category,amount] of rows){
      const label=category.trim().toLowerCase();
      if(seen.has(id)||!label||amount===null||!Number.isFinite(Number(amount)))continue;
      seen.add(id);out.push([id,label[0].toUpperCase()+label.slice(1),Number(amount)]);
    }
    return out;
  }

  const api={datasets,queries,normalize};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.PortfolioLab=api;
})(typeof globalThis!=='undefined'?globalThis:this);
