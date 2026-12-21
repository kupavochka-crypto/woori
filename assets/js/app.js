/* 한국어 · Мой тренажёр — приложение: оболочка, страницы, тренировка, события. */
(function () {
  "use strict";

  const KO = window.KO;
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const Trainer = KO.Trainer;
  const Ref = KO.Reference;
  const Listening = KO.Listening;
  const Woori = KO.Woori;
  const KB = KO.KB;
  const UI = KO.UI;
  const { icon, esc, plural, formatDuration, formatDue } = UI;

  const GOAL_OPTIONS = [8, 12, 15, 20, 30];
  const KIND_LABEL = { vocab: "Слова", grammar: "Грамматика", reading: "Чтение" };
  const CORRECT_WORDS = ["Верно!", "Точно!", "Отлично!", "Хорошо!"];
  const WRONG_WORDS = ["Не совсем", "Почти!", "Есть над чем поработать"];

  const state = {
    route: "home",
    kbPath: "home",
    refTab: "grammar",
    ref: {
      searches: { grammar: "", reading: "", vocab: "" },
      grammarLesson: "all",
      vocabTopic: "all"
    },
    trainerLesson: "all",
    listenSection: "",
    session: null,
    sessionUI: null,
    lastSessionConfig: null,
    timerId: null
  };

  // ── Мелкие утилиты ───────────────────────────────────────────────────────
  function clampPct(n) {
    return Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));
  }

  function lessonNumber(id) {
    return Store.maps.lessonMap[id]?.number || "?";
  }

  function coveredLessonsLabel() {
    const covered = DATA.course.lessons.filter((l) => Store.isCovered(l.id));
    if (!covered.length) return "нет пройденных уроков";
    return covered.map((l) => Store.lessonLabel(l.id).toLowerCase()).join(", ");
  }

  function goalRing(pct, { size = 120, className = "" } = {}) {
    const r = 52;
    const c = 2 * Math.PI * r;
    const value = clampPct(pct);
    const offset = c * (1 - value / 100);
    return `<div class="goal-ring ${className}" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
        <circle cx="60" cy="60" r="${r}" class="goal-ring__track"></circle>
        <circle cx="60" cy="60" r="${r}" class="goal-ring__value" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 60 60)"></circle>
      </svg>
      <div class="goal-ring__center"><b>${Math.round(value)}%</b><span>цель дня</span></div>
    </div>`;
  }

  function dateLabel() {
    try {
      return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", weekday: "long" }).format(new Date());
    } catch (e) {
      return "";
    }
  }

  // ── Оболочка Woori ───────────────────────────────────────────────────────
  function renderShell(content, stats) {
    const route = state.route;
    return `<div class="woori-app">
      <header class="w-header">
        <div class="w-header__inner">
          ${Woori.brandHtml()}
          <div class="w-header__right">
            <a class="w-header__pill" href="#/progress" title="Серия дней с занятиями">${icon("flame", 15)}<b>${stats.streak}</b></a>
            <a class="w-header__pill w-header__pill--goal" href="#/progress" title="Цель дня: ${stats.today.answers} из ${stats.dailyGoal}">
              <span class="w-header__goal-ring" style="--p:${stats.dailyPct}%"></span><b>${stats.today.answers}</b><i>/${stats.dailyGoal}</i>
            </a>
            <a class="w-header__gear ${route === "settings" ? "is-active" : ""}" href="#/settings" aria-label="Настройки" title="Настройки">${icon("settings", 19)}</a>
          </div>
        </div>
      </header>
      <main class="w-main ${route === "kb" ? "w-main--wide" : ""}" id="content">${content}</main>
      ${Woori.tabbarHtml(route)}
    </div>`;
  }

  // ── Обзор ────────────────────────────────────────────────────────────────
  function statCard({ iconName, accent, label, value, unit, sub, pct, barLabel }) {
    return `<article class="stat-card stat-card--${accent}">
      <div class="stat-card__top"><span class="stat-card__icon">${icon(iconName, 19)}</span><span class="stat-card__label">${esc(label)}</span></div>
      <div class="stat-card__value">${value}${unit ? `<span>${esc(unit)}</span>` : ""}</div>
      <div class="stat-card__sub">${esc(sub)}</div>
      <div class="mini-bar" role="presentation"><span style="width:${clampPct(pct)}%"></span></div>
      <div class="stat-card__foot">${esc(barLabel || "")}</div>
    </article>`;
  }

  function dashboardLessonRow(l) {
    const covered = Store.isCovered(l.id);
    const grammar = DATA.grammar.filter((g) => g.lesson === l.id);
    const reading = DATA.reading.filter((r) => r.lesson === l.id);
    const words = DATA.vocab.filter((w) => w.lesson === l.id);
    return `<div class="lesson-row ${covered ? "is-covered" : ""}">
      <div class="lesson-row__num">${String(l.number).padStart(2, "0")}</div>
      <div class="lesson-row__main">
        <div class="lesson-row__kicker">${esc(l.ko)} · ${esc(l.subtitle)}</div>
        <h3>${esc(l.title)}</h3>
        <div class="lesson-row__meta">
          <span>${grammar.length} ${plural(grammar.length, ["правило", "правила", "правил"])}</span>
          <span>${reading.length} ${plural(reading.length, ["правило", "правила", "правил"])} чтения</span>
          <span>${words.length} ${plural(words.length, ["слово", "слова", "слов"])}</span>
        </div>
      </div>
      <div class="lesson-row__actions">
        ${covered ? `<button type="button" class="btn btn--ghost btn--sm" data-action="start-session" data-mode="daily" data-lesson-id="${l.id}">${icon("practice", 15)} Тренировать</button>` : `<span class="soon-chip">${icon("lock", 13)} не пройден</span>`}
      </div>
    </div>`;
  }

  function dashboardTopicCard(topic, stats) {
    const ts = stats.topics.find((t) => t.id === topic.id) || { total: 0, eligible: 0, known: 0, learning: 0, fresh: 0, due: 0 };
    const words = DATA.vocab.filter((w) => w.topic === topic.id);
    const firstLessonId = words.length
      ? words.reduce((best, w) => (lessonNumber(w.lesson) < lessonNumber(best.lesson) ? w : best), words[0]).lesson
      : null;
    const firstLessonLabel = firstLessonId ? Store.lessonLabel(firstLessonId).toLowerCase() : "позже";
    const eligiblePct = ts.eligible ? Math.round((ts.known / ts.eligible) * 100) : 0;
    return `<article class="topic-card" style="--topic-color:${topic.color};--topic-soft:${topic.soft}">
      <div class="topic-card__head">
        <span class="topic-emoji" aria-hidden="true">${topic.emoji}</span>
        <div><h3>${esc(topic.title)}</h3><span class="topic-card__ko">${esc(topic.ko)}</span></div>
      </div>
      <p class="topic-card__desc">${esc(topic.description)}</p>
      <div class="topic-card__progress">
        <div class="topic-card__progress-top"><span>${ts.eligible ? `${ts.known} из ${ts.eligible} слов знаю` : `В теме ${ts.total} ${plural(ts.total, ["слово", "слова", "слов"])}`}</span><b>${eligiblePct}%</b></div>
        <div class="mini-bar mini-bar--topic"><span style="width:${eligiblePct}%"></span></div>
        <div class="topic-card__progress-sub">${ts.eligible ? `${ts.learning} учу · ${ts.fresh} новых${ts.due ? ` · ${ts.due} к повторению` : ""}` : `Откроется: ${firstLessonLabel}`}</div>
      </div>
      <div class="topic-card__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-action="open-vocab-topic" data-value="${topic.id}">Смотреть слова</button>
        ${ts.eligible ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="words" data-topic-id="${topic.id}">${icon("practice", 15)} Тренировать</button>` : `<span class="soon-chip">${icon("lock", 13)} ${esc(firstLessonLabel)}</span>`}
      </div>
    </article>`;
  }

  function mistakesPreview(stats) {
    if (!stats.mistakesCount) {
      return `<div class="clean-state">
        <span class="clean-state__icon">${icon("checkCircle", 22)}</span>
        <div><b>Пока чисто</b><p>Ошибки из тренировок будут собираться здесь автоматически — к ним можно вернуться в любой момент.</p></div>
      </div>`;
    }
    const top = stats.mistakes.slice(0, 4);
    return `<div class="mistake-list">
      ${top
        .map(
          (m) => `<div class="mistake-row">
            <span class="mistake-row__dot"></span>
            <div class="mistake-row__main"><b>${esc(m.short || "Ошибка")}</b><span>${esc(m.label || "")}</span></div>
            ${m.kbPath ? kbLinkHtml(m.kbPath, "Статья") : ""}
            <span class="mistake-row__count">×${m.wrong || 1}</span>
          </div>`
        )
        .join("")}
    </div>
    <div class="side-card__actions">
      <button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="mistakes">${icon("repeat", 15)} Повторить ошибки</button>
      <a href="#/progress" class="text-link">Весь банк ${icon("arrowRight", 13)}</a>
    </div>`;
  }

  function dashboardHtml(stats) {
    const covered = stats.coveredCount;
    const canDaily = stats.vocab.eligible + stats.grammar.eligible + stats.reading.eligible > 0;
    const goal = stats.dailyGoal;
    const done = stats.today.answers;
    const goalDone = done >= goal;
    const coveredLabel = coveredLessonsLabel();
    const dueText = stats.dueTotal ? `${stats.dueTotal} ${plural(stats.dueTotal, ["задание", "задания", "заданий"])} ждёт повторения` : "повторений на сегодня нет — идём вперёд";
    const wordsPct = stats.vocab.eligible ? Math.round((stats.vocab.known / stats.vocab.eligible) * 100) : 0;
    const grammarPct = stats.grammar.eligible ? Math.round((stats.grammar.known / stats.grammar.eligible) * 100) : 0;
    const readingPct = stats.reading.eligible ? Math.round((stats.reading.known / stats.reading.eligible) * 100) : 0;

    return `
      <section class="hero">
        <span class="hero__glyph" aria-hidden="true">한</span>
        <div class="hero__main">
          <div class="hero__eyebrow"><span class="hero__dot"></span> 오늘의 공부 · сегодня</div>
          <h1>안녕하세요!<span>Продолжаем с того, что вы прошли.</span></h1>
          <p class="hero__lead">${
            covered
              ? `В программе ${covered} ${plural(covered, ["блок", "блока", "блоков"])}: ${stats.vocab.eligible} ${plural(stats.vocab.eligible, ["слово", "слова", "слов"])}, ${stats.grammar.eligible} ${plural(stats.grammar.eligible, ["правило", "правила", "правил"])} грамматики и ${stats.reading.eligible} ${plural(stats.reading.eligible, ["правило", "правила", "правил"])} чтения. Уроки 1–5 сверены с вашими конспектами; числа урока 6 подтверждены; словарь (21 стр.) — в работе.`
              : "Пока ни один урок не отмечен как пройденный. Откройте карту курса и отметьте то, что уже изучили, — тренажёр сразу подхватит материал."
          }</p>
          <div class="hero__actions">
            <button type="button" class="btn btn--cream btn--lg" data-action="start-session" data-mode="daily" ${canDaily ? "" : "disabled"}>${icon("sparkles", 18)} Начать тренировку дня ${icon("arrowRight", 16)}</button>
            ${
              stats.mistakesCount
                ? `<button type="button" class="btn btn--outline-light" data-action="start-session" data-mode="mistakes">${icon("repeat", 16)} Работа над ошибками <span class="btn__count">${stats.mistakesCount}</span></button>`
                : `<a class="btn btn--outline-light" href="#/kb/course">${icon("flag", 16)} Что я прошла</a>`
            }
          </div>
          <div class="hero__facts">
            <span>${icon("clock", 14)} 12 заданий · 5–7 минут</span>
            <span>${icon("lock", 14)} только пройденные уроки</span>
            <span>${icon("repeat", 14)} ${dueText}</span>
          </div>
        </div>
        <div class="hero__side">
          <div class="hero-goal">
            ${goalRing(stats.dailyPct, { size: 120, className: "goal-ring--hero" })}
            <div class="hero-goal__text">
              <div class="hero-goal__label">Цель дня</div>
              <div class="hero-goal__value">${done} <span>/ ${goal}</span></div>
              <div class="hero-goal__sub">${goalDone ? "Цель выполнена — отличная работа!" : "упражнений сегодня"}</div>
            </div>
          </div>
          <div class="hero-streak">${icon("flame", 16)} Серия: <b>${stats.streak}</b> ${plural(stats.streak, ["день", "дня", "дней"])} ${stats.streak ? "подряд" : "— начните сегодня"}</div>
        </div>
      </section>

      <section class="stats-row" aria-label="Краткая статистика">
        ${statCard({
          iconName: "cards",
          accent: "coral",
          label: "Слова",
          value: stats.vocab.known,
          unit: `/ ${stats.vocab.eligible}`,
          sub: stats.vocab.eligible ? `${stats.vocab.learning} учу · ${stats.vocab.fresh} новых` : "Нет слов в пройденных уроках",
          pct: wordsPct,
          barLabel: `${stats.vocab.eligible} ${plural(stats.vocab.eligible, ["слово", "слова", "слов"])} в программе`
        })}
        ${statCard({
          iconName: "layers",
          accent: "green",
          label: "Грамматика",
          value: stats.grammar.known,
          unit: `/ ${stats.grammar.eligible}`,
          sub: stats.grammar.eligible ? `${stats.grammar.learning} в процессе · ${stats.grammar.fresh} новых` : "Нет правил в пройденных уроках",
          pct: grammarPct,
          barLabel: `${stats.grammar.eligible} ${plural(stats.grammar.eligible, ["правило", "правила", "правил"])} в программе`
        })}
        ${statCard({
          iconName: "ear",
          accent: "ochre",
          label: "Правила чтения",
          value: stats.reading.known,
          unit: `/ ${stats.reading.eligible}`,
          sub: stats.reading.eligible ? `${stats.reading.learning} в процессе · ${stats.reading.fresh} новых` : "Нет правил чтения в пройденных уроках",
          pct: readingPct,
          barLabel: `${stats.reading.eligible} ${plural(stats.reading.eligible, ["правило", "правила", "правил"])} в программе`
        })}
        ${statCard({
          iconName: "repeat",
          accent: "ink",
          label: "К повторению",
          value: stats.dueTotal,
          unit: "сейчас",
          sub: `Новых: ${stats.newTotal} · всего ответов: ${stats.totalAnswers}`,
          pct: stats.totalAnswers ? stats.accuracy : 0,
          barLabel: stats.totalAnswers ? `Точность: ${stats.accuracy}%` : "Точность появится после первых ответов"
        })}
      </section>

      <div class="dash-grid">
        <div class="dash-main">
          <section class="section">
            <div class="section-head">
              <div><div class="eyebrow">Программа</div><h2>Карта курса</h2></div>
              <a href="#/kb/course" class="text-link">Открыть карту ${icon("arrowRight", 14)}</a>
            </div>
            <div class="lesson-list">
              ${DATA.course.lessons.map(dashboardLessonRow).join("")}
            </div>
            <p class="section-note">${icon("info", 14)} Отмечайте пройденное в карте курса — тренажёр перестраивается автоматически. Сейчас доступны: ${esc(coveredLabel)}.</p>
          </section>

          <section class="section">
            <div class="section-head">
              <div><div class="eyebrow">Словарь</div><h2>Слова по темам</h2></div>
              <a href="#/kb/lexicon/people" class="text-link">Весь словарь ${icon("arrowRight", 14)}</a>
            </div>
            <div class="topic-grid">
              ${DATA.topics.map((t) => dashboardTopicCard(t, stats)).join("")}
            </div>
          </section>

          <div class="notice notice--demo">
            <div class="notice__icon">${icon("info", 19)}</div>
            <div><b>Это прототип по вашим материалам.</b> ${esc(DATA.meta.note)} <a href="#/kb/course">Карта курса</a> · <a href="#/settings">Настройки и сброс</a></div>
          </div>
        </div>

        <aside class="dash-side">
          <section class="side-card side-card--today">
            <div class="side-card__head"><div><div class="eyebrow">План</div><h2>Сегодня</h2></div><span class="side-card__badge">${done}/${goal}</span></div>
            <div class="today-goal-bar"><span style="width:${stats.dailyPct}%"></span></div>
            <p class="side-card__lead">${goalDone ? "Цель дня выполнена. Можно закрепить ещё или отдохнуть." : "Один короткий подход: слова, грамматика и чтение по пройденному."}</p>
            <div class="today-breakdown">
              <div><span class="today-breakdown__icon today-breakdown__icon--coral">${icon("cards", 17)}</span><b>6</b><span>слов</span></div>
              <div><span class="today-breakdown__icon today-breakdown__icon--green">${icon("layers", 17)}</span><b>3</b><span>грамматики</span></div>
              <div><span class="today-breakdown__icon today-breakdown__icon--ochre">${icon("ear", 17)}</span><b>3</b><span>чтения</span></div>
            </div>
            <div class="today-facts">
              <span>${icon("repeat", 14)} К повторению: <b>${stats.dueTotal}</b></span>
              <span>${icon("sparkles", 14)} Новых в программе: <b>${stats.newTotal}</b></span>
            </div>
            <button type="button" class="btn btn--primary btn--block" data-action="start-session" data-mode="daily" ${canDaily ? "" : "disabled"}>${icon("sparkles", 16)} ${goalDone ? "Позаниматься ещё" : "Начать тренировку дня"}</button>
            <div class="today-intervals">${icon("clock", 14)} Интервалы: 1 → 3 → 7 → 14 → 30 → 60 дней</div>
          </section>

          <section class="side-card">
            <div class="side-card__head"><div><div class="eyebrow">Работа над ошибками</div><h2>Слабые места</h2></div>${stats.mistakesCount ? `<span class="side-card__badge side-card__badge--rose">${stats.mistakesCount}</span>` : ""}</div>
            ${mistakesPreview(stats)}
          </section>

          <section class="side-card side-card--listen">
            <div class="side-card__head"><div><div class="eyebrow">Аудирование</div><h2>Слушаем на слух</h2></div><span class="side-card__badge">${stats.listening.doneLevels}/${stats.listening.totalLevels}</span></div>
            <p class="side-card__lead">Слова, фразы, числа и короткие диалоги — с уровнями сложности и разбором.</p>
            <div class="listen-dash-links">
              ${DATA.listening.sections.map((sec) => `<a class="pill pill--link" href="#/listening/${esc(sec.id)}">${icon(sec.icon, 14)} ${esc(sec.title)}</a>`).join("")}
            </div>
            <a href="#/listening" class="btn btn--ghost btn--sm btn--block">${icon("headphones", 15)} Открыть аудирование ${icon("arrowRight", 13)}</a>
          </section>

          <section class="side-card side-card--tip">
            <div class="side-card__tip-icon">${icon("lightbulb", 19)}</div>
            <div><b>Совет</b><p>Не гонитесь за количеством: короткая тренировка каждый день работает лучше, чем час раз в неделю. Интервалы сами вернут то, что нужно повторить.</p></div>
          </section>
        </aside>
      </div>`;
  }

  // ── Тренажёр ─────────────────────────────────────────────────────────────
  function modeCard(mode, info, filter) {
    const lessonAttr = filter !== "all" && mode !== "mistakes" && mode !== "review" ? ` data-lesson-id="${filter}"` : "";
    const meta = [];
    if (info.due) meta.push(`<span class="meta-pill meta-pill--due">${icon("repeat", 12)} к повторению ${info.due}</span>`);
    if (info.fresh) meta.push(`<span class="meta-pill">${icon("sparkles", 12)} новых ${info.fresh}</span>`);
    if (mode === "mistakes" && !info.ready) meta.push(`<span class="meta-pill meta-pill--muted">${icon("lock", 12)} ошибок пока нет</span>`);
    if (!info.ready && mode !== "mistakes") meta.push(`<span class="meta-pill meta-pill--muted">${icon("lock", 12)} ${esc(info.note)}</span>`);
    return `<article class="mode-card mode-card--${info.accent} ${info.ready ? "" : "is-disabled"}">
      <div class="mode-card__top">
        <span class="mode-card__icon">${icon(info.icon, 22)}</span>
        <span class="mode-card__ko">${esc(info.ko)}</span>
      </div>
      <h3>${esc(info.title)}</h3>
      <p>${esc(info.desc)}</p>
      <div class="mode-card__meta">${meta.join("")}${info.note && !meta.some((m) => m.includes("meta-pill--muted")) ? `<span class="mode-card__note">${esc(info.note)}</span>` : ""}</div>
      <div class="mode-card__foot">
        <span class="mode-card__count">${info.ready ? `${info.count} ${plural(info.count, ["задание", "задания", "заданий"])}` : "недоступно"}</span>
        <button type="button" class="btn ${info.ready ? "btn--primary" : "btn--ghost"} btn--sm" data-action="start-session" data-mode="${mode}"${lessonAttr} ${info.ready ? "" : "disabled"}>${info.ready ? `${icon("play", 13)} Начать` : icon("lock", 13)}</button>
      </div>
    </article>`;
  }

  function trainerHtml(stats) {
    let filter = state.trainerLesson;
    if (filter !== "all" && !Store.isCovered(filter)) {
      filter = "all";
      state.trainerLesson = "all";
    }
    const coveredLessons = DATA.course.lessons.filter((l) => Store.isCovered(l.id));
    const opts = filter !== "all" ? { lessonId: filter } : {};
    const daily = Trainer.modeInfo("daily", opts);
    const modes = ["review", "words", "grammar", "reading", "writing", "test", "mistakes"].map((mode) => ({
      mode,
      info: Trainer.modeInfo(mode, opts)
    }));
    const filterText = filter === "all" ? "по всем пройденным урокам" : Store.lessonLabel(filter) === "Хангыль" ? "по вводному блоку «Хангыль»" : `по уроку ${lessonNumber(filter)}`;

    return `
      ${Ref.pageHead({
        eyebrow: "Тренажёр · 연습",
        title: "Тренажёр",
        lead: "Задания собираются только из пройденных уроков. Отвечайте — тренажёр запоминает, что уже уверенно, и возвращает к тому, что западает. Ничего не нужно настраивать вручную.",
        aside: `<div class="head-stat"><span class="head-stat__num">${stats.dueTotal}</span><span>к повторению<br>сейчас</span></div><div class="head-stat"><span class="head-stat__num">${stats.newTotal}</span><span>новых<br>в программе</span></div>`
      })}

      <div class="trainer-filter">
        <div class="trainer-filter__left">
          <span class="trainer-filter__label">${icon("layers", 16)} Материал</span>
          <label class="select-field select-field--inline">
            <select id="trainer-lesson-select" aria-label="Выбрать урок для тренировки">
              <option value="all" ${filter === "all" ? "selected" : ""}>Все пройденные (${coveredLessons.length})</option>
              ${coveredLessons.map((l) => `<option value="${l.id}" ${filter === l.id ? "selected" : ""}>${esc(Store.lessonLabel(l.id))} · ${esc(l.title)}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="trainer-filter__note">${icon("lock", 14)}<span>Доступны только пройденные уроки. Отметить — в <a href="#/kb/course">карте курса</a>.</span></div>
      </div>

      <section class="daily-card">
        <span class="daily-card__glyph" aria-hidden="true">오늘</span>
        <div class="daily-card__main">
          <div class="hero__eyebrow"><span class="hero__dot"></span> 오늘의 공부 · один подход</div>
          <h2>Тренировка дня</h2>
          <p>Слова, грамматика и чтение в одной короткой сессии ${esc(filterText)}. Хороший способ не выбирать, что делать сегодня.</p>
          <div class="daily-card__facts">
            <span>${icon("cards", 15)} 6 слов</span>
            <span>${icon("layers", 15)} 3 грамматики</span>
            <span>${icon("ear", 15)} 3 чтения</span>
            <span>${icon("clock", 15)} 5–7 минут</span>
          </div>
          <button type="button" class="btn btn--cream btn--lg" data-action="start-session" data-mode="daily"${filter !== "all" ? ` data-lesson-id="${filter}"` : ""} ${daily.ready ? "" : "disabled"}>${icon("sparkles", 18)} Начать тренировку ${icon("arrowRight", 16)}</button>
          ${daily.ready ? "" : `<p class="daily-card__warn">${icon("info", 14)} ${esc(daily.note)}</p>`}
        </div>
        <div class="daily-card__side">
          ${goalRing(stats.dailyPct, { size: 132, className: "goal-ring--daily" })}
          <div class="daily-card__side-text">
            <div><b>${stats.today.answers}</b> / ${stats.dailyGoal} упражнений сегодня</div>
            <div>${icon("repeat", 13)} К повторению: ${daily.due} · новых: ${daily.fresh}</div>
          </div>
        </div>
      </section>

      <div class="section-head section-head--modes">
        <div><div class="eyebrow">Режимы</div><h2>Что тренируем</h2></div>
        <span class="section-head__hint">${icon("info", 14)} Режимы используют один и тот же пройденный материал</span>
      </div>
      <div class="mode-grid">
        ${modes.map(({ mode, info }) => modeCard(mode, info, filter)).join("")}
      </div>

      <section class="how-card">
        <div class="how-card__intro">
          <div class="eyebrow">Интервальные повторения</div>
          <h2>Тренажёр помнит, что когда вернуть</h2>
          <p>Это не бесконечная случайная викторина. Каждое слово, правило и правило чтения живёт в своей «коробке» и возвращается ровно тогда, когда пора повторить.</p>
        </div>
        <div class="how-steps">
          <div class="how-step"><span class="how-step__num">01</span><b>Верный ответ</b><p>Карточка уходит дальше: 1 → 3 → 7 → 14 → 30 → 60 дней. После третьего верного ответа правило считается освоенным.</p></div>
          <div class="how-step"><span class="how-step__num">02</span><b>Ошибка</b><p>Карточка возвращается через 10 минут и попадает в банк ошибок. Вопрос можно переиграть в режиме «Работа над ошибками».</p></div>
          <div class="how-step"><span class="how-step__num">03</span><b>Закрепление</b><p>Если всё повторено, тренажёр добирает вопросы из пройденного, но не сдвигает расписание — просто чтобы практика не прерывалась.</p></div>
        </div>
      </section>`;
  }

  // ── Прогресс ─────────────────────────────────────────────────────────────
  function masteryRow(kind, item, stats) {
    const key = Store.itemKey(kind, item.id);
    const p = Store.progressFor(key);
    const covered = Store.isCovered(item.lesson);
    const title = kind === "grammar" ? item.title : item.title || item.koTitle;
    if (!covered) {
      return `<div class="mastery-row is-locked">
        <div class="mastery-row__main"><b>${esc(title)}</b><span>${esc(Store.lessonLabel(item.lesson))} · не в программе</span></div>
        <span class="badge badge--new"><span class="badge__dot"></span>не начато</span>
      </div>`;
    }
    const pips = Array.from({ length: 6 }, (_, i) => `<i class="${i < p.box ? "is-on" : ""}"></i>`).join("");
    const statusLabel = p.status === "known" ? "Освоено" : p.status === "learning" ? "В процессе" : "Не начато";
    const dueText = p.due ? (p.due <= Date.now() ? "пора повторить" : `повтор ${formatDue(p.due)}`) : "";
    return `<div class="mastery-row">
      <div class="mastery-row__main"><b>${esc(title)}</b><span>${esc(Store.lessonLabel(item.lesson))} · ${p.correct} верно / ${p.wrong} ошибок${dueText ? ` · ${dueText}` : ""}</span></div>
      <div class="mastery-row__right">
        <span class="box-pips" title="Коробка повторения">${pips}</span>
        <span class="badge badge--${p.status}"><span class="badge__dot"></span>${statusLabel}</span>
      </div>
    </div>`;
  }

  function progressHtml(stats) {
    const maxDay = Math.max(stats.dailyGoal, ...stats.days.map((d) => d.answers), 1);
    const goal = stats.dailyGoal;
    const activityBars = stats.days
      .map((d) => {
        const h = d.answers ? Math.max(8, Math.round((d.answers / maxDay) * 100)) : 3;
        return `<div class="bar-col ${d.isToday ? "is-today" : ""}" title="${d.answers} ${plural(d.answers, ["упражнение", "упражнения", "упражнений"])}${d.correct ? `, верно ${d.correct}` : ""}">
          <div class="bar-col__val">${d.answers || ""}</div>
          <div class="bar-col__track"><div class="bar-col__bar ${d.answers >= goal ? "is-goal" : ""} ${d.answers ? "" : "is-empty"}" style="height:${h}%"></div></div>
          <div class="bar-col__label">${esc(d.label)}<span>${d.day}</span></div>
        </div>`;
      })
      .join("");
    const topicRows = stats.topics
      .map((t) => {
        const pct = t.eligible ? Math.round((t.known / t.eligible) * 100) : 0;
        return `<div class="topic-progress-row">
          <div class="topic-progress-row__head"><span>${t.emoji} ${esc(t.title)}</span><span>${t.eligible ? `${t.known} / ${t.eligible}` : "—"}${t.eligible ? "" : ` · пока нет в программе`}</span></div>
          <div class="mini-bar mini-bar--topic" style="--topic-color:${t.color}"><span style="width:${pct}%"></span></div>
          <div class="topic-progress-row__sub">${t.eligible ? `${t.learning} учу · ${t.fresh} новых${t.due ? ` · ${t.due} к повторению` : ""}` : "урок ещё не отмечен как пройденный"}</div>
        </div>`;
      })
      .join("");

    const coveredGrammar = DATA.grammar.filter((g) => Store.isCovered(g.lesson));
    const coveredReading = DATA.reading.filter((r) => Store.isCovered(r.lesson));

    return `
      ${Ref.pageHead({
        eyebrow: "Прогресс · 기록",
        title: "Прогресс",
        lead: "Как идёт повторение, что уже освоено и где вы спотыкаетесь. Всё считается по вашим ответам; данные хранятся локально в этом браузере.",
        aside: `<div class="head-stat"><span class="head-stat__num">${stats.accuracy}%</span><span>точность<br>ответов</span></div><div class="head-stat"><span class="head-stat__num">${stats.totalAnswers}</span><span>ответов<br>всего</span></div>`
      })}

      <section class="progress-stats">
        <div class="progress-stat"><span class="progress-stat__icon progress-stat__icon--flame">${icon("flame", 20)}</span><div><b>${stats.streak}</b><span>${plural(stats.streak, ["день", "дня", "дней"])} подряд</span></div></div>
        <div class="progress-stat"><span class="progress-stat__icon progress-stat__icon--green">${icon("checkCircle", 20)}</span><div><b>${stats.correctAnswers}</b><span>верных ответов</span></div></div>
        <div class="progress-stat"><span class="progress-stat__icon progress-stat__icon--coral">${icon("clock", 20)}</span><div><b>${stats.sessions}</b><span>${plural(stats.sessions, ["тренировка", "тренировки", "тренировок"])} завершено</span></div></div>
        <div class="progress-stat"><span class="progress-stat__icon progress-stat__icon--rose">${icon("repeat", 20)}</span><div><b>${stats.mistakesCount}</b><span>${plural(stats.mistakesCount, ["ошибка", "ошибки", "ошибок"])} в банке</span></div></div>
      </section>

      <section class="panel chart-panel">
        <div class="panel__head">
          <div><div class="eyebrow">Активность</div><h2>Последние 14 дней</h2></div>
          <div class="chart-legend"><span><i class="legend-dot legend-dot--goal"></i> цель дня выполнена</span><span><i class="legend-dot"></i> упражнения</span><span>цель: ${goal} в день</span></div>
        </div>
        <div class="bar-chart-wrap">
          <div class="bar-chart">${activityBars}</div>
          ${stats.totalAnswers === 0 ? `<div class="chart-empty"><b>Пока нет активности</b><span>Начните тренировку — здесь появятся столбцы ответов за день.</span></div>` : ""}
        </div>
        <div class="chart-foot">${icon("info", 14)} Высота столбца — количество ответов за день. Золотым отмечается день, когда цель дня выполнена.</div>
      </section>

      <div class="progress-grid">
        <section class="panel">
          <div class="panel__head">
            <div><div class="eyebrow">Словарь</div><h2>Слова по темам</h2></div>
            <a href="#/kb/lexicon/people" class="text-link">Открыть словарь ${icon("arrowRight", 13)}</a>
          </div>
          <div class="vocab-status-strip">
            <div class="vocab-status-strip__bar">
              <span class="seg seg--known" style="width:${stats.vocab.eligible ? (stats.vocab.known / stats.vocab.eligible) * 100 : 0}%"></span>
              <span class="seg seg--learning" style="width:${stats.vocab.eligible ? (stats.vocab.learning / stats.vocab.eligible) * 100 : 0}%"></span>
              <span class="seg seg--new" style="width:${stats.vocab.eligible ? (stats.vocab.fresh / stats.vocab.eligible) * 100 : 0}%"></span>
            </div>
            <div class="vocab-status-strip__legend">
              <span><i class="legend-dot legend-dot--known"></i> знаю <b>${stats.vocab.known}</b></span>
              <span><i class="legend-dot legend-dot--learning"></i> учу <b>${stats.vocab.learning}</b></span>
              <span><i class="legend-dot legend-dot--new"></i> новых <b>${stats.vocab.fresh}</b></span>
            </div>
          </div>
          <div class="topic-progress">${topicRows}</div>
        </section>

        <div class="progress-col">
          <section class="panel">
            <div class="panel__head">
              <div><div class="eyebrow">Грамматика</div><h2>Освоение правил</h2></div>
              <span class="panel__count">${coveredGrammar.filter((g) => Store.status(Store.itemKey("grammar", g.id)) === "known").length} / ${coveredGrammar.length} освоено</span>
            </div>
            <div class="mastery-list">${coveredGrammar.map((g) => masteryRow("grammar", g, stats)).join("") || Ref.emptyState("Нет пройденных правил", "Отметьте урок пройденным в карте курса.", "")}</div>
            <div class="panel__note">${icon("info", 14)} «Освоено» — правило прошло три верных повтора подряд и вернётся через 7 дней.</div>
          </section>
          <section class="panel">
            <div class="panel__head">
              <div><div class="eyebrow">Чтение</div><h2>Правила произношения</h2></div>
              <span class="panel__count">${coveredReading.filter((r) => Store.status(Store.itemKey("reading", r.id)) === "known").length} / ${coveredReading.length} освоено</span>
            </div>
            <div class="mastery-list">${coveredReading.map((r) => masteryRow("reading", r, stats)).join("") || Ref.emptyState("Нет пройденных правил чтения", "Отметьте урок пройденным в карте курса.", "")}</div>
          </section>
        </div>
      </div>

      <div class="progress-grid progress-grid--lower">
        <section class="panel">
          <div class="panel__head">
            <div><div class="eyebrow">Ошибки</div><h2>Банк ошибок</h2></div>
            <div class="panel__actions">
              ${stats.mistakesCount ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="mistakes">${icon("repeat", 14)} Повторить все</button>` : ""}
              ${stats.mistakesCount ? `<button type="button" class="btn btn--ghost btn--sm" data-action="clear-mistakes">${icon("trash", 14)} Очистить</button>` : ""}
            </div>
          </div>
          ${
            stats.mistakesCount
              ? `<div class="mistake-list mistake-list--full">
                  ${stats.mistakes
                    .map(
                      (m, i) => `<div class="mistake-row">
                        <span class="mistake-row__num">${String(i + 1).padStart(2, "0")}</span>
                        <div class="mistake-row__main"><b>${esc(m.short || "Ошибка")}</b><span>${esc(m.label || "")}</span></div>
                        ${m.kbPath ? kbLinkHtml(m.kbPath, "Статья") : ""}
                        <span class="mistake-row__count">×${m.wrong || 1}</span>
                      </div>`
                    )
                    .join("")}
                </div>`
              : `<div class="clean-state"><span class="clean-state__icon">${icon("checkCircle", 24)}</span><div><b>Ошибок пока нет</b><p>Когда вы ошибётесь в тренировке, вопрос попадёт сюда. Его можно будет переиграть отдельно от остальных.</p></div></div>`
          }
          <div class="panel__note">${icon("info", 14)} Вопрос остаётся в банке, пока вы не ответите на него верно в обычной тренировке или в «Работе над ошибками».</div>
        </section>

        <div class="progress-col">
          <section class="panel panel--settings-link">
            <div class="panel__head">
              <div><div class="eyebrow">Настройки</div><h2>Цель, тема и данные</h2></div>
            </div>
            <p class="w-muted">Цель дня, светлая/тёмная тема, экспорт и импорт, перенос из старого Woori и установка на iPhone — в настройках.</p>
            <div class="w-setting-actions">
              <a href="#/settings" class="btn btn--primary btn--sm">${icon("settings", 15)} Открыть настройки</a>
              <a href="#/rewards" class="btn btn--ghost btn--sm">${icon("crown", 15)} Награды и наставники</a>
            </div>
          </section>

          <section class="panel panel--about">
            <div class="panel__head"><div><div class="eyebrow">О прототипе</div><h2>Что дальше</h2></div></div>
            <p>${esc(DATA.meta.note)}</p>
            <ul class="about-list">
              <li>Новые фото закрыли урок 5 (<b>3D5DF8B0</b>, <b>CA918186</b>, <b>34B860BE</b>) и числа урока 6 (<b>F4F5E1C1</b>). 28 старых файлов-заглушек можно удалить — они больше не нужны.</li>
              <li>Словарь получен: <b>21 страница</b>; распознано 8 страниц (119 записей), остальные 13 — в работе. Темы смешанные; часть слов выходит за стр. 146. Перед переносом нужно сверить спорные пары («살다 — смотреть», «뭘 — скоро» и т. п.) и решить, включать ли все слова в отдельный блок «Словарь».</li>
              <li>Два новых фото (<b>52F95EC5</b>, <b>6B066BF0</b>) — праздники, времена года, конструкция способности — за пределами стр. 146; в программу пока не берём.</li>
              <li>После стр. 146 — грамматика урока 6 (V-(으)세요, счётные слова, вопрос о цене), когда будете готовы; сейчас она в прототип не входит.</li>
            </ul>
          </section>
        </div>
      </div>

      ${Listening.progressPanel()}

      <section class="panel panel--materials">
        <div class="panel__head">
          <div><div class="eyebrow">Материалы</div><h2>Что с чем сверено</h2></div>
          <span class="panel__count">учебник стр. 24–146 · словарь 21 стр.</span>
        </div>
        <div class="materials-grid">
          <div class="materials-row"><b>Хангыль и чтение</b><span>фото 4525–4535 · учебник стр. 24–51</span></div>
          <div class="materials-row"><b>Урок 1 · Знакомство</b><span>фото 4533–4541 · учебник стр. 52–69</span></div>
          <div class="materials-row"><b>Урок 2 · Предметы</b><span>фото 4542–4546 · учебник стр. 70–89</span></div>
          <div class="materials-row"><b>Урок 3 · Действия</b><span>фото 4547–4554 · учебник стр. 90–107</span></div>
          <div class="materials-row"><b>Урок 4 · Где это?</b><span>фото 4555–4556, 828E582E · учебник стр. 108–125</span></div>
          <div class="materials-row"><b>Урок 5 · Прошлое</b><span>фото 3D5DF8B0, CA918186, 34B860BE · учебник стр. 126–143</span></div>
          <div class="materials-row"><b>Урок 6 · Еда и деньги</b><span>числа: F4F5E1C1 · еда/цены: стр. 144–146 и словарь · в тренажёре выключен</span></div>
          <div class="materials-row"><b>Словарь · 21 страница</b><span>распознано 8 страниц (119 записей); смешанные темы; остальные 13 — в работе</span></div>
          <div class="materials-row"><b>Дубли и заглушки</b><span>32 новых фото — дубли IMG; 28 уникальных новых страниц; 28 заглушек можно удалить</span></div>
          <div class="materials-row"><b>За пределами стр. 146</b><span>52F95EC5, 6B066BF0 — праздники, времена года, способность; пока не в программе</span></div>
        </div>
        <div class="panel__note">${icon("info", 14)} В прототип не входит ничего после стр. 146: грамматика урока 6 (V-(으)세요, счётные слова, вопрос о цене), уроки 7–8 и «Романс 한국어». Словарь — отдельный слой обязательных слов; грамматика и чтение по-прежнему только до стр. 146.</div>
      </section>`;
  }

  // ── Сессия: вопрос, проверка, итог ───────────────────────────────────────
  function resetUI() {
    return { selected: null, built: [], text: "", checked: false, result: null, autoPlayed: false };
  }

  function currentQuestion() {
    return state.session ? state.session.questions[state.session.index] : null;
  }

  function canCheck(q, ui) {
    if (!q || !ui) return false;
    if (["choice", "particle", "error", "context_choice", "read_choice", "listen_choice", "choice_ko_ru", "choice_ru_ko", "listen", "listen_ko", "example_ru", "example_ko"].includes(q.qtype)) {
      return ui.selected !== null;
    }
    if (q.qtype === "build" || q.qtype === "syllables" || q.qtype === "transform") {
      return ui.built.length === q.answerTokens.length;
    }
    if (q.qtype === "type_ru" || q.qtype === "type_ko") {
      return ui.text.trim().length > 0;
    }
    return false;
  }

  function buildResponse(q, ui) {
    if (["choice", "particle", "error", "context_choice", "read_choice", "listen_choice", "choice_ko_ru", "choice_ru_ko", "listen", "listen_ko", "example_ru", "example_ko"].includes(q.qtype)) {
      return { type: "index", index: ui.selected };
    }
    if (q.qtype === "build" || q.qtype === "syllables" || q.qtype === "transform") {
      return { type: "tokens", tokens: ui.built.map((b) => b.value) };
    }
    return { type: "text", text: ui.text };
  }

  function kbLinkHtml(path, label = "") {
    if (!path) return "";
    const title = KB && typeof KB.title === "function" ? KB.title(path) : "";
    const text = label || (title ? `Статья «${title}» в справочнике` : "Статья в справочнике");
    return `<a class="fb-kb__link" href="#/kb/${esc(path)}" target="_blank" rel="noopener">${icon("book", 14)} ${esc(text)} ${icon("arrowRight", 12)}</a>`;
  }

  function sessionChips(q) {
    const chips = [`<span class="chip chip--kind">${KIND_LABEL[q.kind]}</span>`];
    chips.push(`<span class="chip chip--lesson">${esc(Store.lessonLabel(q.lessonId))}</span>`);
    if (q.kind === "grammar") chips.push(`<span class="chip chip--rule">${esc(q.grammarTitle)}</span>`);
    if (q.kind === "reading") chips.push(`<span class="chip chip--rule">${esc(q.ruleTitle)}</span>`);
    if (q.kind === "vocab") {
      const topic = Store.maps.topicMap[q.topicId];
      if (topic) chips.push(`<span class="chip chip--topic-soft">${topic.emoji} ${esc(topic.title)}</span>`);
    }
    if (q.isMistake) chips.push(`<span class="chip chip--rose">${icon("repeat", 12)} из ошибок</span>`);
    else if (q.bonus) chips.push(`<span class="chip chip--bonus">${icon("refresh", 12)} закрепление</span>`);
    if (q.kbPath) chips.push(`<a class="chip chip--kb" href="#/kb/${esc(q.kbPath)}" target="_blank" rel="noopener">${icon("book", 12)} Справка</a>`);
    return chips.join("");
  }

  function optionsHtml(q, ui) {
    const isError = q.kind === "grammar" && q.qtype === "error";
    const isParticles = q.kind === "grammar" && q.qtype === "particle";
    const isLong = q.qtype === "example_ko" || q.qtype === "example_ru";
    const layout = isError || isLong ? "options--stack" : isParticles ? "options--pills" : "options--grid";
    return `<div class="options ${layout}">
      ${q.options
        .map((opt, idx) => {
          let cls = "option";
          let mark = "";
          if (ui.checked) {
            cls += " is-locked";
            if (idx === q.answerIndex) {
              cls += " is-correct";
              mark = `<span class="option__mark">${icon("check", 16)}</span>`;
            } else if (idx === ui.selected) {
              cls += " is-wrong";
              mark = `<span class="option__mark option__mark--wrong">${icon("x", 16)}</span>`;
            }
          } else if (ui.selected === idx) {
            cls += " is-selected";
          }
          const isKo = /[가-힣]/.test(opt);
          return `<button type="button" class="${cls}" data-action="session-select" data-index="${idx}" ${ui.checked ? "disabled" : ""}>
            <span class="option__key">${idx + 1}</span>
            <span class="option__text ${isKo ? "ko" : ""}">${esc(opt)}</span>
            ${mark}
          </button>`;
        })
        .join("")}
    </div>`;
  }

  function listenHero(q) {
    return `<div class="listen-hero">
      ${UI.audioButton(q.audio, { label: "Прослушать", id: "question-audio" })}
      <div class="listen-waves" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="listen-hint">${icon("ear", 15)} Нажмите, чтобы прослушать ещё раз</div>
    </div>`;
  }

  function builderHtml(q, ui) {
    const pool = q.qtype === "syllables" ? q.tiles : q.tokens;
    const required = q.answerTokens.length;
    const isSyll = q.qtype === "syllables";
    return `<div class="builder ${isSyll ? "builder--syllables" : ""}">
      <div class="builder__answer ${ui.built.length ? "" : "is-empty"} ${ui.checked ? (ui.result.correct ? "is-correct" : "is-wrong") : ""}">
        ${
          ui.built.length
            ? ui.built
                .map(
                  (b, i) =>
                    `<button type="button" class="token token--placed" data-action="remove-token" data-index="${i}" ${ui.checked ? "disabled" : ""}>${esc(b.value)}${ui.checked ? "" : `<span class="token__x">${icon("x", 11)}</span>`}</button>`
                )
                .join("")
            : `<span class="builder__placeholder">${isSyll ? `Выберите ${required} ${plural(required, ["слог", "слога", "слогов"])}…` : "Нажимайте на слова ниже…"}</span>`
        }
      </div>
      <div class="builder__pool">
        ${pool
          .map((tok, i) => {
            const used = ui.built.some((b) => b.tileIndex === i);
            return `<button type="button" class="token ${used ? "is-used" : ""}" data-action="add-token" data-index="${i}" ${used || ui.checked ? "disabled" : ""}>${esc(tok)}</button>`;
          })
          .join("")}
      </div>
      <div class="builder__note">${ui.checked ? "" : isSyll ? "Соберите всё слово; лишние слоги — ловушки" : "Соберите всё предложение, затем нажмите «Проверить»"}</div>
    </div>`;
  }

  function typeAreaHtml(q, ui) {
    const isKo = q.qtype === "type_ko";
    return `<div class="type-area">
      <input id="answer-input" class="text-input ${ui.checked ? (ui.result.correct ? "is-correct" : "is-wrong") : ""}" type="text" lang="${esc(q.inputLang || "ru")}" value="${esc(ui.text)}" placeholder="${esc(q.placeholder || "Ваш ответ…")}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" ${ui.checked ? "disabled" : ""} />
      ${ui.checked && !ui.result.correct ? `<div class="type-correct">Правильный ответ: <b class="ko">${esc(q.answerText)}</b></div>` : ""}
      ${isKo ? `<div class="type-hint">${icon("info", 14)} Переключите раскладку на корейскую (⌘ + Space). Если раскладки нет — потренируйте сборку слов в режиме «Письмо и ввод».</div>` : ""}
    </div>`;
  }

  function questionBodyHtml(q, ui) {
    const parts = [];
    if (q.kind === "vocab") {
      if (q.qtype === "choice_ko_ru") {
        parts.push(`<div class="quiz-display quiz-display--ko">
          <div class="quiz-word">${esc(q.word.ko)}</div>
          <div class="quiz-word-meta"><span class="pos">${esc(q.word.pos)}</span>${UI.audioButton(q.audio, { label: "Прослушать слово", small: true })}</div>
        </div>`);
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "choice_ru_ko") {
        parts.push(`<div class="quiz-display quiz-display--ru">
          <div class="quiz-word quiz-word--ru">${esc(q.word.ru)}</div>
          <div class="quiz-word-meta"><span class="pos">${esc(q.word.pos)}</span></div>
        </div>`);
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "listen") {
        parts.push(listenHero(q));
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "listen_ko") {
        parts.push(listenHero(q));
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "example_ru") {
        parts.push(`<div class="quiz-display quiz-display--ko">
          <div class="quiz-word quiz-word--example">${esc(q.example.ko)}</div>
          <div class="quiz-word-meta"><span class="pos">Пример · ${esc(q.word.pos)}</span>${UI.audioButton(q.audio, { label: "Прослушать предложение", small: true })}</div>
        </div>`);
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "example_ko") {
        parts.push(`<div class="quiz-display quiz-display--ru">
          <div class="quiz-word quiz-word--ru quiz-word--example">${esc(q.example.ru)}</div>
          <div class="quiz-word-meta"><span class="pos">Выберите корейское предложение</span></div>
        </div>`);
        parts.push(optionsHtml(q, ui));
      } else if (q.qtype === "type_ru" || q.qtype === "type_ko") {
        parts.push(`<div class="quiz-display quiz-display--${q.qtype === "type_ru" ? "ko" : "ru"}">
          <div class="quiz-word ${q.qtype === "type_ko" ? "quiz-word--ru" : ""}">${esc(q.qtype === "type_ru" ? q.word.ko : q.word.ru)}</div>
          <div class="quiz-word-meta">${q.qtype === "type_ru" ? `<span class="pos">${esc(q.word.pos)}</span>${UI.audioButton(q.audio, { label: "Прослушать слово", small: true })}` : `<span class="pos">${esc(q.word.pos)}</span>`}</div>
        </div>`);
        parts.push(typeAreaHtml(q, ui));
      } else if (q.qtype === "syllables") {
        parts.push(`<div class="quiz-display quiz-display--ru">
          <div class="quiz-word quiz-word--ru">${esc(q.word.ru)}</div>
          <div class="quiz-word-meta"><span class="pos">${esc(q.word.pos)}</span></div>
        </div>`);
        parts.push(builderHtml(q, ui));
      }
    } else if (q.kind === "grammar") {
      if (q.qtype === "build" || q.qtype === "transform") {
        parts.push(builderHtml(q, ui));
      } else {
        parts.push(optionsHtml(q, ui));
      }
    } else if (q.kind === "reading") {
      if (q.qtype === "read_choice") {
        parts.push(`<div class="quiz-display quiz-display--ko">
          <div class="quiz-word">${esc(q.example.ko)}</div>
          <div class="quiz-word-meta"><span class="pos">Как это звучит?</span></div>
        </div>`);
        parts.push(optionsHtml(q, ui));
      } else {
        parts.push(listenHero(q));
        parts.push(optionsHtml(q, ui));
      }
    }
    return parts.join("");
  }

  function feedbackHtml(q, ui) {
    if (!ui.checked || !ui.result) return "";
    const correct = ui.result.correct;
    const idx = state.session.index;
    const title = correct ? CORRECT_WORDS[idx % CORRECT_WORDS.length] : WRONG_WORDS[idx % WRONG_WORDS.length];
    let extra = "";
    let explain = "";

    if (q.kind === "vocab") {
      extra = `<div class="fb-word">
        <div class="fb-word__main">
          <div class="fb-word__ko">${esc(q.word.ko)} ${UI.audioButton({ kind: "word", id: q.word.id, text: q.word.ko }, { label: "Прослушать слово", small: true })}</div>
          <div class="fb-word__ru">${esc(q.word.ru)} <span class="pos">${esc(q.word.pos)}</span></div>
        </div>
        ${q.word.example && q.word.example.ko ? `<div class="fb-example">
          <div class="fb-example__text"><span class="ko">${esc(q.word.example.ko)}</span><span class="ru">${esc(q.word.example.ru)}</span></div>
          ${UI.audioButton({ kind: "example", id: q.word.id, text: q.word.example.ko }, { label: "Прослушать пример", small: true })}
        </div>` : ""}
        ${q.word.note ? `<div class="fb-note">${icon("info", 14)} ${esc(q.word.note)}</div>` : ""}
      </div>`;
    } else if (q.kind === "reading") {
      const ex = q.example;
      extra = `<div class="fb-reading">
        <div class="fb-reading__line">
          <span class="fb-reading__ko">${esc(ex.ko)}</span><span class="fb-reading__arrow">→</span><span class="fb-reading__read">${esc(ex.read)}</span><span class="fb-reading__ru">${esc(ex.ru)}</span>
          ${UI.audioButton({ kind: "reading", id: q.ruleId, index: q.exampleIndex + 1, text: ex.ko }, { label: "Прослушать", small: true })}
        </div>
        <div class="fb-rule"><b>${esc(q.ruleTitle)}</b> — ${esc(q.ruleShort)}</div>
        ${ex.note ? `<div class="fb-note">${icon("info", 14)} ${esc(ex.note)}</div>` : ""}
      </div>`;
    } else if (q.kind === "grammar") {
      explain = q.explanation || "";
      const ex = q.example || {};
      const exampleHtml = ex.ko
        ? `<div class="fb-example">
            <div class="fb-example__text"><span class="ko">${esc(ex.ko)}</span><span class="ru">${esc(ex.ru || "")}</span></div>
            ${q.audio ? UI.audioButton(q.audio, { label: "Прослушать предложение", small: true }) : ""}
          </div>`
        : "";
      extra = `<div class="fb-grammar">
        ${exampleHtml}
        <div class="fb-rule"><b>${esc(q.grammarTitle)}</b></div>
      </div>`;
    }

    const kbHtml = q.kbPath ? `<div class="fb-kb">${kbLinkHtml(q.kbPath)}</div>` : "";

    return `<div class="feedback ${correct ? "is-correct" : "is-wrong"}">
      <div class="feedback__head">
        <span class="feedback__icon">${icon(correct ? "checkCircle" : "xCircle", 23)}</span>
        <span class="feedback__title">${title}</span>
        ${!correct && ui.result.userText && ui.result.userText !== "—" ? `<span class="feedback__yours">Ваш ответ: ${esc(ui.result.userText)}</span>` : ""}
      </div>
      ${!correct ? `<div class="fb-correct">Правильный ответ: <b class="${/[가-힣]/.test(q.answerText) ? "ko" : ""}">${esc(q.answerText)}</b></div>` : ""}
      ${explain ? `<p class="feedback__explain">${esc(explain)}</p>` : ""}
      ${extra}
      ${kbHtml}
    </div>`;
  }

  function quizHint(q, ui) {
    if (ui.checked) return "";
    if (["choice", "particle", "error", "context_choice", "read_choice", "listen_choice", "choice_ko_ru", "choice_ru_ko", "listen", "listen_ko", "example_ru", "example_ko"].includes(q.qtype)) {
      return "Можно выбрать клавишами 1–4";
    }
    if (q.qtype === "type_ru" || q.qtype === "type_ko") return "Enter — проверить";
    return "Сначала соберите ответ";
  }

  function renderQuestion() {
    const s = state.session;
    const q = currentQuestion();
    const ui = state.sessionUI;
    const isLast = s.index >= s.questions.length - 1;
    const checkable = canCheck(q, ui);
    const promptIsKo = /[가-힣]/.test(q.prompt) && q.kind !== "grammar";
    return `<div class="quiz-wrap">
      <article class="quiz-card">
        <div class="quiz-meta">${sessionChips(q)}</div>
        <h1 class="quiz-prompt">${esc(q.prompt)}</h1>
        <p class="quiz-instruction">${esc(q.instruction || "")}</p>
        <div class="quiz-body">${questionBodyHtml(q, ui)}</div>
        ${feedbackHtml(q, ui)}
        <div class="quiz-actions">
          ${
            ui.checked
              ? `<button type="button" class="btn btn--primary btn--lg" id="session-primary" data-action="session-primary">${isLast ? "Завершить" : "Далее"} ${icon("arrowRight", 17)}</button><span class="quiz-hint">Enter — ${isLast ? "завершить" : "далее"}</span>`
              : `<button type="button" class="btn btn--primary btn--lg" id="session-primary" data-action="session-primary" ${checkable ? "" : "disabled"}>${icon("check", 17)} Проверить</button><span class="quiz-hint">${esc(quizHint(q, ui))}</span>`
          }
        </div>
      </article>
      <div class="quiz-foot-note">${icon("info", 13)} ${q.bonus ? "Это задание для закрепления — оно не меняет расписание повторений." : "Ответ сразу обновит расписание повторений и статистику."}</div>
    </div>`;
  }

  function summaryHtml() {
    const s = state.session;
    const sum = Trainer.summarize(s);
    const stats = Store.stats();
    const last = s.answers[s.answers.length - 1];
    const titleMap = [
      { min: 90, title: "Отлично!", sub: "Материал идёт легко — так держать." },
      { min: 70, title: "Хорошая работа!", sub: "Основа уже есть, осталось подтянуть пару мест." },
      { min: 0, title: "Есть над чем поработать", sub: "Это нормально: ошибки — часть повторения." }
    ];
    const top = titleMap.find((t) => sum.accuracy >= t.min) || titleMap[titleMap.length - 1];
    const wrong = sum.wrong;
    const goal = stats.dailyGoal;
    const done = stats.today.answers;
    const goalDone = done >= goal;
    const title = s.isTest ? (sum.accuracy >= 70 ? "Тест пройден" : "Тест завершён") : top.title;
    const subtitle = s.isTest ? `Вы ответили верно на ${sum.correct} из ${sum.total} вопросов.` : top.sub;
    const c = 2 * Math.PI * 46;
    const off = c * (1 - sum.accuracy / 100);
    return `<div class="summary-wrap">
      <section class="summary-card">
        <div class="summary-top">
          <div class="summary-confetti" aria-hidden="true"><span>한</span><span>국</span><span>어</span></div>
          <div class="summary-kicker">${esc(s.title)}</div>
          <h1>${esc(title)}</h1>
          <p class="summary-sub">${esc(subtitle)}</p>
        </div>
        ${Woori.rewardHtml({ kind: "trainer" })}
        <div class="summary-score">
          <div class="score-ring" style="width:150px;height:150px">
            <svg viewBox="0 0 110 110" width="150" height="150" aria-hidden="true">
              <circle cx="55" cy="55" r="46" class="score-ring__track"></circle>
              <circle cx="55" cy="55" r="46" class="score-ring__value" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 55 55)"></circle>
            </svg>
            <div class="score-ring__center"><b>${sum.accuracy}%</b><span>точность</span></div>
          </div>
          <div class="summary-facts">
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--green">${icon("checkCircle", 18)}</span><div><b>${sum.correct} из ${sum.total}</b><span>верных ответов</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--coral">${icon("xCircle", 18)}</span><div><b>${wrong.length}</b><span>${plural(wrong.length, ["ошибка", "ошибки", "ошибок"])} — в банк ошибок</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--ochre">${icon("clock", 18)}</span><div><b>${formatDuration(sum.durationMs)}</b><span>${s.isTest ? "время теста" : "время тренировки"}</span></div></div>
            <div class="summary-fact"><span class="summary-fact__icon summary-fact__icon--ink">${icon("target", 18)}</span><div><b>${done} / ${goal}</b><span>цель дня ${goalDone ? "выполнена" : "— ещё немного"}</span></div></div>
          </div>
        </div>
        ${
          goalDone
            ? `<div class="summary-goal-done">${icon("sparkles", 17)} Цель дня выполнена — отличный ритм!</div>`
            : `<div class="summary-goal-progress"><div class="mini-bar"><span style="width:${Math.min(100, Math.round((done / goal) * 100))}%"></span></div><span>До цели дня осталось ${Math.max(0, goal - done)} ${plural(Math.max(0, goal - done), ["упражнение", "упражнения", "упражнений"])}</span></div>`
        }
        ${
          wrong.length
            ? `<div class="summary-wrong">
                <div class="summary-section-head"><h3>${icon("repeat", 17)} Что стоит повторить</h3><span>${wrong.length} ${plural(wrong.length, ["вопрос", "вопроса", "вопросов"])}</span></div>
                <div class="summary-wrong-list">
                  ${wrong
                    .map((a, i) => `<div class="summary-wrong-row">
                      <span class="summary-wrong-row__num">${String(i + 1).padStart(2, "0")}</span>
                      <div class="summary-wrong-row__main">
                        <b>${esc(a.question.title || a.question.prompt)}</b>
                        <span>Ваш ответ: ${esc(a.result.userText)} → верно: <b class="${/[가-힣]/.test(a.result.correctText) ? "ko" : ""}">${esc(a.result.correctText)}</b></span>
                      </div>
                      ${a.question.audio ? UI.audioButton(a.question.audio, { label: "Прослушать", small: true }) : ""}
                      ${a.question.kbPath ? kbLinkHtml(a.question.kbPath, "Статья") : ""}
                    </div>`)
                    .join("")}
                </div>
              </div>`
            : `<div class="summary-perfect">${icon("star", 20)} <div><b>Без ошибок!</b><span>${s.isTest ? "Отличный результат для теста." : "Можно переходить к следующей порции нового или повторить позже."}</span></div></div>`
        }
        <div class="summary-actions">
          ${wrong.length || stats.mistakesCount ? `<button type="button" class="btn btn--primary" data-action="start-session" data-mode="mistakes">${icon("repeat", 16)} Повторить ошибки${stats.mistakesCount ? ` <span class="btn__count">${stats.mistakesCount}</span>` : ""}</button>` : ""}
          <button type="button" class="btn btn--ghost" data-action="repeat-session">${icon("refresh", 16)} Ещё раз</button>
          <button type="button" class="btn btn--ghost" data-action="session-home">${icon("home", 16)} На главную</button>
        </div>
        <div class="summary-note">${icon("info", 14)} Верные ответы вернутся по интервалам: 1 → 3 → 7 → 14 → 30 → 60 дней. Ошибки уже в банке — их можно переиграть в любой момент.</div>
      </section>
    </div>`;
  }

  function renderSession() {
    const s = state.session;
    if (!s) return "";
    const finished = !!s.finishedAt;
    const q = currentQuestion();
    const idx = s.index;
    const total = s.questions.length;
    const pct = finished ? 100 : Math.round((idx / total) * 100);
    return `<div class="session-layer">
      <header class="session-top">
        <button type="button" class="session-exit" data-action="exit-session" aria-label="Выйти из тренировки">${icon("arrowLeft", 18)}<span>Выйти</span></button>
        <div class="session-top__center">
          <div class="session-top__title">${esc(s.title)}</div>
          <div class="session-top__sub">${esc(s.subtitle)}</div>
        </div>
        <div class="session-top__right">
          ${!finished && s.isTest ? `<span class="session-timer" id="session-timer">${icon("clock", 15)} 0:00</span>` : ""}
          <span class="session-count">${finished ? "Итог" : `Вопрос ${idx + 1} / ${total}`}</span>
        </div>
      </header>
      <div class="session-progress"><span style="width:${pct}%"></span></div>
      <div class="session-scroll">
        ${finished ? summaryHtml() : renderQuestion()}
      </div>
    </div>`;
  }

  // ── Запуск и завершение сессии ───────────────────────────────────────────
  function startTimer() {
    stopTimer();
    state.timerId = setInterval(() => {
      const el = document.getElementById("session-timer");
      if (!el || !state.session || state.session.finishedAt) return;
      el.innerHTML = `${icon("clock", 15)} ${formatDuration(Date.now() - state.session.startedAt)}`;
    }, 500);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startSession(mode, opts = {}) {
    const session = Trainer.buildSession(mode, opts || {});
    if (!session) {
      let msg = "Для этого режима пока нет материала.";
      if (!Store.coveredSet().size) msg = "Сначала отметьте хотя бы один урок пройденным в курсе (Справочник → Курс по урокам).";
      else if (mode === "review") msg = "В пройденных уроках пока нет грамматики для разминки.";
      else if (mode === "mistakes") msg = "Ошибок пока нет — отличная работа!";
      else if (opts.lessonId && !Store.isCovered(opts.lessonId)) msg = "Этот урок ещё не отмечен как пройденный.";
      else if (mode === "reading") msg = "В пройденных уроках пока нет правил чтения.";
      else if (mode === "grammar") msg = "В пройденных уроках пока нет грамматики.";
      else if (mode === "words") msg = "В пройденных уроках пока нет слов.";
      UI.toast(msg, "info");
      return;
    }
    UI.closeModal();
    UI.stopAudio();
    state.lastSessionConfig = { mode, opts: { ...opts } };
    state.session = session;
    state.sessionUI = resetUI();
    state.timerId = null;
    if (session.isTest) startTimer();
    render({ sessionScroll: "top" });
    window.scrollTo(0, 0);
  }

  function resetQuestionUI() {
    state.sessionUI = resetUI();
  }

  function finishSession() {
    const s = state.session;
    if (!s || s.finishedAt) return;
    s.finishedAt = Date.now();
    Store.incrementSessions();
    stopTimer();
    UI.stopAudio();
    render({ sessionScroll: "top" });
    window.scrollTo(0, 0);
  }

  function leaveSessionTo(hash, { silent = false } = {}) {
    const hadAnswers = !!(state.session && state.session.answers.length);
    stopTimer();
    UI.stopAudio();
    state.session = null;
    state.sessionUI = null;
    document.body.classList.remove("session-open");
    if (hash) {
      if (location.hash === hash) {
        applyRoute();
        render();
        window.scrollTo(0, 0);
      } else {
        location.hash = hash;
      }
    } else {
      render();
    }
    if (hadAnswers && !silent) UI.toast("Ответы сохранены", "success");
  }

  async function exitSession() {
    const s = state.session;
    if (!s) return;
    if (!s.finishedAt && s.answers.length > 0) {
      const ok = await UI.confirmDialog({
        title: "Выйти из тренировки?",
        message: "Отвеченные задания уже сохранены. Текущий вопрос останется без ответа — к тренировке можно вернуться позже.",
        confirmLabel: "Выйти",
        cancelLabel: "Продолжить",
        danger: true
      });
      if (!ok) return;
    }
    leaveSessionTo(null);
  }

  function repeatSession() {
    const cfg = state.lastSessionConfig;
    if (!cfg) {
      leaveSessionTo("#/home");
      return;
    }
    const session = Trainer.buildSession(cfg.mode, cfg.opts || {});
    if (!session) {
      UI.toast(cfg.mode === "mistakes" ? "Ошибок больше нет — отличная работа!" : "Материал для повтора пока недоступен.", "info");
      return;
    }
    UI.closeModal();
    UI.stopAudio();
    state.session = session;
    state.sessionUI = resetUI();
    state.timerId = null;
    if (session.isTest) startTimer();
    render({ sessionScroll: "top" });
    window.scrollTo(0, 0);
  }

  // ── Обработчики действий сессии ──────────────────────────────────────────
  function handlePrimary() {
    const s = state.session;
    if (!s || s.finishedAt) return;
    const q = currentQuestion();
    const ui = state.sessionUI;
    if (!q || !ui) return;
    if (!ui.checked) {
      if (!canCheck(q, ui)) return;
      const response = buildResponse(q, ui);
      const result = Trainer.check(q, response);
      ui.checked = true;
      ui.result = result;
      s.answers.push({ question: q, response, result, correct: result.correct });
      Trainer.recordAnswer(s, q, result);
      render({ sessionScroll: "keep" });
      setTimeout(() => {
        const fb = document.querySelector(".feedback");
        if (fb && typeof fb.scrollIntoView === "function") {
          try {
            fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } catch (e) {
            /* ignore */
          }
        }
      }, 40);
    } else if (s.index >= s.questions.length - 1) {
      finishSession();
    } else {
      s.index += 1;
      state.sessionUI = resetUI();
      render({ sessionScroll: "top" });
      window.scrollTo(0, 0);
    }
  }

  function selectOption(idx) {
    const s = state.session;
    if (!s || s.finishedAt || !state.sessionUI || state.sessionUI.checked) return;
    const q = currentQuestion();
    if (!q || !q.options || idx < 0 || idx >= q.options.length) return;
    state.sessionUI.selected = idx;
    render({ sessionScroll: "keep" });
  }

  function addToken(tileIndex) {
    const s = state.session;
    if (!s || s.finishedAt || !state.sessionUI || state.sessionUI.checked) return;
    const q = currentQuestion();
    if (!q || !state.sessionUI) return;
    const pool = q.qtype === "syllables" ? q.tiles : q.tokens;
    if (!pool || tileIndex < 0 || tileIndex >= pool.length) return;
    if (state.sessionUI.built.some((b) => b.tileIndex === tileIndex)) return;
    state.sessionUI.built.push({ value: pool[tileIndex], tileIndex });
    render({ sessionScroll: "keep" });
  }

  function removeToken(builtIndex) {
    const s = state.session;
    if (!s || s.finishedAt || !state.sessionUI || state.sessionUI.checked) return;
    state.sessionUI.built.splice(builtIndex, 1);
    render({ sessionScroll: "keep" });
  }

  // ── Модалки справочника ──────────────────────────────────────────────────
  function openGrammar(id) {
    const g = Store.maps.grammarMap[id];
    if (!g) return;
    const modal = Ref.grammarModal(g);
    UI.openModal({ kicker: modal.kicker, title: modal.title, body: modal.body, footer: modal.footer, className: "modal-panel--grammar" });
  }

  function openWord(id) {
    const w = Store.maps.wordMap[id];
    if (!w) return;
    const modal = Ref.wordModal(w);
    UI.openModal({ kicker: modal.kicker, title: modal.title, body: modal.body, footer: modal.footer, className: "modal-panel--word" });
  }

  // ── Роутинг и рендер ─────────────────────────────────────────────────────
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    if (parts[0] === "reference") {
      const map = { grammar: "grammar/g_eunneun", reading: "hangul/reading/r_batchim", vocab: "lexicon/people", course: "course" };
      return { route: "kb", kbPath: map[parts[1]] || "home" };
    }
    if (parts[0] === "kb") {
      const kbPath = parts.slice(1).join("/") || "home";
      return { route: "kb", kbPath };
    }
    if (parts[0] === "listening") {
      const listenSection = ["words", "phrases", "numbers", "dialogues"].includes(parts[1]) ? parts[1] : "";
      return { route: "listening", listenSection };
    }
    if (["home", "trainer", "progress", "rewards", "settings"].includes(parts[0])) return { route: parts[0] };
    return { route: "home" };
  }

  function applyRoute() {
    const r = parseHash();
    state.route = r.route;
    state.kbPath = r.kbPath || "home";
    state.listenSection = r.route === "listening" ? r.listenSection || "" : "";
  }

  function pageTitle() {
    if (state.session) {
      return state.session.finishedAt ? `Итог · ${state.session.title} · Woori` : `${state.session.title} · Woori`;
    }
    if (state.route === "kb") return `${KB ? KB.title(state.kbPath) : "Справочник"} · Справочник · Woori`;
    if (state.route === "trainer") return "Тренажёр · Woori";
    if (state.route === "listening") {
      const names = { words: "Слова", phrases: "Фразы", numbers: "Числа", dialogues: "Диалоги" };
      return state.listenSection ? `${names[state.listenSection] || "Аудирование"} · Аудирование · Woori` : "Аудирование · Woori";
    }
    if (state.route === "progress") return "Прогресс · Woori";
    if (state.route === "rewards") return "Награды · Woori";
    if (state.route === "settings") return "Настройки · Woori";
    return "Woori · 우리 — Корейский с любимой группой";
  }

  function render(opts = {}) {
    const app = document.getElementById("app");
    if (!app) return;
    const prevScroll = window.scrollY;
    const prevSessionScroll = document.querySelector(".session-scroll")?.scrollTop || 0;

    if (state.session) {
      document.body.classList.add("session-open");
      app.innerHTML = renderSession();
      const sc = document.querySelector(".session-scroll");
      if (sc) {
        if (opts.sessionScroll === "keep") sc.scrollTop = prevSessionScroll;
        else sc.scrollTop = 0;
      }
    } else {
      document.body.classList.remove("session-open");
      const stats = Store.stats();
      let content;
      if (state.route === "kb") content = KB.page(state.kbPath);
      else if (state.route === "trainer") content = trainerHtml(stats);
      else if (state.route === "listening") content = Listening.page(state.listenSection);
      else if (state.route === "progress") content = progressHtml(stats);
      else if (state.route === "rewards") content = Woori.rewardsPage(stats);
      else if (state.route === "settings") content = Woori.settingsPage(stats);
      else content = Woori.homePage(stats);
      app.innerHTML = renderShell(content, stats);
      if (opts.preserveScroll) window.scrollTo(0, prevScroll);
      else window.scrollTo(0, 0);
    }
    document.title = pageTitle();
    afterRender();
  }

  function afterRender() {
    if (state.session && !state.session.finishedAt) {
      const q = currentQuestion();
      const ui = state.sessionUI;
      if (q && ui && q.autoPlay && q.audio && !ui.autoPlayed) {
        ui.autoPlayed = true;
        UI.autoPlay(q.audio, "question-audio");
      }
    }
  }

  function refreshRefResults() {
    const el = document.getElementById("ref-results");
    if (!el) return;
    el.innerHTML = Ref.refreshList(state);
  }

  function toggleLesson(lessonId) {
    const lesson = Store.maps.lessonMap[lessonId];
    if (!lesson) return;
    const next = !Store.isCovered(lessonId);
    Store.setCovered(lessonId, next);
    if (!next && state.trainerLesson === lessonId) state.trainerLesson = "all";
    UI.toast(
      next ? `${Store.lessonLabel(lessonId)} добавлен в программу — материал появился в тренажёре` : `${Store.lessonLabel(lessonId)} скрыт из тренажёра`,
      next ? "success" : "info"
    );
    render({ preserveScroll: true });
  }

  async function handleResetProgress() {
    const ok = await UI.confirmDialog({
      title: "Сбросить весь прогресс?",
      message: "Будут удалены все ответы, расписание повторений, банк ошибок, статистика, результаты аудирования, HP и BTS-приветствие. Отметки уроков вернутся к исходным: хангыль и уроки 1–5 пройдены, урок 6 — нет. Это действие нельзя отменить.",
      confirmLabel: "Сбросить прогресс",
      cancelLabel: "Отмена",
      danger: true
    });
    if (!ok) return;
    Store.reset();
    state.listenSection = "";
    state.trainerLesson = "all";
    state.ref.grammarLesson = "all";
    state.ref.vocabTopic = "all";
    state.ref.searches = { grammar: "", reading: "", vocab: "" };
    state.kbPath = "home";
    Woori.applyColorTheme();
    UI.toast("Прогресс сброшен", "success");
    render({ preserveScroll: true });
  }

  async function handleClearMistakes() {
    const ok = await UI.confirmDialog({
      title: "Очистить банк ошибок?",
      message: "Все сохранённые ошибки будут удалены. Расписание повторений и статистика останутся.",
      confirmLabel: "Очистить",
      cancelLabel: "Отмена",
      danger: true
    });
    if (!ok) return;
    Store.clearMistakes();
    UI.toast("Банк ошибок очищен", "success");
    render({ preserveScroll: true });
  }

  async function handleImportFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const ok = await UI.confirmDialog({
        title: "Импортировать прогресс?",
        message: "Текущий прогресс будет заменён данными из файла. Убедитесь, что выбрали правильную резервную копию.",
        confirmLabel: "Импортировать",
        cancelLabel: "Отмена",
        danger: true
      });
      if (!ok) return;
      const res = Store.importData(text);
      if (!res.ok) {
        UI.toast(res.error || "Не удалось импортировать", "error");
        return;
      }
      state.trainerLesson = "all";
      Woori.applyColorTheme();
      UI.toast("Прогресс импортирован", "success");
      render({ preserveScroll: true });
    } catch (e) {
      UI.toast("Не удалось прочитать файл", "error");
    }
  }

  // ── Делегирование событий ────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (action === "open-grammar") {
      e.preventDefault();
      openGrammar(el.dataset.id);
      return;
    }
    if (action === "open-word") {
      e.preventDefault();
      openWord(el.dataset.id);
      return;
    }
    if (action === "toggle-lesson") {
      toggleLesson(el.dataset.lessonId);
      return;
    }
    if (action === "start-session") {
      e.preventDefault();
      const opts = {};
      if (el.dataset.lessonId) opts.lessonId = el.dataset.lessonId;
      if (el.dataset.topicId) opts.topicId = el.dataset.topicId;
      if (el.dataset.grammarId) opts.grammarId = el.dataset.grammarId;
      if (el.dataset.ruleId) opts.ruleId = el.dataset.ruleId;
      startSession(el.dataset.mode, opts);
      return;
    }
    if (action === "open-vocab-topic") {
      e.preventDefault();
      const hash = "#/kb/lexicon/" + (el.dataset.value || "people");
      if (location.hash === hash) {
        applyRoute();
        render();
        window.scrollTo(0, 0);
      } else {
        location.hash = hash;
      }
      return;
    }
    if (action === "set-vocab-topic") {
      state.ref.vocabTopic = el.dataset.value || "all";
      render({ preserveScroll: true });
      return;
    }
    if (action === "reset-grammar-filter") {
      state.ref.searches.grammar = "";
      state.ref.grammarLesson = "all";
      render({ preserveScroll: true });
      return;
    }
    if (action === "reset-reading-filter") {
      state.ref.searches.reading = "";
      render({ preserveScroll: true });
      return;
    }
    if (action === "reset-vocab-filter") {
      state.ref.searches.vocab = "";
      state.ref.vocabTopic = "all";
      render({ preserveScroll: true });
      return;
    }
    if (action === "session-primary") {
      handlePrimary();
      return;
    }
    if (action === "session-select") {
      selectOption(Number(el.dataset.index));
      return;
    }
    if (action === "add-token") {
      addToken(Number(el.dataset.index));
      return;
    }
    if (action === "remove-token") {
      removeToken(Number(el.dataset.index));
      return;
    }
    if (action === "exit-session") {
      exitSession();
      return;
    }
    if (action === "session-home") {
      leaveSessionTo("#/home", { silent: true });
      return;
    }
    if (action === "repeat-session") {
      repeatSession();
      return;
    }
    if (action === "set-goal") {
      Store.setDailyGoal(Number(el.dataset.value));
      UI.toast("Цель дня обновлена", "success");
      render({ preserveScroll: true });
      return;
    }
    if (action === "export-progress") {
      const stamp = Store.localDateKey();
      UI.downloadFile(`korean-progress-${stamp}.json`, Store.exportData());
      UI.toast("Файл прогресса скачан", "success");
      return;
    }
    if (action === "import-progress") {
      const input = document.getElementById("import-file");
      if (input) {
        input.value = "";
        input.click();
      }
      return;
    }
    if (action === "reset-progress") {
      handleResetProgress();
      return;
    }
    if (action === "clear-mistakes") {
      handleClearMistakes();
      return;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "answer-input") {
      if (!state.session || !state.sessionUI || state.sessionUI.checked) return;
      state.sessionUI.text = e.target.value;
      const btn = document.getElementById("session-primary");
      if (btn) btn.disabled = !canCheck(currentQuestion(), state.sessionUI);
      return;
    }
    const map = { "grammar-search": "grammar", "reading-search": "reading", "vocab-search": "vocab" };
    const tab = map[e.target.id];
    if (tab) {
      state.ref.searches[tab] = e.target.value;
      refreshRefResults();
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "ref-grammar-lesson") {
      state.ref.grammarLesson = e.target.value;
      render({ preserveScroll: true });
      return;
    }
    if (e.target.id === "trainer-lesson-select") {
      state.trainerLesson = e.target.value;
      render();
      return;
    }
    if (e.target.id === "import-file") {
      const file = e.target.files && e.target.files[0];
      if (file) handleImportFile(file);
      e.target.value = "";
    }
  });

  document.addEventListener("keydown", (e) => {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.children.length) return;
    if (!state.session) return;
    const s = state.session;
    if (s.finishedAt) {
      if (e.key === "Escape") {
        e.preventDefault();
        leaveSessionTo("#/home", { silent: true });
      }
      return;
    }
    const q = currentQuestion();
    const ui = state.sessionUI;
    if (!q || !ui) return;

    if (e.key === "Escape") {
      e.preventDefault();
      exitSession();
      return;
    }

    const target = e.target;
    const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

    if (!ui.checked && q.options && /^[1-9]$/.test(e.key) && !isTyping) {
      const idx = Number(e.key) - 1;
      if (idx < q.options.length) {
        e.preventDefault();
        selectOption(idx);
      }
      return;
    }

    if (e.key === "Enter") {
      if (target && target.closest && target.closest("button, a")) return; // нативный клик
      if (isTyping) {
        e.preventDefault();
        if (!ui.checked) {
          if (canCheck(q, ui)) handlePrimary();
        } else {
          handlePrimary();
        }
        return;
      }
      if (ui.checked) {
        e.preventDefault();
        handlePrimary();
        return;
      }
      if (canCheck(q, ui)) {
        e.preventDefault();
        handlePrimary();
      }
    }
  });

  document.addEventListener("ko:refresh", () => {
    if (state.session) return;
    render({ preserveScroll: true });
  });

  window.addEventListener("hashchange", () => {
    applyRoute();
    if (state.session) return;
    UI.stopAudio();
    render();
    window.scrollTo(0, 0);
  });

  // ── Старт ────────────────────────────────────────────────────────────────
  Woori.applyColorTheme();
  applyRoute();
  render();
})();
