/* 한국어 · Мой тренажёр — справочник: грамматика, чтение, словарь, карта курса. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const UI = KO.UI;
  const { icon, esc } = UI;
  const maps = Store.maps;

  function norm(value) {
    return UI.normalizeText(value);
  }

  function matches(haystack, query) {
    const q = norm(query);
    if (!q) return true;
    return norm(haystack).includes(q);
  }

  function lessonNumber(id) {
    return maps.lessonMap[id]?.number || "?";
  }

  function lessonChip(id) {
    return `<span class="chip chip--lesson">${esc(Store.lessonLabel(id))}</span>`;
  }

  function statusBadge(kind, id) {
    const st = Store.status(Store.itemKey(kind, id));
    if (kind === "vocab") {
      const labels = { new: "Новое", learning: "Учу", known: "Знаю" };
      return `<span class="badge badge--${st}"><span class="badge__dot"></span>${labels[st]}</span>`;
    }
    const labels = { new: "Не начато", learning: "В процессе", known: "Освоено" };
    return `<span class="badge badge--${st}"><span class="badge__dot"></span>${labels[st]}</span>`;
  }

  function lockedChip(lessonId) {
    return Store.isCovered(lessonId) ? "" : `<span class="chip chip--locked">${icon("lock", 12)} не в программе</span>`;
  }

  function refTabs(active) {
    const tabs = [
      { id: "grammar", label: "Грамматика", ko: "문법", icon: "layers" },
      { id: "reading", label: "Правила чтения", ko: "발음", icon: "ear" },
      { id: "vocab", label: "Словарь", ko: "단어", icon: "book" },
      { id: "course", label: "Карта курса", ko: "진도", icon: "flag" }
    ];
    return `<nav class="subnav" aria-label="Разделы справочника">${tabs
      .map(
        (t) =>
          `<a class="subnav__item ${active === t.id ? "is-active" : ""}" href="#/reference/${t.id}">${icon(t.icon, 17)}<span>${t.label}</span><span class="subnav__ko">${t.ko}</span></a>`
      )
      .join("")}</nav>`;
  }

  // ── Грамматика ───────────────────────────────────────────────────────────
  function grammarMatches(g, query) {
    const hay = [
      g.title,
      g.koTitle,
      g.pattern,
      g.short,
      g.meaning,
      ...(g.formation || []),
      ...(g.examples || []).flatMap((e) => [e.ko, e.ru]),
      g.nuance
    ].join(" ");
    return matches(hay, query);
  }

  function grammarCard(g) {
    const covered = Store.isCovered(g.lesson);
    const ex = g.examples?.[0];
    return `<button type="button" class="g-card" data-action="open-grammar" data-id="${g.id}">
      <span class="g-card__top">
        ${lessonChip(g.lesson)}
        ${statusBadge("grammar", g.id)}
        ${lockedChip(g.lesson)}
      </span>
      <span class="g-card__title">${esc(g.title)}</span>
      <span class="g-card__pattern">${esc(g.pattern)}</span>
      <span class="g-card__short">${esc(g.short)}</span>
      ${ex ? `<span class="g-card__example"><span class="ko">${esc(ex.ko)}</span><span class="ru">${esc(ex.ru)}</span></span>` : ""}
      <span class="g-card__more">Открыть правило ${icon("arrowRight", 15)}</span>
    </button>`;
  }

  function grammarList(state) {
    const query = state.ref.searches.grammar;
    const lesson = state.ref.grammarLesson;
    const items = DATA.grammar.filter(
      (g) => (lesson === "all" || g.lesson === lesson) && grammarMatches(g, query)
    );
    if (!items.length) {
      return emptyState(
        "Здесь пока пусто",
        "Попробуйте изменить запрос или сбросить фильтр урока.",
        "reset-grammar-filter"
      );
    }
    return `<div class="results-meta"><span>Найдено: <b>${items.length}</b> ${UI.plural(items.length, ["правило", "правила", "правил"])}</span><span class="results-meta__hint">Нажмите на карточку, чтобы открыть примеры и нюансы</span></div>
      <div class="card-grid">${items.map(grammarCard).join("")}</div>`;
  }

  function grammarPage(state) {
    const lessons = DATA.course.lessons;
    const activeLesson = state.ref.grammarLesson;
    const coveredCount = DATA.grammar.filter((g) => Store.isCovered(g.lesson)).length;
    return `
      ${pageHead({
        eyebrow: "Справочник · 문법",
        title: "Грамматика",
        lead: "Правила из «서울대 한국어 1A» (уроки 1–5) и ваших конспектов: смысл, форма, примеры с озвучкой и нюансы. Статус «Освоено» появляется, когда правило уверенно проходит в тренажёре.",
        aside: `<div class="head-stat"><span class="head-stat__num">${DATA.grammar.length}</span><span>правил<br>в курсе</span></div><div class="head-stat"><span class="head-stat__num">${coveredCount}</span><span>в пройденных<br>уроках</span></div>`
      })}
      ${refTabs("grammar")}
      <div class="toolbar">
        <label class="search-field">
          ${icon("search", 18)}
          <input id="grammar-search" type="search" placeholder="Искать правило, частицу, пример…" value="${esc(state.ref.searches.grammar)}" autocomplete="off" />
        </label>
        <label class="select-field">
          <span class="select-field__label">Урок</span>
          <select id="ref-grammar-lesson" data-ref-filter="grammarLesson">
            <option value="all" ${activeLesson === "all" ? "selected" : ""}>Все уроки</option>
            ${lessons.map((l) => `<option value="${l.id}" ${activeLesson === l.id ? "selected" : ""}>Урок ${l.number} · ${esc(l.title)}</option>`).join("")}
          </select>
        </label>
      </div>
      <div id="ref-results">${grammarList(state)}</div>`;
  }

  function grammarModal(g) {
    const covered = Store.isCovered(g.lesson);
    const related = (g.related || []).map((id) => maps.grammarMap[id]).filter(Boolean);
    const body = `
      <div class="detail-meta">
        ${lessonChip(g.lesson)}
        ${statusBadge("grammar", g.id)}
        ${lockedChip(g.lesson)}
      </div>
      <div class="detail-pattern">${esc(g.pattern)}</div>
      <p class="detail-short">${esc(g.short)}</p>
      <div class="detail-section">
        <h3>${icon("lightbulb", 17)} Смысл</h3>
        <p>${esc(g.meaning)}</p>
      </div>
      <div class="detail-section">
        <h3>${icon("layers", 17)} Образование</h3>
        <ul class="detail-list">${(g.formation || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      </div>
      <div class="detail-section">
        <h3>${icon("speaker", 17)} Примеры</h3>
        <div class="example-list">
          ${(g.examples || [])
            .map(
              (ex, i) => `<div class="example-row">
                ${UI.audioButton({ kind: "grammar", id: g.id, index: i + 1, text: ex.ko }, { label: "Прослушать", small: true })}
                <div class="example-row__text"><span class="ko">${esc(ex.ko)}</span><span class="ru">${esc(ex.ru)}</span></div>
              </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="detail-section detail-section--note">
        <h3>${icon("info", 17)} Нюанс</h3>
        <p>${esc(g.nuance)}</p>
      </div>
      ${
        related.length
          ? `<div class="detail-section"><h3>${icon("repeat", 17)} Связанные правила</h3><div class="pill-row">${related
              .map(
                (r) =>
                  `<button type="button" class="pill pill--link" data-action="open-grammar" data-id="${r.id}">${esc(r.title)} ${icon("arrowRight", 13)}</button>`
              )
              .join("")}</div></div>`
          : ""
      }
      <div class="detail-source">${icon("book", 14)} ${esc(g.source || "Материал курса")}</div>`;
    const footer = covered
      ? `<button type="button" class="btn btn--ghost" data-close-modal>Закрыть</button>
         <button type="button" class="btn btn--primary" data-action="start-session" data-mode="grammar" data-grammar-id="${g.id}">${icon("practice", 17)} Тренировать правило</button>`
      : `<button type="button" class="btn btn--ghost" data-close-modal>Закрыть</button>
         <button type="button" class="btn btn--primary" disabled>${icon("lock", 16)} Сначала отметьте ${esc(Store.lessonLabel(g.lesson))} пройденным</button>`;
    return { kicker: `Грамматика · ${g.koTitle || ""}`, title: g.title, body, footer };
  }

  // ── Правила чтения ───────────────────────────────────────────────────────
  function readingMatches(r, query) {
    const hay = [
      r.title,
      r.koTitle,
      r.short,
      r.rule,
      r.nuance,
      ...(r.examples || []).flatMap((e) => [e.ko, e.read, e.ru, e.note || ""])
    ].join(" ");
    return matches(hay, query);
  }

  function readingCard(r) {
    const covered = Store.isCovered(r.lesson);
    return `<article class="reading-card">
      <header class="reading-card__head">
        <div class="reading-card__heading">
          <div class="detail-meta">
            ${lessonChip(r.lesson)}
            ${statusBadge("reading", r.id)}
            ${lockedChip(r.lesson)}
          </div>
          <h3>${esc(r.title)} <span class="reading-card__ko">${esc(r.koTitle || "")}</span></h3>
          <p class="reading-card__short">${esc(r.short)}</p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="reading" data-rule-id="${r.id}" ${covered ? "" : "disabled"}>
          ${covered ? icon("practice", 16) : icon("lock", 15)} ${covered ? "Тренировать правило" : "Не в программе"}
        </button>
      </header>
      <div class="reading-rule"><span class="reading-rule__label">Правило</span><p>${esc(r.rule)}</p></div>
      <div class="reading-examples">
        ${(r.examples || [])
          .map(
            (ex, i) => `<div class="reading-example">
              ${UI.audioButton({ kind: "reading", id: r.id, index: i + 1, text: ex.ko }, { label: "Прослушать", small: true })}
              <div class="reading-example__main">
                <span class="reading-example__ko">${esc(ex.ko)}</span>
                <span class="reading-example__arrow">→</span>
                <span class="reading-example__read">${esc(ex.read)}</span>
                <span class="reading-example__ru">${esc(ex.ru)}</span>
              </div>
              ${ex.note ? `<span class="reading-example__note">${esc(ex.note)}</span>` : ""}
            </div>`
          )
          .join("")}
      </div>
      <div class="reading-nuance"><span class="reading-nuance__label">${icon("info", 15)} Нюанс</span><p>${esc(r.nuance)}</p></div>
      <footer class="reading-card__foot"><span>${icon("book", 14)} ${esc(r.source || "Материал курса")}</span><span>${(r.examples || []).length} ${UI.plural((r.examples || []).length, ["пример", "примера", "примеров"])}</span></footer>
    </article>`;
  }

  function readingList(state) {
    const query = state.ref.searches.reading;
    const items = DATA.reading.filter((r) => readingMatches(r, query));
    if (!items.length) {
      return emptyState("Ничего не нашлось", "Попробуйте изменить запрос — например, «ㅎ» или «연음».", "reset-reading-filter");
    }
    return `<div class="results-meta"><span>Найдено: <b>${items.length}</b> ${UI.plural(items.length, ["правило", "правила", "правил"])} чтения</span><span class="results-meta__hint">Нажмите на динамик, чтобы услышать пример</span></div>
      <div class="reading-list">${items.map(readingCard).join("")}</div>`;
  }

  function readingPage(state) {
    const coveredCount = DATA.reading.filter((r) => Store.isCovered(r.lesson)).length;
    return `
      ${pageHead({
        eyebrow: "Справочник · 발음",
        title: "Правила чтения",
        lead: "Правила чтения из ваших конспектов и разделов «발음» учебника: 받침, озвончение, ㅎ, палатализация, носовые, 연음, 경음화 и чтение чисел. У каждого правила — примеры с озвучкой и пометками, что именно меняется.",
        aside: `<div class="head-stat"><span class="head-stat__num">${DATA.reading.length}</span><span>правил<br>в курсе</span></div><div class="head-stat"><span class="head-stat__num">${coveredCount}</span><span>в пройденных<br>уроках</span></div>`
      })}
      ${refTabs("reading")}
      <div class="toolbar">
        <label class="search-field">
          ${icon("search", 18)}
          <input id="reading-search" type="search" placeholder="Искать правило или пример: 꽃, ㅎ, 연음…" value="${esc(state.ref.searches.reading)}" autocomplete="off" />
        </label>
        <div class="toolbar__note">${icon("ear", 16)} Слушайте примеры и обращайте внимание на расхождение написания и звучания</div>
      </div>
      <div id="ref-results">${readingList(state)}</div>`;
  }

  // ── Словарь ──────────────────────────────────────────────────────────────
  function vocabMatches(w, query) {
    const topic = maps.topicMap[w.topic];
    const hay = [
      w.ko,
      w.ru,
      w.pos,
      w.note || "",
      w.example?.ko || "",
      w.example?.ru || "",
      topic?.title || ""
    ].join(" ");
    return matches(hay, query);
  }

  function wordCard(w) {
    const covered = Store.isCovered(w.lesson);
    return `<article class="word-card">
      <div class="word-card__head">
        <span class="pos">${esc(w.pos)}</span>
        <span class="word-card__badges">${statusBadge("vocab", w.id)}${lockedChip(w.lesson)}</span>
      </div>
      <button type="button" class="word-card__main" data-action="open-word" data-id="${w.id}">
        <span class="word-card__ko">${esc(w.ko)}</span>
        <span class="word-card__ru">${esc(w.ru)}</span>
        <span class="word-card__ex"><span class="ko">${esc(w.example.ko)}</span><span class="ru">${esc(w.example.ru)}</span></span>
      </button>
      <div class="word-card__foot">
        ${UI.audioButton({ kind: "word", id: w.id, text: w.ko }, { label: "Прослушать слово", small: true })}
        <span class="word-card__more">Подробнее ${icon("arrowRight", 13)}</span>
      </div>
    </article>`;
  }

  function topicTrainButton(topic, stats) {
    const ts = stats.topics.find((t) => t.id === topic.id);
    if (!ts) return "";
    if (ts.eligible > 0) {
      return `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="words" data-topic-id="${topic.id}">${icon("practice", 15)} Тренировать тему</button>`;
    }
    const firstLesson = Math.min(...DATA.vocab.filter((w) => w.topic === topic.id).map((w) => lessonNumber(w.lesson)));
    return `<span class="soon-chip">${icon("lock", 13)} Откроется с уроком ${firstLesson}</span>`;
  }

  function vocabGroups(state) {
    const query = state.ref.searches.vocab;
    const topicFilter = state.ref.vocabTopic;
    const stats = Store.stats();
    const byTopic = [];
    for (const topic of DATA.topics) {
      if (topicFilter !== "all" && topicFilter !== topic.id) continue;
      const all = DATA.vocab.filter((w) => w.topic === topic.id);
      const items = all.filter((w) => vocabMatches(w, query));
      if (!items.length) continue;
      byTopic.push({ topic, all, items });
    }
    if (!byTopic.length) {
      return emptyState("Слов не найдено", "Попробуйте изменить запрос или выбрать другую тему.", "reset-vocab-filter");
    }
    const total = byTopic.reduce((sum, g) => sum + g.items.length, 0);
    return `<div class="results-meta"><span>Найдено: <b>${total}</b> ${UI.plural(total, ["слово", "слова", "слов"])}</span><span class="results-meta__hint">Нажмите на слово, чтобы увидеть пример и заметку; в тренажёр попадают только слова из пройденных уроков</span></div>
      ${byTopic
        .map(
          ({ topic, all, items }) => `<section class="vocab-topic" style="--topic-color:${topic.color};--topic-soft:${topic.soft}">
            <header class="vocab-topic__head">
              <div class="vocab-topic__title">
                <span class="topic-emoji" aria-hidden="true">${topic.emoji}</span>
                <div>
                  <h3>${esc(topic.title)} <span class="vocab-topic__ko">${esc(topic.ko)}</span></h3>
                  <p>${esc(topic.description)}</p>
                </div>
              </div>
              <div class="vocab-topic__actions">
                <span class="vocab-topic__count">${items.length}${items.length !== all.length ? ` из ${all.length}` : ""} ${UI.plural(items.length, ["слово", "слова", "слов"])}</span>
                ${topicTrainButton(topic, stats)}
              </div>
            </header>
            <div class="word-grid">${items.map(wordCard).join("")}</div>
          </section>`
        )
        .join("")}`;
  }

  function vocabPage(state) {
    const stats = Store.stats();
    const totalCovered = stats.vocab.eligible;
    const chips = [
      `<button type="button" class="chip-filter ${state.ref.vocabTopic === "all" ? "is-active" : ""}" data-action="set-vocab-topic" data-value="all">Все темы <span>${DATA.vocab.length}</span></button>`,
      ...DATA.topics.map((t) => {
        const ts = stats.topics.find((x) => x.id === t.id);
        return `<button type="button" class="chip-filter ${state.ref.vocabTopic === t.id ? "is-active" : ""}" data-action="set-vocab-topic" data-value="${t.id}">${t.emoji} ${esc(t.title)} <span>${ts?.total || 0}</span></button>`;
      })
    ].join("");
    return `
      ${pageHead({
        eyebrow: "Справочник · 단어",
        title: "Словарь по темам",
        lead: "Слова из «서울대 한국어 1A» и ваших конспектов, разложенные по темам и урокам. У каждого слова — часть речи, пример, озвучка и статус изучения. Слова из урока 6 видны в справочнике, но в тренажёр попадут только после того, как вы отметите урок пройденным. Словарь (21 страница) разбирается и будет добавлен отдельным блоком обязательных слов.",
        aside: `<div class="head-stat"><span class="head-stat__num">${DATA.vocab.length}</span><span>слов<br>в словаре</span></div><div class="head-stat"><span class="head-stat__num">${totalCovered}</span><span>в пройденных<br>уроках</span></div>`
      })}
      ${refTabs("vocab")}
      <div class="toolbar toolbar--wrap">
        <label class="search-field">
          ${icon("search", 18)}
          <input id="vocab-search" type="search" placeholder="Искать слово, перевод или пример…" value="${esc(state.ref.searches.vocab)}" autocomplete="off" />
        </label>
        <div class="chip-filters" role="group" aria-label="Фильтр по темам">${chips}</div>
      </div>
      <div id="ref-results">${vocabGroups(state)}</div>`;
  }

  function wordModal(w) {
    const covered = Store.isCovered(w.lesson);
    const topic = maps.topicMap[w.topic];
    const body = `
      <div class="detail-meta">
        <span class="chip chip--topic" style="--topic-color:${topic.color};--topic-soft:${topic.soft}">${topic.emoji} ${esc(topic.title)}</span>
        ${lessonChip(w.lesson)}
        ${statusBadge("vocab", w.id)}
        ${w.mustKnow ? `<span class="chip chip--must">${icon("star", 12)} из словарика</span>` : ""}
        ${lockedChip(w.lesson)}
      </div>
      <div class="word-modal__hero">
        <div>
          <div class="word-modal__ko">${esc(w.ko)}</div>
          <div class="word-modal__ru">${esc(w.ru)}</div>
          <div class="word-modal__pos">${esc(w.pos)}</div>
        </div>
        ${UI.audioButton({ kind: "word", id: w.id, text: w.ko }, { label: "Прослушать слово" })}
      </div>
      <div class="detail-section">
        <h3>${icon("speaker", 17)} Пример</h3>
        <div class="example-row example-row--large">
          ${UI.audioButton({ kind: "example", id: w.id, text: w.example.ko }, { label: "Прослушать пример", small: true })}
          <div class="example-row__text"><span class="ko">${esc(w.example.ko)}</span><span class="ru">${esc(w.example.ru)}</span></div>
        </div>
      </div>
      ${w.note ? `<div class="detail-section detail-section--note"><h3>${icon("info", 17)} Заметка</h3><p>${esc(w.note)}</p></div>` : ""}
      <div class="detail-source">${icon("book", 14)} ${esc(w.lesson === "u6" ? "서울대 한국어 1A · стр. 146 (урок 6 не отмечен пройденным)" : "서울대 한국어 1A · " + (Store.maps.lessonMap[w.lesson]?.pages || ""))}</div>`;
    const footer = covered
      ? `<button type="button" class="btn btn--ghost" data-close-modal>Закрыть</button>
         <button type="button" class="btn btn--primary" data-action="start-session" data-mode="words" data-topic-id="${w.topic}">${icon("practice", 17)} Тренировать тему</button>`
      : `<button type="button" class="btn btn--ghost" data-close-modal>Закрыть</button>
         <button type="button" class="btn btn--primary" disabled>${icon("lock", 16)} ${esc(Store.lessonLabel(w.lesson))} не отмечен пройденным</button>`;
    return { kicker: `${topic.emoji} ${topic.title} · ${w.ko}`, title: w.ko, body, footer };
  }

  // ── Карта курса ──────────────────────────────────────────────────────────
  function coursePage() {
    const stats = Store.stats();
    const covered = stats.coveredCount;
    return `
      ${pageHead({
        eyebrow: "Справочник · 진도",
        title: "Карта курса",
        lead: "Здесь видно, что уже пройдено и откуда взят каждый урок. Тренажёр берёт слова, грамматику и правила чтения только из отмеченных уроков. Уроки 1–5 сверены с вашими конспектами; числа урока 6 подтверждены; словарь (21 стр.) — в работе.",
        aside: `<div class="head-stat"><span class="head-stat__num">${covered}/${stats.totalLessons}</span><span>блоков<br>в программе</span></div><div class="head-stat"><span class="head-stat__num">${stats.vocab.eligible}</span><span>слов<br>доступно</span></div>`
      })}
      ${refTabs("course")}
      <div class="notice notice--demo">
        <div class="notice__icon">${icon("info", 19)}</div>
        <div><b>Граница — стр. 146.</b> В программе: хангыль и чтение + уроки 1–5 (стр. 24–143) + начало урока 6 (стр. 144–146: еда, числа, деньги). Числа урока 6 подтверждены конспектом; еда и деньги — по учебнику и словарю. Урок 6 по умолчанию выключен: грамматика урока 6 начинается уже после стр. 146. Включите переключатель, если хотите тренировать еду, числа и деньги.</div>
      </div>
      <div class="course-list">
        ${DATA.course.lessons
          .map((l) => {
            const ls = stats.lessons.find((x) => x.id === l.id);
            const grammar = DATA.grammar.filter((g) => g.lesson === l.id);
            const reading = DATA.reading.filter((r) => r.lesson === l.id);
            const coveredNow = Store.isCovered(l.id);
            const isIntro = l.kind === "intro";
            const stateLabel = coveredNow ? "Пройдено" : l.started ? "В процессе" : "Не пройдено";
            const grammarEmpty = isIntro ? "начнётся с урока 1" : l.id === "u6" ? "урок 6 — после стр. 146" : "—";
            const readingEmpty = l.id === "u6" ? "урок 6 — после стр. 146" : "—";
            return `<article class="lesson-card ${coveredNow ? "is-covered" : ""} ${isIntro ? "is-intro" : ""}">
              <div class="lesson-card__num">
                <span class="lesson-card__num-label">${isIntro ? "Вводный блок" : "Урок"}</span>
                <span class="lesson-card__num-value">${isIntro ? "한글" : String(l.number).padStart(2, "0")}</span>
              </div>
              <div class="lesson-card__body">
                <div class="lesson-card__head">
                  <div>
                    <div class="lesson-card__kicker">${esc(l.ko)} · ${esc(l.subtitle)}</div>
                    <h3>${esc(l.title)}</h3>
                  </div>
                  <button type="button" class="switch ${coveredNow ? "is-on" : ""}" role="switch" aria-checked="${coveredNow}" data-action="toggle-lesson" data-lesson-id="${l.id}">
                    <span class="switch__thumb"></span>
                    <span class="switch__label">${stateLabel}</span>
                  </button>
                </div>
                <p class="lesson-card__desc">${esc(l.description)}</p>
                <div class="lesson-card__goal"><span class="lesson-card__goal-label">${icon("target", 15)} Цель</span> ${esc(l.goal)}</div>
                <div class="lesson-card__counts">
                  <span>${icon("layers", 15)} ${grammar.length} ${UI.plural(grammar.length, ["правило", "правила", "правил"])} грамматики</span>
                  <span>${icon("ear", 15)} ${reading.length} ${UI.plural(reading.length, ["правило", "правила", "правил"])} чтения</span>
                  <span>${icon("book", 15)} ${ls.vocabCount} ${UI.plural(ls.vocabCount, ["слово", "слова", "слов"])}${ls.knownWords ? ` · ${ls.knownWords} изучено` : ""}</span>
                </div>
                <div class="lesson-card__topics">
                  <div class="lesson-card__topics-row"><span class="lesson-card__topics-label">Грамматика</span><div class="pill-row">${
                    grammar.length
                      ? grammar
                          .map(
                            (g) =>
                              `<button type="button" class="pill pill--link" data-action="open-grammar" data-id="${g.id}">${esc(g.title)} ${icon("arrowRight", 12)}</button>`
                          )
                          .join("")
                      : `<span class="lesson-card__topics-empty">${grammarEmpty}</span>`
                  }</div></div>
                  <div class="lesson-card__topics-row"><span class="lesson-card__topics-label">Чтение</span><div class="pill-row">${
                    reading.length
                      ? reading
                          .map(
                            (r) =>
                              `<a class="pill pill--link" href="#/reference/reading">${esc(r.title)} ${icon("arrowRight", 12)}</a>`
                          )
                          .join("")
                      : `<span class="lesson-card__topics-empty">${readingEmpty}</span>`
                  }</div></div>
                </div>
                <div class="lesson-card__notes lesson-card__notes--${esc(l.notesStatus || "confirmed")}">
                  ${icon(l.notesStatus === "confirmed" ? "checkCircle" : "info", 15)}
                  <div><b>${l.notesStatus === "confirmed" ? "Сверено с конспектом" : l.notesStatus === "partial" ? "Частично сверено" : "Конспект не загружен"}:</b> ${esc(l.notes || "")}</div>
                </div>
                <div class="lesson-card__foot">
                  <span class="lesson-card__source">${icon("book", 14)} ${esc(l.source)}</span>
                  ${
                    coveredNow
                      ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="daily" data-lesson-id="${l.id}">${icon("practice", 15)} ${isIntro ? "Тренировать блок" : "Тренировать урок"}</button>`
                      : `<span class="soon-chip">${icon("lock", 13)} ${l.started ? "В процессе — отметьте «Пройдено», чтобы тренировать" : "Отметьте «Пройдено», чтобы тренировать"}</span>`
                  }
                </div>
              </div>
            </article>`;
          })
          .join("")}
      </div>`;
  }

  // ── Общие куски ──────────────────────────────────────────────────────────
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

  function emptyState(title, text, action) {
    return `<div class="empty-state">
      <div class="empty-state__icon">${icon("search", 26)}</div>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
      ${action ? `<button type="button" class="btn btn--ghost btn--sm" data-action="${action}">Сбросить фильтр</button>` : ""}
    </div>`;
  }

  function refreshList(state) {
    if (state.refTab === "grammar") return grammarList(state);
    if (state.refTab === "reading") return readingList(state);
    if (state.refTab === "vocab") return vocabGroups(state);
    return "";
  }

  function referencePage(state) {
    if (state.refTab === "reading") return readingPage(state);
    if (state.refTab === "vocab") return vocabPage(state);
    if (state.refTab === "course") return coursePage(state);
    return grammarPage(state);
  }

  KO.Reference = {
    referencePage,
    refreshList,
    grammarList,
    readingList,
    vocabGroups,
    grammarCard,
    wordCard,
    grammarModal,
    wordModal,
    pageHead,
    refTabs,
    emptyState
  };
})();
