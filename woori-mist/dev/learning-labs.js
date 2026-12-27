/* Woori Mist · learning labs: worked scenes, independent unscored practice.
 * No external sources or persistence. Only current/previously introduced grammar.
 */
(() => {
  const {esc,audioButton}=KO.UI,states={};
  // The learner chooses by meaning before seeing the grammatical explanation.
  const scene=(label,prompt,answer,other,why,miss,right=0)=>({
    label,scene:['Ури', 'Твоя реплика'],prompt,options:right?[other,answer]:[answer,other],right,why,miss
  });
  const cards={
    meetAgain:{title:'Первый день на курсе',lead:'Я познакомлю тебя с группой. Выбери реплику для каждой ситуации.',cases:[
      scene('Перед группой','Представься официально. Ты студент.','저는 학생입니다.','저는 학생입니까?','입니다 завершает утверждение.','С 입니까? ты спрашиваешь, студент ли ты.',1),
      scene('В перерыве','Я принял тебя за преподавателя. Как поправить меня?','선생님이 아니에요.','선생님이에요.','이 아니에요 отрицает профессию.','선생님이에요 подтверждает мою догадку.'),
      scene('После занятия','Я ухожу, ты остаёшься в классе. Что скажешь мне?','안녕히 가세요.','안녕히 계세요.','가세요 адресовано уходящему.','계세요 подходит, когда собеседник остаётся.',1)
    ]},
    shopAgain:{title:'В канцелярском магазине',lead:'Я за прилавком. Сначала уточни, что есть в продаже, затем сделай покупку.',cases:[
      scene('На витрине','Спроси, есть ли карандаши.','연필이 있어요?','연필 주세요.','있어요 с вопросительной интонацией помогает узнать о наличии.','주세요 уже означает просьбу дать товар.'),
      scene('Покупка','Попроси ластик и карандаш.','지우개하고 연필 주세요.','지우개하고 연필 있어요?','하고 соединяет покупки, а 주세요 выражает просьбу.','Ты снова спрашиваешь о наличии.',1),
      scene('Ещё один товар','Ты уже попросил карандаш. Как добавить «И книгу тоже»?','책도 주세요.','책이 있어요?','도 добавляет книгу к заказу.','Ты спрашиваешь, есть ли книга.')
    ]},
    studyAgain:{title:'После занятий',lead:'Расскажи мне, как проходит твой день. Сначала произнеси ответ, затем проверь себя.',cases:[
      scene('Занятия','Скажи, что учишься в библиотеке.','도서관에서 공부해요.','도서관을 공부해요.','에서 указывает, где проходит занятие.','을 делает библиотеку предметом изучения.',1),
      scene('Перерыв','Скажи, что пьёшь кофе.','커피를 마셔요.','커피를 안 마셔요.','커피 оканчивается гласной, поэтому берём 를.','안 меняет смысл на «не пью».'),
      scene('Обед','Скажи «Я не ем мясо». Поставь отрицание после основы.','고기를 먹지 않아요.','고기를 안 먹어요.','В длинной форме 지 않아요 идёт после 먹-.','Смысл верный. В этом варианте 안 стоит перед глаголом.',1)
    ]},
    tripAgain:{title:'Встреча у школы',lead:'Я звоню тебе по дороге. Скажи, где ты и что делаешь.',cases:[
      scene('В пути','Ты ещё идёшь в школу.','학교에 가요.','학교에 있어요.','가요 передаёт движение к цели.','있어요 означает, что ты уже там.'),
      scene('На месте','Ты ждёшь перед школой. Как сообщить своё местоположение?','학교 앞에 있어요.','학교 뒤에 있어요.','앞 — перед зданием.','뒤 отправит меня за здание.',1),
      scene('На уроке','Скажи, что учишься в школе.','학교에서 공부해요.','학교에 가요.','Действие происходит в школе, поэтому нужно 에서.','Так ты сообщаешь, куда идёшь.')
    ]},
    weekendAgain:{title:'Как прошла суббота?',lead:'Я уточню время встречи и спрошу, что было потом.',cases:[
      scene('Время','Встреча была в 3:10. Как прочитать время?','세 시 십 분','열 시 삼 분','Для часов берём 세, для минут — 십.','열 시 삼 분 — это 10:03. Ты поменял местами часы и минуты.',1),
      scene('Место','Скажи, что вчера ходил в библиотеку.','어제 도서관에 갔어요.','어제 도서관에 가요.','В 갔어요 есть показатель прошлого.','가요 не передаёт прошедшее время.'),
      scene('Последовательность','Сначала учился, потом пил кофе.','공부하고 커피를 마셨어요.','커피를 마시고 공부했어요.','Первое действие соединяется со вторым через -고.','В твоём ответе кофе был до занятий.',1)
    ]},
    mealAgain:{title:'Обед с преподавателем',lead:'Я буду менять роли. Обрати внимание, кому ты отвечаешь и о ком говоришь.',cases:[
      scene('Гость','Предложи преподавателю присесть.','여기 앉으세요.','여기 앉으셨어요.','앉으세요 — вежливая просьба.','앉으셨어요 сообщает, что человек уже сел.',1),
      scene('Заказ','Попроси кофе, затем добавь кимпаб.','커피 주세요. 김밥도 주세요.','커피 주세요. 김밥이 있어요?','도 добавляет ещё один предмет к заказу.','Во второй фразе ты только спрашиваешь о наличии кимпаба.'),
      scene('Счёт','Кассир назвал сумму 사천 원. Сколько заплатить?','4 000 ₩','40 000 ₩','천 — тысяча.','Для сорока тысяч понадобилось бы 사만 원.')
    ]},

    greetings:{title:'Кто уходит, кто остаётся?',lead:'Выбираем прощание по тому, что делает собеседник, а не по русскому переводу.',cases:[
      {label:'Кафе · ты уходишь',scene:['Ты → 🚪','Ури остаётся'],prompt:'Ты выходишь, а Ури остаётся за столиком. Скажи Ури «до свидания».',options:['안녕히 가세요.','안녕히 계세요.'],right:1,why:'Ури остаётся → 계세요.'},
      {label:'Вокзал · Ури уходит',scene:['Ты остаёшься','Ури → 🚪'],prompt:'Ури уходит к поезду, ты остаёшься. Как попрощаешься?',options:['안녕히 계세요.','안녕히 가세요.'],right:1,why:'Собеседник уходит → 가세요.'},
      {label:'Музей · вы оба выходите',scene:['Ты → 🚪','Ури → 🚪'],prompt:'Вы оба уходите в разные стороны. Что сказать Ури?',options:['안녕히 가세요.','안녕히 계세요.'],right:0,why:'Ури тоже уходит, поэтому 가세요.'}
    ]},
    demonstratives:{title:'Три зоны указания',lead:'Местоимение выбираем относительно говорящего и собеседника.',cases:[
      {label:'Говоришь ты',scene:['Ты · 📕 книга','Ури · ✏️ карандаш','Далеко · 🎒 сумка'],target:0,prompt:'Книга рядом с тобой. Укажи на неё.',options:['이거','그거','저거'],right:0,why:'Предмет рядом с говорящим → 이거.'},
      {label:'Говоришь ты',scene:['Ты · 📕 книга','Ури · ✏️ карандаш','Далеко · 🎒 сумка'],target:1,prompt:'Карандаш у Ури. Укажи на него.',options:['이거','그거','저거'],right:1,why:'Предмет рядом с собеседником → 그거.'},
      {label:'Говоришь ты',scene:['Ты · 📕 книга','Ури · ✏️ карандаш','Далеко · 🎒 сумка'],target:2,prompt:'Сумка далеко от вас обоих. Укажи на неё.',options:['이거','그거','저거'],right:2,why:'Предмет далеко от обоих → 저거.'},
      {label:'Теперь говорит Ури',scene:['Ури · ✏️ карандаш','Ты · 📕 книга','Далеко · 🎒 сумка'],target:1,prompt:'Ури указывает на книгу рядом с тобой. Что скажет Ури?',options:['이거','그거','저거'],right:1,why:'Точка отсчёта сменилась: для Ури книга рядом с собеседником.'}
    ]},
    places:{title:'Куда, где и что там происходит?',lead:'Одно здание, три ситуации. Частицу выбираем по отношению к месту.',cases:[
      {label:'Школа · направление',scene:['🚶 Человек','→','🏫 Школа'],prompt:'Человек идёт в школу. Выбери фразу.',options:['학교에 가요.','학교에 있어요.','학교에서 공부해요.'],right:0,why:'Идёт к месту → 에 + 가요.'},
      {label:'Школа · местонахождение',scene:['🏫 Школа','👤 Человек внутри'],prompt:'Человек уже в школе. Выбери фразу.',options:['학교에 가요.','학교에 있어요.','학교에서 공부해요.'],right:1,why:'Находится в месте → 에 + 있어요.'},
      {label:'Школа · действие',scene:['🏫 Школа','📖 Учится внутри'],prompt:'Человек учится в школе. Выбери фразу.',options:['학교에 가요.','학교에 있어요.','학교에서 공부해요.'],right:2,why:'Место учёбы, действия 공부하다 → 에서.'},
      {label:'Библиотека · новая ситуация',scene:['📚 Библиотека','👤 Читает книгу'],prompt:'Человек читает книгу в библиотеке. Выбери фразу.',options:['도서관에 가요.','도서관에 있어요.','도서관에서 책을 읽어요.'],right:2,why:'Место чтения → 에서. 도서관 — библиотека.'}
    ]},
    topic:{title:'Одна сцена, два вопроса',lead:'은/는 выделяет тему разговора; 이/가 может выделять того, кто отвечает на вопрос «кто?».',cases:[
      {label:'Кто студент?',scene:['Анна','Минсу'],prompt:'Спрашивают: 누가 학생이에요? (Кто студент?) Анна — студентка. Какая частица подчеркнёт ответ «Анна»?',options:['안나가 학생이에요.','안나는 학생이에요.'],right:0,why:'В ответ на 누가? модель с 가 естественно фокусирует Анну. В другом контексте 는 тоже возможно.'},
      {label:'Что касается Анны?',scene:['Анна','Минсу'],prompt:'Смена темы: говорили о Минсу, теперь «а Анна — студентка». Какая частица подчёркивает смену темы?',options:['안나가 학생이에요.','안나는 학생이에요.'],right:1,why:'는 выделяет тему и контраст. Это не запрет 가 в других обстоятельствах.'}
    ]},
    subject:{title:'Кого не назвали?',lead:'Если собеседникам уже понятно, о ком речь, корейское предложение может обойтись без подлежащего.',cases:[
      {label:'Знакомство',scene:['Ури: «Ты студент?»','Ты: 학생이에요.'],prompt:'О ком говорит ответ?',options:['О себе','Об Ури'],right:0,why:'В этой беседе вопрос обращён к тебе, поэтому подлежащее понятно из контекста.'},
      {label:'Разговор о друге',scene:['Ури: «Твой друг врач?»','Ты: 의사예요.'],prompt:'Кого имеют в виду?',options:['Тебя','Друга'],right:1,why:'Ответ продолжает тему друга, даже если его не назвали повторно.'}
    ]},
    cafe:{title:'Мини-миссия в кафе',lead:'Сначала назови предмет, затем добавь просьбу 주세요.',cases:[
      {label:'Ты хочешь воды',scene:['🥛 Вода','Касса'],prompt:'Попроси дать воду.',options:['물 주세요.','물이 있어요?','물이에요.'],right:0,why:'물 + 주세요 — просьба дать воду.'},
      {label:'Теперь нужен карандаш',scene:['✏️ Карандаш','Стойка'],prompt:'Попроси дать карандаш.',options:['연필이 있어요?','연필 주세요.','연필이에요.'],right:1,why:'연필 + 주세요. Название предмета не меняется.'}
    ]},
    cafeFull:{title:'Заказ и оплата',lead:'От предмета + 주세요 к цене. Здесь используем уже изученные просьбу и числа.',cases:[
      {label:'Сделать заказ',scene:['🍙 Кимпаб','Стойка кафе'],prompt:'Ты хочешь заказать кимпаб. Что скажешь?',options:['김밥 주세요.','김밥이 있어요?','얼마예요?'],right:0,why:'Название блюда + 주세요 — просьба дать.'},
      {label:'Уточнить стоимость',scene:['🍙 Кимпаб','Ценник ?'],prompt:'Как спросить, сколько стоит заказ?',options:['어디예요?','얼마예요?','김밥 주세요.'],right:1,why:'얼마예요? — сколько стоит?'},
      {label:'Оплата',scene:['Заказ','3 500 ₩'],prompt:'Как прозвучит эта сумма?',options:['삼천오백 원','삼백오십 원','오천삼백 원'],right:0,why:'삼천 = 3000, 오백 = 500.'}
    ]},
    endingsPast:{title:'Конструктор прошедшего',lead:'Основа + 았/었어요. У 하다 получается 했어요.',cases:[
      {label:'사다 · покупать',scene:['사다','→ 사','→ ?'],prompt:'Выбери прошедшее.',options:['사요','사었어요','샀어요'],right:2,why:'사 + 았어요 → 샀어요.'},
      {label:'읽다 · читать',scene:['읽다','→ 읽','→ ?'],prompt:'Выбери прошедшее.',options:['읽었어요','읽았어요','읽어요'],right:0,why:'Основа 읽- с ㅣ берёт -었어요.'},
      {label:'운동하다 · заниматься спортом',scene:['운동하다','→ 운동하','→ ?'],prompt:'Выбери прошедшее.',options:['운동해요','운동했어요','운동하았어요'],right:1,why:'하다 → 했어요.'}
    ]},
    endingsRespect:{title:'Просьба: четыре решения',lead:'Вспомни обычную основу, конечную согласную, ㄹ и особую основу 듣다.',cases:[
      {label:'오다 · приходить',scene:['오다','→ 오','→ ?'],prompt:'Вежливая просьба.',options:['오세요','오으세요','와요'],right:0,why:'После гласной добавляем -세요.'},
      {label:'읽다 · читать',scene:['읽다','→ 읽','→ ?'],prompt:'Вежливая просьба.',options:['읽세요','읽으세요','읽어요'],right:1,why:'После согласной, кроме ㄹ, добавляем -으세요.'},
      {label:'만들다 · делать',scene:['만들다','→ 만들','→ ?'],prompt:'Вежливая просьба.',options:['만들으세요','만들세요','만드세요'],right:2,why:'Конечная ㄹ выпадает перед 시.'},
      {label:'듣다 · слушать',scene:['듣다','→ 듣','→ ?'],prompt:'Вежливая просьба.',options:['듣으세요','들으세요','들어요'],right:1,why:'Перед гласной особая ㄷ меняется на ㄹ.'}
    ]},
    endings:{title:'Как растёт окончание',lead:'Убираем 다, смотрим на последнюю гласную основы и применяем показанную форму.',cases:[
      {label:'가다 · идти',scene:['가다','→ 가','→ ?'],prompt:'Какой вариант вежливого настоящего?',options:['가아요','가요','가어요'],right:1,why:'가 + 아요 сокращается до 가요.'},
      {label:'먹다 · есть',scene:['먹다','→ 먹','→ ?'],prompt:'Какой вариант вежливого настоящего?',options:['먹아요','먹해요','먹어요'],right:2,why:'В основе ㅓ, поэтому -어요.'},
      {label:'공부하다 · учиться',scene:['공부하다','→ 공부하','→ ?'],prompt:'Какой вариант вежливого настоящего?',options:['공부해요','공부하아요','공부하어요'],right:0,why:'하다 образует 해요.'}
    ]},
    family:{title:'Семья слова 학',lead:'В 학생 и 학교 одна знакомая часть: 학 — учёба, обучение. Это не правило о любом одинаковом слоге.',cases:[
      {label:'학생 · 학교',scene:['학생 · студент','학교 · школа'],prompt:'Какая часть общая?',options:['생','학','교'],right:1,why:'학 связано с учёбой; традиционный знак 學. 생 и 교 меняют значение целого слова.'},
      {label:'Где человек, где место?',scene:['학생','학교'],prompt:'Что обозначает человека, который учится?',options:['학교','학생'],right:1,why:'학생 — ученик или студент. 학교 — школа.'}
    ]},
    soundBridge:{title:'Услышь одну разницу',lead:'Слушай целое слово. После ответа сравни окончание в двух формах.',cases:[
      {label:'Настоящее / прошедшее',scene:['Один глагол · два времени'],sound:'갔어요',prompt:'Что прозвучало?',options:['가요','갔어요'],right:1,why:'갔어요 — прошедшее; 가요 — настоящее.'},
      {label:'Настоящее / прошедшее',scene:['Один глагол · два времени'],sound:'먹어요',prompt:'Что прозвучало?',options:['먹었어요','먹어요'],right:1,why:'먹어요 — настоящее; 먹었어요 — прошедшее.'},
      {label:'Фраза целиком',scene:['Два действия'],sound:'어제 친구를 만나고 영화를 봤어요.',segments:['어제 친구를 만나고','영화를 봤어요.'],prompt:'О каком времени говорит фраза?',options:['О прошлом','О настоящем'],right:0,why:'어제 — вчера; 봤어요 — прошедшее. 만나고 соединяет действия.'}
    ]},
    yesterday:{title:'Моя вчерашняя история',lead:'Выбери форму, которая подходит времени. У соединительного -고 прошедшее может стоять в последнем глаголе.',cases:[
      {label:'Сегодня / вчера',scene:['Сегодня · 학교에 가요.','Вчера · ?'],prompt:'Как сказать, что вчера ходил в школу?',options:['어제 학교에 가요.','어제 학교에 갔어요.'],right:1,why:'가다 → 갔어요 — прошедшее.'},
      {label:'Два действия',scene:['👫 Встреча с другом','🎬 Фильм'],prompt:'Соедини два вчерашних действия, указав прошедшее только в конце.',options:['어제 친구를 만나고 영화를 봤어요.','어제 친구를 만나고 영화를 봐요.'],right:0,why:'만나다 → 만나고, 보다 → 봤어요; оба действия в прошлом.'}
    ]}
  };
  const timeCases=[{text:'두 시 삼십 분',h:2,m:30},{text:'일곱 시 이십오 분',h:7,m:25},{text:'열한 시 십 분',h:11,m:10}];
  const priceCases=[{amount:3500,t:'삼천',h:'오백',tail:'원',why:'삼천 = 3000, 오백 = 500.'},{amount:7200,t:'칠천',h:'이백',tail:'원',why:'칠천 = 7000, 이백 = 200.'},{amount:4600,t:'사천',h:'육백',tail:'원',why:'사천 = 4000, 육백 = 600.'}];
  const state=id=>states[id]||(states[id]={i:0,feedback:null,h:12,m:0,t:'',hundred:''});
  const btn=(action,label,cls='lab-option')=>'<button type="button" class="'+cls+'" data-lab-action="'+action+'">'+esc(label)+'</button>';
  function shell(id,title,lead,body,st,n){
    return '<section class="m-box learning-lab" data-lab="'+id+'"><header><small>Ури · Наглядная практика</small><span>'+String(st.i+1)+' / '+n+'</span></header><h2>'+esc(title)+'</h2><p>'+esc(lead)+'</p>'+body+(st.feedback===null?'':'<div class="lab-feedback '+(st.feedback.ok?'lab-ok':'lab-retry')+'" role="status"><b>'+ (st.feedback.ok?'Верно!':'Разберёмся')+'</b><p>'+esc(st.feedback.why)+'</p>'+btn('next',st.i===n-1?'Ещё раз':'Следующая ситуация','m-cta')+'</div>')+'<small>Можно повторять без потери баллов.</small></section>';
  }
  function card(id){
    const c=cards[id],st=state(id),q=c.cases[st.i];
    const scene='<div class="lab-scene">'+q.scene.map((t,i)=>'<div class="lab-zone '+(q.target===i?'lab-highlight':'')+'">'+esc(t)+'</div>').join('')+'</div>';
    const listen=q.sound?'<div class="lab-hear">'+audioButton({kind:'speech',id:'lab-contrast',text:q.sound},{label:'Послушать целиком'})+(q.segments?'<details><summary>Послушать по частям</summary>'+q.segments.map((x,i)=>audioButton({kind:'speech',id:'lab-segment',text:x},{label:'Часть '+(i+1)})).join('')+'</details>':'')+'</div>':'';
    return shell(id,c.title,c.lead,'<small>'+esc(q.label)+'</small>'+scene+listen+'<p class="lab-prompt">'+esc(q.prompt)+'</p><div class="lab-options">'+q.options.map((x,i)=>'<button type="button" class="lab-option '+(st.feedback!==null&&i===q.right?'lab-right':'')+'" data-lab-action="pick:'+i+'" '+(st.feedback!==null?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div>',st,c.cases.length);
  }
  function select(name,values,value){
    return '<select data-lab-field="'+name+'" aria-label="'+esc(name)+'">'+values.map(x=>'<option value="'+esc(x)+'" '+(String(x)===String(value)?'selected':'')+'>'+esc(x===''?'—':x)+'</option>').join('')+'</select>';
  }
  function clock(){
    const st=state('clock'),q=timeCases[st.i],hour=(st.h%12)*30+st.m*.5,minute=st.m*6;
    const face='<svg class="lab-clock" viewBox="0 0 160 160" aria-label="Циферблат"><circle cx="80" cy="80" r="72" fill="var(--sheet)" stroke="var(--edge)" stroke-width="2"/>'+Array.from({length:12},(_,i)=>{const a=(i+1)*Math.PI/6;return '<text x="'+(80+57*Math.sin(a))+'" y="'+(84-57*Math.cos(a))+'" text-anchor="middle" fill="var(--ink)" font-size="12">'+(i+1)+'</text>'}).join('')+'<line x1="80" y1="80" x2="80" y2="43" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" transform="rotate('+hour+' 80 80)"/><line x1="80" y1="80" x2="80" y2="24" stroke="var(--tone)" stroke-width="4" stroke-linecap="round" transform="rotate('+minute+' 80 80)"/><circle cx="80" cy="80" r="4" fill="var(--tone)"/></svg>';
    const html='<div class="lab-clock-panel">'+face+'<div><p>Прослушай время, выставь часы и минуты.</p>'+audioButton({kind:'speech',id:'lab-clock',text:q.text},{label:'Послушать время'})+'<div class="lab-clock-controls"><label>Часы'+select('h',Array.from({length:12},(_,i)=>i+1),st.h)+'</label><label>Минуты'+select('m',Array.from({length:12},(_,i)=>i*5),st.m)+'</label></div>'+btn('check','Проверить','m-cta')+'</div></div>';
    return shell('clock','Два ряда на одном циферблате','Часы — исконно корейский ряд. Минуты — китайско-корейский.',html,st,timeCases.length);
  }
  function cash(){
    const st=state('cash'),q=priceCases[st.i];
    return shell('cash','Касса в Сеуле','Разложи цену по разрядам. Для вон выбираем китайско-корейский ряд.','<div class="lab-price"><small>Итого</small><strong>'+q.amount.toLocaleString('ru-RU')+' ₩</strong></div><p>Собери сумму по-корейски:</p><div class="lab-clock-controls"><label>Тысячи'+select('t',['','삼천','사천','칠천'],st.t)+'</label><label>Сотни'+select('hundred',['','이백','오백','육백'],st.hundred)+'</label><span>원</span></div>'+btn('check','Проверить','m-cta'),st,priceCases.length);
  }
  function html(id){return id==='clock'?clock():id==='cash'?cash():card(id)}
  function renderFor(step){
    const ready=id=>KO.Mist.isStudied(id);
    const ids=({g_greetings:['greetings'],g_dem:['demonstratives'],g_ieyo:['subject'],g_iga:['topic'],g_juseyo:['cafe'],cafe147:['cafeFull'],g_ayo:['endings'],g_past:['endingsPast'],g_seyo:['endingsRespect'],g_egayo:['places','family'],counting:['clock'],prices:['cash'],g_go:['yesterday','soundBridge']})[step]||[];
    const review={
      g_speech:['meetAgain','g_imnida','g_anida','g_greetings'],
      g_do:['shopAgain','g_isseo','g_juseyo','g_hago'],
      g_an:['studyAgain','g_ayo','g_eul','g_eseo'],
      g_apdwi:['tripAgain','g_egayo','g_ieisseo','g_eseo'],
      g_go:['weekendAgain','counting','g_past','g_time_e'],
      cafe147:['mealAgain','g_seyo','g_syeosseoyo','prices','g_do']
    }[step];
    if(review&&review.slice(1).every(ready))ids.push(review[0]);
    return ids.filter(id=>id!=='places'||ready('g_eseo')&&ready('g_ieisseo')).filter(id=>id!=='topic'||ready('g_eunneun')&&ready('g_ieyo')).filter(id=>id!=='family'||['학생','학교'].every(ko=>KO_DATA.vocab.some(w=>w.ko===ko&&KO.Mist.wordEligible(w)))).map(html).join('');
  }
  document.addEventListener('change',e=>{
    if(!e.target.matches?.('[data-lab-field]'))return;
    const box=e.target.closest('[data-lab]'),id=box?.dataset.lab;if(!id)return;
    const st=state(id),key=e.target.dataset.labField;st[key]=['h','m'].includes(key)?Number(e.target.value):e.target.value;st.feedback=null;
    box.outerHTML=html(id);
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-lab-action]');if(!button)return;
    const box=button.closest('[data-lab]');if(!box)return;
    const id=box.dataset.lab,st=state(id),act=button.dataset.labAction;
    if(act==='next'){const n=id==='clock'?timeCases.length:id==='cash'?priceCases.length:cards[id].cases.length;st.i=(st.i+1)%n;st.feedback=null;st.h=12;st.m=0;st.t='';st.hundred='';}
    else if(act==='check'){
      if(st.feedback!==null)return;
      if(id==='clock'){const q=timeCases[st.i];st.feedback={ok:st.h===q.h&&st.m===q.m,why:q.text+' — '+q.h+':'+String(q.m).padStart(2,'0')+'. Часы по-исконному, минуты по-китайско-корейски.'}}
      else if(id==='cash'){const q=priceCases[st.i];if(!st.t||!st.hundred)return;st.feedback={ok:st.t===q.t&&st.hundred===q.h,why:q.t+q.h+' 원. '+q.why}}
    }else if(act.startsWith('pick:')&&st.feedback===null){const q=cards[id].cases[st.i];st.feedback={ok:Number(act.split(':')[1])===q.right,why:(q.miss&&Number(act.split(':')[1])!==q.right?q.miss+' ':'')+q.options[q.right]+' · '+q.why};}
    box.outerHTML=html(id);
  });
  KO.Labs={renderFor,html,cards,timeCases,priceCases};
})();

