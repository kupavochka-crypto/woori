// Mist-only adjustments shared by the lesson, reference and practice.
(() => {
  const d = window.KO_DATA;
  const topic = id => d.grammar.find(g => g.id === id);
  const edit = (id, patch) => Object.assign(d.grammarExercises.find(e => e.id === id), patch);
  // The early set reuses recordings. Keep the cumulative set intact for saved mistakes.
  const phrases=d.listening.sections.find(s=>s.id==='phrases').levels;
  const mixed=phrases.find(l=>l.id==='phrases-2');
  const early=new Set(['p1-5','p1-6','p1-7','p2-1','p2-2']);
  phrases.splice(1,0,{...mixed,id:'phrases-objects',kbPath:'grammar/g_juseyo',
    title:'Предметы и просьбы',short:'Что это? Дайте, пожалуйста…',
    description:'Послушай знакомые фразы из первых двух уроков и выбери перевод.',
    items:mixed.items.filter(x=>early.has(x.id))});
  mixed.title='Повторение · предметы, места и события';
  phrases.forEach((l,i)=>{l.title='Уровень '+(i+1)+' · '+l.title.replace(/^Уровень [0-9]+ · /,'')});
  topic('g_speech').formation.splice(0,2,
    'Для официального представления добавь к имени или профессии 입니다. В вопросе используй 입니까?',
    'В повседневной вежливой речи после согласной ставь 이에요, после гласной — 예요. Вопрос передай интонацией.');
  const past = topic('g_past');
  past.short = 'Как рассказать о прошлом в разговоре и в официальной обстановке.';
  past.formation[0] = 'Если последняя гласная основы ㅏ или ㅗ, добавь -았어요. 받다 → 받았어요, 가다 → 갔어요, 보다 → 봤어요, 오다 → 왔어요.';
  past.formation[1] = 'С другими гласными добавь -었어요. 먹다 → 먹었어요, 읽다 → 읽었어요, 마시다 → 마셨어요, 기다리다 → 기다렸어요, 가르치다 → 가르쳤어요, 배우다 → 배웠어요.';
  past.formation.splice(4,0,'У некоторых основ меняется написание. В 듣다 перед гласной ㄷ меняется на ㄹ → 들었어요. В 예쁘다 выпадает ㅡ → 예뻤어요.');
  topic('g_hago').formation[0]='После любой буквы можно поставить 하고. Сравни 지우개하고 연필 («ластик и карандаш») и 친구하고 같이 가요 («иду вместе с другом»).';
  topic('g_seyo').formation[1]='После согласной, кроме ㄹ, добавь -으세요. Конечная ㄹ перед -세요 выпадает.';
  topic('g_an').short='Два способа сказать «не делаю» в разговоре.';
  edit('ex_do_1',{prompt:'Передай смысл «Мой друг тоже студент». 저는 학생이에요. 친구 ___ 학생이에요.'});
  edit('ex_past_2',{prompt:'Расскажи о прошлых выходных в прошедшем времени. 주말에 공원에서 ___.'});
  edit('ex_an_1',{prompt:'Скажи «Я не ем мясо» с помощью 안 и формы 먹어요.',options:['저는 고기를 안 먹어요.','저는 고기를 먹지 안아요.','저는 안 고기를 먹어요.','저는 고기를 먹어요.']});
  edit('ex_an_2',{prompt:'Скажи «Я не сплю» с помощью 안 и формы 자요.',options:['저는 안 자요.','저는 자지 안아요.','저는 자요.','저는 자요 안.']});
  edit('ex_ayo_2',{prompt:'Выбери сокращённую форму 마시다. 커피를 ___.',explanation:'В 마시어요 сочетание ㅣ и ㅓ сокращается до ㅕ. Получается 마셔요.'});
  edit('ex_hago_5',{prompt:'Соедини «хлеб и молоко» с помощью 하고.'});
  edit('ex_hago_8',{prompt:'Как перевести 하고 в просьбе 지우개하고 연필 주세요?',explanation:'Покупатель просит два предмета, ластик и карандаш. Здесь 하고 означает «и».'});
  edit('ex_past_13',{prompt:'Расскажи о вчерашнем дне в официально-вежливом стиле. 어제 도서관에 ___.',options:['갔습니다','갑니다','갔어요','가요'],explanation:'Прошлое передаёт 갔-, а официальное окончание утверждения — 습니다.'});
  d.grammarExercises.push({
    id:'mist_hago_together',grammarId:'g_hago',type:'choice',kbPath:'grammar/g_hago',
    prompt:'Фраза 친구하고 같이 가요 означает «Иду вместе с другом». Какую роль здесь играет 하고?',
    options:['Указывает, с кем иду','Соединяет два предмета','Указывает, куда иду'],answer:0,
    audioText:'친구하고 같이 가요.',exampleRu:'Иду вместе с другом.',explanation:'친구하고 отвечает на вопрос «с кем?». Слово 같이 означает «вместе».'
  },{
    id:'mist_ayo_ha',grammarId:'g_ayo',type:'choice',kbPath:'grammar/g_ayo',
    prompt:'Как сказать «Учусь» в настоящем времени? Образуй форму 공부하다 на 요.',
    options:['공부해요','공부하아요','공부해어요'],answer:0,audioText:'공부해요.',exampleRu:'Учусь.',explanation:'У глаголов на 하다 в разговорной форме 하다 превращается в 해요.'
  });
})();
