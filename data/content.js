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
  const mergedVocab = baseVocab.map((w) => (dictByKo.has(w.ko) ? { ...w, fromDictionary: true } : w));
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
    if (d.example && d.example.ko) entry.example = d.example;
    mergedVocab.push(entry);
  }
  window.KO_DATA = {
    meta: course.meta,
    course: course.course,
    topics: course.topics,
    grammar: window.KO_GRAMMAR,
    reading: window.KO_READING,
    vocab: mergedVocab,
    grammarExercises: window.KO_EXERCISES,
    listening: window.KO_LISTENING,
    woori: window.KO_WOORI,
    kbExtra: window.KO_KB_EXTRA,
    dictionaryMeta: window.KO_DICTIONARY_META || null,
    dictionaryOverlap: Array.from(dictByKo.keys()).filter((ko) => baseKo.has(ko))
  };
})();
