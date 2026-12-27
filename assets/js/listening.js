/* 한국어 · Мой тренажёр — раздел «Аудирование»: страницы, уровни, сессии, плеер. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const UI = KO.UI;
  const { icon, esc, plural, formatDuration, shuffle, audioUrl, audioButton } = UI;

  const L = (DATA && DATA.listening) || { sections: [] };
  const SECTIONS = Array.isArray(L.sections) ? L.sections : [];
  // Куда ведёт «Статья в справочнике» из аудирования.
  // KO.KB подключается позже (kb.js загружается после listening.js), поэтому берём его в момент вызова.
  const LEVEL_KB_PATH = {
    "phrases-1": "phrases/intro",
    "phrases-2": "grammar/g_ayo",
    "phrases-3": "grammar/g_past",
    "phrases-4": "grammar/g_past",
    "numbers-1": "numbers/native",
    "numbers-2": "numbers/sino",
    "numbers-3": "numbers/tens",
    "numbers-4": "numbers/big",
    "numbers-5": "numbers/time",
    "numbers-6": "numbers/native",
    "dialogues-1": "phrases/intro",
    "dialogues-2": "grammar/g_egayo",
    "dialogues-3": "grammar/g_past",
    "dialogues-4": "phrases/cafe"
  };

  function levelKbPath(level) {
    return (level && (level.kbPath || LEVEL_KB_PATH[level.id])) || "";
  }

  function kbLinkHtml(path) {
    if (!path) return "";
    const kb = window.KO && window.KO.KB;
    const title = kb && typeof kb.title === "function" ? kb.title(path) : "";
    const text = title ? `Статья «${title}» в справочнике` : "Статья в справочнике";
    return `<a class="fb-kb__link" href="#/kb/${esc(path)}" target="_blank" rel="noopener">${icon("book", 14)} ${esc(text)} ${icon("arrowRight", 12)}</a>`;
  }

  const SECTION_HEADING = {
    words: "Слова на слух",
    phrases: "Фразы на слух",
    numbers: "Числа на слух",
    dialogues: "Диалоги на слух"
  };

  const KIND_LABEL = {
    words: "Слова",
    phrases: "Фразы",
    numbers: "Числа",
    dialogues: "Диалоги"
  };

  const S = {
    session: null,
    slow: false
  };

  let layer = null;
  let audioEl = null;
  let audioTimer = null;
  let playToken = 0;

  // ── Вспомогательные ──────────────────────────────────────────────────────
  function sectionById(id) {
    return SECTIONS.find((s) => s.id === id) || null;
  }

  function findLevel(levelId) {
    for (const section of SECTIONS) {
      for (const level of section.levels || []) {
        if (level.id === levelId) return { section, level };
      }
    }
    return null;
  }

  function levelTotal(level) {
    if (!level) return 0;
    if (level.kind === "words") return (level.wordIds || []).length;
    if (level.kind === "phrases" || level.kind === "numbers") return (level.items || []).length;
    if (level.kind === "dialogues") return (level.dialogues || []).reduce((n, d) => n + (d.questions || []).length, 0);
    return 0;
  }

  function levelCountLabel(level) {
    if (level.kind === "dialogues") {
      const q = levelTotal(level);
      return `${(level.dialogues || []).length} ${plural((level.dialogues || []).length, ["диалог", "диалога", "диалогов"])} · ${q} ${plural(q, ["вопрос", "вопроса", "вопросов"])}`;
    }
    const n = levelTotal(level);
    return `${n} ${plural(n, ["вопрос", "вопроса", "вопросов"])}`;
  }

  function statsMaps() {
    const stats = Store.listeningStats();
    const sections = Object.fromEntries(stats.sections.map((s) => [s.id, s]));
    const levels = {};
    for (const sec of stats.sections) for (const lv of sec.levels) levels[lv.id] = lv;
    return { stats, sections, levels };
  }

  function dispatchRefresh() {
    try {
      document.dispatchEvent(new CustomEvent("ko:refresh"));
    } catch (e) {
      /* ignore */
    }
  }

  function pageHead({ eyebrow, title, lead, aside = "" }) {
    return `<header class="page-head">
      <div class="page-head__text">
        <div class="eyebrow">${esc(eyebrow)}</div>
        <h1>${esc(title)}</h1>
        <p class="page-lead">${esc(lead)}</p>
      </div>
      ${aside ? `<div class="page-head__aside">${aside}</div>` : ""}
    </header>`;
  }

  // ── Страницы раздела ─────────────────────────────────────────────────────
  function landingPage() {
    const { stats } = statsMaps();
    const totalQuestions = SECTIONS.reduce((n, sec) => n + (sec.levels || []).reduce((m, lv) => m + levelTotal(lv), 0), 0);
    const cards = SECTIONS.map((sec) => {
      const ss = stats.sections.find((x) => x.id === sec.id) || { levels: [], doneLevels: 0, totalLevels: (sec.levels || []).length, attempts: 0 };
      const levels = ss.levels.length || (sec.levels || []).length;
      const qCount = (sec.levels || []).reduce((n, lv) => n + levelTotal(lv), 0);
      const done = ss.doneLevels || 0;
      const pct = levels ? Math.round((done / levels) * 100) : 0;
      const attempted = ss.levels.filter((l) => l.attempts > 0);
      const bestAvg = attempted.length ? Math.round(attempted.reduce((n, l) => n + l.pct, 0) / attempted.length) : null;
      const isNumbers = sec.id === "numbers";
      return `<article class="listen-card listen-card--${esc(sec.accent || "green")}">
        <div class="listen-card__top">
          <span class="listen-card__icon">${icon(sec.icon || "ear", 26)}</span>
          <span class="listen-card__ko">${esc(sec.ko || "")}</span>
        </div>
        <h2>${esc(sec.title)}</h2>
        <p class="listen-card__desc">${esc(sec.description || "")}</p>
        <div class="listen-card__meta">
          <span class="meta-pill">${icon("layers", 12)} ${levels} ${plural(levels, ["уровень", "уровня", "уровней"])}</span>
          <span class="meta-pill">${icon("list", 12)} ${qCount} ${plural(qCount, ["вопрос", "вопроса", "вопросов"])}</span>
          ${isNumbers ? `<span class="meta-pill meta-pill--due">${icon("star", 12)} отдельный раздел</span>` : ""}
        </div>
        <div class="listen-card__progress">
          <div class="mini-bar"><span style="width:${pct}%"></span></div>
          <div class="listen-card__progress-label">
            <span>${done} из ${levels} ${plural(levels, ["уровня", "уровней", "уровней"])} пройдено</span>
            ${bestAvg != null ? `<span>лучший ${bestAvg}%</span>` : `<span>ещё не начато</span>`}
          </div>
        </div>
        <div class="listen-card__foot">
          <a class="btn btn--primary btn--sm" href="#/listening/${esc(sec.id)}">${icon("play", 14)} ${done ? "Продолжить" : "Открыть"}</a>
          <span class="listen-card__hint">${esc((sec.levels || []).map((l) => l.short || "").filter(Boolean).join(" · "))}</span>
        </div>
      </article>`;
    }).join("");

    return `<div class="listen-page">
      ${pageHead({
        eyebrow: "Аудирование · 듣기",
        title: "Слушаем корейский",
        lead: L.meta?.description || "Слушаем слова, фразы, числа и небольшие диалоги — с уровнями сложности, переслушиванием и разбором.",
        aside: `<div class="head-stat"><span class="head-stat__num">${stats.totalLevels}</span><span>уровней<br>всего</span></div><div class="head-stat"><span class="head-stat__num">${stats.doneLevels}</span><span>пройдено<br>уровней</span></div><div class="head-stat"><span class="head-stat__num">${totalQuestions}</span><span>заданий<br>в разделе</span></div>`
      })}
      <div class="listen-grid">${cards}</div>
      <section class="panel listen-how">
        <div class="panel__head"><div><div class="eyebrow">Как это устроено</div><h2>Слушаем → отвечаем → проверяем</h2></div></div>
        <div class="listen-how__steps">
          <div class="listen-how__step"><span class="listen-how__icon">${icon("ear", 22)}</span><div><b>1. Слушайте</b><p>Каждый вопрос озвучен. Можно переслушать сколько угодно и включить замедление 0.8×.</p></div></div>
          <div class="listen-how__step"><span class="listen-how__icon">${icon("list", 22)}</span><div><b>2. Отвечайте</b><p>Слова — перевод или корейское написание, фразы — перевод, числа — цифры, цены, даты и время.</p></div></div>
          <div class="listen-how__step"><span class="listen-how__icon">${icon("checkCircle", 22)}</span><div><b>3. Проверяйте</b><p>После ответа — правильный вариант, перевод и подсказка. В диалогах текст открывается после проверки.</p></div></div>
        </div>
        <div class="panel__note">${icon("info", 14)} Лучший результат каждого уровня сохраняется, а ответы учитываются в цели дня и серии. Уровни открыты все — можно идти по порядку или выбрать тот, что нужнее.</div>
      </section>
    </div>`;
  }

  function sectionPage(sectionId) {
    const sec = sectionById(sectionId);
    if (!sec) return landingPage();
    const { stats, sections, levels } = statsMaps();
    const ss = sections[sec.id] || { levels: [], doneLevels: 0, totalLevels: (sec.levels || []).length };
    const tabs = SECTIONS.map((s) => {
      const st = sections[s.id];
      return `<a class="subnav__item ${s.id === sec.id ? "is-active" : ""}" href="#/listening/${esc(s.id)}">${icon(s.icon || "ear", 16)} ${esc(s.title)}<span class="subnav__ko">${st ? `${st.doneLevels}/${st.totalLevels}` : ""}</span></a>`;
    }).join("");
    const rows = (sec.levels || []).map((level, i) => {
      const lv = levels[level.id] || { attempts: 0, best: 0, total: levelTotal(level), pct: 0, done: false };
      const done = lv.done;
      const badge = lv.attempts
        ? done
          ? `<span class="badge badge--known"><span class="badge__dot"></span>Пройдено</span>`
          : `<span class="badge badge--learning"><span class="badge__dot"></span>В процессе</span>`
        : `<span class="badge badge--new"><span class="badge__dot"></span>Не начато</span>`;
      const dialogueTags = level.kind === "dialogues"
        ? `<div class="listen-level__tags">${(level.dialogues || []).map((d) => `<span class="chip chip--rule">${icon("chat", 12)} ${esc(d.title)}</span>`).join("")}</div>`
        : "";
      const btnLabel = lv.attempts ? (done ? "Повторить" : "Продолжить") : "Начать";
      return `<article class="listen-level ${done ? "is-done" : ""}" data-level="${esc(level.id)}">
        <div class="listen-level__num">${String(i + 1).padStart(2, "0")}</div>
        <div class="listen-level__main">
          <div class="listen-level__head">
            <h3>${esc(level.title)}</h3>
            ${badge}
          </div>
          <p class="listen-level__desc">${esc(level.description || "")}</p>
          <div class="listen-level__meta">
            <span>${icon("list", 14)} ${esc(levelCountLabel(level))}</span>
            ${lv.attempts ? `<span class="listen-level__best">${icon("star", 13)} Лучший: ${lv.best}/${lv.total} · ${lv.pct}%</span>` : ""}
          </div>
          ${lv.attempts ? `<div class="mini-bar listen-level__bar"><span style="width:${lv.pct}%"></span></div>` : ""}
          ${dialogueTags}
        </div>
        <div class="listen-level__actions">
          <button type="button" class="btn ${done ? "btn--ghost" : "btn--primary"} btn--sm" data-action="listen-start" data-section="${esc(sec.id)}" data-level="${esc(level.id)}">${icon(lv.attempts ? "refresh" : "play", 14)} ${btnLabel}</button>
        </div>
      </article>`;
    }).join("");

    const lead = sec.id === "numbers"
      ? "Отдельный раздел про числа: от 1–10 до сотен, цен, дат и времени. Начинайте с любого уровня — всё открыто."
      : sec.description || "";
    const note = sec.id === "numbers"
      ? `${icon("info", 14)} В уровнях 1–2 — исконно корейские и китайские числительные, в 3–4 — числа и цены, в 5 — даты, время и дни недели. В подсказках после ответа — разбор, как число устроено.`
      : sec.id === "dialogues"
        ? `${icon("info", 14)} В каждом уровне — два диалога. Сначала слушайте и отвечайте на вопросы; после проверки откроется текст с переводом и озвучкой каждой реплики. Замедление 0.8× доступно в плеере.`
        : `${icon("info", 14)} Сложность растёт сверху вниз. Можно переслушивать и замедлять; после ответа показываем, что прозвучало, и разбор.`;

    return `<div class="listen-page">
      <a class="back-link" href="#/listening">${icon("arrowLeft", 15)} Аудирование</a>
      ${pageHead({
        eyebrow: `Аудирование · ${esc(sec.ko || "")}`,
        title: SECTION_HEADING[sec.id] || sec.title,
        lead,
        aside: `<div class="head-stat"><span class="head-stat__num">${ss.doneLevels}/${ss.totalLevels}</span><span>уровней<br>пройдено</span></div>`
      })}
      <nav class="subnav listen-subnav" aria-label="Разделы аудирования">${tabs}</nav>
      ${sec.id === "numbers" ? `<div class="notice listen-numbers-note"><div class="notice__icon">${icon("hash", 18)}</div><div><b>Числа — отдельный раздел.</b> Здесь всё, что звучит цифрами: исконно корейские и китайские числительные, десятки, сотни, цены, даты, время и дни недели. Уровни 1–5 идут от простого к сложному.</div></div>` : ""}
      <div class="listen-levels">${rows}</div>
      <div class="notice notice--listen">${note}</div>
    </div>`;
  }

  function page(sectionId) {
    return sectionId ? sectionPage(sectionId) : landingPage();
  }

  // ── Панель для «Прогресса» ───────────────────────────────────────────────
  function progressPanel() {
    const stats = Store.listeningStats();
    if (!stats.totalLevels) return "";
    const rows = stats.sections.map((sec) => {
      const pct = sec.totalLevels ? Math.round((sec.doneLevels / sec.totalLevels) * 100) : 0;
      const attempted = sec.levels.filter((l) => l.attempts > 0);
      const bestAvg = attempted.length ? Math.round(attempted.reduce((n, l) => n + l.pct, 0) / attempted.length) : null;
      return `<div class="listen-progress-row">
        <span class="listen-progress-row__icon">${icon(sec.icon || "ear", 18)}</span>
        <div class="listen-progress-row__main">
          <div class="listen-progress-row__head"><b>${esc(sec.title)}</b><span>${sec.doneLevels} из ${sec.totalLevels} ${plural(sec.totalLevels, ["уровня", "уровней", "уровней"])}${bestAvg != null ? ` · лучший ${bestAvg}%` : ""}</span></div>
          <div class="mini-bar"><span style="width:${pct}%"></span></div>
        </div>
      </div>`;
    }).join("");
    return `<section class="panel panel--listening">
      <div class="panel__head">
        <div><div class="eyebrow">Аудирование</div><h2>Слушаем на слух</h2></div>
        <a href="#/listening" class="text-link">Открыть раздел ${icon("arrowRight", 13)}</a>
      </div>
      <div class="listen-progress">${rows}</div>
      <div class="panel__note">${icon("info", 14)} Ответы в аудировании входят в цель дня, серию и общую точность; лучший результат каждого уровня хранится отдельно.</div>
    </section>`;
  }

  // ── Сборка вопросов ──────────────────────────────────────────────────────
  function uniqueDistractors(pool, correct, n = 3) {
    const seen = new Set([correct]);
    const out = [];
    for (const value of shuffle(pool.slice())) {
      if (seen.has(value)) continue;
      seen.add(value);
      out.push(value);
      if (out.length >= n) break;
    }
    return out;
  }

  function buildChoiceQuestions(level) {
    if (level.kind === "words") {
      const words = (level.wordIds || []).map((id) => Store.maps.wordMap?.[id] || DATA.vocab.find((w) => w.id === id)).filter(Boolean);
      const key = level.mode === "ko" ? "ko" : "ru";
      const pool = words.map((w) => w[key]);
      const choose = KO.listenOptions?.(words,key);
      return shuffle(words.slice()).map((w) => {
        const correct = w[key];
        return {
          kind: "words",
          word: w,
          mode: level.mode,
          kbPath: w.kbPath || `lexicon/${w.topic}`,
          prompt: level.prompt,
          instruction: level.instruction,
          audio: { kind: "word", id: w.id, text: w.ko },
          choices: choose ? choose(w) : shuffle([correct, ...uniqueDistractors(pool, correct)]),
          answer: correct
        };
      });
    }
    if (level.kind === "phrases") {
      const items = level.items || [];
      const pool = items.map((p) => p.ru);
      return shuffle(items.slice()).map((item) => {
        const correct = item.ru;
        return {
          kind: "phrases",
          item,
          kbPath: levelKbPath(level),
          prompt: level.prompt,
          instruction: level.instruction,
          audio: { kind: "listening", section: "phrases", id: item.id, text: item.ko },
          choices: item.contrast
            ? shuffle([correct,item.contrast,...shuffle(pool.filter(x=>x!==correct&&x!==item.contrast)).slice(0,2)])
            : shuffle([correct, ...uniqueDistractors(pool, correct)]),
          answer: correct
        };
      });
    }
    // numbers
    const items = level.items || [];
    return shuffle(items.slice()).map((item) => ({
      kind: "numbers",
      item,
      kbPath: levelKbPath(level),
      prompt: item.prompt || level.prompt,
      instruction: level.instruction,
      audio: { kind: "listening", section: "numbers", id: item.id, text: item.heard },
      choices: shuffle(item.options.slice()),
      answer: item.answer
    }));
  }

  // ── Звук ─────────────────────────────────────────────────────────────────
  function setBigPlaying(button, playing) {
    if (!button) return;
    button.classList.toggle("is-playing", playing);
    const label = button.querySelector(".listen-big__label");
    if (label) label.textContent = playing ? label.dataset.playing || "Слушаем…" : label.dataset.idle || "Слушать";
  }

  function setDialogueStatus(text) {
    const el = layer && layer.querySelector("#listen-dialogue-status");
    if (el) el.textContent = text;
  }

  function resetDialogueStatus() {
    const s = S.session;
    if (!s || s.kind !== "dialogues") return;
    const d = s.dialogues[s.dIndex];
    if (!d) return;
    setDialogueStatus(`${d.lines.length} ${plural(d.lines.length, ["реплика", "реплики", "реплик"])} · ${d.speakers.join(" и ")}`);
  }

  function stopAudioOnly() {
    playToken += 1;
    if (audioTimer) {
      clearTimeout(audioTimer);
      audioTimer = null;
    }
    if (audioEl) {
      try {
        audioEl.onended = null;
        audioEl.onerror = null;
        audioEl.pause();
      } catch (e) {
        /* ignore */
      }
      audioEl = null;
    }
    setBigPlaying(layer && layer.querySelector("#listen-replay"), false);
    setBigPlaying(layer && layer.querySelector("#listen-dialogue-play"), false);
    resetDialogueStatus();
  }

  function stopAll() {
    stopAudioOnly();
    if (UI && UI.stopAudio) UI.stopAudio();
  }

  function playUrl(url, { onEnded, onError } = {}) {
    if (!url) return false;
    const token = playToken;
    const el = new Audio(url);
    audioEl = el;
    el.playbackRate = S.slow ? 0.8 : 1;
    el.onended = () => {
      if (token !== playToken || audioEl !== el) return;
      audioEl = null;
      onEnded && onEnded();
    };
    el.onerror = () => {
      if (token !== playToken || audioEl !== el) return;
      audioEl = null;
      onError && onError();
    };
    const promise = el.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        if (token !== playToken || audioEl !== el) return;
        audioEl = null;
        onError && onError();
      });
    }
    return true;
  }

  // New study material may have text only. Keep the same transport and cancel on exit.
  function playSpeech(text,done,speaker=0){
    if(!text||!window.speechSynthesis||!window.SpeechSynthesisUtterance){
      stopAudioOnly();
      UI.toast("Не удалось воспроизвести запись. Попробуй ещё раз.","info");return;
    }
    const token=playToken, utter=new SpeechSynthesisUtterance(text);
    utter.lang="ko-KR";utter.pitch=speaker?0.93:1.06;
    const voice=UI.koreanVoice();
    if(voice)utter.voice=voice;
    const player={pause(){speechSynthesis.cancel()},set playbackRate(rate){utter.rate=0.9*rate}};
    audioEl=player;player.playbackRate=S.slow?0.8:1;
    utter.onend=()=>{if(token===playToken&&audioEl===player){audioEl=null;done()}};
    utter.onerror=()=>{if(token===playToken&&audioEl===player){stopAudioOnly();UI.toast("Не удалось воспроизвести запись. Попробуй ещё раз.","info")}};
    speechSynthesis.speak(utter);
  }

  function playChoice() {
    const s = S.session;
    if (!s || s.kind === "dialogues" || s.done) return;
    const q = s.questions[s.index];
    if (!q) return;
    stopAudioOnly();
    if (UI && UI.stopAudio) UI.stopAudio();
    const btn = layer && layer.querySelector("#listen-replay");
    const url = audioUrl(q.audio);
    if (!url) {
      setBigPlaying(btn,true);
      return playSpeech(q.audio.text,()=>setBigPlaying(btn,false));
    }
    setBigPlaying(btn, true);
    playUrl(url, {
      onEnded: () => setBigPlaying(btn, false),
      onError: () => {
        setBigPlaying(btn, false);
        if (q.audio && q.audio.text && UI.speakKorean) UI.speakKorean(q.audio.text);
      }
    });
  }

  function playDialogue() {
    const s = S.session;
    if (!s || s.kind !== "dialogues" || s.done) return;
    const d = s.dialogues[s.dIndex];
    if (!d) return;
    stopAudioOnly();
    if (UI && UI.stopAudio) UI.stopAudio();
    const btn = layer && layer.querySelector("#listen-dialogue-play");
    if (!btn) return;
    setBigPlaying(btn, true);
    const token = playToken;
    const speakerText = d.speakers.join(" и ");

    const next = (i) => {
      if (token !== playToken) return;
      if (i >= d.lines.length) {
        setBigPlaying(btn, false);
        s.played.add(s.dIndex);
        const primary=layer?.querySelector('#listen-primary');
        if(primary&&s.answers[s.dIndex].every(x=>x!==null))primary.disabled=false;
        setDialogueStatus(`${d.lines.length} ${plural(d.lines.length, ["реплика", "реплики", "реплик"])} · ${speakerText} — диалог прослушан`);
        return;
      }
      setDialogueStatus(`Реплика ${i + 1} из ${d.lines.length} · ${speakerText}`);
      const audio = { kind: "listening", section: "dialogues", id: `${d.id}-${i + 1}` };
      if(!audioUrl(audio))return playSpeech(d.lines[i].ko,()=>{
        if(token===playToken)audioTimer=setTimeout(()=>next(i+1),420);
      },d.lines[i].speaker);
      playUrl(audioUrl(audio), {
        onEnded: () => {
          if (token !== playToken) return;
          audioTimer = setTimeout(() => next(i + 1), 420);
        },
        onError: () => {
          if (token !== playToken) return;
          playSpeech(d.lines[i].ko,()=>{if(token===playToken)audioTimer=setTimeout(()=>next(i+1),420);},d.lines[i].speaker);
        }
      });
    };
    next(0);
  }

  function toggleChoicePlay() {
    if (audioEl) {
      stopAudioOnly();
      return;
    }
    playChoice();
  }

  function toggleDialoguePlay() {
    if (audioEl) {
      stopAudioOnly();
      return;
    }
    playDialogue();
  }

  // ── Разметка сессии ──────────────────────────────────────────────────────
  function optionClasses(base, { selected, checked, correct, locked }) {
    let cls = base;
    if (checked) {
      if (correct) cls += " is-correct";
      else if (selected) cls += " is-wrong";
      cls += " is-locked";
    } else if (selected) {
      cls += " is-selected";
    }
    return cls;
  }

  function choiceOptionsHtml(q, selected, checked) {
    const stack = q.kind === "phrases";
    return `<div class="options ${stack ? "options--stack" : "options--grid"}">
      ${q.choices
        .map((text, i) => {
          const isSel = i === selected;
          const isCorrect = text === q.answer;
          const cls = optionClasses("option", { selected: isSel, checked, correct: isCorrect });
          const isKo = /[가-힣]/.test(text);
          const mark = checked
            ? isCorrect
              ? `<span class="option__mark">${icon("check", 17)}</span>`
              : isSel
                ? `<span class="option__mark option__mark--wrong">${icon("x", 17)}</span>`
                : ""
            : "";
          return `<button type="button" class="${cls}" ${checked ? 'aria-disabled="true"' : `data-action="listen-select" data-index="${i}"`}>
            <span class="option__key">${i + 1}</span>
            <span class="option__text ${isKo ? "ko" : ""}">${esc(text)}</span>
            ${mark}
          </button>`;
        })
        .join("")}
    </div>`;
  }

  function feedbackRevealHtml(q) {
    if (q.kind === "words") {
      const w = q.word;
      return `<div class="fb-word">
        <div class="fb-word__main">
          <span class="fb-word__ko">${esc(w.ko)} ${audioButton({ kind: "word", id: w.id, text: w.ko }, { label: "Прослушать слово", small: true })}</span>
          <span class="fb-word__ru">${esc(w.ru)} <span class="pos">${esc(w.pos || "")}</span></span>
        </div>
        ${w.example && w.example.ko ? `<div class="fb-example">
          <div class="fb-example__text"><span class="ko">${esc(w.example.ko)}</span><span class="ru">${esc(w.example.ru)}</span></div>
          ${audioButton({ kind: "example", id: w.id, text: w.example.ko }, { label: "Прослушать пример", small: true })}
        </div>` : ""}
        ${w.note ? `<div class="fb-note">${icon("info", 14)} ${esc(w.note)}</div>` : ""}
      </div>`;
    }
    if (q.kind === "phrases") {
      return `<div class="fb-word">
        <div class="fb-word__main">
          <span class="fb-word__ko">${esc(q.item.ko)} ${audioButton(q.audio, { label: "Прослушать фразу", small: true })}</span>
          <span class="fb-word__ru">${esc(q.item.ru)}</span>
        </div>
      </div>`;
    }
    // numbers
    return `<div class="fb-word">
      <div class="fb-word__main">
        <span class="fb-word__ko">${esc(q.item.heard)} ${audioButton(q.audio, { label: "Прослушать ещё раз", small: true })}</span>
        <span class="fb-word__ru">= ${esc(q.item.answer)}</span>
      </div>
      ${q.item.note ? `<div class="fb-note">${icon("info", 14)} ${esc(q.item.note)}</div>` : ""}
    </div>`;
  }

  function feedbackHtml(q, chosen, correct) {
    const hint=!correct&&KO.UriPractice?.heard(q,chosen);
    return `<div class="feedback ${correct ? "is-correct" : "is-wrong"}">
      <div class="feedback__head">
        <span class="feedback__icon">${correct ? icon("checkCircle", 20) : icon("xCircle", 20)}</span>
        <span class="feedback__title">${correct ? "Верно!" : "Не совсем"}</span>
        <span class="feedback__yours">Ваш ответ: ${esc(chosen)}</span>
      </div>
      ${!correct ? `<div class="fb-correct">Правильный ответ: <b class="${/[가-힣]/.test(q.answer) ? "ko" : ""}">${esc(q.answer)}</b></div>` : ""}
      ${hint ? `<p class="feedback__explain">${esc(hint)}</p>` : ""}
      ${feedbackRevealHtml(q)}
      ${q.kbPath ? `<div class="fb-kb">${kbLinkHtml(q.kbPath)}</div>` : ""}
    </div>`;
  }

  function choiceHtml() {
    const s = S.session;
    const q = s.questions[s.index];
    if (!q) return "";
    const selected = s.selected;
    const checked = s.checked;
    const chosen = selected != null ? q.choices[selected] : "";
    const last = s.index >= s.questions.length - 1;
    const primaryLabel = checked ? (last ? "Завершить" : "Далее") : "Проверить";
    const primaryDisabled = checked ? false : selected == null;
    return `<section class="quiz-card listen-quiz">
      <div class="quiz-meta">
        <span class="chip chip--kind">${icon(s.section.icon || "ear", 13)} ${esc(KIND_LABEL[q.kind] || s.section.title)}</span>
        <span class="chip chip--lesson">${esc(s.level.short || s.level.title)}</span>
        <span class="chip chip--rule">${esc(s.level.title)}</span>
      </div>
      <h2 class="quiz-prompt">${esc(q.prompt)}</h2>
      <p class="quiz-instruction">${esc(q.instruction || "")}</p>
      <div class="listen-stage">
        <button type="button" class="listen-big" data-action="listen-replay" id="listen-replay" aria-label="Прослушать ещё раз">
          <span class="listen-big__icon">${icon("volume", 28)}</span>
          <span class="listen-big__label" data-idle="Слушать" data-playing="Слушаем…">Слушать</span>
        </button>
        <div class="listen-stage__tools">
          <button type="button" class="listen-speed ${S.slow ? "is-active" : ""}" data-action="listen-slow" aria-pressed="${S.slow}">${icon("clock", 13)} 0.8× медленнее</button>
          <span class="listen-stage__hint">${q.kind === "numbers" ? "Можно переслушать сколько угодно" : "Слушайте внимательно — можно переслушать"}</span>
        </div>
      </div>
      ${choiceOptionsHtml(q, selected, checked)}
      ${checked ? feedbackHtml(q, chosen, chosen === q.answer) : ""}
      <div class="quiz-actions">
        <button type="button" class="btn btn--primary btn--lg" id="listen-primary" data-action="listen-primary" ${primaryDisabled ? "disabled" : ""}>${checked ? icon("arrowRight", 17) : icon("check", 17)} ${primaryLabel}</button>
        <span class="quiz-hint">${checked ? `Enter — ${last ? "завершить" : "далее"}` : selected == null ? "Выберите вариант" : "1–4 — выбрать · Enter — проверить"}</span>
      </div>
    </section>`;
  }

  function optionsLong(options) {
    return (options || []).some((o) => String(o).length > 18);
  }

  function dialogueQuestionHtml(d, qq, qi, answers, checked) {
    const sel = answers[qi];
    const correctIdx = qq.options.indexOf(qq.answer);
    const isCorrect = checked && sel === correctIdx;
    const long = optionsLong(qq.options);
    return `<div class="listen-q ${checked ? (isCorrect ? "is-correct" : "is-wrong") : ""}" data-q="${qi}">
      <div class="listen-q__head">
        <span class="listen-q__num">${qi + 1}</span>
        <h3>${esc(qq.q)}</h3>
      </div>
      <div class="options ${long ? "options--stack" : "options--grid"}">
        ${qq.options
          .map((text, oi) => {
            const isSel = sel === oi;
            const isAns = oi === correctIdx;
            const cls = checked
              ? `option ${isAns ? "is-correct" : isSel ? "is-wrong" : ""} is-locked`
              : `option ${isSel ? "is-selected" : ""}`;
            const mark = checked
              ? isAns
                ? `<span class="option__mark">${icon("check", 17)}</span>`
                : isSel
                  ? `<span class="option__mark option__mark--wrong">${icon("x", 17)}</span>`
                  : ""
              : "";
            return `<button type="button" class="${cls}" ${checked ? 'aria-disabled="true"' : `data-action="listen-d-select" data-q="${qi}" data-index="${oi}"`}>
              <span class="option__key">${String.fromCharCode(65 + oi)}</span>
              <span class="option__text ${/[가-힣]/.test(text) ? "ko" : ""}">${esc(text)}</span>
              ${mark}
            </button>`;
          })
          .join("")}
      </div>
      ${checked ? `<div class="listen-q__fb ${isCorrect ? "is-correct" : "is-wrong"}">
        <div class="listen-q__fb-head">${isCorrect ? `${icon("checkCircle", 15)} Верно` : `${icon("xCircle", 15)} Правильный ответ: <b class="${/[가-힣]/.test(qq.answer) ? "ko" : ""}">${esc(qq.answer)}</b>`}</div>
        ${qq.explain ? `<p>${esc(qq.explain)}</p>` : ""}
      </div>` : ""}
    </div>`;
  }

  function transcriptHtml(d) {
    return `<div class="listen-transcript">
      <div class="listen-transcript__head">${icon("book", 16)} Текст диалога <span>${esc(d.speakers.join(" · "))}</span></div>
      <div class="listen-transcript__lines">
        ${d.lines
          .map((line, i) => {
            const speaker = d.speakers[line.speaker] || `Спикер ${line.speaker + 1}`;
            return `<div class="listen-transcript__line">
              <span class="listen-transcript__who">${esc(speaker)}</span>
              ${audioButton({ kind: "listening", section: "dialogues", id: `${d.id}-${i + 1}`, text: line.ko }, { label: "Прослушать реплику", small: true })}
              <div class="listen-transcript__text">
                <span class="ko">${esc(line.ko)}</span>
                <span class="ru">${esc(line.ru)}</span>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </div>`;
  }

  function dialogueHtml() {
    const s = S.session;
    const d = s.dialogues[s.dIndex];
    if (!d) return "";
    const answers = s.answers[s.dIndex];
    const checked = s.checked;
    const allAnswered = answers.every((a) => a !== null) && s.played.has(s.dIndex);
    const correctCount = checked
      ? d.questions.reduce((n, qq, qi) => n + (answers[qi] === qq.options.indexOf(qq.answer) ? 1 : 0), 0)
      : 0;
    const last = s.dIndex >= s.dialogues.length - 1;
    return `<section class="quiz-card listen-dialogue-card">
      <div class="quiz-meta">
        <span class="chip chip--kind">${icon("headphones", 13)} Диалоги</span>
        <span class="chip chip--lesson">${esc(s.level.short || s.level.title)}</span>
        <span class="chip chip--rule">${icon("chat", 12)} ${esc(d.title)}</span>
      </div>
      <h2 class="quiz-prompt">${esc(d.title)}</h2>
      <p class="quiz-instruction">${esc(d.subtitle ? d.subtitle + " · " : "")}Прослушайте диалог и ответьте на вопросы. Текст откроется после проверки.</p>
      <div class="listen-stage listen-stage--dialogue">
        <button type="button" class="listen-big" data-action="listen-dialogue-play" id="listen-dialogue-play" aria-label="Прослушать диалог">
          <span class="listen-big__icon">${icon("volume", 28)}</span>
          <span class="listen-big__label" data-idle="Слушать диалог" data-playing="Слушаем диалог…">Слушать диалог</span>
        </button>
        <div class="listen-stage__tools">
          <button type="button" class="listen-speed ${S.slow ? "is-active" : ""}" data-action="listen-slow" aria-pressed="${S.slow}">${icon("clock", 13)} 0.8× медленнее</button>
          <span class="listen-stage__hint" id="listen-dialogue-status">${d.lines.length} ${plural(d.lines.length, ["реплика", "реплики", "реплик"])} · ${esc(d.speakers.join(" и "))}</span>
        </div>
      </div>
      <div class="listen-questions">
        ${d.questions.map((qq, qi) => dialogueQuestionHtml(d, qq, qi, answers, checked)).join("")}
      </div>
      ${checked ? `<div class="listen-dialogue-result ${correctCount === d.questions.length ? "is-perfect" : ""}">
        <span>${correctCount === d.questions.length ? icon("star", 18) : icon("checkCircle", 18)}</span>
        <div><b>Верно ${correctCount} из ${d.questions.length}</b><span>${correctCount === d.questions.length ? "Диалог понят полностью." : "Текст и разбор — ниже; можно переслушать реплики."}</span></div>
      </div>
      ${transcriptHtml(d)}` : ""}
      ${checked && s.kbPath ? `<div class="fb-kb">${kbLinkHtml(s.kbPath)}</div>` : ""}
      <div class="quiz-actions">
        <button type="button" class="btn btn--primary btn--lg" id="listen-primary" data-action="listen-primary" ${!checked && !allAnswered ? "disabled" : ""}>${checked ? icon("arrowRight", 17) : icon("check", 17)} ${checked ? (last ? "К итогу" : "Следующий диалог") : "Проверить"}</button>
        <span class="quiz-hint">${checked ? `Enter — ${last ? "к итогу" : "далее"}` : allAnswered ? "Можно проверять" : "Ответьте на все вопросы"}</span>
      </div>
    </section>`;
  }

  function reviewRows() {
    const s = S.session;
    const rows = [];
    if (s.kind === "dialogues") {
      s.dialogues.forEach((d, di) => {
        d.questions.forEach((qq, qi) => {
          const sel = s.answers[di][qi];
          const correctIdx = qq.options.indexOf(qq.answer);
          if (sel === correctIdx) return;
          rows.push({
            title: qq.q,
            sub: `Ваш ответ: ${esc(sel == null ? "—" : qq.options[sel])} → верно: <b>${esc(qq.answer)}</b>`,
            audio: null
          });
        });
      });
    } else {
      for (const a of s.answers) {
        if (a.correct) continue;
        const q = a.q;
        let title = "";
        let sub = "";
        if (q.kind === "words") {
          title = `Прозвучало: <span class="ko">${esc(q.word.ko)}</span>`;
          sub = `Ваш ответ: ${esc(a.chosen)} → верно: <b>${esc(q.answer)}</b>`;
        } else if (q.kind === "phrases") {
          title = `Прозвучало: <span class="ko">${esc(q.item.ko)}</span>`;
          sub = `Ваш ответ: ${esc(a.chosen)} → верно: <b>${esc(q.answer)}</b>`;
        } else {
          title = `Прозвучало: <span class="ko">${esc(q.item.heard)}</span>`;
          sub = `Ваш ответ: ${esc(a.chosen)} → верно: <b>${esc(q.answer)}</b>`;
        }
        rows.push({ title, sub, audio: q.audio });
      }
    }
    return rows;
  }

  function summaryHtml() {
    const s = S.session;
    const r = s.result || { correct: 0, total: 1, accuracy: 0, durationMs: 0 };
    const titleMap = [
      { min: 90, title: "Отлично!", sub: "Слух уже хорошо ловит материал — так держать." },
      { min: 70, title: "Хорошая работа!", sub: "Основа есть; осталось подтянуть пару мест." },
      { min: 0, title: "Есть над чем поработать", sub: "Это нормально: переслушайте разбор и попробуйте ещё раз." }
    ];
    const top = titleMap.find((t) => r.accuracy >= t.min) || titleMap[titleMap.length - 1];
    const title = s.kind === "dialogues" && r.accuracy >= 70 ? "Диалоги поняты" : top.title;
    const wrong = reviewRows();
    const { levels } = statsMaps();
    const lv = levels[s.level.id];
    const bestText = lv ? `${lv.best} / ${lv.total}` : `${r.correct} / ${r.total}`;
    const c = 2 * Math.PI * 46;
    const off = c * (1 - r.accuracy / 100);
    const dialoguesReview = s.kind === "dialogues"
      ? `<details class="listen-review">
          <summary>${icon("book", 16)} Показать тексты диалогов <span>${s.dialogues.length} ${plural(s.dialogues.length, ["диалог", "диалога", "диалогов"])}</span></summary>
          <div class="listen-review__body">${s.dialogues.map((d) => transcriptHtml(d)).join("")}</div>
        </details>`
      : "";
    if(KO.Seoul){
      const {action,result}=KO.Seoul;
      return result({title,subtitle:top.sub,label:s.section.title+' · '+(s.level.short||s.level.title),
        score:r,items:wrong,listening:true,
        extra:`<p>Лучший результат · ${esc(bestText)}</p>`+dialoguesReview+(s.kbPath?kbLinkHtml(s.kbPath):''),
        actions:action('listen-retry','Ещё раз',true)+action('listen-to-level','К уровню')+action('listen-home','К аудированию'),
        note:'Ошибки можно разобрать здесь. В общий банк они не попадают.'});
    }
    return `<div class="summary-wrap">
      <section class="summary-card">
        <div class="summary-top">
          <div class="summary-confetti" aria-hidden="true"><span>한</span><span>국</span><span>어</span></div>
          <div class="summary-kicker">Аудирование · ${esc(s.section.title)} · ${esc(s.level.short || s.level.title)}</div>
          <h1>${esc(title)}</h1>
          <p class="summary-sub">${esc(top.sub)}</p>
        </div>
        ${window.KO.Woori ? window.KO.Woori.rewardHtml({ kind: "listening" }) : ""}
        <div class="summary-score">
          <div class="score-ring" style="width:150px;height:150px">
            <svg viewBox="0 0 110 110" width="150" height="150" aria-hidden="true">
              <circle cx="55" cy="55" r="46" class="score-ring__track"></circle>
              <circle cx="55" cy="55" r="46" class="score-ring__value" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 55 55)"></circle>
            </svg>
            <div class="score-ring__center"><b>${r.accuracy}%</b><span>точность</span></div>
          </div>
          <div class="summary-facts">
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--green">${icon("checkCircle", 18)}</span><div><b>${r.correct} из ${r.total}</b><span>верных ответов</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--coral">${icon("xCircle", 18)}</span><div><b>${wrong.length}</b><span>${plural(wrong.length, ["ошибка", "ошибки", "ошибок"])} в этом заходе</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--ochre">${icon("clock", 18)}</span><div><b>${formatDuration(r.durationMs)}</b><span>время аудирования</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--ink">${icon("star", 18)}</span><div><b>${esc(bestText)}</b><span>лучший результат уровня</span></div></div>
          </div>
        </div>
        ${wrong.length
          ? `<div class="summary-wrong">
              <div class="summary-section-head"><h3>${icon("repeat", 17)} Что стоит переслушать</h3><span>${wrong.length} ${plural(wrong.length, ["вопрос", "вопроса", "вопросов"])}</span></div>
              <div class="summary-wrong-list">
                ${wrong
                  .map((w, i) => `<div class="summary-wrong-row">
                    <span class="summary-wrong-row__num">${String(i + 1).padStart(2, "0")}</span>
                    <div class="summary-wrong-row__main"><b>${w.title}</b><span>${w.sub}</span></div>
                    ${w.audio ? audioButton(w.audio, { label: "Прослушать", small: true }) : ""}
                  </div>`)
                  .join("")}
              </div>
            </div>`
          : `<div class="summary-perfect">${icon("star", 20)}<div><b>Без ошибок!</b><span>${s.kind === "dialogues" ? "Все вопросы к диалогам — верно." : "Все вопросы этого уровня — верно."}</span></div></div>`}
        ${dialoguesReview}
        ${s.kbPath ? `<div class="fb-kb">${kbLinkHtml(s.kbPath)}</div>` : ""}
        <div class="summary-actions">
          <button type="button" class="btn btn--primary" data-action="listen-retry">${icon("refresh", 16)} Пройти ещё раз</button>
          <button type="button" class="btn btn--ghost" data-action="listen-to-level">${icon("list", 16)} К уровню</button>
          <button type="button" class="btn btn--ghost" data-action="listen-home">${icon("headphones", 16)} К аудированию</button>
        </div>
        <div class="summary-note">${icon("info", 14)} Лучший результат сохранён; ответы учтены в цели дня и серии. Ошибки в банк повторений не попадают — это отдельная тренировка слуха.</div>
      </section>
    </div>`;
  }

  function renderOverlay() {
    if (!layer || !S.session) return;
    const s = S.session;
    const isDlg = s.kind === "dialogues";
    const total = isDlg ? s.dialogues.length : s.questions.length;
    const pos = isDlg ? s.dIndex : s.index;
    const finished = !!s.done;
    const pct = finished ? 100 : Math.round(((pos + (s.checked ? 1 : 0)) / total) * 100);
    const count = finished ? "Итог" : isDlg ? `Диалог ${pos + 1} / ${total}` : `Вопрос ${pos + 1} / ${total}`;
    const title = `Аудирование · ${s.section.title}`;
    const mistHeader=KO.Mist?.sessionHeader?.({title,subtitle:s.level.title,count,progress:pct,exitAction:"listen-exit",exitLabel:"Выйти из аудирования"});
    layer.innerHTML = `<div class="listen-shell ${mistHeader?"mist-learning-session":""}">
      ${mistHeader || `<header class="session-top listen-top">
        <button type="button" class="session-exit" data-action="listen-exit" aria-label="Выйти из аудирования">${icon("arrowLeft", 18)}<span>Выйти</span></button>
        <div class="session-top__center">
          <div class="session-top__title">${esc(title)}</div>
          <div class="session-top__sub">${esc(s.level.title)}</div>
        </div>
        <div class="session-top__right"><span class="session-count">${count}</span></div>
      </header>
      <div class="session-progress"><span style="width:${pct}%"></span></div>`}
      <div class="session-scroll">
        <div class="listen-wrap">${finished ? summaryHtml() : isDlg ? dialogueHtml() : choiceHtml()}</div>
      </div>
    </div>`;
    KO.Mist?.mountSessionActions?.(layer);
    const sc = layer.querySelector(".session-scroll");
    if (sc) sc.scrollTop = 0;
  }

  // ── Действия сессии ──────────────────────────────────────────────────────
  function start(sectionId, levelId) {
    const found = findLevel(levelId);
    if (!found) return;
    if(!KO.Mist.listenReady(levelId)){UI.toast("Сначала изучи материал этого уровня в маршруте.","info");return;}
    close(true);
    stopAll();
    S.slow = false;
    const { section, level } = found;
    if (level.kind === "dialogues") {
      // Каждое прохождение — новый порядок диалогов, вопросов и вариантов ответа.
      // Текст диалога и порядок реплик при этом сохраняются.
      const dialogues = shuffle(
        (level.dialogues || []).map((d) => ({
          ...d,
          questions: shuffle(
            (d.questions || []).map((qq,originalIndex) => ({ ...qq, originalIndex, options: shuffle((qq.options || []).slice()) }))
          )
        }))
      );
      S.session = {
        section,
        level,
        kind: "dialogues",
        kbPath: levelKbPath(level),
        dialogues,
        dIndex: 0,
        answers: dialogues.map((d) => new Array((d.questions || []).length).fill(null)),
        played:new Set(),
        checked: false,
        startedAt: Date.now(),
        done: false,
        result: null
      };
    } else {
      S.session = {
        section,
        level,
        kind: level.kind,
        kbPath: levelKbPath(level),
        questions: buildChoiceQuestions(level),
        index: 0,
        selected: null,
        checked: false,
        correctCount: 0,
        answers: [],
        startedAt: Date.now(),
        done: false,
        result: null
      };
    }
    layer = document.createElement("div");
    layer.id = "listen-layer";
    layer.className = "listen-layer";
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", `Аудирование: ${level.title}`);
    document.body.appendChild(layer);
    document.body.classList.add("listen-open");
    renderOverlay();
    if (level.id.startsWith("u147_") && !window.WOORI_YUNA?.["listening:u147_cafe-1"]) return;
    if (S.session.kind === "dialogues") playDialogue();
    else playChoice();
    const sc = layer.querySelector(".session-scroll");
    if (sc) sc.scrollTop = 0;
  }

  function close(silent = false) {
    stopAll();
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null;
    S.session = null;
    document.body.classList.remove("listen-open");
    if (!silent) dispatchRefresh();
  }

  async function attemptExit() {
    const s = S.session;
    if (!s) return;
    const hasProgress = s.kind === "dialogues"
      ? s.answers.some((arr) => arr.some((x) => x !== null))
      : s.answers.length > 0 || s.selected !== null;
    if (s.done || !hasProgress) {
      close();
      return;
    }
    stopAudioOnly();
    const ok = await UI.confirmDialog({
      title: "Выйти из аудирования?",
      message: "Результат уровня не сохранится, если вы не дойдёте до итога. Уже отвеченные вопросы останутся в активности дня.",
      confirmLabel: "Выйти",
      cancelLabel: "Продолжить",
      danger: true
    });
    if (ok) close();
  }

  function selectChoice(idx) {
    const s = S.session;
    if (!s || s.kind === "dialogues" || s.checked || s.done) return;
    const q = s.questions[s.index];
    if (!q || idx < 0 || idx >= q.choices.length) return;
    s.selected = idx;
    // Обновляем только DOM, чтобы не прерывать аудио.
    const root = layer && layer.querySelector(".listen-quiz");
    if (root) {
      root.querySelectorAll(".options .option").forEach((btn, i) => {
        btn.classList.toggle("is-selected", i === idx);
      });
    }
    const primary = layer && layer.querySelector("#listen-primary");
    if (primary) primary.disabled = false;
    const hint = layer && layer.querySelector(".quiz-hint");
    if (hint) hint.textContent = "1–4 — выбрать · Enter — проверить";
  }

  function checkChoice() {
    const s = S.session;
    if (!s || s.kind === "dialogues" || s.checked || s.done) return;
    if (s.selected == null) return;
    const q = s.questions[s.index];
    const chosen = q.choices[s.selected];
    const correct = chosen === q.answer;
    s.checked = true;
    if (correct) s.correctCount += 1;
    s.answers.push({ q, chosen, correct });
    Store.recordActivity(correct);
    const id=q.word?.id||q.item?.id,key='listening:'+s.level.id+':'+id;
    if(!correct||Store.isNew(key)||Store.isDue(key))Store.recordItem(key,correct);
    if(correct)Store.resolveMistake(key);else Store.addMistake({key,kind:'listening',ref:{levelId:s.level.id,id},label:q.audio.text,short:s.level.short,kbPath:q.kbPath});
    stopAudioOnly();
    renderOverlay();
  }

  function finishChoice() {
    const s = S.session;
    if (!s || s.done) return;
    const total = s.questions.length;
    const correct = s.correctCount;
    const durationMs = Date.now() - s.startedAt;
    s.result = { correct, total, accuracy: total ? Math.round((correct / total) * 100) : 0, durationMs };
    s.done = true;
    Store.recordListeningResult(s.level.id, s.section.id, correct, total, durationMs);
    stopAudioOnly();
    renderOverlay();
    dispatchRefresh();
  }

  function nextChoice() {
    const s = S.session;
    if (!s || s.kind === "dialogues") return;
    if (!s.checked) {
      checkChoice();
      return;
    }
    if (s.index >= s.questions.length - 1) {
      finishChoice();
      return;
    }
    s.index += 1;
    s.selected = null;
    s.checked = false;
    stopAudioOnly();
    renderOverlay();
    if(audioUrl(s.questions[s.index].audio))playChoice();
  }

  function selectDialogue(qi, oi) {
    const s = S.session;
    if (!s || s.kind !== "dialogues" || s.checked || s.done) return;
    const d = s.dialogues[s.dIndex];
    const qq = d?.questions?.[qi];
    if (!qq || oi < 0 || oi >= qq.options.length) return;
    s.answers[s.dIndex][qi] = oi;
    const root = layer && layer.querySelector(`.listen-q[data-q="${qi}"]`);
    if (root) {
      root.querySelectorAll(".options .option").forEach((btn, i) => btn.classList.toggle("is-selected", i === oi));
      root.classList.remove("is-correct", "is-wrong");
    }
    const answers = s.answers[s.dIndex];
    const allAnswered = answers.every((a) => a !== null) && s.played.has(s.dIndex);
    const primary = layer && layer.querySelector("#listen-primary");
    if (primary) primary.disabled = !allAnswered;
    const hint = layer && layer.querySelector(".quiz-hint");
    if (hint) hint.textContent = allAnswered ? "Можно проверять" : "Ответьте на все вопросы";
  }

  function checkDialogue() {
    const s = S.session;
    if (!s || s.kind !== "dialogues" || s.checked || s.done) return;
    const d = s.dialogues[s.dIndex];
    const answers = s.answers[s.dIndex];
    if (!d || !s.played.has(s.dIndex) || answers.some((a) => a === null)) return;
    s.checked = true;
    d.questions.forEach((qq, qi) => {
      const correct = answers[qi] === qq.options.indexOf(qq.answer);
      Store.recordActivity(correct);
      const id=d.id+':'+qq.originalIndex,key='listening:'+s.level.id+':'+id;
      if(!correct||Store.isNew(key)||Store.isDue(key))Store.recordItem(key,correct);
      if(correct)Store.resolveMistake(key);else Store.addMistake({key,kind:'listening',ref:{levelId:s.level.id,id},label:qq.q,short:d.title,kbPath:s.kbPath});
    });
    stopAudioOnly();
    renderOverlay();
  }

  function finishDialogues() {
    const s = S.session;
    if (!s || s.done) return;
    let correct = 0;
    let total = 0;
    s.dialogues.forEach((d, di) => {
      d.questions.forEach((qq, qi) => {
        total += 1;
        if (s.answers[di][qi] === qq.options.indexOf(qq.answer)) correct += 1;
      });
    });
    const durationMs = Date.now() - s.startedAt;
    s.result = { correct, total, accuracy: total ? Math.round((correct / total) * 100) : 0, durationMs };
    s.done = true;
    Store.recordListeningResult(s.level.id, s.section.id, correct, total, durationMs);
    stopAudioOnly();
    renderOverlay();
    dispatchRefresh();
  }

  function nextDialogue() {
    const s = S.session;
    if (!s || s.kind !== "dialogues") return;
    if (!s.checked) {
      checkDialogue();
      return;
    }
    if (s.dIndex >= s.dialogues.length - 1) {
      finishDialogues();
      return;
    }
    s.dIndex += 1;
    s.checked = false;
    stopAudioOnly();
    renderOverlay();
    playDialogue();
  }

  function toggleSlow() {
    S.slow = !S.slow;
    if (layer) {
      layer.querySelectorAll(".listen-speed").forEach((btn) => {
        btn.classList.toggle("is-active", S.slow);
        btn.setAttribute("aria-pressed", String(S.slow));
      });
    }
    if (audioEl) audioEl.playbackRate = S.slow ? 0.8 : 1;
  }

  function retry() {
    const s = S.session;
    if (!s) return;
    const sectionId = s.section.id;
    const levelId = s.level.id;
    start(sectionId, levelId);
  }

  function toLevel() {
    const s = S.session;
    if (!s) return;
    const target = `#/listening/${s.section.id}`;
    close(true);
    if (location.hash !== target) location.hash = target;
    else dispatchRefresh();
  }

  function goHome() {
    close(true);
    if (location.hash !== "#/listening") location.hash = "#/listening";
    else dispatchRefresh();
  }

  // ── События ──────────────────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (!action || !action.startsWith("listen-")) return;
    if (action === "listen-start") {
      e.preventDefault();
      start(el.dataset.section, el.dataset.level);
      return;
    }
    if (!S.session || !layer) return;
    if (action === "listen-exit") {
      attemptExit();
      return;
    }
    if (action === "listen-replay") {
      toggleChoicePlay();
      return;
    }
    if (action === "listen-dialogue-play") {
      toggleDialoguePlay();
      return;
    }
    if (action === "listen-slow") {
      toggleSlow();
      const active = document.activeElement;
      if (active && active.blur) active.blur();
      return;
    }
    if (action === "listen-select") {
      selectChoice(Number(el.dataset.index));
      return;
    }
    if (action === "listen-d-select") {
      selectDialogue(Number(el.dataset.q), Number(el.dataset.index));
      return;
    }
    if (action === "listen-primary") {
      const s = S.session;
      if (!s || s.done) return;
      if (s.kind === "dialogues") nextDialogue();
      else nextChoice();
      return;
    }
    if (action === "listen-retry") {
      retry();
      return;
    }
    if (action === "listen-to-level") {
      toLevel();
      return;
    }
    if (action === "listen-home") {
      goHome();
      return;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!S.session || !layer) return;
    if (document.querySelector(".modal-backdrop, dialog.sl-dialog[open]")) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const s = S.session;
    if (e.key === "Escape") {
      e.preventDefault();
      attemptExit();
      return;
    }
    if (s.kind !== "dialogues" && /^[1-4]$/.test(e.key) && !s.checked && !s.done) {
      const q = s.questions[s.index];
      const idx = Number(e.key) - 1;
      if (q && q.choices[idx] != null) {
        e.preventDefault();
        selectChoice(idx);
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      const active = document.activeElement;
      if (active && active.closest && active.closest("button, a") && !active.classList.contains("option")) return; // нативный клик по кнопке
      const primary = layer.querySelector("#listen-primary");
      if (primary && !primary.disabled) {
        e.preventDefault();
        primary.click();
      }
    }
  });

  // Клик по обычной аудио-кнопке (в разборе/тексте) останавливает наш плеер,
  // дальше срабатывает глобальный обработчик UI.
  document.addEventListener("click", (e) => {
    if (e.target.closest(".audio-btn") && S.session) {
      stopAudioOnly();
    }
  });

  window.addEventListener("hashchange", () => {
    if (S.session) close(true);
  });

  function repeatQuestion(ref){
    const found=findLevel(ref.levelId);
    if(!found)return null;
    if(found.level.kind==='dialogues'){
      const [id,index]=ref.id.split(':'),d=found.level.dialogues.find(x=>x.id===id),qq=d?.questions[Number(index)];
      if(!qq)return null;
      const options=shuffle(qq.options.slice()),key='listening:'+ref.levelId+':'+ref.id;
      return {kind:'guided',qtype:'choice',listenOnly:true,audio:{kind:'listening',section:'dialogues',id:id+'-full',text:d.lines.map(x=>x.ko).join(' ')},options,answerIndex:options.indexOf(qq.answer),answerText:qq.answer,prompt:qq.q,instruction:'Прослушай весь диалог и ответь.',title:d.title,explanation:qq.explain,itemKey:key,srs:Store.isDue(key)||Store.isNew(key),kbPath:levelKbPath(found.level),mistake:{key,kind:'listening',ref,label:qq.q,short:d.title,kbPath:levelKbPath(found.level)}};
    }
    const q=buildChoiceQuestions(found.level).find(x=>(x.word?.id||x.item?.id)===ref.id);
    if(!q)return null;
    const key='listening:'+ref.levelId+':'+ref.id;
    return {kind:'guided',qtype:'choice',listenOnly:true,audio:q.audio,options:q.choices,answerIndex:q.choices.indexOf(q.answer),answerText:q.answer,prompt:q.prompt||'Послушай и выбери ответ',instruction:q.instruction||'Послушай запись',title:found.level.short,explanation:q.item?.note||q.audio.text+' — '+q.answer,kbPath:q.kbPath,itemKey:key,srs:Store.isDue(key)||Store.isNew(key),mistake:{key,kind:'listening',ref,label:q.audio.text,short:found.level.short,kbPath:q.kbPath}};
  }
  KO.Listening = {
    repeatQuestion,page,
    progressPanel,
    start,
    close
  };
})();
