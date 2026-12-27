// Adapt only the Mist course, before content.js creates its indexes.
(() => {
  const ye = KO_READING.find(r => r.id === 'r_ye');
  Object.assign(ye, {
    title:'Как читаются 계, 폐 и 혜',
    short:'В сочетаниях с ㄱ, ㅍ и ㅎ гласная ㅖ часто звучит как ㅔ.',
    rule:'Пишем 계, 폐, 혜. В речи часто слышим [게], [페], [헤].',
    nuance:'В учебнике тренируем три примера с [ㅔ]. По общему стандарту (표준 발음법, § 5) написание ㅖ сохраняется: кроме слогов 예 и 례, допустимы и [ㅖ], и [ㅔ]. Например, 지혜롭다 читается [지혜롭따] или [지헤롭따]. В упражнении выбирай вариант из учебника.',
    quizPrompt:'Как звучит слово в примере учебника?',
    quizDistractors:[['[시거]','[시기]'],['[포]','[피]'],['[지하]','[지호]']],
    source:'서울대 한국어 1A · стр. 87 · 발음 · дорожки 28–29',
    examples:ye.examples.slice(0,3)
  });
  ye.examples[2].note='혜 → [헤] в примере учебника; [혜] тоже допустимо.';
  const reading=id=>KO_READING.find(r=>r.id===id);
  reading('r_batchim').source='서울대 한국어 1A · стр. 46–49 · конспект IMG_4532 · 표준 발음법 §§8–17';
  Object.assign(reading('r_batchim'),{title:'Патчим · Правила чтения 받침',short:'Семь конечных звуков, 11 сложных патчимов и перенос к следующему слогу',rule:'Патчим — согласная буква, сдвоенная буква ㄲ/ㅆ или сочетание двух согласных внизу слога. Перед паузой и согласным конечное звучание сводится к семи звукам; в соседних сочетаниях применяются дополнительные правила.'});
  Object.assign(reading('r_voicing'),{title:'Как позиция меняет звук · Озвончение',short:'Читаем простые согласные: начало слога, озвончение и конец слога.'});
  reading('r_numbers').source='서울대 한국어 1A · стр. 141 · конспект F4F5E1C1';
  reading('r_nasalization').examples.find(e=>e.ko==='한국말').read='[한궁말]';
  const pal=reading('r_palatalization');
  pal.short='ㄷ и ㅌ перед частицей 이 могут звучать как [지] и [치]';
  pal.rule='Сравни 굳이 [구지] и 같이 [가치]. В этих примерах ㄷ + 이 даёт [지], а ㅌ + 이 даёт [치].';
  pal.nuance='Сохраняй исходное написание. В квадратных скобках показано произношение.';
  // Preserve the original audio indexes for optional reading material.
  for(const id of ['r_h','r_palatalization','r_nasalization']){
    const r=reading(id);
    r.optional=true;
    r.title='Дополнительно · '+r.title;
    r.source='Отдельная тема вне основного маршрута. Точная ссылка на это правило в конспекте не подтверждена.';
  }
  const formal=KO_GRAMMAR.find(g=>g.id==='g_formal_present');
  formal.optional=true;
  formal.title='Дополнительно · '+formal.title;
  formal.source='Конспект IMG_4540: схема -습니다 / -ㅂ니다, 살다 → 삽니다; расширение к уроку 1.';
  const also=KO_GRAMMAR.find(g=>g.id==='g_do');
  also.optional=true;
  also.title='Дополнительно · '+also.title;
  also.source='서울대 한국어 1A · в программе урока 6 (стр. 145), изучение правила после стр. 146. IMG_4546 содержит 또, не 도.';
  const grammar=id=>KO_GRAMMAR.find(g=>g.id===id);
  grammar('g_greetings').source='서울대 한국어 1A · стр. 55 · конспект IMG_4535';
  grammar('g_juseyo').formation.push('Из конспекта IMG_4546: 또 물 주세요. — Ещё воды, пожалуйста. 또 означает ещё, снова.');
  grammar('g_anida').short='«Не является»: знакомимся с отрицанием связки в настоящем.';
  grammar('g_anida').source='서울대 한국어 1A · стр. 59 · конспекты IMG_4540, IMG_4555; прошедшие формы — справочное расширение, не проверка урока 1.';
  grammar('g_speech').short='Сравниваем вежливые и официальные формы знакомства.';
  grammar('g_speech').source='서울대 한국어 1A · стр. 55, 58 · конспекты IMG_4533, IMG_4540; прошедшее время — справочное расширение.';
  grammar('g_an').short='«Не делаю»: 안 V и V-지 않아요 (из конспекта).';
  grammar('g_an').source='서울대 한국어 1A · стр. 97 (안 V) · конспекты IMG_4553, IMG_4554 (включая -지 않아요); другие времена и стили — справочное расширение.';
  grammar('g_past').short='Прошедшее время: «делал», «был» в вежливо-неофициальном стиле.';
  grammar('g_past').source='서울대 한국어 1A · стр. 132 · конспекты CA918186, 34B860BE; официальное прошедшее — справочное расширение.';
})();
