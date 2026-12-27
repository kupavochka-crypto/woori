/* 한국어 · Мой тренажёр — сборка заданий, проверка ответов, интервальные повторения. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const { shuffle, normalizeText } = KO.UI;

  const WORDS_CYCLE = ["choice_ko_ru", "listen", "choice_ru_ko", "type_ru"]; // оставлено для совместимости
  const CORE_WORD_TYPES = ["choice_ko_ru", "choice_ru_ko", "listen", "listen_ko", "type_ru"];
  const EXAMPLE_WORD_TYPES = ["example_ru", "example_ko"];
  const CHOICE_QTYPES = ["choice", "particle", "error", "context_choice", "read_choice", "listen_choice", "choice_ko_ru", "choice_ru_ko", "listen", "listen_ko", "example_ru", "example_ko"];
  const READING_TARGET = 8;
  const DAILY_TARGET = 12;
  const TEST_TARGET = 10;
  const WRITING_TARGET = 8;

  const maps = Store.maps;

  function coveredSet() {
    return Store.coveredSet();
  }

  function flagsForKey(key) {
    const eligible = Store.isNew(key) || Store.isDue(key);
    return { srs: eligible, bonus: !eligible };
  }

  function eligibleWords(opts = {}) {
    const covered = coveredSet();
    return DATA.vocab.filter(
      (w) =>
        KO.Mist.wordEligible(w) &&
        (!opts.lessonId || w.lesson === opts.lessonId) &&
        (!opts.topicId || w.topic === opts.topicId)
    );
  }

  function eligibleGrammar(opts = {}) {
    const covered = coveredSet();
    return DATA.grammar.filter(
      (g) =>
        (!g.optional||opts.grammarId===g.id) && KO.Mist.isStudied(g.id) &&
        (!opts.lessonId || g.lesson === opts.lessonId) &&
        (!opts.grammarId || g.id === opts.grammarId)
    );
  }

  function eligibleReading(opts = {}) {
    const covered = coveredSet();
    return DATA.reading.filter(
      (r) =>
        (!r.optional||opts.ruleId===r.id) && covered.has(r.lesson) &&
        (!opts.lessonId || r.lesson === opts.lessonId) &&
        (!opts.ruleId || r.id === opts.ruleId)
    );
  }

  // Берём сначала просроченные, затем новые, затем «закрепление» (без изменения SRS).
  function pickItems(items, keyFn, target) {
    const due = [];
    const fresh = [];
    const rest = [];
    for (const item of items) {
      const key = keyFn(item);
      const it = Store.getItem(key);
      if (!it) fresh.push({ item, key });
      else if (it.due <= Date.now()) due.push({ item, key, due: it.due });
      else rest.push({ item, key });
    }
    due.sort((a, b) => a.due - b.due);
    const out = [];
    for (const x of due) {
      if (out.length >= target) break;
      out.push({ ...x, srs: true, reason: "due" });
    }
    for (const x of shuffle(fresh)) {
      if (out.length >= target) break;
      out.push({ ...x, srs: true, reason: "new" });
    }
    for (const x of shuffle(rest)) {
      if (out.length >= target) break;
      out.push({ ...x, srs: false, reason: "bonus" });
    }
    return out;
  }

  function buildOptions(correctText, distractorTexts) {
    const seen = new Set([correctText]);
    const extras = [];
    for (const text of distractorTexts) {
      if (!text || seen.has(text)) continue;
      seen.add(text);
      extras.push(text);
    }
    const options = shuffle([correctText, ...extras]);
    return { options, answerIndex: options.indexOf(correctText) };
  }

  function wordDistractors(word, field, count = 3) {
    const aliases = w => [w.ru, ...(w.accept || [])].flatMap(t => String(t).toLowerCase().split(/[,;/]/)).map(t => t.trim()).filter(Boolean);
    const meanings = new Set(aliases(word));
    const pool = shuffle(eligibleWords().filter(w => w.id !== word.id && w.ko !== word.ko && w[field] !== word[field] && !aliases(w).some(t => meanings.has(t))));
    const covered = coveredSet();
    const score = w => (covered.has(w.lesson) ? 8 : 0) + (w.topic === word.topic ? 4 : 0) + (w.lesson === word.lesson ? 2 : 0) + (w.pos === word.pos ? 1 : 0);
    const ordered = pool.sort((a,b) => score(b)-score(a));
    const out = [];
    const seen = new Set([word[field]]);
    for (const w of ordered) {
      if (out.length >= count) break;
      if (seen.has(w[field])) continue;
      seen.add(w[field]);
      out.push(w);
    }
    return out;
  }

  // Дистракторы для вопросов по примерам: предложения других слов (с переводом).
  function exampleDistractors(word, field, count = 3) {
    const ex = word.example || {};
    const pool = shuffle(
      DATA.vocab.filter(
        (w) =>
          w.id !== word.id &&
          w.example &&
          w.example.ko &&
          w.example.ru &&
          w.example[field] &&
          w.example[field] !== ex[field]
      )
    );
    const sameTopic = pool.filter((w) => w.topic === word.topic);
    const sameLesson = pool.filter((w) => w.topic !== word.topic && w.lesson === word.lesson);
    const rest = pool.filter((w) => w.topic !== word.topic && w.lesson !== word.lesson);
    const ordered = [...sameTopic, ...sameLesson, ...rest];
    const out = [];
    const seen = new Set([ex[field]]);
    for (const w of ordered) {
      if (out.length >= count) break;
      if (seen.has(w.example[field])) continue;
      seen.add(w.example[field]);
      out.push(w);
    }
    return out;
  }

  function splitSyllables(ko) {
    return Array.from(ko.replace(/\s+/g, ""));
  }

  function syllableDistractors(word, count = 4) {
    const correct = new Set(splitSyllables(word.ko));
    const pool = [];
    for (const w of eligibleWords()) {
      if (w.id === word.id) continue;
      if (w.ko.includes(" ")) continue;
      for (const s of splitSyllables(w.ko)) {
        if (!correct.has(s) && !pool.includes(s)) pool.push(s);
      }
    }
    return shuffle(pool).slice(0, count);
  }

  // ── Конструкторы вопросов ────────────────────────────────────────────────
  function translationAccept(word){
    const extra={우리:["мы","наш","наша","наше","наши"],쓰다:["использовать","пользоваться","писать"],계란:["яйцо","яйца"],세수하다:["умываться","мыть лицо"],아침:["утро","завтрак"]};
    const values=[word.ru,...(word.accept||[]),...(extra[word.ko]||[])];
    return [...new Set(values.flatMap(x=>[x,...String(x).split(/[;,/]/).map(y=>y.trim()).filter(y=>y&&!/[()]/.test(y))]))];
  }
  function makeVocabQuestion(word, qtype, flags, sense=null) {
    const itemKey = Store.itemKey("vocab", word.id);
    const audioWord = { kind: "word", id: word.id, text: word.ko };
    const q = {
      kind: "vocab",
      qtype,
      wordId: word.id,
      word,
      itemKey,
      srs: !!flags.srs,
      bonus: !!flags.bonus,
      lessonId: word.lesson,
      topicId: word.topic,
      kbPath: word.kbPath || `lexicon/${word.topic}`,
      autoPlay: false,
      audio: null,
      explanation: word.note || "",
      example: word.example || null,
      exampleAudio: word.example ? { kind: "example", id: word.id, text: word.example.ko } : null,
      note: word.note || ""
    };

    if (qtype === "choice_ko_ru") {
      const { options, answerIndex } = buildOptions(
        word.ru,
        wordDistractors(word, "ru", 3).map((w) => w.ru)
      );
      Object.assign(q, {
        prompt: "Что это значит?",
        instruction: "Выберите перевод",
        displayKo: word.ko,
        displayRu: null,
        options,
        answerIndex,
        answerText: word.ru,
        audio: audioWord
      });
    } else if (qtype === "choice_ru_ko") {
      const { options, answerIndex } = buildOptions(
        word.ko,
        wordDistractors(word, "ko", 3).map((w) => w.ko)
      );
      Object.assign(q, {
        prompt: "Как это по-корейски?",
        instruction: "Выберите слово",
        displayKo: null,
        displayRu: word.ru,
        options,
        answerIndex,
        answerText: word.ko
      });
    } else if (qtype === "listen") {
      const { options, answerIndex } = buildOptions(
        word.ru,
        wordDistractors(word, "ru", 3).map((w) => w.ru)
      );
      Object.assign(q, {
        prompt: "Прослушайте и выберите перевод",
        instruction: "Можно прослушать ещё раз",
        displayKo: null,
        displayRu: null,
        options,
        answerIndex,
        answerText: word.ru,
        audio: audioWord,
        autoPlay: true
      });
    } else if (qtype === "type_ru") {
      Object.assign(q, {
        prompt: "Напишите перевод по-русски",
        instruction: "Регистр и знаки препинания не важны",
        displayKo: word.ko,
        displayRu: null,
        audio: audioWord,
        answerText: word.ru,
        accepted: translationAccept(word),
        placeholder: "Ваш перевод…"
      });
    } else if (qtype === "listen_ko") {
      const { options, answerIndex } = buildOptions(
        word.ko,
        wordDistractors(word, "ko", 3).map((w) => w.ko)
      );
      Object.assign(q, {
        prompt: "Прослушайте и выберите слово",
        instruction: "Можно прослушать ещё раз",
        displayKo: null,
        displayRu: null,
        options,
        answerIndex,
        answerText: word.ko,
        audio: audioWord,
        autoPlay: true
      });
    } else if (qtype === "example_ru" || qtype === "example_ko") {
      const ex = word.example;
      if (!ex || !ex.ko || !ex.ru) {
        // На всякий случай: если примера нет — откатываемся к обычному выбору перевода.
        const { options, answerIndex } = buildOptions(word.ru, wordDistractors(word, "ru", 3).map((w) => w.ru));
        Object.assign(q, {
          qtype: "choice_ko_ru",
          prompt: "Что это значит?",
          instruction: "Выберите перевод",
          displayKo: word.ko,
          displayRu: null,
          options,
          answerIndex,
          answerText: word.ru,
          audio: audioWord
        });
      } else if (qtype === "example_ru") {
        const { options, answerIndex } = buildOptions(
          ex.ru,
          exampleDistractors(word, "ru", 3).map((w) => w.example.ru)
        );
        Object.assign(q, {
          prompt: "Что означает предложение?",
          instruction: "Выберите перевод",
          displayKo: ex.ko,
          displayRu: null,
          options,
          answerIndex,
          answerText: ex.ru,
          audio: { kind: "example", id: word.id, text: ex.ko },
          autoPlay: false
        });
      } else {
        const { options, answerIndex } = buildOptions(
          ex.ko,
          exampleDistractors(word, "ko", 3).map((w) => w.example.ko)
        );
        Object.assign(q, {
          prompt: "Выберите корейское предложение",
          instruction: "Какое предложение соответствует переводу?",
          displayKo: null,
          displayRu: ex.ru,
          options,
          answerIndex,
          answerText: ex.ko,
          audio: null,
          autoPlay: false
        });
      }
    } else if (qtype === "type_ko") {
      Object.assign(q, {
        prompt: "Напишите слово по-корейски",
        instruction: "Переключите раскладку на корейскую (⌘ + Space) или используйте экранную клавиатуру",
        displayKo: null,
        displayRu: word.ru,
        answerText: word.ko,
        accepted: [word.ko],
        placeholder: "Например: 학생",
        inputLang: "ko"
      });
    } else if (qtype === "syllables") {
      const syllables = splitSyllables(word.ko);
      const tiles = shuffle([...syllables, ...syllableDistractors(word, 4)]);
      Object.assign(q, {
        prompt: "Соберите слово из слогов",
        instruction: "Нажимайте на слоги в правильном порядке",
        displayKo: null,
        displayRu: word.ru,
        tiles,
        answerTokens: syllables,
        tokenJoin: "",
        answerText: word.ko,
        audio: audioWord
      });
    }

    q.mistake = {
      key: `vocab:${word.id}:${qtype}`,
      kind: "vocab",
      ref: { wordId: word.id, qtype },
      label: `${word.ko} — ${word.ru}`,
      short: word.ko,
      prompt: q.prompt,
      kbPath: q.kbPath
    };
    q.title = word.ko;
    // A word with multiple common senses is tested in a context, not as one
    // impossible isolated translation. Different senses keep the same entry.
    const homonyms={
      '눈':[['В зимнем прогнозе: 눈이 와요. Что значит 눈?','снег','глаз'],['У врача: 눈이 아파요. Что значит 눈?','глаз','снег']],
      '이':word.ru.includes('два')?[['Читаем числа: 일, 이, 삼. Что означает 이?','два','зуб']]:[['У стоматолога: 이가 아파요. Что означает 이?','зуб','два']],
      '파리':[['На карте Франции: 파리에 가요. Что значит 파리?','Париж','муха'],['В комнате летает 파리. Что это?','муха','Париж']],
    };
    if(homonyms[word.ko]){
      const [prompt,answer,other]=homonyms[word.ko].find(x=>x[1]===sense)||shuffle(homonyms[word.ko])[0];
      Object.assign(q,{qtype:'choice_ko_ru',prompt,answerText:answer,options:shuffle([answer,other]),autoPlay:false});
      q.answerIndex=q.options.indexOf(answer);q.mistake.ref.qtype='choice_ko_ru';q.mistake.ref.sense=answer;
      q.mistake.key='vocab:'+word.id+':sense:'+answer;
    }
    return q;
  }

  function grammarSkillKey(e){
    const g=e.grammarId,a=e.options?.[e.answer],specific={g_eunneun:['은','는'],g_ieyo:['이에요','예요'],g_anida:['이','가'],g_iga:['이','가'],g_eul:['을','를']}[g];
    let skill=specific?.includes(a)?'form-'+a:e.type==='build'||e.type==='transform'?'sentence-'+e.id:e.id;
    if(/^u147_g_(seyo|syeosseoyo)_/.test(e.id)){
      const stem=e.prompt.split(' ')[0]?.slice(0,-1),c=stem?.charCodeAt(stem.length-1)-44032;
      skill=stem==='듣'?'irregular-d':c%28===8?'irregular-l':c%28===0?'vowel':'consonant';
    }
    return 'grammarSkill:'+g+':'+skill;
  }
  function grammarSkills(opts={}){
    const seen=new Set(),out=[];
    for(const g of eligibleGrammar(opts))for(const e of DATA.grammarExercises.filter(x=>x.grammarId===g.id)){
      if(!KO.Mist.assessmentAllowed(e)||(!Store.isCovered(g.lesson)&&!KO.Mist.coreExample(e)))continue;
      const key=grammarSkillKey(e);if(!seen.has(key)){seen.add(key);out.push({key,id:g.id,lesson:g.lesson});}
    }
    return out;
  }
  function makeGrammarQuestion(exercise, flags) {
    const grammar = maps.grammarMap[exercise.grammarId];
    const itemKey = grammarSkillKey(exercise);
    const q = {
      kind: "grammar",
      qtype: exercise.type,
      exerciseId: exercise.id,
      grammarId: exercise.grammarId,
      grammarTitle: grammar.title,
      lessonId: grammar.lesson,
      itemKey,
      ...flagsForKey(itemKey),
      prompt: exercise.prompt,
      explanation: exercise.explanation,
      audio: { kind: exercise.synthetic ? "speech" : "exercise", id: exercise.id, text: exercise.audioText },
      example: { ko: exercise.audioText || "", ru: exercise.exampleRu || "" },
      kbPath: exercise.kbPath || grammar.kbPath || `grammar/${grammar.id}`,
      autoPlay: false
    };

    if (exercise.type === "build" || exercise.type === "transform") {
      Object.assign(q, {
        instruction: exercise.type === "transform" ? "Соберите переписанное предложение" : "Нажимайте на слова в правильном порядке",
        tokens: shuffle(exercise.tokens.slice()),
        answerTokens: exercise.answer.slice(),
        tokenJoin: " ",
        answerText: exercise.answer.join(" ")
      });
    } else {
      let distractors = exercise.options.filter((_, i) => i !== exercise.answer);
      const specific={g_eunneun:['은','는'],g_ieyo:['이에요','예요'],g_anida:['이','가'],g_iga:['이','가'],g_eul:['을','를']}[grammar.id];
      if(specific?.includes(exercise.options[exercise.answer]))distractors=specific.filter(x=>x!==exercise.options[exercise.answer]);
      if(grammar.id==='g_greetings'){
        const taught=['안녕하세요?','만나서 반가워요.','안녕히 계세요.','안녕히 가세요.'];
        const right=exercise.options[exercise.answer].replace(/^네,\s*/,'').replace(/[.!?]/g,'');
        distractors=taught.filter(x=>x.replace(/[.!?]/g,'')!==right);
      }
      if(grammar.id==='g_seyo'&&!KO.Mist.isStudied('g_syeosseoyo'))distractors=distractors.filter(x=>!x.includes('셨')&&!x.includes('셨어'));
      if(grammar.id==='g_eseo'&&!KO.Mist.isStudied('g_egayo')&&!KO.Mist.isStudied('g_ieisseo'))distractors=distractors.filter(x=>x!=='에'&&!/[^서]에\s/.test(x));
      const { options, answerIndex } = buildOptions(exercise.options[exercise.answer], distractors);
      Object.assign(q, {
        instruction:
          exercise.type === "error"
            ? "Выберите правильное предложение"
            : exercise.type === "particle"
              ? "Выберите частицу"
              : exercise.type === "context_choice"
                ? "Выберите подходящий вариант"
                : "Выберите правильный вариант",
        options,
        answerIndex,
        answerText: exercise.options[exercise.answer]
      });
    }

    q.mistake = {
      key: `grammar:${exercise.id}`,
      kind: "grammar",
      ref: { exerciseId: exercise.id },
      label: `${grammar.title}: ${exercise.audioText || exercise.prompt}`,
      short: grammar.title,
      prompt: exercise.prompt,
      kbPath: q.kbPath
    };
    q.title = grammar.title;
    const tokens=[exercise.prompt,exercise.audioText,...(exercise.options||[]),...(exercise.tokens||[])].join(' ');
    const gloss=new Map();
    for(const w of DATA.vocab)if(w.ko.length>=2&&!KO.Mist.wordEligible(w)&&/существительное|глагол|прилагательное/.test(w.pos)&&
      (tokens.includes(w.ko)||(/[다]$/.test(w.ko)&&tokens.includes(w.ko.slice(0,-1)))))gloss.set(w.ko,w.ru);
    q.gloss=[...gloss].slice(0,8);
    return q;
  }

  function makeReadingQuestion(rule, exampleIndex, qtype, flags) {
    const ex = rule.examples[exampleIndex];
    const itemKey = Store.itemKey("reading", rule.id);
    const audio = { kind: "reading", id: rule.id, index: exampleIndex + 1, text: ex.ko };
    const q = {
      kind: "reading",
      qtype,
      ruleId: rule.id,
      exampleIndex,
      kbPath: rule.kbPath || `hangul/reading/${rule.id}`,
      ruleTitle: rule.title,
      ruleShort: rule.short,
      ruleText: rule.rule,
      lessonId: rule.lesson,
      itemKey,
      srs: !!flags.srs,
      bonus: !!flags.bonus,
      example: ex,
      audio,
      autoPlay: false
    };

    if (qtype === "read_choice") {
      const distractors = rule.quizDistractors?.[exampleIndex] || KO.Hangul.readConfusions(rule,ex);
      const { options, answerIndex } = buildOptions(ex.read, distractors);
      Object.assign(q, {
        prompt: rule.quizPrompt || "Как читается это слово?",
        instruction: "Выберите произношение",
        displayKo: ex.ko,
        displayRu: null,
        options,
        answerIndex,
        answerText: ex.read,
        explanation: `${ex.ko} → ${ex.read}${ex.note ? ` · ${ex.note}` : ""}.`
      });
    } else {
      const distractors = shuffle(rule.examples.filter((e, i) => i !== exampleIndex && e.read!==ex.read))
        .slice(0, 3)
        .map((e) => e.ko);
      const { options, answerIndex } = buildOptions(ex.ko, distractors);
      Object.assign(q, {
        prompt: "Прослушайте и выберите слово",
        instruction: "Выберите услышанное слово",
        displayKo: null,
        displayRu: null,
        options,
        answerIndex,
        answerText: ex.ko,
        explanation: `${ex.ko} → ${ex.read} — ${ex.ru}${ex.note ? ` (${ex.note})` : ""}.`,
        autoPlay: true
      });
    }

    q.mistake = {
      key: `reading:${rule.id}:${exampleIndex}:${qtype}`,
      kind: "reading",
      ref: { ruleId: rule.id, exampleIndex, qtype },
      label: `Чтение: ${ex.ko} → ${ex.read}`,
      short: rule.title,
      prompt: q.prompt,
      kbPath: q.kbPath
    };
    q.title = ex.ko;
    return q;
  }

  // ── Сборка наборов вопросов ─────────────────────────────────────────────
  // Тип вопроса выбирается случайно, но с балансом по сессии и без повтора прошлого типа.
  // Это убирает предсказуемую последовательность «выбор → аудио → выбор → ввод».
  function buildVocabQuestions(target, opts, fixedTypes = null) {
    const words = eligibleWords(opts);
    if(eligibleWords().length<2)return [];
    const picked = pickItems(words, (w) => Store.itemKey("vocab", w.id), target);
    const usedCount = {};
    return picked.map((p) => {
      const word = p.item;
      if (fixedTypes) {
        const ft = fixedTypes[picked.indexOf(p) % fixedTypes.length];
        return makeVocabQuestion(word, ft, { srs: p.srs, bonus: !p.srs });
      }
      const item = Store.getItem(p.key);
      const hasExample = !!(word.example && word.example.ko && word.example.ru);
      let allowed = item?.recalled||item?.recognized>=2 ? CORE_WORD_TYPES : ["choice_ko_ru", "choice_ru_ko"];
      // Не повторяем тот же тип вопроса, что был у слова в прошлый раз (если есть альтернатива).
      let candidates = item && item.lastQtype ? allowed.filter((t) => t !== item.lastQtype) : allowed;
      if (!candidates.length) candidates = allowed;
      // Баланс: среди допустимых типов выбираем те, что реже встречались в этой сессии.
      const min = Math.min(...candidates.map((t) => usedCount[t] || 0));
      candidates = candidates.filter((t) => (usedCount[t] || 0) === min);
      const qtype = candidates[Math.floor(Math.random() * candidates.length)];
      usedCount[qtype] = (usedCount[qtype] || 0) + 1;
      return makeVocabQuestion(word, qtype, { srs: p.srs, bonus: !p.srs });
    });
  }

  function buildGrammarQuestions(target, opts, filter = {}) {
    const dueRules=new Set(grammarSkills(opts).filter(x=>Store.isDue(x.key)).map(x=>x.id));
    const picked = pickItems(eligibleGrammar(opts), g => Store.itemKey("grammar",g.id), Math.max(target,eligibleGrammar(opts).length)).sort((a,b)=>Number(dueRules.has(b.item.id))-Number(dueRules.has(a.item.id))).slice(0,target);
    const rank=e=>{const key=grammarSkillKey(e),it=Store.getItem(key);return !it?1:Store.isDue(key)?0:2;};
    const queues = picked.map(p=>({p,items:KO.rotation.order(DATA.grammarExercises.filter(e=>e.grammarId===p.item.id&&KO.Mist.assessmentAllowed(e)&&(Store.isCovered(p.item.lesson)||KO.Mist.coreExample(e)))).sort((a,b)=>rank(a)-rank(b))}));
    const used=new Set(), questions=[];
    // Round-robin across rules. Only the first answer per rule updates spaced repetition.
    for(let round=0;round<target;round++){
      for(const {p,items} of queues){
        let e;
        while(items.length && !e){
          const candidate=items.shift();
          if(!used.has(candidate.audioText))e=candidate;
        }
        if(!e)continue;
        used.add(e.audioText);
        const srs=round===0 && p.srs;
        questions.push(makeGrammarQuestion(e,{srs,bonus:!srs}));
        if(questions.length===target)return questions;
      }
    }
    return questions;
  }

  function flagsForLesson(lessonId) {
    return coveredSet().has(lessonId);
  }

  function readingSkills(opts={}){
    const H=KO.Hangul;
    const known=KO.Mist.steps();const partial=H.order.concat(H.later,H.optional).map(id=>KO.Mist.hangulStep(id)).filter(g=>g&&!known.some(x=>x.id===g.id)&&KO.Mist.backup().hg[g.id]?.done?.length);
    return known.concat(partial).filter(g=>H.has(g.id)&&(!opts.lessonId||g.lesson===opts.lessonId)&&(!opts.ruleId||g.id===opts.ruleId))
      .flatMap(g=>Array.from({length:H.count(g.id)},(_,skill)=>({id:g.id,lesson:g.lesson,skill,key:H.key(g.id,skill)})).filter(r=>KO.Mist.isStudied(g.id)||KO.Mist.backup().hg[g.id]?.done?.includes(r.skill)));
  }
  function buildReadingQuestions(target, opts){
    return pickItems(readingSkills(opts),r=>r.key,target).map(({item,srs})=>{
      const prev=Store.getItem(item.key),n=KO.Hangul.variantCount(item.id,item.skill);
      const variant=n>1&&Number.isInteger(prev?.lastVariant)?(prev.lastVariant+1)%n:undefined;
      const q=KO.Hangul.make(item.id,item.skill,variant,true);
      return {...q,srs,bonus:!srs};
    });
  }

  function buildWritingQuestions(target, opts = {}) {
    const questions = [];
    const covered = coveredSet();
    const words = eligibleWords(opts).filter(w=>{const it=Store.getItem(Store.itemKey("vocab",w.id));return it?.recalled||it?.recognized>=2;});

    // 2 задания на сборку предложений (если они есть среди пройденного).
    const buildExs = DATA.grammarExercises.filter((e) => {
      const g = maps.grammarMap[e.grammarId];
      if (!g || g.optional || !KO.Mist.isStudied(g.id)) return false;
      if (opts.lessonId && g.lesson !== opts.lessonId) return false;
      return e.type === "build"&&KO.Mist.assessmentAllowed(e);
    });
    // Выбираем 2 правила с заданиями на сборку (due → новые → закрепление),
    // а внутри правила — случайное build-упражнение, по возможности не последнее.
    const buildRules = [...new Set(buildExs.map((e) => e.grammarId))].map((gid) => ({ gid }));
    const buildPicked = pickItems(buildRules, (r) => Store.itemKey("grammar", r.gid), 2);
    for (const p of buildPicked) {
      if (questions.length >= target) break;
      const exs = buildExs.filter((e) => e.grammarId === p.item.gid);
      if (!exs.length) continue;
      const item = Store.getItem(p.key);
      let candidates = exs.slice();
      if (candidates.length > 1 && item && item.lastExerciseId) {
        const withoutLast = candidates.filter((e) => e.id !== item.lastExerciseId);
        if (withoutLast.length) candidates = withoutLast;
      }
      const ex = KO.rotation.order(candidates)[0];
      questions.push(makeGrammarQuestion(ex, { srs: p.srs, bonus: !p.srs }));
    }

    // 2 слова на сборку из слогов + 4 на ввод перевода.
    const syllableWords = words.filter((w) => !w.ko.includes(" ") && splitSyllables(w.ko).length >= 2);
    const syllablePicked = pickItems(syllableWords, (w) => Store.itemKey("vocab", w.id), 2);
    const usedWordIds = new Set(syllablePicked.map((p) => p.item.id));
    for (const p of syllablePicked) {
      if (questions.length >= target) break;
      questions.push(makeVocabQuestion(p.item, "syllables", { srs: p.srs, bonus: !p.srs }));
    }

    const typePool = words.filter((w) => !usedWordIds.has(w.id));
    const typePicked = pickItems(typePool, (w) => Store.itemKey("vocab", w.id), 4);
    for (const p of typePicked) {
      if (questions.length >= target) break;
      usedWordIds.add(p.item.id);
      questions.push(makeVocabQuestion(p.item, "type_ko", { srs: p.srs, bonus: !p.srs }));
    }

    // Если до цели не хватает — добираем вводом перевода.
    if (questions.length < target) {
      const rest = shuffle(words.filter((w) => !usedWordIds.has(w.id)));
      for (const w of rest) {
        if (questions.length >= target) break;
        usedWordIds.add(w.id);
        const f = flagsForKey(Store.itemKey("vocab", w.id));
        questions.push(makeVocabQuestion(w, Store.getItem(Store.itemKey("vocab",w.id))?.recalled?"type_ru":"choice_ko_ru", f));
      }
    }
    return questions;
  }

  function buildMistakeQuestion(mistake) {
    if (!mistake || !mistake.ref) return null;
    const ref = mistake.ref;
    let q = null;
    if(mistake.kind==="routeNumber"){
      const g=KO.Mist.hangulStep(ref.stepId),group=KO.Mist.numberChecks[ref.stepId]?.find(x=>x[0]===ref.skill);
      if(!g||!group)return null;
      const [skill,prompt,answerText,alts,explanation]=group,opts=shuffle([answerText,...alts]);
      q={kind:'guided',qtype:'choice',title:g.title,prompt,options:opts,answerIndex:opts.indexOf(answerText),answerText,explanation,itemKey:mistake.key,srs:true,mistake,audio:{kind:'speech',text:answerText},kbPath:g.kbPath};
    }
    else if(mistake.kind==="digits"){q=numberSet(true).find(x=>x.mistake.ref.id===ref.id);}
    else if(mistake.kind==="listening"){q=KO.Listening.repeatQuestion(ref);}
    else if(mistake.kind==="forms"){
      const v=DATA.unit147.verbs.find(x=>x.ko===ref.ko);
      if(!v||!Number.isInteger(ref.i)||!v.forms[ref.i])return null;
      return {...formQuestion(v,ref.i,ref.typing),isMistake:true};
    } else if (mistake.kind === "vocab") {
      const word = maps.wordMap[ref.wordId];
      if (!word) return null;
      const flags = flagsForKey(Store.itemKey("vocab", word.id));
      q = makeVocabQuestion(word, ref.qtype || "choice_ko_ru", flags,ref.sense);
    } else if (mistake.kind === "grammar") {
      const ex = maps.exerciseMap[ref.exerciseId];
      if (!ex) return null;
      const flags = flagsForKey(Store.itemKey("grammar", ex.grammarId));
      q = makeGrammarQuestion(ex, flags);
    } else if (mistake.kind === "hangul") {
      q=KO.Hangul.make(ref.stepId,ref.skill,ref.variant,true);if(q)q.srs=true;
    } else if (mistake.kind === "reading") {
      const rule = maps.readingMap[ref.ruleId];
      if (!rule || !rule.examples[ref.exampleIndex]) return null;
      const ex=rule.examples[ref.exampleIndex],H=KO.Hangul;
      const target=rule.id==='r_batchim'&&!Array.from(ex.ko).some(c=>[3,5,6,9,10,11,12,13,14,15,18].includes((c.charCodeAt(0)-44032)%28))?'final':rule.id;
      if(H.has(target)){
        const bank=H.bank[target];let skill=bank.findIndex(group=>group.some(x=>x.listen===ex.ko||x.prompt.includes(ex.ko)));
        if(skill<0)skill=0;
        q=H.make(target,skill,undefined,true);q.srs=true;
        // An older review is not erased by an unrelated sample; mark compatibility link only when it matches.
        if(!bank[skill].some(x=>x.listen===ex.ko||x.prompt.includes(ex.ko)))q.explanation="Старая проверка заменена новым упражнением этой темы. "+q.explanation;
      }else q=makeReadingQuestion(rule,ref.exampleIndex,ref.qtype||"read_choice",flagsForKey(Store.itemKey("reading",rule.id)));
    }
    if (!q) return null;
    q.isMistake = true;
    q.mistakeKey = mistake.key;
    return q;
  }

  // ── Публичная сборка сессии ──────────────────────────────────────────────
  function lessonSuffix(opts) {
    if (!opts.lessonId) return "";
    const lesson = maps.lessonMap[opts.lessonId];
    return lesson ? ` · ${Store.lessonLabel(opts.lessonId)}` : "";
  }

  function fillDaily(questions, opts, target) {
    if (questions.length >= target) return;
    const usedWords = new Set(questions.filter((q) => q.kind === "vocab").map((q) => q.wordId));
    const extraWords = shuffle(eligibleWords(opts).filter((w) => !usedWords.has(w.id)));
    for (const w of extraWords) {
      if (questions.length >= target) break;
      const f = flagsForKey(Store.itemKey("vocab", w.id));
      questions.push(makeVocabQuestion(w, Store.getItem(Store.itemKey("vocab",w.id))?.recalled?"type_ru":"choice_ko_ru", f));
    }
    if (questions.length >= target) return;
    const usedEx = new Set(questions.filter((q) => q.kind === "grammar").map((q) => q.exerciseId));
    const extraEx = shuffle(
      DATA.grammarExercises.filter((e) => {
        const g = maps.grammarMap[e.grammarId];
        return g && !g.optional && KO.Mist.isStudied(g.id) && KO.Mist.assessmentAllowed(e) && KO.Mist.coreExample(e) && (!opts.lessonId || g.lesson === opts.lessonId) && !usedEx.has(e.id);
      })
    );
    for (const ex of extraEx) {
      if (questions.length >= target) break;
      const f = flagsForKey(Store.itemKey("grammar", ex.grammarId));
      questions.push(makeGrammarQuestion(ex, f));
    }
  }

  // The full practice covers only learned grammar rules, once per rule.
  function prepTopics(){
    const grammarIds = new Set(DATA.grammar.filter(g=>!g.optional).map(g=>g.id));
    return KO.Mist.steps().filter(g=>grammarIds.has(g.id));
  }

  function guided(g,avoidLast=false){
    if(KO.Hangul.has(g.id))return buildReadingQuestions(1,{ruleId:g.id})[0];
    if(g.words){
      const word=shuffle(g.words.slice())[0];
      return makeVocabQuestion(word,'choice_ko_ru',flagsForKey(Store.itemKey('vocab',word.id)));
    }
    const q=KO.Mist.test(g,avoidLast);
    if(!g.cards)return {...q,...flagsForKey(q.itemKey)};
    return {...q,kind:'guided',qtype:'choice',title:g.title,lessonId:g.lesson,kbPath:g.kbPath,
      answerText:q.options[q.answerIndex]};
  }

  function numberSet(all=false){
    const levels=DATA.listening.sections.find(s=>s.id==='numbers').levels;
    return levels.flatMap((l,i)=>shuffle(l.items.slice()).slice(0,all?l.items.length:2).map(item=>{
      const options=shuffle(item.options.slice());
      const key='digits:'+item.id;
      return {kind:'guided',qtype:'choice',title:l.short,lessonId:i===4?'u5':'u6',itemKey:key,...flagsForKey(key),mistake:{key,kind:'digits',ref:{id:item.id},label:item.heard,short:l.short,kbPath:'numbers/sino'},
        prompt:item.heard,instruction:'Выбери значение',explanation:item.note,
        options,answerText:item.answer,answerIndex:options.indexOf(item.answer),
        audio:{kind:'listening',section:'numbers',id:item.id,text:item.heard}};
    }));
  }

  function formQuestion(v,i,typing){
    const answerText=v.forms[i],key='forms:'+v.ko+':'+i;
    const prompt=v.ko+' · '+v.ru;
    const instruction=DATA.unit147.names[i]+(typing?' · Введи форму по-корейски':' · Выбери форму');
    const q={kind:'guided',qtype:typing?'type_ko':'choice',title:prompt+' · '+DATA.unit147.names[i],prompt,instruction,
      itemKey:key,...flagsForKey(key),lessonId:'u6',answerText,inputLang:'ko',placeholder:'한글',kbPath:'grammar/polite-forms',
      audio:{kind:'speech',text:answerText},explanation:v.ko+' → '+answerText+'. '+(v.ko==='듣다'?'Перед гласной ㄷ меняется на ㄹ. Перед согласной остаётся ㄷ.':DATA.unit147.names[i]+'.'),
      mistake:{key,kind:'forms',ref:{ko:v.ko,i,typing},label:prompt+' · '+DATA.unit147.names[i],short:'Формы глаголов',kbPath:'grammar/polite-forms'}};
    if(!typing){const alt=v.forms.filter((x,j)=>j!==i&&x!==answerText&&(Store.isCovered("u6")||KO.Mist.isStudied(["g_ayo","g_formal_present","g_past","g_past","g_seyo","g_syeosseoyo"][j])));const stem=v.ko.slice(0,-1);const wrong=stem+(i===4?(answerText.endsWith("으세요")?"세요":"으세요"):i===5?(answerText.endsWith("으셨어요")?"셨어요":"으셨어요"):answerText.endsWith("어요")?"아요":"어요");Object.assign(q,buildOptions(answerText,shuffle([...alt,wrong]).slice(0,3)));}
    return q;
  }
  function formIndices(set){
    const sets={present:[0,1],new:[4,5],past:[2,3,5],respect:[4,5],all:[0,1,2,3,4,5],irregular:[0,1,2,3,4,5]};
    const rules=['g_ayo','g_formal_present','g_past','g_past','g_seyo','g_syeosseoyo'];
    return (sets[set]||sets.new).filter(i=>KO.Mist.isStudied(rules[i])||KO.Mist.backup().known.includes('u6'));
  }
  function forms(opts){
    const indices=formIndices(opts.set);
    if(!indices.length)return [];
    const pool=DATA.unit147.verbs.filter(v=>opts.set!=='irregular'||v.ko==='듣다');
    const one=pool.find(v=>v.ko===opts.verb);
    if(one)return indices.map(i=>formQuestion(one,i,opts.typing));
    const list=opts.set==='irregular'?indices.map(i=>[pool[0],i]):
      opts.set==='new'?pool.map(v=>[v,indices[Math.floor(Math.random()*indices.length)]]):
      shuffle(pool).slice(0,10).map((v,n)=>[v,indices[n%indices.length]]);
    return list.map(([v,i])=>formQuestion(v,i,opts.typing));
  }
  const quick={forms:'Формы глаголов',prep:'Всё и сразу',lex:'Слова',rules:'Грамматика',digits:'Числа',sounds:'Чтение'};
  function quickSet(mode){
    const steps=KO.Mist.steps();
    if(mode==='prep')return shuffle(prepTopics().slice()).map(g=>({...guided(g,true),topicKey:g.id}));
    if(mode==='digits')return numberSet().filter(q=>KO.Mist.listenReady(DATA.listening.sections.find(s=>s.id==='numbers').levels.find(l=>l.items.some(x=>x.id===q.mistake.ref.id)).id));
    if(mode==='lex'){
      const words=eligibleWords();
      return (words.length>1?shuffle(words):[]).slice(0,10)
        .map(w=>makeVocabQuestion(w,Math.random()<.5?'choice_ko_ru':'choice_ru_ko',flagsForKey(Store.itemKey('vocab',w.id))));
    }
    if(mode==='rules'){
      const rules=steps.filter(g=>g.pattern);
      if(!rules.length)return [];
      return shuffle(rules).slice(0,10).map(g=>guided(g));
    }
    return buildReadingQuestions(10,{});
  }

  function buildSession(mode, opts = {}) {
    const covered = coveredSet();
    if (!covered.size && !KO.Mist.steps().length && !eligibleWords(opts).length && !quick[mode] && !(mode==='mistakes'&&Store.getMistakes().length)) return null;
    if (opts.lessonId && !covered.has(opts.lessonId) && !KO.Mist.steps().some(g=>g.lesson===opts.lessonId)) return null;

    let questions = [];
    let title = "";
    let subtitle = "";
    let isTest = false;
    let isMistake = false;
    let isDaily = false;

    if(mode==='forms'){
      questions=forms(opts);title=quick.forms;subtitle=opts.typing?'Ввод на корейском':'Выбор формы';
    } else if (quick[mode]) {
      questions=quickSet(mode);
      title=quick[mode];
      subtitle=mode==='prep'?'По одному заданию на каждую пройденную тему грамматики':'Свободная практика';
    } else if (mode === "daily") {
      isDaily = true;
      const extra=Object.keys(Store.raw().items).filter(k=>/^(listening|digits|forms):/.test(k)&&Store.isDue(k)).slice(0,5).map(key=>{
        const a=key.split(':');
        if(a[0]==='listening')return KO.Mist.listenReady(a[1])?KO.Listening.repeatQuestion({levelId:a[1],id:a.slice(2).join(':')}):null;
        if(a[0]==='forms'){const v=DATA.unit147.verbs.find(x=>x.ko===a[1]);return v?formQuestion(v,Number(a[2]),Store.getItem(key)?.lastQtype==='type_ko'):null;}
        if(a[1]==='route')return buildMistakeQuestion({key,kind:'routeNumber',ref:{stepId:a[2],skill:a[3]}});
        return numberSet(true).find(q=>q.itemKey===key);
      }).filter(Boolean).slice(0,3);
      questions = [
        ...extra,
        ...buildVocabQuestions(6, opts),
        ...buildGrammarQuestions(3, opts),
        ...buildReadingQuestions(3, opts, 1)
      ].slice(0,DAILY_TARGET);
      fillDaily(questions, opts, DAILY_TARGET);
      title = `Тренировка дня${lessonSuffix(opts)}`;
      subtitle = opts.lessonId
        ? `Слова, грамматика и чтение: ${Store.lessonLabel(opts.lessonId)}`
        : "Слова, грамматика и чтение по пройденным урокам";
    } else if (mode === "words") {
      questions = buildVocabQuestions(10, opts);
      const topic = opts.topicId ? maps.topicMap[opts.topicId] : null;
      title = topic ? `Слова · ${topic.title}` : `Слова${lessonSuffix(opts)}`;
      subtitle = topic ? "Слова темы: выбор, аудирование, примеры и ввод" : "Узнавание, аудирование и ввод — в случайном порядке";
    } else if (mode === "grammar") {
      questions = buildGrammarQuestions(opts.grammarId ? 3 : 8, opts);
      const grammar = opts.grammarId ? maps.grammarMap[opts.grammarId] : null;
      title = grammar ? `Грамматика · ${grammar.title}` : `Грамматика${lessonSuffix(opts)}`;
      subtitle = grammar ? "Упражнения по правилу" : "Формы, частицы, порядок слов и поиск ошибок";
    } else if (mode === "reading") {
      const perRule = opts.ruleId ? 2 : 2;
      const target = opts.ruleId ? 4 : READING_TARGET;
      questions = buildReadingQuestions(target, opts, perRule);
      const rule = opts.ruleId ? maps.readingMap[opts.ruleId] : null;
      title = rule ? `Чтение · ${rule.title}` : `Чтение${lessonSuffix(opts)}`;
      subtitle = rule ? "Произношение и аудирование" : "Как читается слово и что слышно";
    } else if (mode === "writing") {
      questions = buildWritingQuestions(WRITING_TARGET, opts);
      if((KO.Mist.isStudied("g_seyo")||KO.Mist.isStudied("g_syeosseoyo"))&&(!opts.lessonId||opts.lessonId==='u6')){
        questions.splice(0,2,...forms({set:'respect',typing:true}).slice(0,2));
      }
      title = `Письмо и ввод${lessonSuffix(opts)}`;
      subtitle = "Перевод с клавиатуры, сборка слов и предложений";
    } else if (mode === "test") {
      isTest = false;
      questions = [
        ...buildVocabQuestions(5, opts),
        ...buildGrammarQuestions(3, opts),
        ...buildReadingQuestions(2, opts, 1)
      ];
      fillDaily(questions, opts, TEST_TARGET);
      title = `Смешанная тренировка${lessonSuffix(opts)}`;
      subtitle = "Смешанная тренировка по пройденному с разбором ответов";
    } else if (mode === "mistakes") {
      isMistake = true;
      const list = Store.getMistakes().slice(0, 10);
      for (const m of list) {
        const q = buildMistakeQuestion(m);
        if (q) questions.push(q);
      }
      title = "Работа над ошибками";
      subtitle = "Повторяем то, где были ошибки";
    } else {
      return null;
    }

    questions=questions.filter(q=>!CHOICE_QTYPES.includes(q.qtype)||q.options?.length>=2);
    if (!questions.length) return null;
    questions = shuffle(questions); // порядок вопросов не зависит от порядка due/new и режима

    return {
      id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      mode,
      title,
      subtitle,
      questions,
      index: 0,
      answers: [],
      startedAt: Date.now(),
      finishedAt: null,
      updated: [],
      isTest,
      isMistake,
      isDaily,
      filter: {
        lessonId: opts.lessonId || null,
        topicId: opts.topicId || null,
        grammarId: opts.grammarId || null,
        ruleId: opts.ruleId || null
      }
    };
  }

  // ── Проверка ответа и запись результата ──────────────────────────────────
  function check(question, response) {
    let correct = false;
    let userText = "";

    if (CHOICE_QTYPES.includes(question.qtype)) {
      const idx = response && typeof response.index === "number" ? response.index : -1;
      userText = idx >= 0 && question.options && question.options[idx] !== undefined ? question.options[idx] : "—";
      correct = idx === question.answerIndex;
    } else if (question.qtype === "build" || question.qtype === "syllables" || question.qtype === "transform") {
      const tokens = response && Array.isArray(response.tokens) ? response.tokens : [];
      const join = question.tokenJoin === "" ? "" : " ";
      userText = tokens.join(join);
      correct = tokens.length > 0 && userText === question.answerText;
    } else if (question.qtype === "type_ru" || question.qtype === "type_ko") {
      const raw = response && typeof response.text === "string" ? response.text : "";
      userText = raw.trim();
      const accepted = (question.accepted || [question.answerText]).map(normalizeText);
      correct = raw.trim().length > 0 && accepted.includes(normalizeText(raw));
    }

    return {
      correct,
      userText: userText || "—",
      correctText: question.answerText
    };
  }

  function recordAnswer(session, question, result) {
    Store.recordActivity(result.correct);
    if(question.kind==="guided"&&!question.mistake)return;
    if(question.kind==="grammar"){
      KO.rotation.remember(maps.exerciseMap[question.exerciseId]);
      const legacy=Store.itemKey('grammar',question.grammarId);
      if(!result.correct||(Store.isDue(legacy)||Store.isNew(legacy))&&!session.updated.includes(legacy)){
        Store.recordItem(legacy,result.correct,{lastExerciseId:question.exerciseId});
        session.updated.push(legacy);
      }else Store.rememberItem(legacy,{lastExerciseId:question.exerciseId});
    }
    let extra;
    if (question.kind === "grammar") extra = { lastExerciseId: question.exerciseId };
    else if (question.kind === "reading") {
      const prev = Store.getItem(question.itemKey);
      const recent = [question.exampleIndex, ...((prev && prev.recentExampleIndexes) || [])]
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 4);
      extra = { lastExampleIndex: question.exampleIndex, lastQtype: question.qtype, recentExampleIndexes: recent };
    }
    else if (question.hangulSkill!==undefined) extra={lastVariant:question.variant,lastQtype:question.qtype};
    else if(question.itemKey?.startsWith("forms:"))extra={lastQtype:question.qtype};
    else if (question.kind === "vocab") {
      const current=Store.getItem(question.itemKey);
      const typed=['type_ru','type_ko','syllables'].includes(question.qtype);
      extra={lastQtype:question.qtype,...(result.correct?(typed?{recalled:true}:{recognized:(current?.recognized||0)+1}):{})};
    }
    if (question.itemKey && (!result.correct || (question.srs && !session.updated.includes(question.itemKey)))) {
      Store.recordItem(question.itemKey, result.correct, extra);
      session.updated.push(question.itemKey);
    } else if (extra) {
      Store.rememberItem(question.itemKey, extra);
    }
    if (!question.mistake) return;
    const key = question.mistakeKey || question.mistake.key;
    if (result.correct) {
      Store.resolveMistake(key);
    } else {
      Store.addMistake({ ...question.mistake, key });
    }
  }

  function summarize(session) {
    const total = session.answers.length;
    const correct = session.answers.filter((a) => a.correct).length;
    const wrong = session.answers.filter((a) => !a.correct);
    const durationMs = (session.finishedAt || Date.now()) - session.startedAt;
    return {
      total,
      correct,
      wrong,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
      durationMs
    };
  }

  // ── Информация для карточек режимов ──────────────────────────────────────
  function countState(items, keyFn) {
    let due = 0;
    let fresh = 0;
    let learning = 0;
    let known = 0;
    for (const item of items) {
      const key = keyFn(item);
      const it = Store.getItem(key);
      if (!it) {
        fresh += 1;
        continue;
      }
      if (it.due <= Date.now()) due += 1;
      if (it.box >= Store.BOX_KNOWN) known += 1;
      else learning += 1;
    }
    return { total: items.length, due, fresh, learning, known };
  }

  function modeInfo(mode, opts = {}) {
    const words = eligibleWords(opts);
    const grammar = eligibleGrammar(opts);
    const reading = readingSkills(opts);
    const wStats = countState(words, (w) => Store.itemKey("vocab", w.id));
    const gStats = countState(grammarSkills(opts), g=>g.key);
    const rStats = countState(reading, r=>r.key);
    const mistakes = Store.getMistakes().length;
    const covered = coveredSet();
    const lessonOk = !opts.lessonId || covered.has(opts.lessonId) || KO.Mist.steps().some(g=>g.lesson===opts.lessonId);

    const base = {
      words: {
        title: "Слова",
        ko: "단어",
        desc: "Узнавание, аудирование и ввод перевода — типы вопросов перемешиваются.",
        icon: "cards",
        accent: "coral",
        count: Math.min(10,words.length),
        due: wStats.due,
        fresh: wStats.fresh,
        ready: lessonOk && words.length > 0 && eligibleWords().length>1,
        note: words.length
          ? `В программе: ${words.length} слов · ${words.filter((w) => w.example && w.example.ko && w.example.ru).length} с примерами`
          : "Сначала познакомься со словами в маршруте"
      },
      grammar: {
        title: "Грамматика",
        ko: "문법",
        desc: "Формы, частицы, порядок слов и поиск ошибок.",
        icon: "layers",
        accent: "green",
        count: 8,
        due: gStats.due,
        fresh: gStats.fresh,
        ready: lessonOk && grammar.length > 0,
        note: grammar.length
          ? `В программе: ${grammar.length} правил · ${DATA.grammarExercises.filter((e) => {
              const g = maps.grammarMap[e.grammarId];
              return g && (!g.optional||opts.grammarId===g.id) && KO.Mist.isStudied(g.id) && (!opts.lessonId || g.lesson === opts.lessonId) && (!opts.grammarId || g.id === opts.grammarId);
            }).length} упражнений`
          : "Нет правил в пройденных уроках"
      },
      reading: {
        title: "Чтение",
        ko: "읽기",
        desc: "Как читается слово и что слышно.",
        icon: "ear",
        accent: "ochre",
        count: reading.length ? (opts.ruleId ? 4 : 8) : 0,
        due: rStats.due,
        fresh: rStats.fresh,
        ready: lessonOk && reading.length > 0,
        note: reading.length
          ? `В программе: ${reading.length} правил · ${reading.reduce((n, r) => n + (r.examples ? r.examples.length : 0), 0)} примеров`
          : "Нет правил чтения в пройденных уроках"
      },
      writing: {
        title: "Письмо и ввод",
        ko: "쓰기",
        desc: "Перевод с клавиатуры, сборка слов из слогов и предложений.",
        icon: "pen",
        accent: "ink",
        count: 8,
        due: wStats.due + gStats.due,
        fresh: wStats.fresh + gStats.fresh,
        ready: lessonOk && words.length > 0 && eligibleWords().length>1,
        note: words.length ? "Ввод + сборка" : "Нет материала в пройденных уроках"
      },
      test: {
        title: "Смешанная тренировка",
        ko: "테스트",
        desc: "Смешанная тренировка по пройденному с разбором ответов.",
        icon: "target",
        accent: "gold",
        count: Math.min(10,words.length),
        due: wStats.due + gStats.due + rStats.due,
        fresh: wStats.fresh + gStats.fresh + rStats.fresh,
        ready: lessonOk && words.length + grammar.length + reading.length > 0,
        note: "До 10 заданий · с разбором"
      },
      mistakes: {
        title: "Работа над ошибками",
        ko: "오답",
        desc: "Повторить вопросы, где вы ошиблись.",
        icon: "repeat",
        accent: "rose",
        count: Math.min(10, mistakes),
        due: mistakes,
        fresh: 0,
        ready: mistakes > 0,
        note: mistakes ? `В банке ошибок: ${mistakes}` : "Ошибок пока нет"
      }
    };

    // Дневная тренировка собирается из трёх блоков и не входит в base.
    if (mode === "daily") {
      return {
        title: "Тренировка дня",
        ko: "오늘의 공부",
        desc: "Слова, грамматика и чтение по пройденным урокам — один короткий подход.",
        icon: "sparkles",
        accent: "coral",
        count: buildSession("daily",opts)?.questions.length||0,
        due: wStats.due + gStats.due + rStats.due,
        fresh: wStats.fresh + gStats.fresh + rStats.fresh,
        ready: words.length + grammar.length + reading.length > 0,
        note: "12 заданий · слова + грамматика + чтение"
      };
    }

    const info = base[mode] || null;
    if (!info) return null;
    const actual=buildSession(mode,opts)?.questions.length||0;
    return {...info,count:actual,ready:actual>0};


  }

  KO.Trainer = { prepTopics,formIndices,readingSkills,grammarSkills,grammarSkillKey,translationAccept,eligibleWords,eligibleGrammar,
    buildSession,
    check,
    recordAnswer,
    summarize,
    modeInfo,
    makeVocabQuestion,
    makeGrammarQuestion,
    makeReadingQuestion,
    buildMistakeQuestion,
    WORDS_CYCLE
  };
})();
