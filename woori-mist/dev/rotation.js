(() => {
  const key='mist.recent.v1';
  const recent=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
  const text=e=>e.audioText.trim().replace(/[.?!\s]/g,'');
  function order(exercises) {
    const history=recent(), unique=new Set();
    const ranked=KO.UI.shuffle(exercises).sort((a,b)=>(history[text(a)]||0)-(history[text(b)]||0));
    return ranked.filter(e=>{const t=text(e);if(unique.has(t))return false;unique.add(t);return true});
  }
  function remember(exercise){
    if(!exercise)return;
    const h=recent(), now=Date.now();
    for(const k in h)if(now-h[k]>7*86400000)delete h[k];
    h[text(exercise)]=now;
    try{localStorage.setItem(key,JSON.stringify(h))}catch{}
  }
  KO.rotation={order,remember,clear:()=>localStorage.removeItem(key)};
})();
