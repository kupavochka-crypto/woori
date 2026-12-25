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
        (covered.has(w.lesson) || (KO.Mist.extras() && (w.fromDictionary || w.fromExtra))) &&
        (!opts.lessonId || w.lesson === opts.lessonId) &&
        (!opts.topicId || w.topic === opts.topicId)
    );
  }

  function eligibleGrammar(opts = {}) {
    const covered = coveredSet();
    return DATA.grammar.filter(
      (g) =>
        (!g.optional||opts.grammarId===g.id) && covered.has(g.lesson) &&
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
    const pool = shuffle(DATA.vocab.filter(w => w.id !== word.id && w.ko !== word.ko && w[field] !== word[field] && !aliases(w).some(t => meanings.has(t))));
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
    for (const w of DATA.vocab) {
      if (w.id === word.id) continue;
      if (w.ko.includes(" ")) continue;
      for (const s of splitSyllables(w.ko)) {
        if (!correct.has(s) && !pool.includes(s)) pool.push(s);
      }
    }
    return shuffle(pool).slice(0, count);
  }

  // ── Конструкторы вопросов ────────────────────────────────────────────────
  function makeVocabQuestion(word, qtype, flags) {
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
        accepted: [word.ru, ...(word.accept || [])],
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
    return q;
  }

  function makeGrammarQuestion(exercise, flags) {
    const grammar = maps.grammarMap[exercise.grammarId];
    const itemKey = Store.itemKey("grammar", exercise.grammarId);
    const q = {
      kind: "grammar",
      qtype: exercise.type,
      exerciseId: exercise.id,
      grammarId: exercise.grammarId,
      grammarTitle: grammar.title,
      lessonId: grammar.lesson,
      itemKey,
      srs: !!flags.srs,
      bonus: !!flags.bonus,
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
      const distractors = exercise.options.filter((_, i) => i !== exercise.answer);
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
      const distractors = rule.quizDistractors?.[exampleIndex] || shuffle(rule.examples.filter((_, i) => i !== exampleIndex))
        .slice(0, 3)
        .map((e) => e.read);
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
      const distractors = shuffle(rule.examples.filter((_, i) => i !== exampleIndex))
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
      let allowed = CORE_WORD_TYPES.concat(hasExample ? EXAMPLE_WORD_TYPES : []);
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
    const picked = pickItems(eligibleGrammar(opts), g => Store.itemKey("grammar",g.id), target);
    const queues = picked.map(p=>({p,items:KO.rotation.order(DATA.grammarExercises.filter(e=>e.grammarId===p.item.id))}));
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

  function buildReadingQuestions(target, opts, perRule = 2) {
    const rules = eligibleReading(opts);
    if (!rules.length) return [];
    const picked = pickItems(rules, (r) => Store.itemKey("reading", r.id), rules.length);
    const questions = [];
    const usedExamples = new Set();
    const usedKeys = new Set();

    function takeExample(rule) {
      let candidates = rule.examples
        .map((_, i) => i)
        .filter((i) => !usedExamples.has(`${rule.id}:${i}`));
      if (!candidates.length) return -1;
      const item = Store.getItem(Store.itemKey("reading", rule.id));
      // Не показываем примеры, которые уже были в последних прохождениях этого правила.
      const recent = item
        ? Array.isArray(item.recentExampleIndexes)
          ? item.recentExampleIndexes
          : Number.isInteger(item.lastExampleIndex)
            ? [item.lastExampleIndex]
            : []
        : [];
      if (recent.length) {
        const fresh = candidates.filter((i) => !recent.includes(i));
        if (fresh.length) candidates = fresh;
      }
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    for (const p of picked) {
      if (questions.length >= target) break;
      const rule = p.item;
      const item = Store.getItem(p.key);
      const lastType = item && item.lastQtype;
      const otherType =
        lastType === "read_choice" ? "listen_choice" : lastType === "listen_choice" ? "read_choice" : null;
      let types;
      if (p.srs && perRule >= 2) {
        types = ["read_choice", "listen_choice"];
        if (Math.random() < 0.5) types.reverse();
      } else {
        types = [otherType || (Math.random() < 0.5 ? "read_choice" : "listen_choice")];
      }
      let made = 0;
      const limit = p.srs ? perRule : 1;
      for (const qtype of types) {
        if (questions.length >= target || made >= limit) break;
        const exIndex = takeExample(rule);
        if (exIndex < 0) break;
        const q = makeReadingQuestion(rule, exIndex, qtype, { srs: p.srs, bonus: !p.srs });
        if (usedKeys.has(q.mistake.key)) continue;
        usedKeys.add(q.mistake.key);
        usedExamples.add(`${rule.id}:${exIndex}`);
        questions.push(q);
        made += 1;
      }
    }

    // Добираем закрепление, если до цели ещё далеко.
    let guard = 0;
    while (questions.length < target && guard < 200) {
      guard += 1;
      const rule = rules[Math.floor(Math.random() * rules.length)];
      const ruleItem = Store.getItem(Store.itemKey("reading", rule.id));
      const lastType = ruleItem && ruleItem.lastQtype;
      const qtype =
        lastType === "read_choice" ? "listen_choice" : lastType === "listen_choice" ? "read_choice" : Math.random() < 0.5 ? "read_choice" : "listen_choice";
      const exIndex = takeExample(rule);
      if (exIndex < 0) continue;
      const q = makeReadingQuestion(rule, exIndex, qtype, { srs: false, bonus: true });
      if (usedKeys.has(q.mistake.key)) continue;
      usedKeys.add(q.mistake.key);
      usedExamples.add(`${rule.id}:${exIndex}`);
      questions.push(q);
    }

    return questions;
  }

  function buildWritingQuestions(target, opts = {}) {
    const questions = [];
    const covered = coveredSet();
    const words = eligibleWords(opts);

    // 2 задания на сборку предложений (если они есть среди пройденного).
    const buildExs = DATA.grammarExercises.filter((e) => {
      const g = maps.grammarMap[e.grammarId];
      if (!g || g.optional || !covered.has(g.lesson)) return false;
      if (opts.lessonId && g.lesson !== opts.lessonId) return false;
      return e.type === "build";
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
      questions.push(makeVocabQuestion(p.item, "type_ru", { srs: p.srs, bonus: !p.srs }));
    }

    // Если до цели не хватает — добираем вводом перевода.
    if (questions.length < target) {
      const rest = shuffle(words.filter((w) => !usedWordIds.has(w.id)));
      for (const w of rest) {
        if (questions.length >= target) break;
        usedWordIds.add(w.id);
        const f = flagsForKey(Store.itemKey("vocab", w.id));
        questions.push(makeVocabQuestion(w, "type_ru", f));
      }
    }
    return questions;
  }

  function buildMistakeQuestion(mistake) {
    if (!mistake || !mistake.ref) return null;
    const ref = mistake.ref;
    let q = null;
    if (mistake.kind === "vocab") {
      const word = maps.wordMap[ref.wordId];
      if (!word) return null;
      const flags = flagsForKey(Store.itemKey("vocab", word.id));
      q = makeVocabQuestion(word, ref.qtype || "choice_ko_ru", flags);
    } else if (mistake.kind === "grammar") {
      const ex = maps.exerciseMap[ref.exerciseId];
      if (!ex) return null;
      const flags = flagsForKey(Store.itemKey("grammar", ex.grammarId));
      q = makeGrammarQuestion(ex, flags);
    } else if (mistake.kind === "reading") {
      const rule = maps.readingMap[ref.ruleId];
      if (!rule || !rule.examples[ref.exampleIndex]) return null;
      const flags = flagsForKey(Store.itemKey("reading", rule.id));
      q = makeReadingQuestion(rule, ref.exampleIndex, ref.qtype || "read_choice", flags);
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
      questions.push(makeVocabQuestion(w, "type_ru", f));
    }
    if (questions.length >= target) return;
    const usedEx = new Set(questions.filter((q) => q.kind === "grammar").map((q) => q.exerciseId));
    const extraEx = shuffle(
      DATA.grammarExercises.filter((e) => {
        const g = maps.grammarMap[e.grammarId];
        return g && !g.optional && coveredSet().has(g.lesson) && (!opts.lessonId || g.lesson === opts.lessonId) && !usedEx.has(e.id);
      })
    );
    for (const ex of extraEx) {
      if (questions.length >= target) break;
      const f = flagsForKey(Store.itemKey("grammar", ex.grammarId));
      questions.push(makeGrammarQuestion(ex, f));
    }
  }

  // Разминка: ровно по одному заданию на каждое пройденное правило грамматики.
  function buildReviewQuestions() {
    const points = shuffle(eligibleGrammar({})); // все пройденные темы, без фильтра урока
    const questions = [];
    for (const g of points) {
      const exs = DATA.grammarExercises.filter((e) => e.grammarId === g.id);
      if (!exs.length) continue;
      const item = Store.getItem(Store.itemKey("grammar", g.id));
      let candidates = exs.slice();
      if (candidates.length > 1 && item && item.lastExerciseId) {
        const withoutLast = candidates.filter((e) => e.id !== item.lastExerciseId);
        if (withoutLast.length) candidates = withoutLast;
      }
      const ex = KO.rotation.order(candidates)[0];
      const f = flagsForKey(Store.itemKey("grammar", g.id));
      questions.push(makeGrammarQuestion(ex, f));
    }
    return questions;
  }

  // The full practice covers only learned grammar rules, once per rule.
  function prepTopics(){
    const grammarIds = new Set(DATA.grammar.filter(g=>!g.optional).map(g=>g.id));
    return KO.Mist.steps().filter(g=>grammarIds.has(g.id));
  }

  function guided(g){
    if(g.words){
      const word=shuffle(g.words.slice())[0];
      return makeVocabQuestion(word,'choice_ko_ru',flagsForKey(Store.itemKey('vocab',word.id)));
    }
    const q=KO.Mist.test(g);
    if(!g.cards)return {...q,...flagsForKey(q.itemKey)};
    return {...q,kind:'guided',qtype:'choice',title:g.title,lessonId:g.lesson,kbPath:g.kbPath,
      answerText:q.options[q.answerIndex]};
  }

  function numberSet(){
    const levels=DATA.listening.sections.find(s=>s.id==='numbers').levels;
    return levels.flatMap((l,i)=>shuffle(l.items.slice()).slice(0,2).map(item=>{
      const options=shuffle(item.options.slice());
      return {kind:'guided',qtype:'choice',title:l.short,lessonId:i===4?'u5':'u6',
        prompt:item.heard,instruction:'Выбери значение',explanation:item.note,
        options,answerText:item.answer,answerIndex:options.indexOf(item.answer),
        audio:{kind:'listening',section:'numbers',id:item.id,text:item.heard}};
    }));
  }

  const quick={prep:'Всё и сразу',lex:'Слова',rules:'Грамматика',digits:'Числа',sounds:'Чтение'};
  function quickSet(mode){
    const steps=KO.Mist.steps();
    if(mode==='prep')return prepTopics().map(g=>({...guided(g),topicKey:g.id}));
    if(mode==='digits')return numberSet();
    if(mode==='lex'){
      const words=eligibleWords();
      return shuffle(words.length?words:DATA.vocab.filter(w=>w.lesson==='intro')).slice(0,10)
        .map(w=>makeVocabQuestion(w,Math.random()<.5?'choice_ko_ru':'choice_ru_ko',flagsForKey(Store.itemKey('vocab',w.id))));
    }
    if(mode==='rules'){
      const rules=steps.filter(g=>g.pattern);
      if(!rules.length)return shuffle(DATA.grammarExercises.filter(e=>e.grammarId==='g_greetings'&&e.options&&/^(안녕하세요|안녕히 )/.test(e.audioText))).map(e=>makeGrammarQuestion(e,{}));
      return shuffle(rules).slice(0,10).map(guided);
    }
    const sounds=steps.filter(g=>g.rule||g.lesson==='intro');
    return shuffle(sounds.length?sounds:KO.Mist.first.slice()).slice(0,10).map(guided);
  }

  function buildSession(mode, opts = {}) {
    const covered = coveredSet();
    if (!covered.size && !quick[mode]) return null;
    if (opts.lessonId && !covered.has(opts.lessonId)) return null;

    let questions = [];
    let title = "";
    let subtitle = "";
    let isTest = false;
    let isMistake = false;
    let isDaily = false;

    if (quick[mode]) {
      questions=quickSet(mode);
      title=quick[mode];
      subtitle=mode==='prep'?'По одному заданию на каждую пройденную тему грамматики':'Свободная практика';
    } else if (mode === "daily") {
      isDaily = true;
      questions = [
        ...buildVocabQuestions(6, opts),
        ...buildGrammarQuestions(3, opts),
        ...buildReadingQuestions(3, opts, 1)
      ];
      fillDaily(questions, opts, DAILY_TARGET);
      title = `Тренировка дня${lessonSuffix(opts)}`;
      subtitle = opts.lessonId
        ? `Слова, грамматика и чтение: ${Store.lessonLabel(opts.lessonId)}`
        : "Слова, грамматика и чтение по пройденным урокам";
    } else if (mode === "words") {
      questions = buildVocabQuestions(10, opts);
      const topic = opts.topicId ? maps.topicMap[opts.topicId] : null;
      title = topic ? `Слова · ${topic.title}` : `Слова${lessonSuffix(opts)}`;
      subtitle = topic ? "Слова темы: выбор, аудирование, примеры и ввод" : "Выбор, аудирование, примеры и ввод — в случайном порядке";
    } else if (mode === "review") {
      questions = buildReviewQuestions();
      const points = eligibleGrammar({});
      title = "Разминка · вся грамматика";
      subtitle = `По одному заданию на каждое пройденное правило (${points.length}) — освежить все темы`;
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
      title = `Письмо и ввод${lessonSuffix(opts)}`;
      subtitle = "Перевод с клавиатуры, сборка слов и предложений";
    } else if (mode === "test") {
      isTest = true;
      questions = [
        ...buildVocabQuestions(5, opts),
        ...buildGrammarQuestions(3, opts),
        ...buildReadingQuestions(2, opts, 1)
      ];
      fillDaily(questions, opts, TEST_TARGET);
      title = `Мини-тест${lessonSuffix(opts)}`;
      subtitle = "Смешанные задания по пройденному — как маленький экзамен";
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
      isReview: mode === "review",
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
    if(question.kind==="guided")return;
    if(question.kind==="grammar")KO.rotation.remember(maps.exerciseMap[question.exerciseId]);
    let extra;
    if (question.kind === "grammar") extra = { lastExerciseId: question.exerciseId };
    else if (question.kind === "reading") {
      const prev = Store.getItem(question.itemKey);
      const recent = [question.exampleIndex, ...((prev && prev.recentExampleIndexes) || [])]
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 4);
      extra = { lastExampleIndex: question.exampleIndex, lastQtype: question.qtype, recentExampleIndexes: recent };
    }
    else if (question.kind === "vocab") extra = { lastQtype: question.qtype };
    if (question.srs && !session.updated.includes(question.itemKey)) {
      Store.recordItem(question.itemKey, result.correct, extra);
      session.updated.push(question.itemKey);
    } else if (extra) {
      Store.rememberItem(question.itemKey, extra);
    }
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
    const reading = eligibleReading(opts);
    const wStats = countState(words, (w) => Store.itemKey("vocab", w.id));
    const gStats = countState(grammar, (g) => Store.itemKey("grammar", g.id));
    const rStats = countState(reading, (r) => Store.itemKey("reading", r.id));
    const reviewGrammar = eligibleGrammar({});
    const reviewGStats = countState(reviewGrammar, (g) => Store.itemKey("grammar", g.id));
    const mistakes = Store.getMistakes().length;
    const covered = coveredSet();
    const lessonOk = !opts.lessonId || covered.has(opts.lessonId);

    const base = {
      review: {
        title: "Разминка",
        ko: "준비 운동",
        desc: "По одному заданию на каждое пройденное правило грамматики — быстро освежить все темы перед занятием.",
        icon: "rotate",
        accent: "green",
        count: reviewGrammar.length,
        due: reviewGStats.due,
        fresh: reviewGStats.fresh,
        ready: covered.size > 0 && reviewGrammar.length > 0,
        note: reviewGrammar.length ? `${reviewGrammar.length} правил · все темы` : "Нет пройденной грамматики"
      },
      words: {
        title: "Слова",
        ko: "단어",
        desc: "Выбор, аудирование, примеры и ввод перевода — типы вопросов перемешиваются.",
        icon: "cards",
        accent: "coral",
        count: 10,
        due: wStats.due,
        fresh: wStats.fresh,
        ready: lessonOk && words.length > 0,
        note: words.length
          ? `В программе: ${words.length} слов · ${words.filter((w) => w.example && w.example.ko && w.example.ru).length} с примерами`
          : "Нет слов в пройденных уроках"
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
              return g && (!g.optional||opts.grammarId===g.id) && covered.has(g.lesson) && (!opts.lessonId || g.lesson === opts.lessonId) && (!opts.grammarId || g.id === opts.grammarId);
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
        ready: lessonOk && words.length > 0,
        note: words.length ? "Ввод + сборка" : "Нет материала в пройденных уроках"
      },
      test: {
        title: "Мини-тест",
        ko: "테스트",
        desc: "Смешанные задания по пройденному — как маленький экзамен.",
        icon: "target",
        accent: "gold",
        count: 10,
        due: wStats.due + gStats.due + rStats.due,
        fresh: wStats.fresh + gStats.fresh + rStats.fresh,
        ready: lessonOk && words.length + grammar.length + reading.length > 0,
        note: "10 заданий · с таймером"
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
        count: DAILY_TARGET,
        due: wStats.due + gStats.due + rStats.due,
        fresh: wStats.fresh + gStats.fresh + rStats.fresh,
        ready: covered.size > 0 && words.length + grammar.length + reading.length > 0,
        note: "12 заданий · слова + грамматика + чтение"
      };
    }

    const info = base[mode] || null;
    if (!info) return null;

    // Для теста/письма/грамматики уточним реальное число заданий при нехватке материала.
    if (mode === "review") {
      return { ...info, count: reviewGrammar.length };
    }
    if (mode === "test") {
      return { ...info, count: TEST_TARGET };
    }
    if (mode === "writing") {
      const buildCount = DATA.grammarExercises.filter((e) => {
        const g = maps.grammarMap[e.grammarId];
        return g && (!g.optional||opts.grammarId===g.id) && covered.has(g.lesson) && e.type === "build" && (!opts.lessonId || g.lesson === opts.lessonId);
      }).length;
      return { ...info, count: Math.min(WRITING_TARGET, words.length + Math.min(2, buildCount)) };
    }
    if (mode === "grammar") {
      const exCount = DATA.grammarExercises.filter((e) => {
        const g = maps.grammarMap[e.grammarId];
        return g && (!g.optional||opts.grammarId===g.id) && covered.has(g.lesson) && (!opts.lessonId || g.lesson === opts.lessonId) && (!opts.grammarId || g.id === opts.grammarId);
      }).length;
      return { ...info, count: Math.min(8, exCount) };
    }
    if (mode === "reading") {
      const exCount = reading.reduce((n, r) => n + (r.examples ? r.examples.length : 0), 0);
      const target = opts.ruleId ? 4 : 8;
      return { ...info, count: Math.min(target, exCount) };
    }
    return info;
  }

  KO.Trainer = { prepTopics,
    buildSession,
    check,
    recordAnswer,
    summarize,
    modeInfo,
    buildReviewQuestions,
    makeVocabQuestion,
    makeGrammarQuestion,
    makeReadingQuestion,
    buildMistakeQuestion,
    WORDS_CYCLE
  };
})();
