(() => {
  const {esc}=KO.UI;
  // Each contrast is taught on this step or earlier. Keep optional expansions
  // separate from the assessed rule and from the reference article.
  const notes={
    g_greetings:['Сначала я смотрю, кто остаётся на месте. Если мы оба уходим, каждый провожает другого словами 안녕히 가세요.','Когда я остаюсь, а ты уходишь, я говорю 가세요, а слышу в ответ 계세요.'],
    g_eunneun:['Я отделяю последнее слово темы и читаю его до конца. Если слог закрыт согласной, добавляю 은. После гласной ставлю 는.','В 이름은 последняя ㅁ находится внизу 름. В 저는 у 저 патчима нет.'],
    g_ieyo:['Я выбираю форму по тому же признаку, что и у 은 и 는. Сравни 학생이에요 и 의사예요. После согласной слышен дополнительный слог 이.','Даже у одного человека представление меняется в зависимости от слова. 학생이에요 — студент, 가수예요 — певец.'],
    g_imnida:['Я присоединяю 입니다 к слову целиком. Сравни 학생입니다 и 의사입니다. Здесь патчим уже не влияет на выбор формы.','В вопросе меняется конец связки. 학생입니까? — «Вы студент?»'],
    g_anida:['В отрицании я отделяю 아니에요 пробелом. Перед ним у существительного появляется 이 после согласной или 가 после гласной.','학생이에요 → 학생이 아니에요. У 의사 своя пара — 의사예요 → 의사가 아니에요.'],
    g_iga:['Сначала я решаю, что хочу выделить. В ответе на «Кто преподаватель?» я называю человека и добавляю 이 или 가.','누구 в сочетании с 가 сокращается до 누가. Сравни 누가 선생님이에요? и 민수가 선생님이에요.'],
    g_speech:['Я выбираю стиль для конкретной ситуации. Фраза 학생이에요 звучит естественно в разговоре, а 학생입니다 подходит для официального представления.','Для вопроса в разговоре мне достаточно изменить интонацию. В официальной речи я заменю 입니다 на 입니까?'],
    g_isseo:['Я могу назвать предмет и одним словом сообщить, есть ли он. У 책 есть патчим, поэтому я добавляю 이. После 커피 ставлю 가.','책이 있어요 — книга есть. 책이 없어요 — книги нет. Меняется только последнее слово.'],
    g_dem:['Я мысленно провожу линию от себя к собеседнику. Предмет рядом со мной — 이거, рядом с тобой — 그거, вдали от нас обоих — 저거.','Если мы уже говорили о предмете, 그거 может отсылать к нему даже без жеста.'],
    g_juseyo:['Чтобы сделать заказ, я называю предмет и добавляю 주세요. В короткой просьбе этого достаточно.','커피 있어요? помогает узнать, есть ли кофе. 커피 주세요 означает, что я уже решил заказать его.'],
    g_hago:['В списке покупок я ставлю 하고 между предметами. Если речь о совместном действии, перед 하고 называю спутника.','В сочетаниях с 과 и 와 снова проверь последнее слово перед частицей. 책과 연필, но 커피와 차.'],
    g_do:['Я ставлю 도 сразу после того, кого или что добавляю к уже сказанному. В 저도 частица 도 занимает место 는.','Сравни 저는 학생이에요 и 저도 학생이에요. Во второй фразе уже понятно, что кто-то ещё студент.'],
    g_ayo:['Я убираю 다 и смотрю на последнюю гласную основы, даже если за ней есть патчим. С ㅏ и ㅗ выбираю 아요, с другими обычно 어요. Глаголы на 하다 дают 해요.','В 보다 гласные соединяются — 보 + 아요 → 봐요. В 먹다 между гласными стоит ㄱ, поэтому оба слога слышны — 먹어요.'],
    g_eul:['Я задаю вопрос от действия. Читаю что? Книгу. У 책 есть патчим, поэтому получается 책을. Пью что? Кофе. После 커피 ставлю 를.','В 책을 읽어요 частица 을 показывает, что именно я читаю.'],
    g_eseo:['В 도서관에서 책을 읽어요 я сначала называю место чтения, потом саму книгу. Частицы помогают понять роль каждого слова.','Меняю только место — 집에서 책을 읽어요. Книга остаётся объектом, поэтому 을 сохраняется.'],
    g_an:['Я могу поставить 안 перед глаголом или добавить к основе -지 않아요. Оба варианта передают отрицание.','С 공부하다 удобнее разделить слово — 공부를 안 해요. В длинной форме основа сохраняется целиком — 공부하지 않아요.'],
    g_yeogi:['Я показываю на точку карты и спрашиваю 여기가 어디예요? Чтобы ответить, достаточно заменить 어디 названием места и подобрать связку.','여기가 학교예요 — здесь школа. 여기가 도서관이에요 — здесь библиотека.'],
    g_ieisseo:['Я разделяю фразу на две части. 책이 называет предмет, 집에 указывает его местонахождение. Вместе получается 책이 집에 있어요.','Если книги дома нет, меняется только конец — 책이 집에 없어요.'],
    g_egayo:['Я начинаю с последнего слова. 있어요 сообщает о местонахождении, 가요 указывает направление, а 공부해요 называет действие.','학교에 있어요 — я в школе. 학교에 가요 — иду в школу. 학교에서 공부해요 — учусь в школе.'],
    g_apdwi:['Я сначала называю ориентир, затем положение относительно него. В 은행 앞에 частица 에 относится ко всему сочетанию «перед банком».','은행 앞에 있어요 и 은행 뒤에 있어요 отличаются одним словом. От него зависит, с какой стороны здания мы встретимся.'],
    counting:['Я смотрю на единицу после числа. Часы отсчитываю исконными числами, минуты — китайско-корейскими.','В 3:03 дважды встречается тройка. Вслух я скажу 세 시 삼 분. Перед 시 форма 셋 сокращается до 세.'],
    g_past:['Я снова смотрю на гласную основы. С ㅏ или ㅗ ставлю 았, с остальными обычно 었. У 하다 получается 했. Затем выбираю стиль речи.','Сравни 먹었어요 и 먹었습니다. Смысл прошлого остаётся в 었, а окончание показывает, как я обращаюсь к собеседнику.'],
    g_date:['Чтобы назвать дату, я иду от большего к меньшему — сначала месяц, затем число. Для обоих использую китайско-корейский счёт.','В названиях июня и октября выпадает конечная согласная числительного. Запомни сразу обе формы — 유월 и 시월.'],
    g_time_e:['Я ставлю 에 после конкретного момента времени. В 월요일에 만나요 эта частица указывает, когда состоится встреча.','Со словами 오늘, 어제 и 내일 я обхожусь без 에. Сравни 월요일에 만나요 и 내일 만나요.'],
    g_go:['У первого глагола я убираю 다 и добавляю 고. У второго оставляю окончание, по которому слышны время и стиль.','В 공부하고 커피를 마셨어요 оба действия уже произошли. На прошлое указывает 마셨어요.'],
    prices:['Я читаю число по разрядам. В 3 050 есть три тысячи и пять десятков. Разряд сотен пропускаю.','삼천오십 원 — 3 050 вон. Если добавить одну сотню, получится 삼천백오십 원.'],
    g_seyo:['Я убираю 다. После гласной добавляю 세요, после большинства согласных — 으세요. Конечная ㄹ перед 세요 выпадает.','Сравни 만들다 → 만드세요 и 듣다 → 들으세요. Во втором слове ㄹ появилась при изменении основы, поэтому 으 сохраняется.'],
    g_syeosseoyo:['Я различаю две вещи — с кем говорю и о ком рассказываю. В 가셨어요 окончание 요 обращено к собеседнику, а уважение относится к человеку, который ушёл.','О себе я скажу 갔어요. Если ушёл преподаватель, скажу 선생님이 가셨어요.'],
    cafe147:['Я слушаю, чья очередь говорить. Сотрудник спрашивает 뭘 드릴까요? В ответ гость называет заказ и добавляет 주세요.','Если мне нужен предмет, я скажу 메뉴 주세요. Если я предлагаю человеку присесть, я скажу 앉으세요.']
  };
  function explain(id){
    const n=notes[id];if(!n)return '';
    return '<div class="m-note"><b>Ури · Как я выбираю форму</b><p>'+esc(n[0])+'</p><details><summary>Разобрать пример</summary><p>'+esc(n[1])+'</p></details></div>';
  }
  const particles={은:'тема после согласной',는:'тема после гласной',이:'подлежащее после согласной',가:'подлежащее после гласной',을:'объект после согласной',를:'объект после гласной',도:'добавление «тоже»',에서:'место действия',에:'место, направление или время'};
  function contrast(user,answer){
    if(!user||!answer||user===answer)return '';
    const a=String(user).trim(),b=String(answer).trim();
    if(Object.hasOwn(particles,a)&&Object.hasOwn(particles,b))return 'Сравни две роли. '+a+' — '+particles[a]+', а '+b+' — '+particles[b]+'. ';
    if(/^[가-힣]+$/.test(a)&&/^[가-힣]+$/.test(b)&&a.length===b.length){
      const i=[...a].findIndex((c,j)=>c!==b[j]);
      if(i<0)return '';
      const split=c=>{const n=c.charCodeAt(0)-44032;return ['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)],'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'[Math.floor(n/28)%21],['нет',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'][n%28]]};
      const x=split(a[i]),y=split(b[i]),k=x.findIndex((v,j)=>v!==y[j]);
      return 'Сравни '+a[i]+' и '+b[i]+'. Первое отличие — '+['начальная согласная','гласная','патчим'][k]+' ('+x[k]+' → '+y[k]+'). ';
    }
    const forms=[['입니까?','вопрос'],['입니다.','утверждение'],['세요.','просьба'],['셨어요.','прошлое с уважением к участнику действия']];
    const form=t=>forms.find(([f])=>t.endsWith(f))?.[1];
    if(form(a)&&form(b)&&form(a)!==form(b))return 'Твой вариант — '+form(a)+'. Здесь нужно другое значение — '+form(b)+'. ';
    return '';
  }
  const drills={
    g_ayo:[['Исправь Ури. «Пью кофе» — 커피를 마사요. Запиши только сокращённую форму 마시다.','마셔요','마시 + 어요 → 마셔요'],['Образуй краткую разговорную форму 보다 на 요.','봐요','보 + 아요 → 봐요']],
    g_an:[['Исправь Ури. «Не ем» — 먹지 안아요. Сохрани длинную форму.','먹지 않아요','먹 + 지 않아요'],['Скажи «не сплю» с 안 и 자요.','안 자요','안 + 자요']],
    g_past:[['Я говорю 먹어요. Перенеси действие в прошлое, сохрани окончание 요.','먹었어요','먹 + 었 + 어요'],['Теперь передай то же действие в прошлом официально, с 습니다.','먹었습니다','먹 + 었 + 습니다'],['Скажи «не ел» с 안 и окончанием 요.','안 먹었어요','안 + 먹 + 었 + 어요']],
    g_seyo:[['Исправь Ури. 만들으세요. Как попросить сделать что-то?','만드세요','만들 → 만드 + 세요'],['Попроси сесть, используя 앉다 и вежливое окончание на 요.','앉으세요','앉 + 으세요']],
    g_syeosseoyo:[['Скажи о преподавателе «ушёл» с уважением. Используй 가다 и окончание на 요.','가셨어요','가 + 시 + 었어요 → 가셨어요'],['Теперь скажи о себе «ушёл» в стиле на 요.','갔어요','가 + 았어요 → 갔어요']],
    child:[['На вывеске 시□. Восстанови слово «рынок» целиком по разобранным выше примерам.','시장','시 + 장 → 시장'],['Как написать «выход» на табличке?','출구','출 + 구']]
  };
  function exercise(id,i=0){
    const tasks=drills[id];if(!tasks)return '';
    const [prompt]=tasks[i];
    return '<section class="m-box learning-lab" data-uri-task="'+id+'" data-turn="'+i+'"><small>Ури · '+(i+1)+' / '+tasks.length+'</small><h2>'+(id==='child'?'На станции':'Без вариантов ответа')+'</h2><form data-uri-write><label>'+esc(prompt)+'<input class="text-input" style="box-sizing:border-box;width:100%;margin:12px 0" lang="ko" autocomplete="off" spellcheck="false" required></label><button class="m-cta">Проверить</button></form><div role="status"></div><button type="button" class="m-text" data-uri-hint>Показать разбор</button></section>';
  }
  function show(box,ok,help){
    const out=box.querySelector('[role=status]');
    out.innerHTML='<p>'+esc(help)+'</p>'+(ok?'<button type="button" class="m-cta" data-uri-next>'+(+box.dataset.turn+1===drills[box.dataset.uriTask].length?'Повторить':'Дальше')+'</button>':'');
    if(ok){box.querySelector('form').hidden=true;box.querySelector('[data-uri-hint]').hidden=true;}
  }
  document.addEventListener('submit',e=>{
    if(!e.target.matches?.('[data-uri-write]'))return;
    e.preventDefault();
    const box=e.target.closest('[data-uri-task]'),[,answer,why]=drills[box.dataset.uriTask][+box.dataset.turn];
    const v=e.target.querySelector('input').value.normalize('NFC').trim().replace(/[.!。]+$/,'').replace(/\s+/g,' ').toLowerCase();
    const ok=v===answer;
    show(box,ok,ok?'Верно. '+why:contrast(v,answer)+(v.replaceAll(' ','')===answer.replaceAll(' ','')?'Проверь пробелы.':'Попробуй ещё раз или открой разбор.'));
  });
  document.addEventListener('click',e=>{
    const box=e.target.closest?.('[data-uri-task]');if(!box)return;
    const id=box.dataset.uriTask,i=+box.dataset.turn;
    if(e.target.closest('[data-uri-next]'))box.outerHTML=exercise(id,(i+1)%drills[id].length);
    else if(e.target.closest('[data-uri-hint]'))show(box,false,drills[id][i][2]);
  });
  const readings={vowels:'어',base:'나',air:'카',double:'까',r_voicing:'고기',joined:'워',child:'서울'};
  function voice(id){
    const text=readings[id];if(!text)return '';
    return '<details class="m-box" data-uri-voice><summary>Сравнить произношение · '+text+'</summary><p>Послушай образец и запиши свой голос. Запись длится до 6 секунд, остаётся в памяти этой страницы и удаляется при переходе.</p>'+
      KO.UI.audioButton({kind:'speech',id:'hg2',text},{label:'Послушать образец'})+
      '<button class="m-text" data-rec>Записать голос</button><span role="status"></span><audio controls hidden style="max-width:100%"></audio><button class="m-text" data-clear hidden>Удалить запись</button></details>';
  }
  let session;
  function discard(){
    const s=session;if(!s)return;
    session=null;clearTimeout(s.timer);
    if(s.rec?.state==='recording')s.rec.stop();
    s.stream?.getTracks().forEach(t=>t.stop());
    if(s.url)URL.revokeObjectURL(s.url);
    s.player.pause();s.player.removeAttribute('src');s.player.hidden=s.clear.hidden=true;
    s.btn.disabled=false;s.btn.textContent='Записать голос';s.msg.textContent='';
  }
  window.addEventListener('hashchange',discard);
  window.addEventListener('pagehide',discard);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&session&&!session.url)discard()});
  document.addEventListener('click',async e=>{
    const action=e.target.closest?.('[data-rec],[data-clear]');if(!action)return;
    const box=action.closest('[data-uri-voice]');if(!box)return;
    if(action.hasAttribute('data-clear'))return discard();
    if(session?.rec?.state==='recording'){session.rec.stop();return}
    discard();
    const s=session={btn:action,player:box.querySelector('audio'),msg:box.querySelector('[role=status]'),clear:box.querySelector('[data-clear]')};
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){s.msg.textContent='Этот браузер не поддерживает запись голоса.';return}
    action.disabled=true;
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(session!==s||!box.isConnected||!box.open){stream.getTracks().forEach(t=>t.stop());if(session===s)discard();return}
      s.stream=stream;
      const rec=s.rec=new MediaRecorder(stream),parts=[];
      rec.ondataavailable=ev=>{if(ev.data.size)parts.push(ev.data)};
      rec.onerror=()=>{if(session===s){discard();s.msg.textContent='Запись прервалась. Попробуй ещё раз.'}};
      rec.onstop=()=>{
        clearTimeout(s.timer);stream.getTracks().forEach(t=>t.stop());if(session!==s)return;
        if(!parts.length){discard();s.msg.textContent='Нет звука. Попробуй ещё раз.';return}
        s.url=URL.createObjectURL(new Blob(parts,{type:rec.mimeType||parts[0].type}));
        s.player.src=s.url;s.player.hidden=s.clear.hidden=false;
        action.textContent='Записать заново';s.msg.textContent='Твоя запись';
      };
      rec.start();s.msg.textContent='Идёт запись';action.disabled=false;action.textContent='Остановить';
      s.timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},6000);
    }catch{if(session===s){discard();s.msg.textContent='Не удалось включить микрофон. Проверь доступ в браузере.'}}
  });
  document.addEventListener('toggle',e=>{if(!e.target.open&&session&&e.target.contains?.(session.btn))discard()},true);
  function pieces(id){
    if(!['g_ayo','g_past','g_syeosseoyo'].includes(id))return '';
    const parts=[['먹','Основа 먹다 передаёт действие «есть».']];
    if(id==='g_syeosseoyo')parts.push(['으셨','Уважение к тому, кто совершил действие, и прошедшее время. 으시 + 었 → 으셨.']);
    else if(id==='g_past')parts.push(['었','Показатель прошлого. У основы 먹 последняя гласная ㅓ.']);
    parts.push(['어요','Вежливое разговорное окончание.']);
    if(id==='g_syeosseoyo')parts.splice(0,1,['앉','Основа 앉다 означает «садиться». После ㅈ используем 으시.']);
    return '<div class="m-note"><b>Разбери '+parts.map(p=>p[0]).join('')+'</b><p>Выбери часть слова, чтобы узнать её роль.</p>'+parts.map(([k,v])=>'<details><summary lang="ko">'+k+'</summary><p>'+v+'</p></details>').join('')+'</div>';
  }
  // Choices drive the next line without affecting the graded route.
  const scenes={
    start:['어서 오세요! 뭘 드릴까요?','Выбери, что заказать.',[['커피 주세요.','coffee'],['김밥 주세요.','food']]],
    coffee:['여기 있어요.','Кофе на столе. Узнай цену.',[['얼마예요?','three'],['커피 주세요.','again']]],
    food:['여기 있어요.','Кимпаб на столе. Узнай цену.',[['김밥 주세요.','again'],['얼마예요?','four']]],
    again:['뭘 드릴까요?','Ты повторяешь заказ. Уточни, сколько стоит уже заказанное.',[['얼마예요?','price']]],
    three:['삼천 원이에요.','Выбери сумму для оплаты.',[['3 000 ₩','done'],['30 000 ₩','retry']]],
    four:['사천 원이에요.','Выбери сумму для оплаты.',[['40 000 ₩','retry'],['4 000 ₩','done']]],
    retry:['천 원','천 означает тысячу, 만 — десять тысяч. Прочитай цену ещё раз.',[['К оплате','price']]],
    done:['감사합니다!','Заказ оплачен. Попробуй второй вариант диалога.',[['Начать заново','start']]]
  };
  function conversation(step,key='start',order=''){
    if(step!=='cafe147')return '';
    const [line,guide,choices]=scenes[key];
    return '<section class="m-box learning-lab" data-uri-order="'+order+'" data-scene="'+key+'"><small>Ури · Диалог в кафе</small><h2 lang="ko">'+line+'</h2><p>'+guide+'</p><div class="lab-options">'+choices.map(([text,next])=>'<button class="lab-option" data-uri-reply="'+next+'">'+text+'</button>').join('')+'</div></section>';
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-uri-reply]');if(!b)return;
    const box=b.closest('[data-uri-order]'),next=b.dataset.uriReply;
    const order=next==='start'?'':box.dataset.uriOrder||next;
    box.outerHTML=conversation('cafe147',next==='price'?(order==='coffee'?'three':'four'):next,order);
  });
  function heard(q,chosen){
    if(q.kind==='words'){
      const w=window.KO_DATA.vocab.find(x=>x[q.mode==='ko'?'ko':'ru']===chosen);
      if(w)return contrast(w.ko,q.word.ko)+'Твой вариант — '+w.ko+' («'+w.ru+'»).';
    }
    if(q.kind==='phrases'){
      const items=window.KO_DATA.listening.sections.flatMap(s=>s.levels).filter(l=>l.kind==='phrases'&&l.items.some(x=>x.id===q.item.id)).flatMap(l=>l.items);
      const alt=items.find(x=>x.ru===chosen);
      if(alt)return 'Выбранному переводу соответствует другая реплика — '+alt.ko;
    }
    if(q.kind==='numbers')return 'Сопоставь свой ответ «'+chosen+'» с записью '+q.item.heard+'.';
    return '';
  }
  KO.UriPractice={heard,conversation,voice,pieces,explain,contrast,exercise,drills};
})();
