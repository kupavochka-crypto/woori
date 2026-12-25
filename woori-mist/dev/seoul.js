/* Shared views for Mist only. No storage or grading logic here. */
(() => {
  const {esc,icon,formatDuration}=KO.UI;
  const clamp=pct=>Math.max(0,Math.min(100,Number(pct)||0));
  const meter=(pct,label)=>`<div class="sl-meter" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${Math.round(clamp(pct))}"><i style="width:${clamp(pct)}%"></i></div>`;
  const facts=items=>`<dl class="sl-facts">${items.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const heading=(label,title,aside='')=>`<header class="sl-head"><div><small>${esc(label)}</small><h2>${esc(title)}</h2></div>${aside}</header>`;
  const action=(id,label,primary=false)=>`<button class="sl-button ${primary?'sl-primary':''}" data-action="${id}">${label}</button>`;
  const link=(to,label)=>`<a class="sl-link" href="#/${to}">${label}${icon('chevronRight',15)}</a>`;
  function result({title,subtitle,label,score,items,extra='',actions,note='',listening=false}){
    return `<div class="summary-wrap"><section class="sl-page sl-result">
      <div class="sl-panel"><small>${esc(label)}</small><h1>${esc(title)}</h1><p>${esc(subtitle)}</p>
      ${meter(score.accuracy,'Точность')}${facts([['Верно',score.correct+' / '+score.total],['Точность',score.accuracy+'%'],['Время',formatDuration(score.durationMs)]])}
      ${KO.Woori.rewardHtml({kind:listening?'listening':'trainer'})}</div>
      <div class="sl-actions">${actions}</div>
      ${items.length?`<section class="sl-panel">${heading(items.length+' · повторение',listening?'Давай переслушаем':'Что повторить')}
        ${items.map(it=>`<article class="sl-review"><div><b>${it.title}</b><p>${it.sub}</p>${it.link||''}</div>${it.audio?KO.UI.audioButton(it.audio,{small:true,label:'Послушать ответ'}):''}</article>`).join('')}</section>`:'<div class="sl-success">'+icon('checkCircle',18)+' Всё верно!</div>'}
      ${extra}<p>${esc(note)}</p></section></div>`;
  }
  KO.Seoul={meter,facts,heading,action,link,result};
})();

// Dialogs use the browser's focus trap. Only an explicit confirmation returns true.
(() => {
  const ui=KO.UI, {esc,icon}=ui;
  let active;
  function show({title,kicker,body,footer,confirm=false,danger=false},resolve=()=>{}){
    active?.(false);
    let root=document.getElementById('modal-root');
    if(!root){root=document.createElement('div');root.id='modal-root';document.body.append(root)}
    const dialog=document.createElement('dialog');
    dialog.className='sl-dialog'+(danger?' sl-danger':'');
    dialog.setAttribute('aria-labelledby','sl-dialog-title');
    if(confirm)dialog.setAttribute('role','alertdialog');
    dialog.innerHTML=`<header class="sl-head"><div><small>${esc(kicker)}</small><h2 id="sl-dialog-title">${esc(title)}</h2></div><button aria-label="Закрыть" data-dismiss>${icon('x',18)}</button></header>
      <div class="sl-body">${body}</div><footer class="sl-actions">${footer||''}</footer>`;
    root.append(dialog);
    function finish(ok){
      if(active!==finish)return;
      active=null;
      dialog.close();dialog.remove();
      document.body.classList.remove('modal-open');
      resolve(ok);
    }
    active=finish;
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
    dialog.addEventListener('click',e=>{
      if(e.target.closest('[data-accept]'))finish(true);
      else if(e.target===dialog||e.target.closest('[data-dismiss],[data-close-modal],a[href]'))finish(false);
    });
    document.body.classList.add('modal-open');
    dialog.showModal();
  }
  ui.openModal=opts=>show(opts);
  ui.closeModal=()=>active?.(false);
  ui.confirmDialog=({title,message,confirmLabel='Подтвердить',cancelLabel='Отмена',danger=false})=>new Promise(resolve=>show({
    title,kicker:danger?'Управление данными':'Woori · 우리',confirm:true,danger,body:`<p>${esc(message)}</p>`,
    footer:`<button class="sl-button" autofocus data-dismiss>${esc(cancelLabel)}</button><button class="sl-button sl-primary" data-accept>${esc(confirmLabel)}</button>`
  },resolve));
  let timer;
  ui.toast=(message,type='info')=>{
    let box=document.getElementById('toast');
    if(!box){box=document.createElement('div');box.id='toast';document.body.append(box)}
    box.className='sl-toast';box.hidden=false;
    box.setAttribute('role',type==='error'?'alert':'status');
    box.innerHTML=`${icon(type==='error'?'xCircle':type==='success'?'checkCircle':'info',18)}<span>${esc(message)}</span><button aria-label="Скрыть уведомление">${icon('x',15)}</button>`;
    const hide=()=>box.hidden=true;
    box.querySelector('button').onclick=hide;
    clearTimeout(timer);timer=setTimeout(hide,4200);
  };
  const fullAudio=ui.audioButton;
  ui.audioButton=(audio,opts={})=>{
    if(!audio||opts.id==='question-audio')return fullAudio(audio,opts);
    const title=opts.label||'Послушать';
    const attrs=Object.entries({kind:audio.kind,id:audio.id,section:audio.section,index:audio.index,text:audio.text})
      .filter(([,v])=>v!=null).map(([k,v])=>`data-audio-${k}="${esc(v)}"`).join(' ');
    return `<button type="button" class="sl-audio" ${attrs} ${opts.id?'id="'+esc(opts.id)+'"':''} aria-label="${esc(title)}" title="${esc(title)}">${icon('speaker',16)}</button>`;
  };
})();
