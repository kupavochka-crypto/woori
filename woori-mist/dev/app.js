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
  const KIND_LABEL = { guided:"Практика", vocab: "Слова", grammar: "Грамматика", reading: "Чтение" };
  const CORRECT_WORDS = ["Верно!", "Точно!", "Отлично!", "Хорошо!"];
  const WRONG_WORDS = ["Почти!", "Давай разберёмся", "Попробуем вместе"];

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
    return KO.Mist.shell(route,content,stats);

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
  function trainerHtml(stats) {
    const {heading,meter,link}=KO.Seoul;
    const lessons=DATA.course.lessons.filter(l=>Store.isCovered(l.id)||KO.Mist.steps().some(g=>g.lesson===l.id));
    if(!lessons.some(l=>l.id===state.trainerLesson))state.trainerLesson='all';
    const filter=state.trainerLesson;
    const formSets=[['new','Новые формы · просьба и прошлое'],['present','Настоящее время'],['past','Прошедшее время'],['respect','Уважительные формы'],['all','Все изученные формы'],['irregular','Неправильный глагол · 듣다']].filter(([id])=>Trainer.formIndices(id).length);
    function tile(mode){
      const global=mode==='mistakes';
      const lessonId=!global&&filter!=='all'?filter:'';
      const info=Trainer.modeInfo(mode,lessonId?{lessonId}:{});
      const quick=({words:'lex',grammar:'rules',reading:'sounds'})[mode];
      const fallback=false,ready=info.ready;
      const hint=info.ready?[info.count+' '+plural(info.count,['задание','задания','заданий']),info.due?'к повторению '+info.due:'',info.fresh?'новых '+info.fresh:''].filter(Boolean).join(' · '):info.note||'Пока нет заданий';
      return `<button type="button" class="sl-tile practice-tile" data-action="start-session" data-mode="${fallback||mode}" ${lessonId?'data-lesson-id="'+lessonId+'"':''} ${ready?'':'disabled'}>
        <small class="practice-tile-icon">${icon(ready?info.icon:'lock',17)} ${esc(info.ko)}</small>
        <b>${esc(info.title)}</b><p>${esc(info.desc)}</p><small class="practice-tile-foot">${esc(hint)}</small></button>`;

    }
    return `<div class="sl-page practice-content">
      <section class="sl-panel practice-filter"><label class="sl-filter">Материал для тренировки<select id="trainer-lesson-select">
      <option value="all">Все изученные темы</option>
      ${lessons.map(l=>`<option value="${l.id}" ${filter===l.id?'selected':''}>${esc(Store.lessonLabel(l.id))} · ${esc(l.title)}</option>`).join('')}</select></label><p class="practice-tile-foot">Нет знакомых слов? ${link('learn','Открыть словарь урока в маршруте')}</p></section>
      <section class="sl-panel practice-goal">${heading('Сегодня','Цель дня','<strong>'+stats.today.answers+' / '+stats.dailyGoal+'</strong>')}${meter(stats.dailyPct,'Цель дня')}</section>
      <div class="practice-grid">${['words','grammar','reading','writing','test'].map(tile).join('')}</div>
      ${heading('Без фильтра урока','Изученные формы и числа')}
      <section class="sl-panel vf-panel">
        <h2>Формы глаголов</h2><p>Повторяем только изученные формы. Новые формы открываются по мере прохождения маршрута.</p>
        <label class="sl-filter">Что повторить<select id="vf-set">
        ${formSets.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')||'<option>Сначала изучи форму в курсе</option>'}
        </select></label>
        <label class="sl-filter">Глагол<select id="vf-verb"><option value="">Разные глаголы</option>${DATA.unit147.verbs.map(v=>`<option value="${v.ko}">${v.ko} · ${v.ru}</option>`).join('')}</select></label>
        <div class="sl-actions"><button class="sl-button sl-primary" data-action="start-session" data-mode="forms" ${formSets.length?"":"disabled"}>Выбор ответа</button><button class="sl-button" data-action="start-session" data-mode="forms" data-input="type" ${formSets.length?"":"disabled"}>Ввод на корейском</button></div>
        <a href="#/kb/grammar/polite-forms">Таблица для самопроверки →</a>
      </section>
      <div class="practice-grid practice-global"><button type="button" class="sl-tile practice-tile" data-action="start-session" data-mode="digits" ${KO.Mist.isStudied("counting")?"":"disabled"}><small class="practice-tile-icon">${icon("hash",17)} 숫자</small><b>Числа</b><p>Числа, даты и цены</p><small class="practice-tile-foot">${KO.Mist.isStudied("counting")?"Начать тренировку":"После темы «Две системы счёта»"}</small></button>${tile('mistakes')}</div>
      <details class="sl-fold"><summary>Когда вернутся задания?</summary><p>После верного ответа интервал растёт от 1 до 60 дней. После ошибки карточка вернётся через 10 минут. Верное дополнительное закрепление не ускоряет расписание; ошибка возвращает карточку к повторению.</p></details>
      ${link('learn/select','Изменить список пройденных уроков')}</div>`;
  }

  function progressHtml(stats) {
    const {heading,facts,meter,link,action}=KO.Seoul;
    const max=Math.max(stats.dailyGoal,...stats.days.map(d=>d.answers));
    const days=stats.days.map(d=>`<div class="${d.answers>=stats.dailyGoal?'met':''}" ${d.isToday?'aria-current="date"':''} title="${d.key} · верно ${d.correct} из ${d.answers}">${d.answers||''}<i style="--height:${Math.max(3,Math.round(86*d.answers/max))}px"></i>${esc(d.label)}<br>${d.day}</div>`).join('');
    function rules(kind,label){
      const skills=kind==='reading'?Trainer.readingSkills():Trainer.grammarSkills();
      const groups=new Map();
      for(const skill of skills){const list=groups.get(skill.id)||[];list.push(skill);groups.set(skill.id,list);}
      return '<details class="sl-fold"><summary>'+label+' · '+stats[kind].known+' / '+skills.length+' навыков</summary>'+[...groups].map(([id,list])=>{
        const g=KO.Mist.hangulStep(id);if(!g)return '';
        const known=list.filter(x=>Store.status(x.key)==='known').length,due=list.filter(x=>Store.isDue(x.key)).length;
        return '<a class="sl-review" href="#/kb/'+esc(g.kbPath)+'"><div><b>'+esc(g.title)+'</b><small>'+known+' из '+list.length+' навыков в памяти'+(due?' · к повторению '+due:'')+'</small></div>'+meter(100*known/list.length,g.title)+'</a>';
      }).join('')+'</details>';
    }
    const v=stats.vocab;
    return `<div class="sl-page">
      <section class="sl-panel"><h1>Мой путь</h1>
      ${facts([['Дней подряд',stats.streak],['Точность',stats.totalAnswers?stats.accuracy+'%':'—'],['Верно',stats.correctAnswers+' / '+stats.totalAnswers],['Тренировок',stats.sessions]])}
      ${heading('Активность','Последние 14 дней','<strong>Цель · '+stats.dailyGoal+'</strong>')}
      <div class="sl-days">${days}</div>
      <p>${stats.totalAnswers?'Ярким отмечены дни, когда ты достиг цели.':'Здесь появятся твои ответы. Начни с одного короткого задания.'}</p>
      ${link('trainer',stats.dueTotal?'Повторить сегодня · '+stats.dueTotal:'Перейти к практике')}</section>
      <section class="sl-panel">${heading('Повторение','Банк ошибок','<strong>'+stats.mistakesCount+'</strong>')}
      ${stats.mistakesCount?`<div class="sl-actions"><button class="sl-button sl-primary" data-action="start-session" data-mode="mistakes">Повторить все</button>${action('clear-mistakes','Очистить')}</div>
      ${stats.mistakes.map(m=>`<article class="sl-review"><div><b>${esc(m.short||'Повторение')}</b><span>${esc(m.label)}</span>${m.kbPath?link('kb/'+esc(m.kbPath),'Разобрать тему'):''}</div><small>× ${m.wrong||1}</small></article>`).join('')}`:'<p>Здесь пока пусто. Если задание вызовет трудности, к нему можно будет вернуться.</p>'}</section>
      <section class="sl-panel">${heading('Что уже знакомо','Словарь и правила')}
      ${facts([['Знаю слов',v.known],['Учу',v.learning],['Новых',v.fresh??v.new]])}
      <details class="sl-fold"><summary>Как считается статистика на главной?</summary><p>Слова — разные слова с верным ответом. Фразы — разные открытки за задание дня. Серия — дни занятий подряд.</p></details><details class="sl-fold"><summary>Слова по темам</summary>${stats.topics.map(t=>`<a class="sl-review" href="#/kb/lexicon/${t.id}"><div>${esc(t.title)}<small>${t.eligible?t.known+' из '+t.eligible+' в памяти':'Вне текущей программы'}</small></div>${meter(t.eligible?t.known*100/t.eligible:0,t.title)}</a>`).join('')}</details>
      ${rules('grammar','Грамматика')}${rules('reading','Чтение')}
      <details class="sl-fold"><summary>Слушаем · ${stats.listening.doneLevels} / ${stats.listening.totalLevels}</summary>${stats.listening.sections.map(s=>link('listening/'+s.id,esc(s.title)+' · '+s.doneLevels+' / '+s.totalLevels)).join('')}</details></section>
      <section class="sl-panel">${heading('Продолжение','Что дальше')}${link('learn','Мой курс · '+stats.coveredCount+' из '+stats.totalLessons)}${link('settings','Цель, тема и данные')}${link('rewards','Награды и наставники')}${link('kb/home','Обзор и помощь')}</section></div>`;
  }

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
      ${isKo && !ui.checked ? KO.Mist.keyboardHtml("answer-input",q.stepId) : ""}
    </div>`;
  }

  function questionBodyHtml(q, ui) {
    const parts = [];
    if(q.kind==="guided")return (q.listenOnly?listenHero(q):"")+(q.qtype==="type_ko"?typeAreaHtml(q,ui):optionsHtml(q,ui));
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
      if(q.gloss?.length)parts.push("<details class=\"m-more\"><summary>Незнакомые слова в задании</summary>"+q.gloss.map(([ko,ru])=>"<p><b>"+esc(ko)+"</b> — "+esc(ru)+"</p>").join("")+"</details>");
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
    if(q.kind==="guided"){
      explain=q.explanation;
      extra=UI.audioButton(q.audio,{small:true,label:"Послушать ответ"});
    }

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
        ${KB.publicHint(q.word.note) ? `<div class="fb-note">${icon("info", 14)} ${esc(q.word.note)}</div>` : ""}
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

    if(!correct)explain=KO.UriPractice.contrast(ui.result.userText,q.answerText)+explain;
    const kbHtml = q.kbPath ? `<div class="fb-kb">${kbLinkHtml(q.kbPath)}</div>` : "";

    return `<div class="feedback ${correct ? "is-correct" : "is-wrong"}">
      <div class="feedback__head">
        ${KO.Mist.reaction(state.session)}<span class="feedback__icon">${icon(correct ? "checkCircle" : "xCircle", 23)}</span>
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
      <article class="quiz-card mist-exercise">
        <div class="mist-exercise-heading"><div class="quiz-meta">${sessionChips(q)}</div>
        <h1 class="quiz-prompt">${esc(q.prompt)}</h1>
        <p class="quiz-instruction">${esc(q.instruction || "")}</p></div>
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
    const {action,result}=KO.Seoul;
    return result({title,subtitle,label:s.title,score:sum,
      items:wrong.map(a=>({title:esc(a.question.title||a.question.prompt),
        sub:`Твой ответ · ${esc(a.result.userText||'—')}<br>Верно · <b>${esc(a.result.correctText)}</b>`,
        audio:a.question.audio,link:a.question.kbPath?kbLinkHtml(a.question.kbPath,'К правилу'):''})),
      extra:`<div class="sl-panel">${KO.Seoul.heading('Сегодня',goalDone?'Цель достигнута':'Цель дня','<strong>'+done+' / '+goal+'</strong>')}${KO.Seoul.meter(stats.dailyPct,'Цель дня')}</div>`,
      actions:(stats.mistakesCount?'<button class="sl-button sl-primary" data-action="start-session" data-mode="mistakes">Повторить ошибки · '+stats.mistakesCount+'</button>':'')+action('repeat-session','Ещё раз',!stats.mistakesCount)+action('session-home','На главную'),
      note:'Повторения по расписанию появятся в разделе «Мой путь».'});
  }

  function renderSession() {
    const s = state.session;
    if (!s) return "";
    const finished = !!s.finishedAt;
    const q = currentQuestion();
    const idx = s.index;
    const total = s.questions.length;
    const pct = finished ? 100 : Math.round((idx / total) * 100);
    return `<div class="session-layer mist-learning-session">
      ${KO.Mist.sessionHeader({title:s.title,subtitle:s.subtitle,count:finished?"Итог":`Вопрос ${idx+1} / ${total}`,progress:pct,exitAction:"exit-session",exitLabel:"Выйти из тренировки",timer:!finished&&s.isTest})}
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
    if(s.answers.length) KO.Mist.reward(s.answers.length===s.questions.length&&s.answers.every(a=>a.correct));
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
  function openWord(id) {
    const w=Store.maps.wordMap[id];
    if(!w)return;
    UI.openModal({kicker:Store.lessonLabel(w.lesson),title:Store.maps.topicMap[w.topic].title,
      body:KB.wordCard(w,true)+`<p>${esc(Store.maps.lessonMap[w.lesson]?.pages||'')}</p>`,
      footer:Store.isCovered(w.lesson)?`<button class="sl-button sl-primary" data-action="start-session" data-mode="words" data-topic-id="${w.topic}">Тренировать тему</button>`:KO.Seoul.link('learn/select','Выбрать знакомые уроки')});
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
    if (["home", "trainer", "progress", "rewards", "settings","learn","step","saved","profile"].includes(parts[0])) return { route: parts[0] };
    return { route: "home" };
  }

  function applyRoute() {
    const r = parseHash();
    state.route = r.route;
    state.kbPath = KB.retired(r.kbPath || "") ? "home" : r.kbPath || "home";
    state.listenSection = r.route === "listening" ? r.listenSection || "" : "";
  }

  function pageTitle() {
    if (state.session) {
      return state.session.finishedAt ? `Итог · ${state.session.title} · Woori` : `${state.session.title} · Woori`;
    }
    if (["step","learn","saved"].includes(state.route)) return "Мой курс · Woori Mist";
    if (state.route === "profile") return "Профиль · Woori Mist";
    if (state.route === "kb") return `${KB ? KB.title(state.kbPath) : "Справочник"} · Справочник · Woori`;
    if (state.route === "trainer") return "Практика · Woori";
    if (state.route === "listening") {
      const names = { words: "Слова", phrases: "Фразы", numbers: "Числа", dialogues: "Диалоги" };
      return state.listenSection ? `${names[state.listenSection] || "Аудирование"} · Аудирование · Woori` : "Аудирование · Woori";
    }
    if (state.route === "progress") return "Мой путь · Woori";
    if (state.route === "rewards") return "Награды · Woori";
    if (state.route === "settings") return "Настройки · Woori";
    return "Woori Mist · 우리";
  }

  function render(opts = {}) {
    const app = document.getElementById("app");
    if (!app) return;
    const prevScroll = window.scrollY;
    const prevSessionScroll = document.querySelector(".session-scroll")?.scrollTop || 0;

    if (state.session) {
      document.body.classList.add("session-open");
      app.innerHTML = renderSession();
      KO.Mist.mountSessionActions(app);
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
      else if (state.route === "listening") content = KO.Mist.listen(state.listenSection,stats.listening);
      else if (state.route === "progress") content = progressHtml(stats);
      else if (state.route === "rewards") content = Woori.rewardsPage(stats);
      else if (state.route === "settings") content = Woori.settingsPage(stats);
      else content = KO.Mist.page(state.route,stats);
      content = KO.Mist.decorate(state,content,stats);
      app.innerHTML = renderShell(content, stats);
      KO.Mist.layout();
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
    KO.Mist.sync(lessonId,next);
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
      message: "Будут удалены все ответы, расписание повторений, банк ошибок, статистика, результаты аудирования, HP и BTS-приветствие. Маршрут, альбом, избранное и отметки уроков Mist будут очищены. Это действие нельзя отменить.",
      confirmLabel: "Сбросить прогресс",
      cancelLabel: "Отмена",
      danger: true
    });
    if (!ok) return;
    Store.reset();
    KO.Mist.reset();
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
      const rule = Store.maps.grammarMap[el.dataset.id];
      if (rule) location.hash = "#/kb/" + rule.kbPath;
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
    if (action === "mist-back") {
      const path=location.hash.slice(2);
      location.hash=trail.at(-1)?.hash || (path.startsWith('kb/')&&path!=='kb/home'?'#/kb/home':path.startsWith('step/')||path.startsWith('learn/')?'#/learn':path.startsWith('listening/')?'#/listening':'#/home');
      return;
    }
    if (action === "start-session") {
      e.preventDefault();
      const opts = {};
      if (el.dataset.lessonId) opts.lessonId = el.dataset.lessonId;
      if (el.dataset.topicId) opts.topicId = el.dataset.topicId;
      if (el.dataset.grammarId) opts.grammarId = el.dataset.grammarId;
      if (el.dataset.ruleId) opts.ruleId = el.dataset.ruleId;
      if(el.dataset.mode==='forms'){
        opts.set=document.querySelector('#vf-set').value;
        opts.verb=document.querySelector('#vf-verb').value;
        opts.typing=el.dataset.input==='type';
      }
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

  document.addEventListener("change",e=>{
    if(e.target.id!=="vf-set")return;
    const select=document.querySelector("#vf-verb");
    select.disabled=e.target.value==="irregular";
    if(select.disabled)select.value="듣다";
    else select.value="";
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "ref-grammar-lesson") {
      state.ref.grammarLesson = e.target.value;
      render({ preserveScroll: true });
      return;
    }
    if (e.target.id === "trainer-lesson-select") {
      state.trainerLesson = e.target.value;
      render({ preserveScroll: true });
      return;
    }
    if (e.target.id === "import-file") {
      const file = e.target.files && e.target.files[0];
      if (file) handleImportFile(file);
      e.target.value = "";
    }
  });

  document.addEventListener("keydown", (e) => {
    if(e.isComposing||e.keyCode===229)return;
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

  const trail=[];
  let previous=window.location.hash||'#/home';
  window.addEventListener("hashchange", () => {
    const hash=window.location.hash||'#/home';
    const restore=trail.at(-1)?.hash===hash?trail.pop():null;
    const folds=()=>Array.from(document.querySelectorAll('#content details'));
    if(hash==='#/home')trail.length=0;
    else if(!restore&&hash!==previous){
      trail.push({hash:previous,y:window.scrollY||0,folds:folds().map(d=>d.open),tree:document.querySelector('.kb-tree__body')?.scrollTop});
      if(trail.length>80)trail.shift();
    }
    previous=hash;
    applyRoute();
    if (state.session) return;
    UI.stopAudio();
    render();
    if(restore){
      folds().forEach((d,i)=>{if(i<restore.folds.length)d.open=restore.folds[i]});
      const tree=document.querySelector('.kb-tree__body');
      if(tree)tree.scrollTop=restore.tree||0;
    }
    window.scrollTo(0,restore?.y||0);
  });

  // ── Старт ────────────────────────────────────────────────────────────────
  KO.Mist.init(() => render({preserveScroll:true}));
  Woori.applyColorTheme();
  applyRoute();
  render();
})();
