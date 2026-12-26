/* Mist — local guided course. Only IDs and progress are stored. */
(() => {
  const d=KO_DATA,S=KO.Store,U=KO.UI,{esc,icon}=U;
  const key='mist.path.v1',members=d.woori.profiles;
  const fresh=()=>({mode:'',mentor:'rm',unlocked:[],collection:[],hearts:[],gifs:'streak',bookmarks:[],done:[],known:[],stars:[],album:[],current:''});
  let p=fresh(),redraw,question;
  try { const stored=JSON.parse(localStorage.getItem(key));if(stored)Object.assign(p,stored); }catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(p))}catch{U.toast('Не удалось сохранить маршрут на устройстве','info')}};
  const link=(href,label,cls='m-line')=>`<a class="${cls}" href="#/${href}">${label}</a>`;
  const button=(act,label,cls='m-line')=>`<button type="button" class="${cls}" data-mist="${act}">${label}</button>`;
  const mark='<span class="m-mark" aria-hidden="true"><svg viewBox="0 0 100 100" fill="currentColor"><path fill-rule="evenodd" d="M50 8a21 21 0 1 1 0 42 21 21 0 1 1 0-42 M50 19a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M10 54Q50 68 90 54Q99 65 84 68L56 73V87Q50 98 44 87V73L16 68Q1 65 10 54Z"/></svg></span>';
  const labels={start:'Начинаю с нуля',known:'Уже немного знаю',teacher:'Занимаюсь с преподавателем'};
  const rows={
    g_greetings:['Встреча|안녕하세요?|Здравствуйте!','Знакомство|만나서 반가워요.|Приятно познакомиться. В ответ можно добавить 네 в начале.','Собеседник остаётся|안녕히 계세요.|Ты уходишь из кафе.','Собеседник уходит|안녕히 가세요.|Ты провожаешь гостя или вы оба уходите.'],
    g_eunneun:['После согласной · 은|학생은|Что касается студента…','После гласной · 는|친구는|Что касается друга…'],
    g_ieyo:['После согласной · 이에요|학생이에요.|Я студент.','После гласной · 예요|의사예요.|Я врач.'],
    g_imnida:['Сообщаем|학생입니다.|Я студент.','Спрашиваем|학생입니까?|Вы студент?'],
    g_anida:['После согласной · 이|학생이 아니에요.|Я не студент.','После гласной · 가|의사가 아니에요.|Я не врач.'],
    g_iga:['После согласной · 이|밥이|밥 — рис. После ㅂ ставим 이.','После гласной · 가|우유가|우유 — молоко. После гласной ставим 가.'],
    g_speech:['Вежливо в разговоре|학생이에요.|Я студент.','В официальной обстановке|학생입니다.|Я студент.'],
    g_formal_present:['Согласная, кроме ㄹ|먹다 → 먹습니다|Ем.','Гласная|가다 → 갑니다|Иду.','Конечная ㄹ уходит|살다 → 삽니다|Живу.'],
    g_isseo:['Есть|물이 있어요.|Вода есть.','Нет|물이 없어요.|Воды нет.'],
    g_dem:['У меня|이거 · 이게|Это','У собеседника|그거 · 그게|То','Далеко от обоих|저거 · 저게|Вон то'],
    g_juseyo:['Назови предмет|물|Вода','Добавь просьбу|물 주세요.|Дайте воды, пожалуйста.'],
    g_hago:['Перечисляем · «и»|책하고 연필|Книга и карандаш','С кем? · «с»|친구하고 같이 가요.|Иду вместе с другом.','После согласной|책과 연필|Книга и карандаш','После гласной|사과와 배|Яблоко и груша'],
    g_do:['Говорю о себе|저는 학생이에요.|Я студент.','Присоединяюсь · 도 вместо 는|저도 학생이에요.|Я тоже студент.','Ещё один пример|저도 가수예요.|Я тоже певец.','Не путай с 또|또 물 주세요.|Ещё воды, пожалуйста.'],
    g_ayo:['Последняя гласная основы ㅏ или ㅗ|가다 → 가요|Иду.','Другие гласные|먹다 → 먹어요|Ем.','Глаголы на 하다|공부하다 → 공부해요|Учусь.'],
    g_eul:['После согласной · 을|책을 읽어요.|Читаю книгу.','После гласной · 를|커피를 마셔요.|Пью кофе.'],
    g_eseo:['Где происходит действие?|학교에서 공부해요.|Учусь в школе.','Где отдыхаю?|집에서 쉬어요.|Отдыхаю дома.'],
    g_an:['Перед глаголом|안 가요.|Не иду.','С 공부하다|공부를 안 해요.|Не учусь.'],
    g_yeogi:['Что это за место?|여기가 어디예요?|Где мы?','Называем место|여기가 학교예요.|Это школа.'],
    g_ieisseo:['Где сейчас?|학교에 있어요.|Я в школе.','Меняем место|집에 있어요.|Я дома.'],
    g_egayo:['Движение от нас|학교에 가요.|Иду в школу.','Движение к нам|학교에 와요.|Приходит в школу, где мы находимся.'],
    g_past:['ㅏ или ㅗ → 았|가요 → 갔어요|Иду → ходил','Другие гласные → 었|먹어요 → 먹었어요|Ем → ел','하다 → 했어요|공부해요 → 공부했어요|Учусь → учился'],
    g_date:['Какое число?|오늘이 며칠이에요?|오늘은 5월 9일이에요. Сегодня 9 мая.','Какой день недели?|오늘이 무슨 요일이에요?|월요일이에요. Понедельник.'],
    g_time_e:['День недели + 에|월요일에 만나요.|Встретимся в понедельник.','Завтра · без 에|내일 만나요.|Встретимся завтра.'],
    g_go:['Первое действие · основа + 고|친구를 만나고|Встретился с другом и…','Второе действие|영화를 봤어요.|…посмотрел фильм.']
  };
  function positions(){
    const places=[
      ['위','на','위에',60,12],['아래','под','아래에',60,79],
      ['앞','перед','앞에',60,58],['뒤','за','뒤에',72,27],
      ['안','внутри','안에',60,40],['밖','снаружи','밖에',98,65],
      ['왼쪽','слева','왼쪽에',16,47],['오른쪽','справа','오른쪽에',104,47],
      ['옆','рядом','옆에',94,48],['사이','между','사이에',60,48]
    ];
    const box=(x,size=1)=>`<g transform="translate(${x} 23) scale(${size})" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
      <path d="M0 9 10 0H54L44 9v32l10-10V0M0 9h44v32H0Z" fill="var(--sheet)"/>
      <path d="M0 9 10 0h44L44 9ZM44 9l10-9v31L44 41Z" fill="var(--tint)"/>
      <path d="M16 9v10l6-3 6 3V9" fill="var(--edge)"/></g>`;
    return `<section class="pos-study"><p>Представь коробку <b>상자</b> и мяч <b>공</b>. Сначала назови ориентир, потом место. <b>상자 위에</b> — на коробке. Запоминай парами, меняя только положение мяча.</p>
      <button type="button" class="sl-button" data-quiz-places aria-pressed="false">Скрыть ответы</button>
      <div class="pos-grid">${places.map(([name,ru,form,x,y],i)=>{
        const ball=`<circle cx="${x}" cy="${y}" r="10" fill="var(--tone)" stroke="var(--sheet)" stroke-width="1.5"/><circle cx="${x-3}" cy="${y-3}" r="2" fill="white" opacity=".8"/>`;
        const shape=i===9?box(2,.76)+box(78,.76):box(33);
        const sentence='공이 '+(i===9?'두 상자 ':'상자 ')+form+' 있어요.';
        return `<div class="pos-tile"><svg viewBox="0 0 120 92" aria-hidden="true">${i===3?ball+shape:shape+ball}
          ${i===4?'<path d="M33 32h44v32H33z" stroke="currentColor" stroke-dasharray="3 2" fill="var(--tint)" fill-opacity=".4"/>':''}</svg>
          <div class="pos-answer"><b lang="ko">${name}</b> · ${ru}<div lang="ko">${sentence}</div>
          <button type="button" class="sl-audio" data-action="woori-speak" data-speak="${sentence}" aria-label="Послушать пример">${icon('speaker',16)}</button></div>
          <button type="button" class="sl-button" data-show-place hidden>Проверить</button></div>`;
      }).join('')}</div><p>Для <b>옆</b> сторона не важна. Для <b>사이</b> найди два ориентира. Закрой подписи и попробуй сказать, где мяч.</p></section>`;
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-quiz-places],[data-show-place]');
    if(!button)return;
    const one=button.hasAttribute('data-show-place');
    const hide=!one&&button.getAttribute('aria-pressed')!=='true';
    const root=button.closest(one?'.pos-tile':'.pos-study');
    root.querySelectorAll('.pos-answer').forEach(el=>el.hidden=hide);
    root.querySelectorAll('[data-show-place]').forEach(el=>el.hidden=!hide);
    if(!one){button.setAttribute('aria-pressed',String(hide));button.textContent=hide?'Показать все ответы':'Скрыть ответы'}
  });
  function theory(g){
    if(g.id==='g_apdwi')return positions();
    const cards=rows[g.id]||g.cards||g.examples.slice(0,g.id==="r_ye"?3:2).map(x=>[x.ko+' · '+x.ru,x.read,x.note].join('|'));
    return '<div class="m-pairs">'+cards.map(line=>{
      const [a,b,c]=line.split('|');
      return `<div><small>${esc(a)}</small><b lang="ko">${esc(b)}</b>${esc(c)}</div>`;
    }).join('')+'</div>';
  }
  const starter=(id,title,short,cards,q,choices,right,why,lesson='intro',kbPath='hangul/alphabet')=>({id,title,short,cards,q,choices,right,why,lesson,kbPath});
  const first=[
    starter('letters','Первые буквы','Собирай буквы в квадратный блок. Вертикальная гласная стоит справа от согласной.',['Согласная|ㄴ|Звук «н»','Гласная|ㅏ|Звук «а»','Соедини их|ㄴ + ㅏ → 나|Читается «на».'],'Как собрать «на»?',['나','아','누'],0,'Справа от ㄴ стоит ㅏ. Вместе они дают 나.'),
    starter('blocks','Слоги сверху вниз','Горизонтальную гласную пишем под согласной. В начале слога ㅇ не звучит.',['Гласная снизу|ㄴ + ㅜ → 누|Слог «ну»','Начинаем с гласной|ㅇ + ㅜ → 우|Слог «у», как в 우리.'],'Где слог «у»?',['나','누','우'],2,'В начале ㅇ не звучит. Внизу стоит ㅜ.'),
    starter('final','Согласная внизу','Последняя согласная под гласной называется 받침.',['Без 받침|바|Слог заканчивается на ㅏ.','С 받침|밥|Внизу стоит ㅂ. 밥 означает «рис».'],'Где есть 받침?',['바','밥','우'],1,'В 밥 под буквами ㅂ и ㅏ есть ещё одна ㅂ.')
  ];
  first.splice(2,0,
    starter('vowels','Основные гласные','Вертикальные гласные пишутся справа от ㅇ, горизонтальные — снизу.',['Справа|아 · 야 · 어 · 여 · 이|ㅏ · ㅑ · ㅓ · ㅕ · ㅣ','Снизу|오 · 요 · 우 · 유 · 으|ㅗ · ㅛ · ㅜ · ㅠ · ㅡ'],'Где гласная ㅕ?',['어','여','요'],1,'В 여 справа от ㅇ две чёрточки направлены влево.'),
    starter('base','Первые согласные','Сохрани гласную ㅏ и посмотри, как меняется начало слога.',['ㄱ · ㄴ · ㄷ · ㄹ|가 · 나 · 다 · 라|Первая буква меняется, вторая остаётся.','ㅁ · ㅂ · ㅅ · ㅇ|마 · 바 · 사 · 아|В 아 начальная ㅇ не звучит.'],'Как выглядит ㅁ + ㅏ?',['바','사','마'],2,'Слева в 마 стоит квадратная ㅁ.'),
    starter('air','Ещё шесть согласных','Сравни похожие буквы. Дополнительная черта помогает различить их.',['ㅈ · ㅊ · ㅎ|자 · 차 · 하|В 차 над ㅈ есть ещё одна черта.','ㅋ · ㅌ · ㅍ|카 · 타 · 파|Сравни с 가 · 다 · 바.'],'Найди слог с ㅊ.',['차','자','하'],0,'Сверху над ㅈ есть дополнительная черта.'),
    starter('double','Удвоенные согласные','Две одинаковые буквы в начале обозначают один напряжённый согласный.',['ㄲ · ㄸ · ㅃ|까 · 따 · 빠|Сравни с 가 · 다 · 바.','ㅆ · ㅉ|싸 · 짜|Сравни с 사 · 자.'],'Выбери слог с удвоенной ㅅ.',['자','사','싸'],2,'В 싸 перед ㅏ стоит ㅆ.'),
    starter('joined','Составные гласные','Некоторые гласные занимают место и справа, и снизу.',['Справа|애 · 얘 · 에 · 예|ㅐ · ㅒ · ㅔ · ㅖ','С ㅗ|와 · 왜 · 외|ㅘ · ㅙ · ㅚ','С ㅜ или ㅡ|워 · 웨 · 위 · 의|ㅝ · ㅞ · ㅟ · ㅢ'],'Где соединяются ㅗ и ㅏ?',['와','워','위'],0,'В 와 видны ㅗ снизу и ㅏ справа.')
  );
  const firstWords=[
    ['fruit','Читаем по слогам','오이','Огурец','오 + 이','стр. 32 · IMG_4525'],
    ['tree','Согласные в слове','나무','Дерево','나 + 무','стр. 34'],
    ['child','Две гласные в слове','아이','Ребёнок','아 + 이','стр. 32 · IMG_4525']
  ].map(([id,title,ko,ru,parts,page])=>{
    const g=starter(id,title,'Прочитай каждый блок, затем произнеси слово целиком.',[parts+'|'+ko+'|'+ru],'Как пишется «'+ru.toLowerCase()+'»?',[ko,...({fruit:['아이','이오'],tree:['무나','누마'],child:['오이','이아']})[id]],0,parts+' → '+ko+'.');
    g.source='서울대 한국어 1A · '+page;
    return g;
  });
  const firstSources={letters:'стр. 30',blocks:'стр. 30',vowels:'стр. 29–36',base:'стр. 28, 33–34',air:'стр. 38',double:'стр. 40',joined:'стр. 43–44',final:'стр. 30, 46–49'};
  first.forEach(g=>g.source='서울대 한국어 1A · '+firstSources[g.id]);
  const noteTto=starter('note_tto','Ещё, снова: 또','В конспекте урока 2 — 또 перед просьбой: попроси ещё.', ['Просьба|물 주세요.|Дайте воды, пожалуйста.','Ещё раз|또 물 주세요.|Ещё воды, пожалуйста.'], 'Как попросить ещё воды?',['또 물 주세요.','물 주세요.','여기 있어요.'],0,'또 означает «ещё, снова». В конспекте пример 또 물 주세요.','u2','grammar/g_juseyo');
  noteTto.source='Конспект IMG_4546 · дополнение к N 주세요; 서울대 한국어 1A · стр. 77';
  const counting=starter('counting','Две системы счёта','У одного числа есть два названия. Для цен выбирай второй ряд.',['Исконно корейские|하나 · 둘 · 셋|Один, два, три','Китайско-корейские|일 · 이 · 삼|Один, два, три'],'Какая двойка нужна для цены?',['둘','이','삼'],1,'Для цен берём 이. В ряду исконно корейских чисел 하나, 둘, 셋 слово 둘 означает «два».','u6','numbers/sino');
  const last=starter('prices','Сколько стоит?','В ценах используем китайско-корейские числительные. 원 — вона.',['Собери цену|이 + 천 + 원|Два × тысяча вон','Ты спрашиваешь|얼마예요?|Сколько стоит?','Тебе отвечают|삼천 원이에요.|Три тысячи вон.'],'Как сказать «две тысячи вон»?',['삼천 원','이천 원','천 원'],1,'이 — два, 천 — тысяча.','u6','numbers/sino');
  counting.source='서울대 한국어 1A · стр. 128, 146 · конспект F4F5E1C1';
  last.source='서울대 한국어 1A · стр. 146 · конспект F4F5E1C1';
  noteTto.optional=true;
  const courseGrammar=d.grammar.filter(g=>!g.optional);
  const units=d.course.lessons.map(l=>({...l,steps:[...first,...firstWords,...courseGrammar,...d.reading.filter(r=>!r.optional),counting,last].filter(g=>g.lesson===l.id)}));
  const all=units.flatMap(u=>u.steps);
  const optional=[...d.grammar,...d.reading,noteTto].filter(g=>g.optional);
  const completed=x=>p.done.includes(x.id)||p.known.includes(x.lesson);
  const next=()=>all.find(x=>x.id===p.current&&!completed(x))||all.find(x=>!completed(x));
  function sync(id,value){
    p.known=p.known.filter(x=>x!==id);
    if(value)p.known.push(id);
    p.current='';save();
  }
  function placement(){
    return `<section class="m-box"><h2>Что уже знакомо?</h2><p>Отметь пройденные уроки. Они станут доступны в практике. Можно поменять выбор позже.</p>${units.map(u=>button('known/'+u.id,(S.isCovered(u.id)?'✓ ':'○ ')+esc(u.title))).join('')}${link('learn','Открыть маршрут','m-cta')} ${link('trainer','К практике','m-text')}</section>`
  }
  const member=()=>members.find(m=>m.id===p.mentor)||members[6];
  // Sprite coordinates use background-position percentages within each sheet.
  const frames={jungkook:[0,0],jimin:[50,0],rm:[100,0],jin:[0,0],suga:[100,0],jhope:[0,100],v:[100,100]};
  function portrait(m=member(),cls=''){
    const [x,y]=frames[m.id]||frames.jungkook;
    const sheet=['jin','suga','jhope','v'].includes(m.id)?'four':'three';
    return `<span class="m-photo ${cls}" role="img" aria-label="${esc(m.artistName)}" data-sheet="${sheet}" style="--mx:${x}%;--my:${y}%"></span>`;
  }
  const nav=[['home','Сегодня','home'],['learn','Мой курс','book'],['trainer','Практика','practice'],['listening','Слушаем','headphones'],['progress','Мой путь','chart']];
  function listen(sectionId,stats){
    const sections=stats.sections, current=sections.find(s=>s.id===sectionId);
    const title=l=>esc(l.title.replace(/^Уровень [0-9]+ · /,''));
    const play=(s,l,label)=>`<button class="m-play" data-action="listen-start" data-section="${esc(s.id)}" data-level="${esc(l.id)}" aria-label="${label} · ${title(l)}">${icon('play',16)}${label}</button>`;
    if(current)return `<section class="m-listen">${link('listening','← Слушаем','m-text')}
      <h1>${esc(current.title)} <small>${esc(current.ko)}</small></h1>
      <p>Пройдено ${current.doneLevels} из ${current.totalLevels}</p>
      ${current.levels.map((l,i)=>`<div class="m-track"><span class="m-disc">${l.done?icon('check',18):String(i+1).padStart(2,'0')}</span><div><h3>${title(l)}</h3><small>${l.total} ${U.plural(l.total,['вопрос','вопроса','вопросов'])}${l.attempts?' · Лучший результат '+l.pct+'%':''}</small><details><summary>Что будем слушать</summary>${esc(l.description)}</details></div>${play(current,l,l.done?'Повторить':'Начать')}</div>`).join('')}</section>`;
    const list=sections.flatMap(s=>s.levels.map(l=>({s,l})));
    const recent=list.filter(x=>x.l.attempts).sort((a,b)=>b.l.lastAt-a.l.lastAt)[0];
    const {s,l}=list.find(x=>x.s===recent?.s&&!x.l.done)||list.find(x=>!x.l.done)||recent||list[0];
    const wave=Array.from({length:64},(_,i)=>`<i style="height:${8+Math.round(45*Math.sin(i*.05)**2*(.55+.45*Math.cos(i*1.6)))}px"></i>`).join('');
    return `<section class="m-listen"><div class="m-lhead"><h1>Слушаем <small>듣기</small></h1><small>Пройдено ${stats.doneLevels} из ${stats.totalLevels}</small></div>
      <div class="m-feature"><div class="m-wave" aria-hidden="true">${wave}</div><small>${stats.attempts?'Слушаем дальше':'Для начала'} · ${esc(s.title)}</small><h2>${title(l)}</h2>${play(s,l,l.done?'Повторить':'Начать')}</div>
      <h2>Что послушаем?</h2><div class="m-categories">${sections.map(sec=>`<a class="m-track" href="#/listening/${sec.id}"><span class="m-disc">${icon(sec.icon,22)}</span><div><h3>${esc(sec.title)} <small>${esc(sec.ko)}</small></h3><small>${['Короткие слова и знакомые темы','От двух слов до целых предложений','Цены, даты и время','В городе, в кафе и на выходных'][sections.indexOf(sec)]}</small></div><small>${sec.doneLevels} / ${sec.totalLevels}</small>${icon('chevronRight',17)}</a>`).join('')}</div></section>`;
  }
  function shell(route,content,stats){
    const active=['learn','kb','step','saved'].includes(route)?'learn':route==='rewards'?'progress':route;
    return `<div class="woori-app mist"><header class="m-header"><div class="wc-brand">${route==='home'?'':'<button class="wc-back" aria-label="Назад" data-action="mist-back">'+icon('chevronRight',18)+'</button>'}${link('home',mark+' Woori','m-brand')}</div><nav>${nav.map(([r,title,i])=>`<a href="#/${r}" ${active===r?'aria-current="page"':''}>${r==='trainer'?mark:icon(i,20)}${title}</a>`).join('')}</nav><a href="#/profile" aria-label="Выбрать наставника" title="Выбрать наставника">${portrait()}</a></header><main id="content" class="w-main w-main--wide">${content}</main></div>`;
  }
  const tabs=active=>'<div class="m-tabs">'+[['learn','Мой маршрут'],['kb/home','Все темы'],['saved','Избранное']].map(([r,n])=>link(r,n,r===active?'on':'')).join('')+'</div>';
  function modes(){
    return `<section class="m-box"><h2>Как будем заниматься?</h2><p>Выбор можно изменить в профиле. Пройденные темы сохранятся.</p>${Object.entries(labels).map(([v,t],i)=>button('mode/'+v,`<b>${t}</b><small>${['Соберём первый слог вместе','Выбери знакомые уроки','Отметь пройденное на занятиях'][i]}</small>${p.mode===v?' ✓':''}`)).join('')}</section>`
  }
  // Topic, place, Korean, translation, task, alternative, explanation, landscape.
  const cards=[
    ['Встречи','У ворот дворца','만나서 반가워요.','Приятно познакомиться.','Как выразить радость при знакомстве?','안녕히 가세요.','반가워요 выражает радость при встрече.',0],
    ['Город','Над рекой Хан','서울에 가요.','Еду в Сеул.','Как сказать «Еду в Сеул»?','서울에 있어요.','가요 обозначает движение, 있어요 — местонахождение.',1],
    ['Город','Улицы Пукчхона','여기가 어디예요?','Где мы?','Ты гуляешь по Пукчхону. Как спросить «Где мы?»','이게 뭐예요?','어디 означает «где», а 뭐 — «что».',2],
    ['Встречи','У входа в парк','안녕하세요?','Здравствуйте!','Как вежливо поздороваться с экскурсоводом?','감사합니다.','안녕하세요 — приветствие. 감사합니다 — благодарность.',0],
    ['Город','Прогулка у реки','공원에서 걸어요.','Гуляю в парке.','Как сказать, что ты гуляешь в парке?','공원에 가요.','에서 указывает на место действия. 가요 означает «иду».',1],
    ['Кафе','Чайная в Пукчхоне','차 주세요.','Дайте чай, пожалуйста.','Как попросить чай?','차가 있어요?','주세요 — просьба дать. 있어요? — вопрос о наличии.',2],
    ['Встречи','После экскурсии','안녕히 계세요.','До свидания! Вы остаётесь.','Ты уходишь, гид остаётся. Как попрощаться?','안녕히 가세요.','Если собеседник остаётся, скажи 계세요.',0],
    ['Кафе','Кофейня у реки','얼마예요?','Сколько стоит?','Как узнать цену напитка?','어디예요?','얼마 — сколько, 어디 — где.',1],
    ['Город','Старый квартал','약국이 어디에 있어요?','Где аптека?','Как спросить, где находится аптека?','은행이 어디에 있어요?','약국 — аптека, 은행 — банк.',2]
  ];
  let filter='Все',hint='',lastDate='',choice=0;
  function daily(){
    const today=S.localDateKey(), log=S.journey();
    const won=Object.hasOwn(log,today);
    const id=won?log[today]:(Object.keys(log).length+2)%cards.length;
    return {today,won,id};
  }
  function sound(text,audio){
    if(audio?.text)return audioIcon(audio);
    const sample=d.grammar.flatMap(g=>g.examples.map((e,i)=>({kind:'grammar',id:g.id,index:i+1,text:e.ko}))).find(e=>e.text===text);
    return audioIcon(sample||{kind:'speech',id:'phrase',text});
  }
  function audioIcon(audio){
    return '<span class="m-sound">'+U.audioButton(audio,{small:true,label:'Послушать · '+audio.text})+'</span>';
  }
  function mission(){
    const {today,won,id}=daily(),c=cards[id];
    if(lastDate!==today){lastDate=today;hint='';choice=Math.random()<.5?0:1}
    const options=choice?[c[5],c[2]]:[c[2],c[5]];
    return `<section class="sj-task"><div class="sj-row"><small>Задание дня</small><small>${won?'Получено ':''}+20 HP</small></div>
      <h2>${won?'잘했어요! · '+c[1]:c[4]}</h2>
      ${won?`<p><b lang="ko">${c[2]}${sound(c[2])}</b>　${c[3]}</p><p>${c[6]}</p>${button('reveal','К открытке ↓','m-text')}`:
      `<div class="sj-options">${options.map((v,i)=>button('daily/'+today+':'+id+':'+i,v,'sj-answer')).join('')}</div>
      <div role="status">${hint}</div>`}</section>`;
  }
  function collection(){
    const unlocked=new Set([0,1,...Object.values(S.journey())]);
    const filters=['Все','Встречи','Город','Кафе','Избранное'];
    const tiles=cards.map(([topic,place,ko,ru,,,,scene],i)=>{
      if(filter==='Избранное'?!p.bookmarks.includes(i):filter!=='Все'&&filter!==topic)return '';
      const open=unlocked.has(i),star=p.bookmarks.includes(i);
      return `<article id="post-${i}" class="sj-post ${open?'':'closed'}" style="--scene:${scene*50}%">
        <small>${String(i+1).padStart(2,'0')}　·　${place}</small>
        ${open?`<button data-mist="bookmark/${i}" aria-label="В избранное · ${ru}" aria-pressed="${star}"><svg width="20" height="20" viewBox="0 0 24 24" fill="${star?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6"><path d="M5 3H19V21L12 16L5 21Z"/></svg></button><b lang="ko">${ko}${sound(ko)}</b><span>${ru}</span>`:
        '<b>Скрытая фраза</b><span>Откроется за задание дня</span>'}</article>`
    }).join('');
    return `<div class="sj-row"><h2>Открытки из Сеула</h2><small>${unlocked.size} / ${cards.length}</small></div>
      <div class="sj-filters">${filters.map(t=>`<button data-mist="filter/${t}" aria-pressed="${t===filter}">${t}</button>`).join('')}</div>
      ${tiles||'<p>Нажми на закладку в углу открытки, чтобы сохранить фразу.</p>'}`;
  }
  function hero(stats,person=member(),preview=false){
    const m=KO.Woori.mentorInfo(),num=new Set(Object.values(S.journey())).size;
    return `<section class="sj-hero">${portrait(person,'sj-art')}
      <div class="sj-row"><a class="sj-change" href="#/profile">${preview||p.unlocked.length?person.artistName+' · Сменить наставника':'Выбрать наставника'} ${icon("chevronRight",14)}</a><a class="sj-change" aria-label="Настройки" href="#/settings">${icon("settings",16)} Настройки</a></div>
      <div class="sj-stats">${[['Слова',stats.wordsRecalled],['Фразы',num],['Серия',stats.streak+' '+U.plural(stats.streak,['день','дня','дней'])]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      <div class="sj-base"><small>Глава 01　·　Сеул</small><h1>С каждым словом<br>Сеул <em>чуть ближе.</em></h1>
      <div class="sj-meter"><div style="width:${m.pct}%"></div></div><div class="sj-row"><span>Уровень ${m.level}</span><span>${m.xp} ${m.next?'/ '+m.next.threshold:''} HP</span></div></div></section>`;
  }
  function home(stats){
    const g=next();
    return `<div class="sj-grid"><div>${hero(stats)}
      ${capacity()>p.unlocked.length?link('profile',p.unlocked.length?'Выбери ещё одного наставника →':'Выбери первого наставника бесплатно →','m-line'):''}
      ${p.mode?`<section class="sj-task"><div class="sj-row"><small>Сегодня · ${stats.today.answers} из ${stats.dailyGoal}</small><small>${all.filter(completed).length} / ${all.length} шагов</small></div>
      ${link(g?'step/'+g.id:'trainer',(g?'Продолжить · '+esc(g.title):'Повторим вместе')+' →','m-text')}
      <div class="sj-links">${link('kb/home','Все темы')}${link('listening/dialogues','Диалоги')}</div></section>`:modes()}</div>
      <div>${mission()}<section class="sj-collection">${collection()}</section></div></div>`;
  }
  function route(){
    const n=next();
    const done=all.filter(completed).length;
    return tabs('learn')+`<section class="m-course"><header class="m-page-head"><div><small>서울대 한국어 1A · Маршрут</small><h1>Мой курс</h1><p>${done} из ${all.length} шагов</p></div>${link('learn/select','Выбрать знакомые уроки','m-text')}</header>
      <div class="m-course-meter" role="progressbar" aria-label="Прогресс курса" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${all.length}"><span style="width:${100*done/all.length}%"></span></div>
      ${!p.mode?modes():''}<div class="m-course-units">${units.map(u=>{
        const count=u.steps.filter(completed).length;
        return `<details class="m-box m-unit" ${u.id===n?.lesson?'open':''}><summary><span class="m-unit-index">${String(u.number).padStart(2,'0')}</span><span class="m-unit-title">${esc(u.title)}<small>${count} / ${u.steps.length} шагов</small></span><span class="m-unit-meter" aria-hidden="true"><i style="width:${100*count/Math.max(1,u.steps.length)}%"></i></span><span class="m-unit-arrow">${icon('chevronRight',17)}</span></summary><div class="m-unit-body"><p>${esc(u.goal)}</p>${u.steps.map(g=>link('step/'+g.id,(completed(g)?'✓ ':n===g?'→ ':'')+esc(g.title),'m-line '+(n===g?'m-next-step':''))).join('')}${link('kb/course/'+u.id,'Материалы урока ↗','m-text')}</div></details>`;
      }).join('')}</div></section>`;
  }
  // A first check uses only contrasts introduced on the step.
  const checks={
    g_greetings:/^(안녕하세요|안녕히 |네, 만나서 반가워요)/,
    g_speech:/(이에요|예요|입니다)/,
    g_anida:/아니에요/,
    g_an:/안 .+요[.!?]?$/,
    g_eseo:/^(?!.*왔어요)/,
    g_past:/(았어요|었어요|했어요|갔어요)/,
    g_juseyo:/^[^하고 ]+ 주세요/,
    g_hago:/^(?!.*영화)/,
    g_do:/^(저도|친구도) (학생이에요|의사예요|가수예요)/,
    g_ayo:/^(?!.*(들어요|마셔요))/,
    g_ieisseo:/에 있어요/,
    g_apdwi:/(앞|뒤|위|아래)에/,
    g_date:/요일|며칠|오월/,
    g_time_e:/요일에|내일/
  };
  const coreExample=e=>!checks[e.grammarId]||checks[e.grammarId].test(e.audioText);
  function test(g,avoidLast=false){
    if(g.cards){
      const text=g.choices[g.right],word=d.vocab.find(w=>w.ko===text),options=U.shuffle(g.choices.slice());
      return {prompt:g.q,options,answerIndex:options.indexOf(text),explanation:g.why,
        audio:word?{kind:'word',id:word.id,text}:{kind:'speech',id:g.id,text}};
    }
    if(g.rule)return KO.Trainer.makeReadingQuestion(g,Math.floor(Math.random()*g.examples.length),'read_choice',{});
    const options=d.grammarExercises.filter(e=>e.grammarId===g.id && e.options && coreExample(e));
    const last=avoidLast&&S.getItem(S.itemKey('grammar',g.id))?.lastExerciseId;
    const q=KO.Trainer.makeGrammarQuestion(KO.rotation.order(options.length>1?options.filter(e=>e.id!==last):options)[0],{});
    if(g.id==='g_greetings'){
      // Keep the first check within the four phrases explicitly taught above.
      const answer=q.options[q.answerIndex],normalize=t=>t.replace(/^네,\s*/,'').replace(/[.!?]/g,'');
      const taught=['안녕하세요?','만나서 반가워요.','안녕히 계세요.','안녕히 가세요.'];
      q.options=U.shuffle([answer,...taught.filter(t=>normalize(t)!==normalize(answer))]);
      q.answerIndex=q.options.indexOf(answer);
      if(q.exerciseId==='ex_greet_2')q.explanation='В ответ на 만나서 반가워요 можно сказать 네, 만나서 반가워요.';
    }
    return q;
  }
  const vocabulary={
    g_greetings:['안녕하세요','안녕히 가세요','안녕히 계세요','만나서 반가워요'],
    g_eunneun:['저','친구','이름','학생'],g_ieyo:['학생','의사','선생님','가수','회사원'],
    g_imnida:['기자','사람','한국'],g_anida:['중국','일본','미국'],g_iga:['누구','학생','친구'],
    g_speech:['안녕하세요','안녕하십니까'],g_formal_present:['학생','한국','선생님']
  };
  function words(g){
    const sample=(rows[g.id]||[]).join(' ')+(g.examples||[]).slice(0,g.id==="r_ye"?3:2).map(x=>x.ko).join(' ');
    const list=vocabulary[g.id]?vocabulary[g.id].map(t=>d.vocab.find(w=>w.ko===t)).filter(Boolean):
      d.vocab.filter(w=>w.lesson===g.lesson&&w.ko.length>1&&sample.includes(w.ko)).slice(0,3);
    if(!list.length||g.rule||g.cards)return '';
    return '<details class="m-more" '+(g.lesson==='u1'?'open':'')+'><summary>Слова для занятия</summary>'+list.map(w=>`<div class="m-sample">${U.audioButton({kind:'word',id:w.id,text:w.ko})}<b lang="ko">${esc(w.ko)}</b> ${esc(w.ru)}</div>`).join('')+'</details>';
  }
  function dialogue(g){
    if(g.id!=='g_ieyo')return '';
    return `<section class="m-box"><small>Мини-диалог · 첫 만남</small><h2>Первое знакомство</h2>
    <div class="m-pairs"><div><small>유진 · Юджин</small><b lang="ko">안녕하세요? 저는 유진이에요.</b>Здравствуйте! Я Юджин.</div>
    <div><small>안나 · Анна</small><b lang="ko">안녕하세요? 저는 안나예요.</b>Здравствуйте! Я Анна.</div></div>
    <p>Теперь представься. Скажи «저는», добавь своё имя и подходящее окончание.</p>
    <details class="m-more"><summary>Ури, напомни как</summary>В 유진 есть конечная ㄴ, поэтому 유진이에요. Имя 안나 заканчивается на гласную, поэтому 안나예요.</details></section>`
  }
  function step(){
    const g=all.concat(optional).find(x=>x.id===location.hash.split('/')[2])||next()||all[0];
    if(!g.optional&&!completed(g))p.current=g.id;if(!p.mode)p.mode='start';save();
    question=test(g);question.stepId=g.id;
    const q=question;
    const samples=(g.examples||[]).slice(0,g.id==="r_ye"?3:2).map((x,i)=>`<div class="m-sample">${U.audioButton({kind:g.rule?'reading':'grammar',id:g.id,index:i+1,text:x.ko})}<span><b lang="ko">${esc(x.ko)}</b> ${esc(x.read||'')}<br>${esc(x.ru)}</span></div>`).join('');
    return `<div class="m-step">${link('learn','← Мой маршрут','m-text')}<section class="m-box"><small>${S.lessonLabel(g.lesson)} · ${g.optional?'За пределами курса':'Шаг '+(all.indexOf(g)+1)+' из '+all.length}</small><h1>${esc(g.title)}</h1><p>${esc(g.short)}</p>${words(g)}${theory(g)}
    ${samples?`<h3>Послушай примеры</h3>${samples}`:''}
    ${g.quizPrompt?`<p class="m-source">${esc(g.nuance)}</p>`:''}
    ${link('kb/'+g.kbPath,'Подробнее в справочнике →','m-text')}</section>
    ${dialogue(g)}<section class="m-box"><small>Проверим вместе</small><h2>${esc(q.prompt)} ${esc(q.displayKo||'')}</h2><div class="m-choices">${q.options.map((x,i)=>button('answer/'+i,esc(x))).join('')}</div><div id="response" aria-live="polite"></div></section></div>`;
  }
  function answer(i,el){
    const q=question,g=all.concat(optional).find(x=>x.id===q?.stepId);
    if(!q||q.finished||el.disabled||!g)return;
    const correct=i===q.answerIndex,box=document.querySelector('#response');
    if(!q.attempted){
      S.recordActivity(correct);
      if(q.exerciseId)KO.rotation.remember(S.maps.exerciseMap[q.exerciseId]);
      if(q.itemKey&&(S.isDue(q.itemKey)||S.isNew(q.itemKey)))S.recordItem(q.itemKey,correct);
    }
    if(correct&&q.itemKey?.startsWith('vocab:'))S.rememberItem(q.itemKey,{recalled:true});
    q.attempted=true;el.disabled=true;el.classList.add(correct?'yes':'no');
    if(!correct){
      box.innerHTML=`<p>${mark} Попробуем ещё раз. ${esc(q.explanation)} ${sound(q.options[q.answerIndex],q.audio)}</p>`;
      return;
    }
    q.finished=true;
    document.querySelectorAll('.m-choices button').forEach(x=>x.disabled=true);
    if(!g.optional&&!p.done.includes(g.id))p.done.push(g.id);
    const unit=units.find(u=>u.id===g.lesson);
    if(!g.optional&&unit.steps.every(x=>p.done.includes(x.id)))S.setCovered(unit.id,true);
    const n=next()||all.slice(all.indexOf(g)+1).find(x=>!completed(x));
    p.current=n?.id||'';save();
    box.innerHTML=`<p>${enabled()&&p.gifs==="all"?gif():mark} 잘했어요! ${esc(q.explanation)} ${sound(q.options[q.answerIndex],q.audio)}</p>${n?link('step/'+n.id,'Дальше · '+esc(n.title),'m-cta'):link('progress','Мой путь','m-cta')}${button('again','Ещё одно задание','m-text')}`;
    box.scrollIntoView({block:'nearest'});
  }
  function profile(){
    return `<div class="m-grid m-profile"><div class="m-box"><small>우리 · Профиль</small><h2>Кто будет рядом?</h2>${mentorPanel()}
    <h3>Реакции BTS в практике</h3>${[['streak','Каждые 3 верных подряд'],['all','За каждый верный ответ'],['off','Без GIF']].map(([id,t])=>button('gif/'+id,t+(id===p.gifs?' ✓':''))).join('')}${link('settings','Настройки · тема и цель дня →','m-text')}</div>${modes()}</div>`;
  }
  function page(r,stats){
    if(r==='step')return step();
    if(r==='learn'&&location.hash==='#/learn/select')return placement();
    if(r==='learn')return route();
    if(r==='profile')return profile();
    if(r==='saved')return tabs('saved')+'<section class="m-box"><h2>Избранное</h2>'+(p.stars.filter(id=>!KO.KB.retired(id)).map(id=>link('kb/'+esc(id),esc(KO.KB.title(id)))).join('')||'Открой статью и нажми «☆ Сохранить».')+'</section>';
    return home(stats);
  }
  function gif(){
    const list=d.woori.gifs.filter(n=>n.startsWith('bts_'+p.mentor+'_')&&!n.includes('please_wait'));
    const name=list[Math.floor(Math.random()*list.length)]||d.woori.victoryGifNames[0];
    return `<img class="m-gif" src="assets/woori/gifs/${esc(name)}.gif" alt="${member().artistName}">`;
  }
  const enabled=()=>p.gifs!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reaction(s){
    let streak=0;for(const a of [...s.answers].reverse()){if(!a.correct)break;streak++}
    return streak&&enabled()&&(p.gifs==='all'||streak%3===0)?gif():streak?mark:'';
  }
  const photos=members.flatMap((m,i)=>Array.from({length:7},(_,j)=>({
    id:m.id+'-'+(j+1),person:m,number:j+1,rank:j<4?0:j<6?1:2,
    src:'assets/woori/portraits/'+m.imageName+(j?'_0'+(j+1):'')+'.png'
  })));
  const ranks=['Обычная','Редкая','Особая'];
  let albumTab='all', latest=null;
  function capacity(){return Math.min(7,1+Math.floor(S.wooriState().xp/200))}
  function mentorPanel(){
    const remaining=capacity()-p.unlocked.length;
    return `<p>${!p.unlocked.length?'Выбери первого наставника бесплатно.':remaining>0?'Можно открыть ещё '+remaining+'. Выбирай любого!':capacity()===7?'Все семеро рядом.':'До нового выбора ещё '+(200*capacity()-S.wooriState().xp)+' HP.'} Нажми на портрет для предпросмотра. Менять открытых наставников можно свободно.</p>
    <div class="m-members">${members.map(m=>{
      const open=p.unlocked.includes(m.id),active=open&&p.mentor===m.id;
      const status=active?'Выбран':open?'Доступен':remaining>0?'Можно открыть':'Посмотреть';
      return button('member/'+m.id,portrait(m)+'<span>'+m.artistName+'</span><small>'+status+'</small>','m-member '+(active?'on':''));
    }).join('')}</div>`;
  }
  function choose(id){
    const m=members.find(x=>x.id===id);if(!m)return;
    const open=p.unlocked.includes(id),can=p.unlocked.length<capacity(),active=open&&p.mentor===id;
    const hint=open?'':!can?'Следующий выбор на отметке '+(capacity()*200)+' HP.':!p.unlocked.length?'Первый выбор бесплатный.':'HP сохранятся. Новый выбор каждые 200 HP.';
    U.openModal({title:m.artistName,kicker:'Как на главной',
      body:`<div class="mist wc-preview" data-mentor="${id}"><div class="sj-grid" inert><div>${hero(S.stats(),m,true)}</div></div></div>`,
      footer:(hint?'<small>'+hint+'</small>':'')+(active||(!open&&!can)?'<button data-dismiss class="sl-button">'+(active?'Уже выбран':'Закрыть')+'</button>':button((open?'switch/':'unlock/')+id,open?'Выбрать':!p.unlocked.length?'Начать вместе':'Открыть и выбрать','sl-button sl-primary'))});
  }
  function grant(rank,why){
    const pool=photos.filter(f=>!p.collection.some(a=>a.id===f.id));
    if(!pool.length)return;
    const target=[rank,0,1,2].find(r=>pool.some(f=>f.rank===r));
    const choices=pool.filter(f=>f.rank===target);
    const card=choices[Math.floor(Math.random()*choices.length)];
    p.collection.push({id:card.id,date:S.localDateKey(),why});
    save();return card;
  }
  function reward(perfect=false){
    latest=grant(perfect?1:0,perfect?'Без ошибок':'Завершённое занятие');
  }
  function prize(){
    if(!latest)return '';
    return button('photo/'+latest.id,'<img alt="" src="'+latest.src+'"><span>Новая карточка · '+ranks[latest.rank]+'<br>'+latest.person.artistName+' № '+latest.number+'</span>','wc-prize');
  }
  function showPhoto(id){
    const f=photos.find(x=>x.id===id),entry=p.collection.find(a=>a.id===id);
    if(!f||!entry)return;
    U.openModal({title:f.person.artistName+' · '+f.number+'/7',kicker:ranks[f.rank]+' · '+esc(entry.date),
      body:'<img class="wc-full" src="'+f.src+'" alt="'+f.person.artistName+'"><p>'+esc(entry.why)+'</p>',
      footer:button('heart/'+id,p.hearts.includes(id)?'★ В избранном':'☆ В избранное','sl-button')});
  }
  function album(){
    const owned=new Set(p.collection.map(x=>x.id));
    const tabs=[['all','Все'],['stars','★ Избранное'],...members.map(m=>[m.id,m.artistName])];
    const visible=photos.filter(f=>albumTab==='all'||albumTab===f.person.id||albumTab==='stars'&&p.hearts.includes(f.id));
    const tiles=visible.map(f=>{
      const title=f.person.artistName+' · '+f.number;
      return owned.has(f.id)?button('photo/'+f.id,`<img loading="lazy" src="${f.src}" alt="${title}"><b>${title}</b><small>${p.hearts.includes(f.id)?'★ ':''}${ranks[f.rank]}</small>`,'wc-card rank'+f.rank):`<div class="wc-card locked"><div>${icon('lock',18)}</div><b>${title}</b><small>${ranks[f.rank]}</small></div>`;
    }).join('');
    return `<section class="m-box m-album-panel"><h1>Мой альбом</h1>
      <p>${owned.size} / 49 · Без повторов</p>${KO.Seoul.meter(owned.size/49*100,'Коллекция')}
      <details class="sl-fold"><summary>Как получить карточки?</summary><p>Заверши тренировку или аудирование — получишь обычную карточку. За занятие без ошибок выдаётся редкая. Задание дня приносит обычную, каждый седьмой день серии — особую. Когда категория собрана, выпадет карточка другой редкости. Наставники и коллекция открываются независимо.</p></details>
      <div class="wc-tabs">${tabs.map(([k,t])=>button('album/'+k,t,'sl-button '+(albumTab===k?'sl-primary':''))).join('')}</div>
      <p>Открыто ${visible.filter(f=>owned.has(f.id)).length} из ${visible.length}</p>
      <div class="wc-cards">${tiles||'<p>Открой карточку и нажми ☆.</p>'}</div>
      ${p.album.length?'<details class="sl-fold"><summary>Мои прежние реакции · '+p.album.length+'</summary><div class="sl-photos">'+p.album.map(a=>'<div>'+(enabled()?'<img loading="lazy" src="assets/woori/gifs/'+esc(a.name)+'.gif" alt="BTS">':mark)+'<small>'+esc(a.date)+'</small></div>').join('')+'</div></details>':''}</section>`;
  }


  function hydrate(data){
    const legacy=data&&!Array.isArray(data.unlocked);
    const valid=id=>members.some(m=>m.id===id);
    p.unlocked=[...new Set((legacy?[data.mentor]:data?.unlocked||[]).filter(valid))].slice(0,capacity());
    if(!p.unlocked.includes(p.mentor))p.mentor=p.unlocked[0]||'rm';
    const old=legacy?photos.filter(f=>f.person.threshold<=S.wooriState().xp).map(f=>({id:f.id,date:'',why:'Из прежней галереи'})):[];
    const seen=new Set();
    p.collection=(Array.isArray(data?.collection)?data.collection:old).filter(a=>a&&photos.some(f=>f.id===a.id)&&!seen.has(a.id)&&seen.add(a.id)).map(a=>({id:a.id,date:String(a.date||''),why:String(a.why||'')}));
    p.hearts=Array.isArray(data?.hearts)?data.hearts.filter(id=>seen.has(id)):[];
    latest=null;albumTab='all';
  }
  try{const data=JSON.parse(localStorage.getItem(key));hydrate(data);if(data&&!data.unlocked)save()}catch{p=fresh()}
  function decorate(state,content,stats){
    const r=state.route;
    if(r==='kb'){
      const id=state.kbPath;
      const star=KO.KB.resolve(id)&&id!=='home'?button('star',p.stars.includes(id)?'★ Сохранено':'☆ Сохранить','m-text'):'';
      return tabs('kb/home')+content.replace(/(<nav class="kb-breadcrumbs"[\s\S]*?<\/nav>)/,(_,crumbs)=>'<div class="m-kb-toolbar">'+crumbs+star+'</div>');
    }
    if(r==='settings')return '<div class="m-settings-shell">'+link('profile','← Наставник и реакции BTS','m-text')+content+'</div>';
    if(r==='progress')return '<div class="m-shortcuts">'+link('rewards',icon('award',18)+'<span>Мой альбом <small>'+p.collection.length+' / 49</small></span>'+icon('chevronRight',16),'m-shortcut')+link('profile',icon('user',18)+'<span>Мой профиль <small>Наставник и обучение</small></span>'+icon('chevronRight',16),'m-shortcut')+'</div>'+content.replace('>Прогресс<','>Мой путь<');
    if(r==='trainer'){
      const count=KO.Trainer.prepTopics().length;
      return `<section class="m-step"><h1>Практика</h1>
        ${count?'<button class="m-line" data-action="start-session" data-mode="prep"><b>Всё и сразу</b><small>' +count+' '+U.plural(count,['тема','темы','тем'])+' грамматики · по заданию на каждую</small></button>':link('learn','Всё и сразу · пройди первую тему грамматики →','m-line')}</section>`+content+
        (p.done.length?'<details class="m-box"><summary>Повторить шаг</summary>'+all.filter(g=>p.done.includes(g.id)).map(g=>link('step/'+g.id,esc(g.title))).join('')+'</details>':'');
    }
    if(r==='rewards')return album()+content;
    return content;
  }
  function layout(){
    document.body.dataset.mentor=member().id;
    document.body.classList.toggle('m-still',!enabled());
    for(const table of document.querySelectorAll('.mist-knowledge .kb-article table')){
      const row=table.rows[0];if(!row||!row.querySelector('th'))continue;
      const fields=Array.from(row.cells,c=>c.textContent.trim());
      table.classList.add('m-kb-table');
      const page=table.closest('.mist-knowledge')?.dataset.kbPath||'';
      const repeated=new Set(fields).size<fields.length;
      const dense=page==='grammar/homographs'||page==='grammar/g_apdwi'||(fields.length>=5&&!repeated);
      if(repeated){table.classList.add('m-kb-repeated-table');continue;}
      if(!dense&&fields.length<4)continue;
      if(!dense&&page.startsWith('numbers/'))continue;
      table.classList.add('m-stack',dense?'m-kb-rich-table':'m-kb-adaptive-table');row.classList.add('m-heading');
      if(page==='grammar/homographs'&&fields.length===3)table.classList.add('m-kb-homograph-later');
      for(const tr of Array.from(table.rows).slice(1)){
        if(tr.cells.length===1&&tr.cells[0].colSpan>1){tr.classList.add('m-kb-table-group');continue;}
        Array.from(tr.cells).forEach((td,i)=>td.dataset.col=fields[i]||'');
      }
    }
  }
  function init(render){
    redraw=render;
    document.addEventListener('click',e=>{
      const el=e.target.closest('[data-mist]');if(!el)return;
      const [action,value]=el.dataset.mist.split('/');
      if(action==='jump')return document.getElementById('part-'+value)?.scrollIntoView({block:'start'});
      if(action==='daily'){
        const {today,id,won}=daily();
        if(!won&&value===today+':'+id+':'+choice){
          if(S.claimCard(today,id)){
            const card=grant(S.stats().streak%7===0?2:0,'Задание дня');
            if(card)U.toast('Открыта карточка · '+card.person.artistName+' № '+card.number,'success');
          }filter='Все';hint='';
        }else if(!won)hint='Попробуй ещё раз. '+cards[id][6];
        redraw();return;
      }
      if(action==='filter'||action==='bookmark'||action==='reveal'){
        if(action==='filter')filter=value;
        if(action==='bookmark'){
          const i=+value;
          p.bookmarks=p.bookmarks.includes(i)?p.bookmarks.filter(n=>n!==i):[...p.bookmarks,i];
          save();
        }
        if(action==='reveal')filter='Все';
        document.querySelector('.sj-collection').innerHTML=collection();
        if(action==='reveal')document.getElementById('post-'+daily().id)?.scrollIntoView({block:'center'});
        return;
      }
      if(action==='answer')return answer(+value,el);
      if(action==='mode'){
        p.mode=value;save();
        const target=value==='start'?'#/learn':'#/learn/select';
        if(location.hash===target)redraw();else location.hash=target;
        return;
      }
      if(action==='known'){const valueNow=!S.isCovered(value);S.setCovered(value,valueNow);sync(value,valueNow)}
      if(action==='member')return choose(value);
      if(action==='switch'&&p.unlocked.includes(value)){
        p.mentor=value;U.closeModal();save();redraw();return;
      }
      if(action==='unlock'){
        if(!members.some(m=>m.id===value)||p.unlocked.includes(value)||p.unlocked.length>=capacity())return;
        p.unlocked.push(value);p.mentor=value;U.closeModal();save();redraw();
        U.toast(member().artistName+' теперь с тобой!','success');return;
      }
      if(action==='album')albumTab=value;
      if(action==='photo')return showPhoto(value);
      if(action==='heart'){
        if(!p.collection.some(a=>a.id===value))return;
        p.hearts=p.hearts.includes(value)?p.hearts.filter(id=>id!==value):[...p.hearts,value];
        save();U.closeModal();redraw();return;
      }
      if(action==='gif')p.gifs=value;
      if(action==='star'){
        const id=location.hash.slice(5);
        p.stars=p.stars.includes(id)?p.stars.filter(x=>x!==id):[...p.stars,id];
        el.textContent=p.stars.includes(id)?'★ Сохранено':'☆ Сохранить';save();return;
      }
      save();redraw();
      if(action==='again')document.querySelector('.m-choices')?.scrollIntoView({block:'center'});
    });
  }
  function restore(raw,covered){
    const data=raw||{},keep=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
    const validId=id=>all.some(g=>g.id===id);
    p={...fresh(),mode:Object.hasOwn(labels,data.mode)?data.mode:'known',
      current:validId(data.current)?data.current:'',
      bookmarks:keep(data.bookmarks,x=>Number.isInteger(x)&&x>=0&&x<cards.length),
      known:keep(data.known||covered,id=>covered.includes(id)),
      done:keep(data.done,validId),stars:keep(data.stars,x=>typeof x==='string'&&/^[a-z0-9_/-]+$/.test(x)&&(KO.KB.retired(x)||KO.KB.resolve(x))),
      mentor:members.some(m=>m.id===data.mentor)?data.mentor:'rm',unlocked:[],collection:[],hearts:[],
      gifs:['streak','all','off'].includes(data.gifs)?data.gifs:'streak',
      album:Array.isArray(data.album)?data.album.filter(x=>x&&d.woori.victoryGifNames.includes(x.name)&&typeof x.date==='string'):[]};
    hydrate(data);KO.rotation.clear();save();
  }
  // One Mist session header for every exercise mode and listening level.
  function sessionHeader({title,subtitle,count,progress,exitAction,exitLabel,timer=false}){
    const percent=Math.max(0,Math.min(100,Number(progress)||0));
    return `<header class="mist-session-head">
      <div class="session-top mist-session-row">
        <button type="button" class="session-exit" data-action="${esc(exitAction)}" aria-label="${esc(exitLabel)}">${icon("arrowLeft",18)}<span>Выйти</span></button>
        <div class="session-top__center"><div class="mist-session-kicker">WOORI · 우리</div><div class="session-top__title">${esc(title)}</div><div class="session-top__sub">${esc(subtitle)}</div></div>
        <div class="session-top__right">${timer?`<span class="session-timer" id="session-timer">${icon("clock",15)} 0:00</span>`:''}<span class="session-count">${esc(count)}</span></div>
      </div>
      <div class="mist-session-track"><div class="session-progress" role="progressbar" aria-label="Прогресс тренировки" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div></div>
    </header>`;
  }
  // Place the primary controls outside the scrolling content, without duplication.
  function mountSessionActions(root){
    const shell=root.querySelector('.mist-learning-session');
    const actions=shell?.querySelector('.session-scroll .quiz-actions');
    if(!actions)return;
    const footer=document.createElement('footer');
    footer.className='mist-session-footer';
    footer.append(actions);shell.append(footer);
  }
  KO.Mist={prize,mentorPanel,member,capacity,portrait,celebrate:()=>enabled()?gif():mark,sessionHeader,mountSessionActions,coreExample,steps:()=>all.filter(g=>completed(g)||S.isCovered(g.lesson)),first,test,listen,restore,backup:()=>p,sync,init,page,shell,decorate,layout,reaction,reward,theory,extras:()=>p.mode==='teacher',reset(){latest=null;albumTab='all';filter="Все";hint="";p=fresh();save();KO.rotation.clear()}};
})();
