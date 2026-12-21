/*
 * 한국어 · Мой тренажёр — сборка данных.
 * Источник: «서울대 한국어 1A» (Studentbook 1A block.pdf, стр. 24–146) + конспекты.
 * Файлы data/*.js загружаются по порядку до этого файла.
 */
(function () {
  const course = window.KO_COURSE;
  // Словарь-тетрадь: слова с fromDictionary доступны в тренажёре независимо от уроков.
  const dictionary = window.KO_DICTIONARY || [];
  const dictByKo = new Map();
  for (const d of dictionary) if (d && d.ko) dictByKo.set(d.ko, d);
  const baseVocab = window.KO_VOCAB || [];
  const baseKo = new Set(baseVocab.map((w) => w.ko));
  const wordExamples = window.KO_WORD_EXAMPLES || {};
  const mergedVocab = baseVocab.map((w) => {
    const ex = w.example || wordExamples[w.ko];
    const base = ex && ex.ko && !w.example ? { ...w, example: ex } : w;
    return dictByKo.has(w.ko) ? { ...base, fromDictionary: true } : base;
  });
  let dictIndex = 0;
  for (const d of dictionary) {
    if (!d || !d.ko || baseKo.has(d.ko)) continue;
    dictIndex += 1;
    const entry = {
      id: `d_${String(dictIndex).padStart(3, "0")}`,
      ko: d.ko,
      ru: d.ru,
      pos: d.pos || "существительное",
      topic: d.topic || "basics",
      lesson: "dict",
      mustKnow: true,
      fromDictionary: true,
      note: d.note || ""
    };
    if (d.accept && d.accept.length) entry.accept = d.accept;
    const ex = d.example && d.example.ko ? d.example : wordExamples[d.ko];
    if (ex && ex.ko) entry.example = ex;
    mergedVocab.push(entry);
  }
  // Переводы примеров: сначала из теории (если audioText совпал), потом из example-ru.js / поля exampleRu.
  const exampleRuByKo = new Map();
  for (const g of window.KO_GRAMMAR || []) {
    for (const ex of g.examples || []) {
      if (ex.ko && ex.ru) exampleRuByKo.set(String(ex.ko).replace(/\s+/g, " ").trim(), ex.ru);
    }
  }
  const exerciseRu = window.KO_EXAMPLE_RU || {};
  const grammarMeta = window.KO_GRAMMAR_META || {};
  const grammar = (window.KO_GRAMMAR || []).map((g) => ({
    ...g,
    ...(grammarMeta[g.id] || {}),
    kbPath: g.kbPath || (g.id === "g_greetings" ? "phrases/greetings" : g.id === "g_date" ? "numbers/dates" : `grammar/${g.id}`)
  }));
  const grammarMap = new Map(grammar.map((g) => [g.id, g]));
  const grammarExercises = (window.KO_EXERCISES || []).map((e) => {
    const rule = grammarMap.get(e.grammarId);
    const key = String(e.audioText || "").replace(/\s+/g, " ").trim();
    return {
      ...e,
      exampleRu: e.exampleRu || exampleRuByKo.get(key) || exerciseRu[e.id] || "",
      kbPath: e.kbPath || (rule && rule.kbPath) || `grammar/${e.grammarId}`
    };
  });
  const reading = (window.KO_READING || []).map((r) => ({
    ...r,
    kbPath: r.kbPath || `hangul/reading/${r.id}`
  }));
  const vocab = mergedVocab.map((w) => ({
    ...w,
    kbPath: w.kbPath || `lexicon/${w.topic}`
  }));

  window.KO_DATA = {
    meta: course.meta,
    course: course.course,
    topics: course.topics,
    grammar,
    reading,
    vocab,
    grammarExercises,
    listening: window.KO_LISTENING,
    woori: window.KO_WOORI,
    kbExtra: window.KO_KB_EXTRA,
    dictionaryMeta: window.KO_DICTIONARY_META || null,
    dictionaryOverlap: Array.from(dictByKo.keys()).filter((ko) => baseKo.has(ko))
  };
})();
