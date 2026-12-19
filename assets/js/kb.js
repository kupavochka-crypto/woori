/* 한국어 · Woori — база знаний: дерево тем + статьи. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const UI = KO.UI;
  const { icon, esc, plural } = UI;

  const E = window.KO_KB_EXTRA || {};
  const W = DATA.woori || {};
  const EXTRA_PATHS = Object.keys(E);

  const grammarMap = Object.fromEntries((DATA.grammar || []).map((g) => [g.id, g]));
  const readingMap = Object.fromEntries((DATA.reading || []).map((r) => [r.id, r]));
  const topicMap = Object.fromEntries((DATA.topics || []).map((t) => [t.id, t]));
  const lessonMap = Object.fromEntries(DATA.course.lessons.map((l) => [l.id, l]));

  function lessonLabel(id) {
    return Store.lessonLabel ? Store.lessonLabel(id) : id;
  }

  function audioBtn(audio, label = "Прослушать", small = true) {
    return UI.audioButton(audio, { label, small });
  }

  function sayBtn(text, label = "Прослушать") {
    return `<button type="button" class="kb-say" data-action="woori-speak" data-speak="${esc(text)}" aria-label="${esc(label)}" title="${esc(label)}">${icon("volume", 15)}</button>`;
  }

  function stripTags(html) {
    return String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  // ── Дерево ───────────────────────────────────────────────────────────────
  function leaf(path, title, extra = {}) {
    return { path, title, ...extra };
  }

  const grammarGroupsDef = [
    { label: "Частицы", ids: ["g_eunneun", "g_iga", "g_eul", "g_do", "g_hago", "g_eseo", "g_time_e", "g_apdwi"] },
    { label: "Связка, наличие и указательные", ids: ["g_ieyo", "g_imnida", "g_anida", "g_isseo", "g_ieisseo", "g_egayo", "g_yeogi", "g_dem"] },
    { label: "Глаголы и времена", ids: ["g_ayo", "g_past", "g_go", "g_an", "g_juseyo"] },
    { label: "Стили речи", ids: ["g_speech"] },
    {
      label: "Сводные таблицы",
      items: [
        leaf("grammar/summary-particles", "Все частицы", { type: "extra" }),
        leaf("grammar/summary-endings", "Окончания глаголов", { type: "extra" })
      ]
    }
  ];

  function buildTree() {
    const readingItems = (DATA.reading || []).map((r) => leaf(`hangul/reading/${r.id}`, r.title, { type: "reading", id: r.id }));
    const courseItems = [
      leaf("course", "Обзор курса", { type: "course-index" }),
      ...DATA.course.lessons.flatMap((l) => {
        const items = [leaf(`course/${l.id}`, `${l.kind === "intro" ? "Хангыль" : "Урок " + l.number} · ${l.title}`, { type: "lesson", id: l.id })];
        if (l.id === "u4") items.push(leaf("course/u4-notes", "Урок 4 · Доп. предложения (828E582E)", { type: "extra" }));
        if (l.id === "u5") items.push(leaf("course/u5-notes", "Урок 5 · Заметки: прошедшее время", { type: "extra" }));
        return items;
      })
    ];
    const lexiconItems = [
      ...DATA.topics.map((t) => leaf(`lexicon/${t.id}`, t.title, { type: "topic", id: t.id })),
      leaf("lexicon/notebook", "Словарь-тетрадь: 21 страница", { type: "extra" }),
      leaf("lexicon/index", "Алфавитный указатель", { type: "vocab-index" })
    ];
    const grammarSubs = grammarGroupsDef.map((g) => ({
      label: g.label,
      items:
        g.items ||
        (g.ids || [])
          .map((id) => grammarMap[id])
          .filter(Boolean)
          .map((gram) => leaf(`grammar/${gram.id}`, gram.title, { type: "grammar", id: gram.id }))
    }));
    const groups = [
      {
        id: "about",
        label: "О справочнике",
        icon: "info",
        items: [
          leaf("home", "Обзор базы знаний", { type: "home" }),
          leaf("about/how", "Как пользоваться", { type: "extra" }),
          leaf("about/sources", "Источники и границы", { type: "extra" }),
          leaf("about/materials", "Материалы и сверка", { type: "extra" }),
          leaf("about/extra-notes", "Доп. заметки: праздники, даты, -고", { type: "extra" }),
          leaf("about/audit", "Аудит конспектов: что учтено", { type: "extra" }),
          leaf("about/limits", "Что дальше и ограничения", { type: "extra" })
        ]
      },
      { id: "course", label: "Курс по урокам", icon: "flag", items: courseItems },
      {
        id: "hangul",
        label: "Хангыль и чтение",
        icon: "volume",
        subgroups: [
          {
            label: "Алфавит и произношение",
            items: [
              leaf("hangul/alphabet", "Алфавит и слоги", { type: "extra" }),
              leaf("hangul/transcription", "Транскрипция и ударение", { type: "extra" })
            ]
          },
          { label: "Правила чтения", items: readingItems }
        ]
      },
      { id: "grammar", label: "Грамматика", icon: "layers", subgroups: grammarSubs },
      { id: "lexicon", label: "Лексика по темам", icon: "book", items: lexiconItems },
      {
        id: "numbers",
        label: "Числа, даты и время",
        icon: "hash",
        items: [
          leaf("numbers/native", "Исконно корейские 1–10", { type: "extra" }),
          leaf("numbers/sino", "Китайские 0–10", { type: "extra" }),
          leaf("numbers/tens", "11–99", { type: "extra" }),
          leaf("numbers/big", "Сотни, тысячи, цены", { type: "extra" }),
          leaf("numbers/dates", "Дата и день недели", { type: "grammar", id: "g_date" }),
          leaf("numbers/time", "Время и N에", { type: "extra" })
        ]
      },
      {
        id: "phrases",
        label: "Фразы и этикет",
        icon: "chat",
        items: [
          leaf("phrases/greetings", "Приветствия и прощания", { type: "grammar", id: "g_greetings" }),
          leaf("phrases/intro", "Знакомство и представление", { type: "extra" }),
          leaf("phrases/thanks", "Благодарность и извинения", { type: "extra" }),
          leaf("phrases/requests", "Просьбы и покупки", { type: "extra" }),
          leaf("phrases/cafe", "Заказ еды и напитков", { type: "extra" }),
          leaf("phrases/bts", "BTS-фразы", { type: "bts" })
        ]
      }
    ];
    return groups;
  }

  const TREE = buildTree();
  const FLAT = [];
  const META = {};
  for (const group of TREE) {
    const groups = group.subgroups || [{ label: "", items: group.items || [] }];
    for (const sub of groups) {
      for (const item of sub.items || []) {
        FLAT.push({ ...item, group: group.label, sub: sub.label });
        META[item.path] = { group: group.label, sub: sub.label, title: item.title };
      }
    }
  }

  // ── Разрешение пути ──────────────────────────────────────────────────────
  function resolve(path) {
    if (!path) path = "home";
    if (path === "home") return { kind: "home", path, title: "База знаний", eyebrow: "Справочник · 공부 노트" };
    if (path === "course") return { kind: "course-index", path, title: "Курс по урокам", eyebrow: "Курс · 진도" };
    if (path.startsWith("course/")) {
      const l = lessonMap[path.slice(7)];
      if (l) return { kind: "lesson", path, title: l.title, eyebrow: "Курс", id: l.id, data: l };
    }
    if (path.startsWith("hangul/reading/")) {
      const r = readingMap[path.slice(15)];
      if (r) return { kind: "reading", path, title: r.title, eyebrow: "Правила чтения", id: r.id, data: r };
    }
    if (path === "numbers/dates" && grammarMap.g_date) {
      const g = grammarMap.g_date;
      return { kind: "grammar", path, title: g.title, eyebrow: "Числа · даты", id: g.id, data: g };
    }
    if (path === "phrases/greetings" && grammarMap.g_greetings) {
      const g = grammarMap.g_greetings;
      return { kind: "grammar", path, title: g.title, eyebrow: "Фразы · этикет", id: g.id, data: g };
    }
    if (path.startsWith("grammar/") && grammarMap[path.slice(8)]) {
      const g = grammarMap[path.slice(8)];
      return { kind: "grammar", path, title: g.title, eyebrow: "Грамматика", id: g.id, data: g };
    }
    if (path.startsWith("lexicon/")) {
      const slug = path.slice(8);
      if (E[path]) return { kind: "extra", path, title: E[path].title, eyebrow: E[path].eyebrow || "Лексика", data: E[path] };
      if (slug === "index") return { kind: "vocab-index", path, title: "Алфавитный указатель", eyebrow: "Лексика · 단어" };
      if (topicMap[slug]) return { kind: "topic", path, title: topicMap[slug].title, eyebrow: "Лексика по темам", id: slug, data: topicMap[slug] };
    }
    if (path === "phrases/bts") return { kind: "bts", path, title: "BTS-фразы", eyebrow: "Фразы · BTS" };
    if (E[path]) return { kind: "extra", path, title: E[path].title, eyebrow: E[path].eyebrow || "Справочник", data: E[path] };
    return null;
  }

  function nearby(path) {
    const idx = FLAT.findIndex((x) => x.path === path);
    return {
      prev: idx > 0 ? FLAT[idx - 1] : null,
      next: idx >= 0 && idx < FLAT.length - 1 ? FLAT[idx + 1] : null
    };
  }

  function pathHref(path) {
    return `#/kb/${path}`;
  }

  // ── Дерево: разметка ─────────────────────────────────────────────────────
  function linkHtml(item, active) {
    return `<li><a class="kb-link ${item.path === active ? "is-active" : ""}" href="${pathHref(item.path)}" data-kb-link="${esc(item.path)}">${esc(item.title)}</a></li>`;
  }

  function treeHtml(active) {
    return TREE.map((group) => {
      const leaves = [];
      const subs = group.subgroups || [{ label: "", items: group.items || [] }];
      for (const s of subs) for (const it of s.items || []) leaves.push(it);
      const contains = leaves.some((x) => x.path === active);
      const open = contains || (active === "home" && group.id === "about");
      const body = group.subgroups
        ? group.subgroups
            .map(
              (sub) => `<div class="kb-sub"><div class="kb-sub__label">${esc(sub.label)}</div><ul class="kb-links">${sub.items.map((it) => linkHtml(it, active)).join("")}</ul></div>`
            )
            .join("")
        : `<ul class="kb-links">${(group.items || []).map((it) => linkHtml(it, active)).join("")}</ul>`;
      return `<details class="kb-group" ${open ? "open" : ""}>
        <summary class="kb-group__summary">${icon(group.icon, 16)}<span>${esc(group.label)}</span><em>${leaves.length}</em></summary>
        <div class="kb-group__body">${body}</div>
      </details>`;
    }).join("");
  }

  function breadcrumbs(meta, path) {
    const parts = [`<a href="#/kb/home">Справочник</a>`];
    if (meta?.group) parts.push(`<span>${esc(meta.group)}</span>`);
    if (meta?.sub) parts.push(`<span>${esc(meta.sub)}</span>`);
    return parts.join(`<i>${icon("chevronRight", 12)}</i>`);
  }

  // ── Статьи ───────────────────────────────────────────────────────────────
  function headHtml({ eyebrow, title, ko, lead, chips = "", actions = "" }) {
    const showKo = ko && String(ko).replace(/\s+/g, "") !== String(title || "").replace(/\s+/g, "");
    return `<header class="kb-head">
      <div class="kb-head__text">
        <div class="eyebrow">${esc(eyebrow || "")}</div>
        <h1>${esc(title || "")}${showKo ? ` <span class="kb-head__ko ko">${esc(ko)}</span>` : ""}</h1>
        ${lead ? `<p class="kb-lead">${esc(lead)}</p>` : ""}
        ${chips ? `<div class="kb-head__chips">${chips}</div>` : ""}
      </div>
      ${actions ? `<div class="kb-head__actions">${actions}</div>` : ""}
    </header>`;
  }

  function footerHtml(path, { source = "", related = [] } = {}) {
    const { prev, next } = nearby(path);
    const rel = related.filter((r) => r && r.path && resolve(r.path));
    return `<footer class="kb-foot">
      ${rel.length ? `<div class="kb-related"><div class="kb-related__label">${icon("link", 14)} Связанные статьи</div><div class="kb-related__links">${rel.map((r) => `<a href="${pathHref(r.path)}" class="kb-pill">${esc(r.label || r.title || r.path)} ${icon("arrowRight", 13)}</a>`).join("")}</div></div>` : ""}
      ${source ? `<div class="kb-source">${icon("book", 14)} ${esc(source)}</div>` : ""}
      <nav class="kb-prevnext" aria-label="Соседние статьи">
        ${prev ? `<a href="${pathHref(prev.path)}" class="kb-prevnext__item">${icon("arrowLeft", 16)}<span><em>Предыдущая</em><b>${esc(prev.title)}</b></span></a>` : `<span></span>`}
        ${next ? `<a href="${pathHref(next.path)}" class="kb-prevnext__item kb-prevnext__item--next"><span><em>Следующая</em><b>${esc(next.title)}</b></span>${icon("arrowRight", 16)}</a>` : ""}
      </nav>
    </footer>`;
  }

  function wrap(path, inner, opts = {}) {
    const meta = META[path] || {};
    return `<div class="kb-article__body">
      <nav class="kb-breadcrumbs" aria-label="Навигация по базе знаний">${breadcrumbs(meta, path)}</nav>
      ${inner}
      ${footerHtml(path, opts)}
    </div>`;
  }

  function renderHome() {
    const counts = {
      grammar: DATA.grammar.length,
      reading: DATA.reading.length,
      words: DATA.vocab.length,
      topics: DATA.topics.length,
      lessons: DATA.course.lessons.length,
      levels: (DATA.listening?.sections || []).reduce((n, s) => n + (s.levels || []).length, 0),
      bts: (W.phrases || []).length
    };
    const cards = [
      { href: "#/kb/course", icon: "flag", title: "Курс по урокам", text: "Хангыль и уроки 1–6: цель, грамматика, чтение, слова и сверка с конспектами.", meta: `${counts.lessons} ${plural(counts.lessons, ["блок", "блока", "блоков"])}` },
      { href: "#/kb/hangul/alphabet", icon: "volume", title: "Хангыль и чтение", text: "Алфавит, слоги, 9 правил чтения и транскрипция.", meta: `Алфавит · ${counts.reading} правил` },
      { href: "#/kb/grammar/g_eunneun", icon: "layers", title: "Грамматика", text: "24 правила по функциям: частицы, связка, времена, даты, стили речи.", meta: `${counts.grammar} ${plural(counts.grammar, ["правило", "правила", "правил"])}` },
      { href: "#/kb/lexicon/people", icon: "book", title: "Лексика по темам", text: "184 слова по темам: люди, предметы, места, еда, время, действия.", meta: `${counts.words} слов · ${counts.topics} тем` },
      { href: "#/kb/numbers/native", icon: "hash", title: "Числа, даты и время", text: "Исконно корейские и китайские числительные, цены, даты, время.", meta: "Шпаргалки + аудио" },
      { href: "#/kb/phrases/greetings", icon: "chat", title: "Фразы и этикет", text: "Приветствия, знакомство, просьбы, кафе и BTS-фразы.", meta: `Фразы · ${counts.bts} BTS` }
    ];
    return wrap(
      "home",
      `${headHtml({
        eyebrow: "Справочник · 공부 노트",
        title: "База знаний",
        ko: "지식 창고",
        lead: "Учебник «서울대 한국어 1A» до стр. 146, ваши конспекты и BTS-настроение — в одном дереве. Слева выбирайте тему, справа читайте статью; примеры можно слушать, а кнопки «Тренировать» открывают нужный режим.",
        chips: `<span class="kb-chip">${counts.grammar} ${plural(counts.grammar, ["правило", "правила", "правил"])}</span><span class="kb-chip">${counts.reading} ${plural(counts.reading, ["правило", "правила", "правил"])} чтения</span><span class="kb-chip">${counts.words} слов</span><span class="kb-chip">${counts.levels} ${plural(counts.levels, ["уровень", "уровня", "уровней"])} аудирования</span>`
      })}
      <div class="kb-home-grid">${cards.map((c) => `<a class="kb-home-card" href="${c.href}"><span class="kb-home-card__icon">${icon(c.icon, 22)}</span><div><b>${esc(c.title)}</b><span>${esc(c.text)}</span><em>${esc(c.meta)}</em></div>${icon("arrowRight", 16)}</a>`).join("")}</div>
      <div class="kb-callout"><b>С чего начать:</b> если вы только открыли справочник — загляните в <a href="#/kb/about/how">«Как пользоваться»</a> и <a href="#/kb/course">«Курс по урокам»</a>. Если хотите повторить правило — откройте <a href="#/kb/grammar/g_eunneun">грамматику</a> или <a href="#/kb/hangul/reading/r_batchim">правила чтения</a>.</div>`,
      { source: "Woori · материалы: «서울대 한국어 1A» (стр. 24–146), конспекты, словарь-тетрадь", related: [{ label: "Как пользоваться", path: "about/how" }, { label: "Курс по урокам", path: "course" }] }
    );
  }

  function renderExtra(art) {
    const e = art.data;
    const chips = art.path === "lexicon/notebook" ? `<span class="kb-chip kb-chip--rose">${icon("star", 12)} словарь-тетрадь</span>` : "";
    return wrap(
      art.path,
      `${headHtml({ eyebrow: e.eyebrow, title: e.title, ko: e.ko, lead: e.lead, chips })}
       <div class="kb-rich">${e.html || ""}</div>`,
      { related: e.links || [], source: "Woori · база знаний" }
    );
  }

  function grammarPath(id) {
    if (id === "g_greetings") return "phrases/greetings";
    if (id === "g_date") return "numbers/dates";
    return `grammar/${id}`;
  }

  function relatedGrammar(g) {
    return (g.related || [])
      .map((id) => grammarMap[id])
      .filter(Boolean)
      .map((x) => ({ label: x.title, path: grammarPath(x.id) }));
  }

  function renderGrammar(art) {
    const g = art.data;
    const lesson = lessonMap[g.lesson];
    const covered = Store.isCovered(g.lesson);
    const isGreeting = g.id === "g_greetings";
    const chips = [
      `<span class="kb-chip">${icon("flag", 12)} ${esc(lessonLabel(g.lesson))}</span>`,
      `<span class="kb-chip kb-chip--soft">${esc(g.koTitle || "문법")}</span>`,
      covered ? "" : `<span class="kb-chip kb-chip--muted">${icon("lock", 12)} урок не отмечен</span>`
    ].join("");
    const actions = covered
      ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="grammar" data-grammar-id="${esc(g.id)}">${icon("practice", 15)} Тренировать правило</button>`
      : `<span class="kb-chip kb-chip--muted">${icon("lock", 13)} отметьте урок в курсе</span>`;
    const examples = (g.examples || [])
      .map(
        (ex, i) => `<div class="kb-example">
          <span class="kb-example__audio">${audioBtn({ kind: "grammar", id: g.id, index: i + 1, text: ex.ko }, "Прослушать пример")}</span>
          <div><span class="ko">${esc(ex.ko)}</span><span class="ru">${esc(ex.ru)}</span></div>
        </div>`
      )
      .join("");
    const formation = (g.formation || []).map((x) => `<li>${esc(x)}</li>`).join("");
    return wrap(
      art.path,
      `${headHtml({ eyebrow: `${isGreeting ? "Фразы · этикет" : "Грамматика"} · ${lessonLabel(g.lesson)}`, title: g.title, ko: g.koTitle, lead: g.short, chips, actions })}
       ${g.pattern ? `<div class="kb-pattern"><span class="kb-pattern__label">${icon("code", 14)} Модель</span><span class="ko">${esc(g.pattern)}</span></div>` : ""}
       <section class="kb-section"><h2>${icon("lightbulb", 18)} Смысл</h2><p>${esc(g.meaning || "")}</p></section>
       ${formation ? `<section class="kb-section"><h2>${icon("list", 18)} Форма и употребление</h2><ul class="kb-list">${formation}</ul></section>` : ""}
       <section class="kb-section"><h2>${icon("volume", 18)} Примеры</h2><div class="kb-examples">${examples}</div></section>
       ${g.nuance ? `<div class="kb-callout kb-callout--warm"><b>${icon("info", 15)} Нюанс:</b> ${esc(g.nuance)}</div>` : ""}
       ${isGreeting ? `<div class="kb-callout"><b>Ещё фразы:</b> <a href="#/kb/phrases/intro">Знакомство</a> · <a href="#/kb/phrases/thanks">Благодарность и извинения</a> · <a href="#/kb/phrases/bts">BTS-фразы</a>.</div>` : ""}
       <div class="kb-train-note">${icon("practice", 15)} Хотите закрепить? <a href="#/kb/course/${esc(g.lesson)}">${esc(lessonLabel(g.lesson))}</a> · <a href="#/trainer">Тренажёр</a> · <a href="#/listening">Аудирование</a></div>`,
      {
        related: [...relatedGrammar(g), { label: "Курс: " + lessonLabel(g.lesson), path: `course/${g.lesson}` }],
        source: g.source || (lesson ? `서울대 한국어 1A · ${lesson.pages}` : "서울대 한국어 1A")
      }
    );
  }

  function renderReading(art) {
    const r = art.data;
    const lesson = lessonMap[r.lesson];
    const covered = Store.isCovered(r.lesson);
    const chips = `<span class="kb-chip">${icon("flag", 12)} ${esc(lessonLabel(r.lesson))}</span><span class="kb-chip kb-chip--soft">${esc(r.koTitle || "발음")}</span>`;
    const actions = covered
      ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="reading" data-rule-id="${esc(r.id)}">${icon("practice", 15)} Тренировать правило</button>`
      : "";
    const examples = (r.examples || [])
      .map(
        (ex, i) => `<div class="kb-example kb-example--reading">
          <span class="kb-example__audio">${audioBtn({ kind: "reading", id: r.id, index: i + 1, text: ex.ko }, "Прослушать")}</span>
          <div>
            <span class="ko">${esc(ex.ko)}</span> <span class="kb-read">→ ${esc(ex.read || "")}</span> <span class="ru">${esc(ex.ru || "")}</span>
            ${ex.note ? `<em class="kb-example__note">${esc(ex.note)}</em>` : ""}
          </div>
        </div>`
      )
      .join("");
    return wrap(
      art.path,
      `${headHtml({ eyebrow: "Правила чтения · 발음", title: r.title, ko: r.koTitle, lead: r.short, chips, actions })}
       <div class="kb-rule-box"><div class="kb-rule-box__label">${icon("ear", 15)} Правило</div><p>${esc(r.rule || "")}</p></div>
       <section class="kb-section"><h2>${icon("volume", 18)} Примеры</h2><div class="kb-examples">${examples}</div></section>
       ${r.nuance ? `<div class="kb-callout kb-callout--warm"><b>${icon("info", 15)} Нюанс:</b> ${esc(r.nuance)}</div>` : ""}
       <div class="kb-train-note">${icon("practice", 15)} Слушать и различать звуки: <a href="#/listening">Аудирование</a> · <a href="#/kb/hangul/reading/r_batchim">все правила чтения</a>.</div>`,
      {
        related: [{ label: "Все правила чтения", path: "hangul/reading/r_batchim" }, { label: "Алфавит и слоги", path: "hangul/alphabet" }],
        source: r.source || (lesson ? `서울대 한국어 1A · ${lesson.pages}` : "Конспекты · Хангыль и чтение")
      }
    );
  }

  function renderLesson(art) {
    const l = art.data;
    const covered = Store.isCovered(l.id);
    const isIntro = l.kind === "intro";
    const grammar = DATA.grammar.filter((g) => g.lesson === l.id);
    const reading = DATA.reading.filter((r) => r.lesson === l.id);
    const words = DATA.vocab.filter((w) => w.lesson === l.id);
    const topics = [...new Set(words.map((w) => w.topic))].map((t) => topicMap[t]).filter(Boolean);
    const chips = [
      `<span class="kb-chip">${icon("flag", 12)} ${esc(l.pages || "")}</span>`,
      covered ? `<span class="kb-chip kb-chip--ok">${icon("checkCircle", 12)} пройдено</span>` : `<span class="kb-chip kb-chip--muted">${icon("lock", 12)} не отмечено</span>`,
      `<span class="kb-chip kb-chip--soft">${esc(l.ko || "")}</span>`
    ].join("");
    const actions = `<button type="button" class="switch ${covered ? "is-on" : ""}" role="switch" aria-checked="${covered}" data-action="toggle-lesson" data-lesson-id="${esc(l.id)}"><span class="switch__thumb"></span><span class="switch__label">${covered ? "Пройдено" : l.started ? "В процессе" : "Не пройдено"}</span></button>${covered ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="daily" data-lesson-id="${esc(l.id)}">${icon("practice", 15)} Тренировать</button>` : ""}`;
    const notesLabel = l.notesStatus === "confirmed" ? "Сверено с конспектом" : l.notesStatus === "partial" ? "Частично сверено" : "Конспект не загружен";
    const gLinks = grammar
      .map((g) => `<a class="kb-pill" href="${pathHref(grammarPath(g.id))}">${esc(g.title)} ${icon("arrowRight", 12)}</a>`)
      .join("");
    const rLinks = reading.map((r) => `<a class="kb-pill" href="${pathHref(`hangul/reading/${r.id}`)}">${esc(r.title)} ${icon("arrowRight", 12)}</a>`).join("");
    const tLinks = topics.map((t) => `<a class="kb-pill" href="${pathHref(`lexicon/${t.id}`)}">${t.emoji || ""} ${esc(t.title)} ${icon("arrowRight", 12)}</a>`).join("");
    return wrap(
      art.path,
      `${headHtml({ eyebrow: `Курс · ${isIntro ? "вводный блок" : "урок " + l.number}`, title: l.title, ko: l.ko, lead: l.subtitle ? `${l.ko} — ${l.subtitle}` : l.description, chips, actions })}
       <div class="kb-lesson-grid">
         <div class="kb-stat"><b>${words.length}</b><span>слов</span></div>
         <div class="kb-stat"><b>${grammar.length}</b><span>${plural(grammar.length, ["правило", "правила", "правил"])} грамматики</span></div>
         <div class="kb-stat"><b>${reading.length}</b><span>${plural(reading.length, ["правило", "правила", "правил"])} чтения</span></div>
         <div class="kb-stat"><b>${l.pages ? l.pages.replace("стр. ", "") : "—"}</b><span>страницы</span></div>
       </div>
       <div class="kb-callout"><b>${icon("target", 15)} Цель урока:</b> ${esc(l.goal || "")}</div>
       <section class="kb-section"><h2>${icon("book", 18)} О чём урок</h2><p>${esc(l.description || "")}</p></section>
       ${gLinks ? `<section class="kb-section"><h2>${icon("layers", 18)} Грамматика</h2><div class="kb-pills">${gLinks}</div></section>` : `<section class="kb-section"><h2>${icon("layers", 18)} Грамматика</h2><p class="kb-muted">${isIntro ? "В вводном блоке грамматики нет — она начинается с урока 1." : "Грамматика урока 6 начинается после стр. 146 и в программу не входит."}</p></section>`}
       ${rLinks ? `<section class="kb-section"><h2>${icon("ear", 18)} Чтение и произношение</h2><div class="kb-pills">${rLinks}</div></section>` : ""}
       ${tLinks ? `<section class="kb-section"><h2>${icon("book", 18)} Слова урока</h2><div class="kb-pills">${tLinks}</div><p class="kb-muted">Все слова — в статье темы; в тренажёре они появятся, когда урок отмечен пройденным.</p></section>` : ""}
       <div class="kb-lesson-note kb-lesson-note--${esc(l.notesStatus || "confirmed")}">${icon(l.notesStatus === "confirmed" ? "checkCircle" : "info", 16)}<div><b>${esc(notesLabel)}:</b> ${esc(l.notes || "")}</div></div>
       <div class="kb-train-note">${icon("practice", 15)} ${covered ? `<a href="#/trainer">Тренажёр</a> · <a href="#/listening">Аудирование</a> · ` : ""}<a href="#/kb/course">Все уроки</a></div>`,
      {
        related: [
          { label: "Курс по урокам", path: "course" },
          ...(isIntro ? [{ label: "Алфавит и слоги", path: "hangul/alphabet" }] : []),
          ...(l.id === "u4" ? [{ label: "Доп. предложения (828E582E)", path: "course/u4-notes" }] : []),
          ...(l.id === "u5" ? [{ label: "Заметки: прошедшее время", path: "course/u5-notes" }] : [])
        ],
        source: l.source || `서울대 한국어 1A · ${l.pages || ""}`
      }
    );
  }

  function renderCourseIndex() {
    const rows = DATA.course.lessons
      .map((l) => {
        const covered = Store.isCovered(l.id);
        const g = DATA.grammar.filter((x) => x.lesson === l.id).length;
        const r = DATA.reading.filter((x) => x.lesson === l.id).length;
        const w = DATA.vocab.filter((x) => x.lesson === l.id).length;
        return `<a class="kb-lesson-row ${covered ? "is-covered" : ""}" href="${pathHref(`course/${l.id}`)}">
          <span class="kb-lesson-row__num">${l.kind === "intro" ? "한" : String(l.number).padStart(2, "0")}</span>
          <span class="kb-lesson-row__main"><em>${esc(l.ko)}</em><b>${esc(l.title)}</b><span>${g} ${plural(g, ["правило", "правила", "правил"])} · ${r} чтения · ${w} слов</span></span>
          <span class="kb-lesson-row__state">${covered ? `${icon("checkCircle", 16)} пройдено` : l.started ? "в процессе" : "не отмечено"}</span>
          ${icon("arrowRight", 16)}
        </a>`;
      })
      .join("");
    return wrap(
      "course",
      `${headHtml({
        eyebrow: "Курс · 진도",
        title: "Курс по урокам",
        ko: "서울대 한국어 1A",
        lead: "Маршрут по учебнику: хангыль и чтение, уроки 1–5 и начало урока 6. Каждый урок — обзор, грамматика, чтение, слова и сверка с конспектами.",
        chips: `<span class="kb-chip">${icon("flag", 12)} стр. 24–146</span><span class="kb-chip kb-chip--soft">7 блоков</span>`
      })}
      <div class="kb-course-list">${rows}</div>
      <div class="kb-callout"><b>Граница — стр. 146.</b> Урок 6 включает только стр. 144–146 (еда, числа, деньги) и по умолчанию выключен. Грамматика урока 6, уроки 7–8 и материалы за пределами стр. 146 в программу не входят. <a href="#/kb/about/sources">Подробнее</a>.</div>`,
      {
        related: [{ label: "Источники и границы", path: "about/sources" }, { label: "Материалы и сверка", path: "about/materials" }],
        source: "서울대 한국어 1A · стр. 24–146 + конспекты"
      }
    );
  }

  function wordCard(w) {
    const covered = Store.isCovered(w.lesson) || !!w.fromDictionary || !!w.fromExtra;
    const st = Store.status(Store.itemKey("vocab", w.id));
    const statusLabel = st === "known" ? "в памяти" : st === "learning" ? "учу" : "новое";
    return `<article class="kb-word ${covered ? "" : "is-locked"}">
      <div class="kb-word__head">
        <div class="kb-word__title"><span class="kb-word__ko ko">${esc(w.ko)}</span>${audioBtn({ kind: "word", id: w.id, text: w.ko }, "Прослушать слово")}</div>
        <div class="kb-word__badges">${w.fromDictionary ? `<span class="kb-chip kb-chip--star">${icon("star", 11)} из словарика</span>` : w.fromNotes ? `<span class="kb-chip kb-chip--notes">${icon("book", 11)} из конспекта</span>` : w.fromExtra ? `<span class="kb-chip kb-chip--extra">${icon("flag", 11)} доп. заметки</span>` : ""}<span class="kb-word__status kb-word__status--${st}">${esc(statusLabel)}</span>${covered ? "" : `<span class="kb-chip kb-chip--muted">${icon("lock", 11)} ${esc(lessonLabel(w.lesson))}</span>`}</div>
      </div>
      <div class="kb-word__ru">${esc(w.ru)} <span class="pos">${esc(w.pos || "")}</span></div>
      ${w.example && w.example.ko ? `<div class="kb-word__ex"><div class="kb-word__ex-text"><span class="ko">${esc(w.example.ko)}</span><span class="ru">${esc(w.example.ru)}</span></div>${audioBtn({ kind: "example", id: w.id, text: w.example.ko }, "Прослушать пример")}</div>` : ""}
      ${w.note ? `<div class="kb-word__note">${icon("info", 13)} ${esc(w.note)}</div>` : ""}
    </article>`;
  }

  function renderTopic(art) {
    const topic = art.data;
    const words = DATA.vocab.filter((w) => w.topic === topic.id);
    const eligible = words.filter((w) => Store.isCovered(w.lesson) || !!w.fromDictionary || !!w.fromExtra);
    const covered = eligible.length > 0;
    const actions = covered
      ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="words" data-topic-id="${esc(topic.id)}">${icon("practice", 15)} Тренировать тему</button>`
      : "";
    const sorted = words.slice().sort((a, b) => (a.lesson === b.lesson ? 0 : a.lesson < b.lesson ? -1 : 1));
    return wrap(
      art.path,
      `${headHtml({
        eyebrow: "Лексика · 단어",
        title: topic.title,
        ko: topic.ko,
        lead: topic.description || "",
        chips: `<span class="kb-chip">${icon("book", 12)} ${words.length} ${plural(words.length, ["слово", "слова", "слов"])}</span><span class="kb-chip kb-chip--soft">${eligible.length} в пройденных уроках</span>`,
        actions
      })}
      <div class="kb-word-list">${sorted.map(wordCard).join("")}</div>
      <div class="kb-callout">${icon("info", 15)} ${topic.id === "holidays"
        ? `Праздники и памятные даты из дополнительных заметок — в программу 7 блоков не входят, но доступны в тренажёре. Подробности: <a href="#/kb/about/extra-notes">Доп. заметки</a>.`
        : `Слова из урока 6 видны в справочнике, но в тренажёр попадут только после того, как вы отметите урок 6 пройденным в <a href="#/kb/course">курсе</a>. Слова с меткой «из словарика» — из вашей тетради (перенесены и доступны в тренажёре), «из конспекта» — из заметок уроков 4–5, «доп. заметки» — за рамками 7 блоков.`}</div>`,
      {
        related: [{ label: "Все темы", path: "lexicon/people" }, { label: "Алфавитный указатель", path: "lexicon/index" }, { label: "Словарь-тетрадь", path: "lexicon/notebook" }],
        source: `Слова урока: ${[...new Set(words.map((w) => lessonLabel(w.lesson)))].join(", ")}`
      }
    );
  }

  function renderVocabIndex() {
    const sorted = DATA.vocab.slice().sort((a, b) => a.ko.localeCompare(b.ko, "ko"));
    const rows = sorted
      .map((w) => `<div class="kb-index-row"><a class="kb-index-row__ko ko" href="${pathHref(`lexicon/${w.topic}`)}">${esc(w.ko)}</a><span class="kb-index-row__ru">${esc(w.ru)}</span><span class="kb-index-row__topic">${esc(topicMap[w.topic]?.title || "")}</span><span class="kb-index-row__lesson">${esc(lessonLabel(w.lesson))}</span></div>`)
      .join("");
    return wrap(
      "lexicon/index",
      `${headHtml({
        eyebrow: "Лексика · указатель",
        title: "Алфавитный указатель",
        ko: "가나다순",
        lead: `Все ${DATA.vocab.length} слов из учебника и конспектов по алфавиту. Нажмите на слово — откроется тема, где есть пример и озвучка.`,
        chips: `<span class="kb-chip">${DATA.vocab.length} слов</span><span class="kb-chip kb-chip--soft">${DATA.topics.length} тем</span>`
      })}
      <div class="kb-index-list">${rows}</div>`,
      { related: [{ label: "Лексика по темам", path: "lexicon/people" }, { label: "Словарь-тетрадь", path: "lexicon/notebook" }], source: "서울대 한국어 1A + конспекты" }
    );
  }

  function renderBts() {
    const phrases = W.phrases || [];
    const quotes = W.quotes || [];
    const bySong = {};
    for (const p of phrases) {
      const k = p.song || "BTS";
      if (!bySong[k]) bySong[k] = [];
      bySong[k].push(p);
    }
    const songBlocks = Object.keys(bySong)
      .map(
        (song) => `<section class="kb-section"><h2>${icon("volume", 18)} ${esc(song)}</h2><div class="kb-examples">${bySong[song]
          .map((p) => `<div class="kb-example"><span class="kb-example__audio">${sayBtn(p.korean, "Прослушать фразу")}</span><div><span class="ko">${esc(p.korean)}</span><span class="ru">${esc(p.russian)}</span></div></div>`)
          .join("")}</div></section>`
      )
      .join("");
    const quoteHtml = quotes.length
      ? `<section class="kb-section"><h2>${icon("star", 18)} Цитаты BTS</h2><div class="kb-quote-grid">${quotes
          .map((q) => {
            const profile = (W.profiles || []).find((p) => p.id === q.memberId) || {};
            const img = profile.imageName ? `assets/woori/portraits/${profile.imageName}.png` : "";
            return `<div class="kb-quote"><div class="kb-quote__head">${img ? `<img class="kb-quote__img" src="${esc(img)}" alt="" loading="lazy" onerror="this.style.display='none'" />` : ""}<b>${esc(q.artistName || profile.artistName || "")}</b>${sayBtn(q.korean)}</div><p class="ko">${esc(q.korean)}</p><span>${esc(q.russian)}</span></div>`;
          })
          .join("")}</div></section>`
      : "";
    if (!phrases.length && !quotes.length) {
      return wrap("phrases/bts", `${headHtml({ eyebrow: "Фразы · BTS", title: "BTS-фразы", ko: "BTS 표현", lead: "BTS-фразы из старого Woori скоро появятся здесь." })}`, { related: [{ label: "Фразы и этикет", path: "phrases/greetings" }] });
    }
    return wrap(
      "phrases/bts",
      `${headHtml({
        eyebrow: "Фразы · BTS",
        title: "BTS-фразы",
        ko: "BTS 표현",
        lead: "Фразы из песен BTS и цитаты — для настроения и мотивации. Это не грамматика учебника: произношение и переводы можно слушать, а разбор — в «Фразах и этикете».",
        chips: `<span class="kb-chip">${icon("star", 12)} ${phrases.length} ${plural(phrases.length, ["фраза", "фразы", "фраз"])}</span>${quotes.length ? `<span class="kb-chip kb-chip--soft">${quotes.length} ${plural(quotes.length, ["цитата", "цитаты", "цитат"])}</span>` : ""}`
      })}
      ${songBlocks}
      ${quoteHtml}
      <div class="kb-callout">${icon("info", 15)} Аудио BTS-фраз — через системный корейский голос (Web Speech). Если на устройстве нет корейского голоса, текст останется для чтения. <a href="#/kb/phrases/greetings">Обычные фразы и этикет</a> · <a href="#/listening">Аудирование</a>.</div>`,
      { related: [{ label: "Фразы и этикет", path: "phrases/greetings" }, { label: "Награды BTS", path: "rewards" }], source: "Woori · BTS-фразы и цитаты (фанатский слой)" }
    );
  }

  function articleBody(path) {
    const art = resolve(path);
    if (!art) {
      return wrap(
        "",
        `${headHtml({ eyebrow: "Справочник", title: "Статья не найдена", ko: "", lead: "Возможно, ссылка устарела. Откройте обзор базы знаний или выберите тему в дереве." })}
         <div class="kb-callout"><a href="#/kb/home">← К обзору базы знаний</a></div>`
      );
    }
    if (art.kind === "home") return renderHome();
    if (art.kind === "extra") return renderExtra(art);
    if (art.kind === "grammar") return renderGrammar(art);
    if (art.kind === "reading") return renderReading(art);
    if (art.kind === "lesson") return renderLesson(art);
    if (art.kind === "course-index") return renderCourseIndex();
    if (art.kind === "topic") return renderTopic(art);
    if (art.kind === "vocab-index") return renderVocabIndex();
    if (art.kind === "bts") return renderBts();
    return renderHome();
  }

  function page(path) {
    const active = path || "home";
    return `<div class="kb-page">
      <div class="kb-mobile-bar">
        <button type="button" class="kb-tree-toggle" data-action="kb-toggle-tree" aria-label="Открыть темы">${icon("menu", 18)}<span>Темы</span></button>
        <label class="kb-mobile-search">${icon("search", 16)}<input id="kb-search-mobile" type="search" placeholder="Поиск по справочнику…" autocomplete="off" /></label>
      </div>
      <div class="kb-layout">
        <aside class="kb-tree" id="kb-tree" aria-label="Дерево тем">
          <div class="kb-tree__head">
            <div><b>${icon("book", 16)} База знаний</b><span>${FLAT.length} ${plural(FLAT.length, ["статья", "статьи", "статей"])}</span></div>
            <button type="button" class="kb-tree__close" data-action="kb-toggle-tree" aria-label="Закрыть темы">${icon("x", 16)}</button>
          </div>
          <label class="kb-search">${icon("search", 16)}<input id="kb-search" type="search" placeholder="Поиск по справочнику…" autocomplete="off" /></label>
          <div class="kb-search-results" id="kb-search-results" hidden></div>
          <div class="kb-tree__body">${treeHtml(active)}</div>
        </aside>
        <div class="kb-backdrop" data-action="kb-toggle-tree" aria-hidden="true"></div>
        <main class="kb-article" id="kb-article">${articleBody(active)}</main>
      </div>
    </div>`;
  }

  function title(path) {
    const art = resolve(path || "home");
    return art ? art.title : "Справочник";
  }

  // ── Поиск ────────────────────────────────────────────────────────────────
  let searchIndex = null;

  function articleText(path) {
    const art = resolve(path);
    if (!art) return "";
    const parts = [art.title, art.eyebrow];
    if (art.kind === "extra") parts.push(art.data.lead, stripTags(art.data.html));
    else if (art.kind === "grammar") {
      const g = art.data;
      parts.push(g.koTitle, g.pattern, g.short, g.meaning, g.nuance, (g.formation || []).join(" "), (g.examples || []).map((e) => `${e.ko} ${e.ru}`).join(" "));
    } else if (art.kind === "reading") {
      const r = art.data;
      parts.push(r.koTitle, r.short, r.rule, r.nuance, (r.examples || []).map((e) => `${e.ko} ${e.read || ""} ${e.ru || ""}`).join(" "));
    } else if (art.kind === "lesson") {
      const l = art.data;
      parts.push(l.ko, l.subtitle, l.goal, l.description, l.notes);
      for (const g of DATA.grammar.filter((x) => x.lesson === l.id)) parts.push(g.title, g.short);
      for (const r of DATA.reading.filter((x) => x.lesson === l.id)) parts.push(r.title, r.short);
      for (const w of DATA.vocab.filter((x) => x.lesson === l.id)) parts.push(w.ko, w.ru);
    } else if (art.kind === "topic") {
      const t = art.data;
      parts.push(t.ko, t.description);
      for (const w of DATA.vocab.filter((x) => x.topic === t.id)) parts.push(w.ko, w.ru, w.example?.ko || "", w.example?.ru || "", w.note || "");
    } else if (art.kind === "bts") {
      parts.push("BTS", "фразы", "цитаты");
      for (const p of W.phrases || []) parts.push(p.korean, p.russian, p.song || "");
      for (const q of W.quotes || []) parts.push(q.korean, q.russian, q.artistName || "");
    } else if (art.kind === "vocab-index") {
      for (const w of DATA.vocab) parts.push(w.ko, w.ru);
    } else if (art.kind === "course-index") {
      for (const l of DATA.course.lessons) parts.push(l.title, l.ko, l.goal, l.description);
    } else if (art.kind === "home") {
      parts.push("база знаний", "справочник", "курс", "грамматика", "лексика", "числа", "фразы", "BTS");
    }
    return parts.filter(Boolean).join(" ");
  }

  function buildIndex() {
    searchIndex = FLAT.map((item) => ({
      path: item.path,
      title: item.title,
      group: item.group,
      sub: item.sub,
      text: articleText(item.path)
    }));
  }

  function snippet(text, q) {
    const idx = text.toLowerCase().indexOf(q);
    if (idx < 0) return text.slice(0, 110) + (text.length > 110 ? "…" : "");
    const start = Math.max(0, idx - 40);
    return (start > 0 ? "…" : "") + text.slice(start, start + 130) + (start + 130 < text.length ? "…" : "");
  }

  function runSearch(q) {
    if (!searchIndex) buildIndex();
    const query = q.trim().toLowerCase();
    if (query.length < 2) return [];
    const scored = [];
    for (const item of searchIndex) {
      const title = item.title.toLowerCase();
      const text = item.text.toLowerCase();
      let score = 0;
      if (title.includes(query)) score += 20;
      if (title.startsWith(query)) score += 8;
      if (text.includes(query)) score += 4;
      if (score) scored.push({ ...item, score });
    }
    scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "ru"));
    return scored.slice(0, 14);
  }

  function renderResults(q) {
    const hits = runSearch(q);
    if (!hits.length) return `<div class="kb-search-empty">${icon("search", 18)}<b>Ничего не найдено</b><span>Попробуйте другое слово или откройте тему в дереве.</span></div>`;
    return `<div class="kb-search-head">Найдено: <b>${hits.length}</b></div>${hits
      .map(
        (h) => `<a class="kb-result" href="${pathHref(h.path)}">
          <span class="kb-result__group">${esc(h.group)}${h.sub ? ` · ${esc(h.sub)}` : ""}</span>
          <b>${esc(h.title)}</b>
          <span class="kb-result__snippet">${esc(snippet(h.text, q.trim().toLowerCase()))}</span>
        </a>`
      )
      .join("")}`;
  }

  function handleSearch(input) {
    const pageEl = input.closest(".kb-page");
    if (!pageEl) return;
    const tree = pageEl.querySelector(".kb-tree");
    const results = pageEl.querySelector("#kb-search-results");
    const q = input.value || "";
    if (q.trim().length < 2) {
      tree?.classList.remove("is-searching");
      if (results) {
        results.hidden = true;
        results.innerHTML = "";
      }
      return;
    }
    if (!results) return;
    results.innerHTML = renderResults(q);
    results.hidden = false;
    tree?.classList.add("is-searching");
    // На телефоне поиск живёт в выезжающем дереве — открываем его.
    if (input.id === "kb-search-mobile") {
      tree?.classList.add("is-open");
      pageEl.querySelector(".kb-backdrop")?.classList.add("is-visible");
      document.body.classList.add("kb-tree-open");
    }
  }

  function closeMobileTree() {
    const pageEl = document.querySelector(".kb-page");
    if (!pageEl) return;
    pageEl.querySelector(".kb-tree")?.classList.remove("is-open");
    pageEl.querySelector(".kb-backdrop")?.classList.remove("is-visible");
    document.body.classList.remove("kb-tree-open");
  }

  // ── События ──────────────────────────────────────────────────────────────
  document.addEventListener("input", (e) => {
    if (e.target && (e.target.id === "kb-search" || e.target.id === "kb-search-mobile")) {
      // На мобильном поле дублирует поиск: переносим значение в основное.
      let input = e.target;
      if (input.id === "kb-search-mobile") {
        const main = document.getElementById("kb-search");
        if (main) main.value = input.value;
      }
      handleSearch(input);
    }
  });

  document.addEventListener("click", (e) => {
    const treeBtn = e.target.closest('[data-action="kb-toggle-tree"]');
    if (treeBtn) {
      const pageEl = document.querySelector(".kb-page");
      if (!pageEl) return;
      const tree = pageEl.querySelector(".kb-tree");
      const backdrop = pageEl.querySelector(".kb-backdrop");
      const open = !tree.classList.contains("is-open");
      tree.classList.toggle("is-open", open);
      backdrop?.classList.toggle("is-visible", open);
      document.body.classList.toggle("kb-tree-open", open);
      return;
    }
    const link = e.target.closest("a[href^='#/kb/']");
    if (link) closeMobileTree();
  });

  window.addEventListener("hashchange", () => {
    closeMobileTree();
    searchIndex = null;
  });

  KO.KB = { page, title, resolve };
})();
