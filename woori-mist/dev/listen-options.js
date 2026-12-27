// Pick plausible distractors outside the answer queue, balancing reuse within a run.
(() => {
  function optionsFor(words,key){
    const used=new Map(),sets=new Set();
    const pool=KO_DATA.vocab.filter(w=>w.ko&&w.ru&&(KO.Mist?.wordEligible(w)||words.some(x=>x.id===w.id)));
    const runIds=new Set(words.map(w=>w.id));
    const aliases=w=>[w.ru,...(w.accept||[])].flatMap(x=>String(x).toLowerCase().split(/[,;/]/)).map(x=>x.trim()).filter(Boolean);
    return w=>{
      const meanings=new Set(aliases(w));
      const ranked=pool.filter(x=>x.ko!==w.ko&&!aliases(x).some(a=>meanings.has(a))).map(x=>{
        const close=x.ko[0]===w.ko[0]||x.ko.slice(-1)===w.ko.slice(-1);
        const score=(x.topic===w.topic?4:0)+(x.pos===w.pos?2:0)+(close?3:0)
          +(KO.Store?.isCovered(x.lesson)?5:0)+(x.lesson===w.lesson?3:0)+(!runIds.has(x.id)?2:0)
          -Math.abs(x.ko.length-w.ko.length)+Math.random()*4-4*(used.get(x[key])||0);
        return {value:x[key],score};
      }).sort((a,b)=>b.score-a.score);
      const values=[...new Set(ranked.map(x=>x.value))].filter(x=>x!==w[key]);
      let choices=[w[key],...values.slice(0,3)],signature=choices.slice().sort().join('|');
      for(let i=0;i+2<values.length;i++){
        choices=[w[key],...values.slice(i,i+3)];
        signature=choices.slice().sort().join('|');
        if(!sets.has(signature))break;
      }
      sets.add(signature);
      choices.forEach(x=>used.set(x,(used.get(x)||0)+1));
      return KO.UI.shuffle(choices);
    };
  }
  KO.listenOptions=optionsFor;
})();
