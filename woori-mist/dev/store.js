/* 한국어 · Мой тренажёр — хранилище прогресса, интервальные повторения, статистика. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const STORAGE_KEY = "woori-mist-progress-v1";
  const DAY = 24 * 60 * 60 * 1000;
  const MINUTE = 60 * 1000;

  // Интервалы по «коробкам»: после 1-го верного ответа — 1 день, потом 3, 7, 14, 30, 60.
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
  const BOX_KNOWN = 3; // 3-я коробка = интервал 7 дней
  const DEFAULT_GOAL = 12;

  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const lessonMap = byId(DATA.course.lessons);
  const topicMap = byId(DATA.topics);
  const grammarMap = byId(DATA.grammar);
  const readingMap = byId(DATA.reading);
  const wordMap = byId(DATA.vocab);
  const exerciseMap = byId(DATA.grammarExercises);

  function localDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function dateFromKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function defaultCoveredLessons() {
    return DATA.course.lessons.filter((l) => l.covered).map((l) => l.id);
  }

  function freshProgress() {
    return {
      version: 1,
      coveredLessons: [],
      items: {},
      mistakes: {},
      activity: {},
      listening: {},
      dailyGoal: DEFAULT_GOAL,
      sessions: 0,
      journey: {},
      xp: 0,
      woori: {
        themeId: "bts",
        colorTheme: "system",
        greetingId: null,
        greetingVariant: 0,
        missionIndex: null
      },
      createdAt: Date.now()
    };
  }

  function isPlainObject(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function sanitize(raw) {
    const p = freshProgress();
    if (!isPlainObject(raw)) return p;
    if (Array.isArray(raw.coveredLessons)) {
      const valid = raw.coveredLessons.filter((id) => lessonMap[id]);
      p.coveredLessons = [...new Set(valid)];
    }
    if (isPlainObject(raw.journey)) p.journey=Object.fromEntries(Object.entries(raw.journey).filter(([date,id])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isInteger(id)&&id>=0&&id<9));
    if (isPlainObject(raw.items)) p.items = raw.items;
    if (isPlainObject(raw.mistakes)) p.mistakes = raw.mistakes;
    if (isPlainObject(raw.activity)) p.activity = raw.activity;
    if (isPlainObject(raw.listening)) p.listening = raw.listening;
    if (Number.isFinite(raw.dailyGoal)) p.dailyGoal = Math.min(100, Math.max(5, Math.round(raw.dailyGoal)));
    if (Number.isFinite(raw.sessions)) p.sessions = Math.max(0, Math.round(raw.sessions));
    if (Number.isFinite(raw.xp)) p.xp = Math.max(0, Math.round(raw.xp));
    if (isPlainObject(raw.woori)) {
      const w = raw.woori;
      p.woori = {
        ...p.woori,
        themeId: w.themeId === "stray-kids" ? "stray-kids" : "bts",
        colorTheme: ["light", "dark", "system"].includes(w.colorTheme) ? w.colorTheme : "system",
        greetingId: typeof w.greetingId === "string" ? w.greetingId : null,
        greetingVariant: Number.isFinite(w.greetingVariant) ? Math.max(0, Math.round(w.greetingVariant)) : 0,
        missionIndex: Number.isFinite(w.missionIndex) ? Math.max(0, Math.round(w.missionIndex)) : null
      };
    }
    if (Number.isFinite(raw.createdAt)) p.createdAt = raw.createdAt;
    return p;
  }

  let persistent = true;
  let progress = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitize(JSON.parse(raw));
    } catch (e) {
      persistent = false;
    }
    return freshProgress();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      persistent = true;
    } catch (e) {
      persistent = false;
    }
  }

  function now() {
    return Date.now();
  }

  // ── Доступ к данным ──────────────────────────────────────────────────────
  function coveredSet() {
    return new Set(progress.coveredLessons);
  }

  function isCovered(lessonId) {
    return progress.coveredLessons.includes(lessonId);
  }

  function setCovered(lessonId, covered) {
    if (!lessonMap[lessonId]) return;
    const set = new Set(progress.coveredLessons);
    if (covered) set.add(lessonId);
    else set.delete(lessonId);
    // Сохраняем порядок уроков, а не порядок кликов.
    progress.coveredLessons = DATA.course.lessons.map((l) => l.id).filter((id) => set.has(id));
    save();
  }

  function itemKey(kind, id) {
    return `${kind}:${id}`;
  }

  function lessonLabel(lessonId) {
    const l = lessonMap[lessonId];
    if (!l) return "Урок";
    return l.kind === "intro" ? "Хангыль" : `Урок ${l.number}`;
  }

  function getItem(key) {
    return progress.items[key] || null;
  }

  function isDue(key) {
    const it = progress.items[key];
    return !!it && it.due <= now();
  }

  function isNew(key) {
    return !progress.items[key];
  }

  function status(key) {
    const it = progress.items[key];
    if (!it) return "new";
    return it.box >= BOX_KNOWN ? "known" : "learning";
  }

  // ── Запись результатов ───────────────────────────────────────────────────
  // Обновить «последний показанный» вариант (тип вопроса, упражнение, пример),
  // не меняя расписание SRS. Нужно, чтобы бонусные/повторные вопросы тоже не повторялись подряд.
  function rememberItem(key, extra) {
    if (!key || !extra || typeof extra !== "object" || !progress.items[key]) return;
    progress.items[key] = { ...progress.items[key], ...extra };
    save();
  }

  function migrateHangulCoverage(mapping,oldHg,version){
    if(version===2)return;
    let changed=false;
    for(const [id,groups] of Object.entries(mapping||{}))for(const [i,targets] of Object.entries(groups)){
      const key='hangul:'+id+':'+i,record=progress.items[key];
      if(record){
        const archive='legacyHangul:'+id+':'+i;
        if(!progress.items[archive])progress.items[archive]={...record};
        const turns=oldHg?.[id]?.turns?.[i];
        const variant=Number.isInteger(record.lastVariant)?record.lastVariant:Number.isInteger(turns)&&turns>0?(turns-1)%targets.length:undefined;
        const dest=Number.isInteger(variant)?'hangul:'+id+':'+targets[variant%targets.length]:null;
        if(dest!==key){delete progress.items[key];if(dest&&!progress.items[dest])progress.items[dest]={...record,lastVariant:0};}
        else progress.items[key]={...record,lastVariant:0};
        changed=true;
      }
      const m=progress.mistakes[key];
      if(m?.kind==='hangul'&&Number.isInteger(m.ref?.variant)){
        const skill=targets[m.ref.variant%targets.length],dest='hangul:'+id+':'+skill;
        const previous=progress.mistakes[dest];
        if(dest!==key){delete progress.mistakes[key];progress.mistakes[dest]={...m,key:dest,ref:{...m.ref,skill,variant:0},wrong:(m.wrong||0)+(previous?.wrong||0)};}
        else progress.mistakes[key]={...m,ref:{...m.ref,variant:0}};
        changed=true;
      }
    }
    if(changed)save();
  }
  function introduceWord(id){
    const key=itemKey('vocab',id);
    if(!wordMap[id]||progress.items[key])return;
    progress.items[key]={introduced:true,box:0,due:0,seen:0,correct:0,wrong:0};
    save();
  }
  function recordItem(key, correct, extra) {
    const prev = progress.items[key] || {
      box: 0,
      due: 0,
      seen: 0,
      correct: 0,
      wrong: 0
    };
    const ts = now();
    let box;
    let due;
    if (correct) {
      box = Math.min((prev.seen > 0 ? prev.box : 0) + 1, INTERVALS.length - 1);
      due = ts + INTERVALS[box] * DAY;
    } else {
      box = 0;
      due = ts + 10 * MINUTE; // ошибка возвращается в повторение через 10 минут
    }
    progress.items[key] = {
      ...prev,
      box,
      due,
      seen: prev.seen + 1,
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
      lastResult: correct ? "correct" : "wrong",
      lastSeen: ts,
      ...(extra && typeof extra === "object" ? extra : {})
    };
    save();
  }

  function recordActivity(correct, dailyCard=false) {
    const key = localDateKey();
    const prev = progress.activity[key] || { answers: 0, correct: 0 };
    const next = {
      answers: prev.answers + 1,
      correct: prev.correct + (correct ? 1 : 0)
    };
    progress.activity[key] = next;
    // Опыт/HP в стиле Woori: +3 за верный ответ, +1 за попытку, +10 за выполнение цели дня.
    let gained = dailyCard ? 20 : correct ? 3 : 1;
    next.goalAwarded=prev.goalAwarded??(prev.answers>=progress.dailyGoal);
    if (!next.goalAwarded && next.answers >= progress.dailyGoal){gained+=10;next.goalAwarded=true;}
    progress.xp = Math.max(0, (progress.xp || 0) + gained);
    save();
  }

  function wooriState() {
    return {
      xp: progress.xp || 0,
      ...progress.woori
    };
  }

  function setWoori(patch) {
    if (!isPlainObject(patch)) return wooriState();
    progress.woori = { ...progress.woori, ...patch };
    save();
    return progress.woori;
  }

  function incrementSessions() {
    progress.sessions += 1;
    save();
  }

  function addMistake(mistake) {
    if (!mistake || !mistake.key) return;
    const prev = progress.mistakes[mistake.key];
    progress.mistakes[mistake.key] = {
      ...mistake,
      wrong: (prev?.wrong || 0) + 1,
      createdAt: prev?.createdAt || now(),
      lastWrongAt: now()
    };
    save();
  }

  function resolveMistake(key) {
    if (progress.mistakes[key]) {
      delete progress.mistakes[key];
      save();
    }
  }

  function clearMistakes() {
    progress.mistakes = {};
    save();
  }

  function getMistakes() {
    return Object.values(progress.mistakes).sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
  }

  function setDailyGoal(n) {
    const value = Number(n);
    if (!Number.isFinite(value)) return;
    progress.dailyGoal = Math.min(100, Math.max(5, Math.round(value)));
    save();
  }

  // ── Статистика ───────────────────────────────────────────────────────────
  function kindStats(items, keyFn) {
    const covered = coveredSet();
    const out = {
      total: items.length,
      eligible: 0,
      new: 0,
      learning: 0,
      known: 0,
      due: 0,
      correct: 0,
      wrong: 0
    };
    for (const item of items) {
      const key = keyFn(item);
      const lessonId = item.lesson;
      if(key.startsWith("vocab:")?!KO.Mist?.wordEligible(item):!key.startsWith("hangul:")&&!covered.has(lessonId)&&!KO.Mist?.isStudied(item.id))continue;
      out.eligible += 1;
      const it = progress.items[key];
      if (!it) {
        out.new += 1;
        continue;
      }
      out.correct += it.correct || 0;
      out.wrong += it.wrong || 0;
      if (it.due <= now()) out.due += 1;
      if (it.box >= BOX_KNOWN) out.known += 1;
      else out.learning += 1;
    }
    out.fresh = out.new;
    return out;
  }

  function computeStreak() {
    let cursor = new Date();
    let key = localDateKey(cursor);
    if (!progress.activity[key]?.answers && progress.journey?.[key]==null) {
      cursor.setDate(cursor.getDate() - 1);
      key = localDateKey(cursor);
    }
    let streak = 0;
    for (let i = 0; i < 366; i++) {
      const a = progress.activity[key];
      if (a?.answers > 0 || progress.journey?.[key]!=null) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
        key = localDateKey(cursor);
      } else {
        break;
      }
    }
    return streak;
  }

  function activityDays(n = 14) {
    const days = [];
    const formatter = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = localDateKey(d);
      const a = progress.activity[key] || { answers: 0, correct: 0 };
      days.push({
        key,
        label: formatter.format(d).replace(".", ""),
        day: d.getDate(),
        answers: a.answers,
        correct: a.correct,
        isToday: i === 0
      });
    }
    return days;
  }

  // ── Аудирование ──────────────────────────────────────────────────────────
  function listeningLevelTotal(level) {
    if (!level) return 0;
    if (level.kind === "words") return (level.wordIds || []).length;
    if (level.kind === "phrases" || level.kind === "numbers") return (level.items || []).length;
    if (level.kind === "dialogues") return (level.dialogues || []).reduce((n, d) => n + (d.questions || []).length, 0);
    return 0;
  }

  function listeningStats() {
    const source = DATA.listening;
    if (!source || !Array.isArray(source.sections)) {
      return { sections: [], totalLevels: 0, doneLevels: 0, attempts: 0 };
    }
    const sections = source.sections.map((sec) => {
      const levels = (sec.levels || []).map((level) => {
        const rec = progress.listening[level.id] || null;
        const total = listeningLevelTotal(level);
        const best = rec ? Math.max(0, Math.min(total, rec.best || 0)) : 0;
        return {
          id: level.id,
          title: level.title,
          short: level.short || "",
          description: level.description || "",
          kind: level.kind,
          total,
          attempts: rec ? rec.attempts || 0 : 0,
          best,
          pct: total ? Math.round((best / total) * 100) : 0,
          done: !!(rec && rec.done),
          legacy: !!(rec?.done&&level.revision&&(rec.revision||1)<level.revision),
          lastAt: rec ? rec.lastAt || 0 : 0
        };
      });
      return {
        id: sec.id,
        title: sec.title,
        ko: sec.ko || "",
        icon: sec.icon || "ear",
        accent: sec.accent || "green",
        description: sec.description || "",
        levels,
        totalLevels: levels.length,
        doneLevels: levels.filter((l) => l.done).length,
        attempts: levels.reduce((n, l) => n + l.attempts, 0)
      };
    });
    const all = sections.flatMap((s) => s.levels);
    return {
      sections,
      totalLevels: all.length,
      doneLevels: all.filter((l) => l.done).length,
      attempts: all.reduce((n, l) => n + l.attempts, 0)
    };
  }

  function recordListeningResult(levelId, sectionId, correct, total, durationMs) {
    if (!levelId || !Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return null;
    KO.Mist.reward(correct===total);
    const pct = Math.round((correct / total) * 100);
    const prev = progress.listening[levelId] || { attempts: 0, best: 0, total: 0, done: false };
    const level=DATA.listening.sections.flatMap(s=>s.levels).find(l=>l.id===levelId);const threshold=/^numbers-[12]$/.test(levelId)?100:75;
    progress.listening[levelId] = {
      section: sectionId || prev.section || "",
      attempts: (prev.attempts || 0) + 1,
      best: Math.max(prev.best || 0, correct),
      lastCorrect: correct,
      lastPct: pct,
      total,
      done: !!prev.done || pct >= threshold,
      revision:pct>=threshold?(level?.revision||1):(prev.revision||1),
      lastAt: now(),
      lastDurationMs: Number.isFinite(durationMs) ? durationMs : 0
    };
    progress.sessions = (progress.sessions || 0) + 1;
    if (pct >= threshold) progress.xp = Math.max(0, (progress.xp || 0) + 10);
    save();
    return progress.listening[levelId];
  }

  function stats() {
    const covered = coveredSet();
    const vocab = kindStats(DATA.vocab, (w) => itemKey("vocab", w.id));
    const grammar = kindStats(KO.Trainer.grammarSkills(),(g)=>g.key);
    const reading = kindStats(KO.Trainer.readingSkills().map(r=>({...r,id:r.id})), r=>r.key);
    const extraDue=Object.entries(progress.items).filter(([k,v])=>/^(forms|digits|listening):/.test(k)&&v.due<=now()).length;

    let totalAnswers = 0;
    let correctAnswers = 0;
    for (const a of Object.values(progress.activity)) {
      totalAnswers += a.answers || 0;
      correctAnswers += a.correct || 0;
    }
    const today = progress.activity[localDateKey()] || { answers: 0, correct: 0 };

    const topics = DATA.topics.map((topic) => {
      const words = DATA.vocab.filter((w) => w.topic === topic.id);
      const eligible = words.filter((w) => KO.Mist.wordEligible(w));
      let known = 0;
      let learning = 0;
      let due = 0;
      for (const w of eligible) {
        const it = progress.items[itemKey("vocab", w.id)];
        if (!it) continue;
        if (it.box >= BOX_KNOWN) known += 1;
        else learning += 1;
        if (it.due <= now()) due += 1;
      }
      return {
        ...topic,
        total: words.length,
        eligible: eligible.length,
        known,
        learning,
        fresh: eligible.length - known - learning,
        due,
        covered: eligible.length > 0
      };
    });

    const lessons = DATA.course.lessons.map((lesson) => {
      const g = DATA.grammar.filter((x) => !x.optional && x.lesson === lesson.id);
      const r = DATA.reading.filter((x) => !x.optional && x.lesson === lesson.id);
      const w = DATA.vocab.filter((x) => !x.optional && x.lesson === lesson.id);
      let knownWords = 0;
      for (const word of w) {
        if (status(itemKey("vocab", word.id)) === "known") knownWords += 1;
      }
      return {
        ...lesson,
        isCovered: covered.has(lesson.id),
        grammarCount: g.length,
        readingCount: r.length,
        vocabCount: w.length,
        knownWords
      };
    });

    const mistakes = getMistakes();

    return {
      covered: [...progress.coveredLessons],
      coveredCount: progress.coveredLessons.length,
      totalLessons: DATA.course.lessons.length,
      vocab,
      grammar,
      reading,
      totalAnswers,
      correctAnswers,
      accuracy: totalAnswers ? Math.round((correctAnswers / totalAnswers) * 100) : 0,
      today: { answers: today.answers || 0, correct: today.correct || 0, goal: progress.dailyGoal },
      dailyGoal: progress.dailyGoal,
      dailyDone: today.answers || 0,
      dailyPct: Math.min(100, Math.round(((today.answers || 0) / progress.dailyGoal) * 100)),
      wordsRecalled:DATA.vocab.filter(w=>{const it=progress.items[itemKey('vocab',w.id)];return it?.recalled||it?.recognized>=2||(it?.recognized===undefined&&it?.correct>0)}).length,
      streak: computeStreak(),
      sessions: progress.sessions,
      mistakes,
      mistakesCount: mistakes.length,
      topics,
      lessons,
      days: activityDays(14),
      dueTotal: vocab.due + grammar.due + reading.due + extraDue,
      newTotal: vocab.new + grammar.new + reading.new,
      listening: listeningStats()
    };
  }

  function progressFor(key) {
    const it = progress.items[key];
    if (!it) return { status: "new", box: 0, due: 0, correct: 0, wrong: 0, seen: 0 };
    return {
      status: it.box >= BOX_KNOWN ? "known" : "learning",
      box: it.box,
      due: it.due,
      correct: it.correct || 0,
      wrong: it.wrong || 0,
      seen: it.seen || 0,
      lastResult: it.lastResult
    };
  }

  // ── Экспорт / импорт / сброс ─────────────────────────────────────────────
  function exportData() {
    return JSON.stringify({...progress,mist:KO.Mist.backup()}, null, 2);
  }

  function importData(text) {
    try {
      const raw = JSON.parse(text);
      if (!isPlainObject(raw)) return { ok: false, error: "Файл не похож на прогресс тренажёра." };
      if (raw.items && typeof raw.items !== "object") return { ok: false, error: "Повреждены данные повторений." };
      progress = sanitize(raw);
      KO.Mist.restore(raw.mist,progress.coveredLessons);
      save();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: "Не удалось прочитать JSON." };
    }
  }

  function reset() {
    progress = freshProgress();
    save();
  }

  KO.Store = {
    DATA,
    STORAGE_KEY,
    journey:()=>({...progress.journey}),
    claimCard(date,id,assisted=false){
      if(date!==localDateKey()||Object.hasOwn(progress.journey,date))return false;
      progress.journey[date]=id;
      if(assisted){progress.xp=(progress.xp||0)+20;save();}else recordActivity(true,true);
      return true;
    },
    DAY,
    INTERVALS,
    BOX_KNOWN,
    localDateKey,
    dateFromKey,
    coveredSet,
    isCovered,
    setCovered,
    itemKey,
    lessonLabel,
    getItem,
    rememberItem,
    isDue,
    isNew,
    status,
    recordItem,
    introduceWord,
    migrateHangulCoverage,
    recordActivity,
    incrementSessions,
    wooriState,
    setWoori,
    listeningStats,
    recordListeningResult,
    addMistake,
    resolveMistake,
    clearMistakes,
    getMistakes,
    setDailyGoal,
    stats,
    progressFor,
    exportData,
    importData,
    reset,
    getMistakesRaw: () => progress.mistakes,
    isPersistent: () => persistent,
    raw: () => progress,
    // Справочники
    maps: { lessonMap, topicMap, grammarMap, readingMap, wordMap, exerciseMap }
  };
})();
