/* 한국어 · Woori — база знаний: дерево тем + статьи. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const UI = KO.UI;
  const H = KO.Hangul;
  const { icon, esc, plural } = UI;

  const E = window.KO_KB_EXTRA || {};
  const TABLES = window.KO_TABLES || { u4Prepositions: [], allPrepositions: [], questionWords: [] };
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
    return audioBtn({kind:"speech",id:"phrase",text},label);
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
    { label: "Глаголы и времена", ids: ["g_ayo", "g_formal_present", "g_past", "g_go", "g_an", "g_juseyo", "g_seyo", "g_syeosseoyo"] },
    { label: "Стили речи", ids: ["g_speech"] },
    {
      label: "Сводные таблицы",
      items: [
        leaf("grammar/compare-styles-tenses", "Стили и времена: матрица", { type: "extra" }),
        leaf("grammar/homographs", "Одинаковая форма — разные значения", { type: "extra" }),
        leaf("grammar/particles-e", "에 и 에서: время, место, направление", { type: "extra" }),
        leaf("grammar/prepositions", "Все предлоги и частицы (дополнение)", { type: "extra" }),
        leaf("grammar/summary-particles", "Все частицы", { type: "extra" }),
        leaf("grammar/irregular","Неправильные глаголы и прилагательные",{type:"extra"}),
        leaf("grammar/polite-forms","Вежливые формы глаголов",{type:"extra"}),
        leaf("grammar/summary-endings", "Окончания глаголов", { type: "extra" })
      ]
    }
  ];

  function buildTree() {
    const hgLeaf=id=>leaf(H.path(id),H.title(id),{type:"hangul-topic",id});
    const readingItems=H.later.map(hgLeaf);
    const optionalReading=[...H.optional.map(hgLeaf),leaf("hangul/sound-symbolism","Почему слова звучат по-разному",{type:"hangul-story"})];
    const introItems=H.order.map(hgLeaf);
    const courseItems = [
      leaf("course", "Обзор курса", { type: "course-index" }),
      ...DATA.course.lessons.flatMap((l) => {
        const items = [leaf(`course/${l.id}`, `${l.kind === "intro" ? "Хангыль" : "Урок " + l.number} · ${l.title}`, { type: "lesson", id: l.id })];
        if (l.id === "u4") items.push(leaf("course/u4-notes", "Урок 4 · Дополнительные предложения", { type: "extra" }));
        if (l.id === "u5") items.push(leaf("course/u5-notes", "Урок 5 · Заметки: прошедшее время", { type: "extra" }));
        return items;
      })
    ];
    const lexiconItems = [
      ...DATA.topics.map((t) => leaf(`lexicon/${t.id}`, t.title, { type: "topic", id: t.id })),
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
          leaf("home", "Обзор и помощь", { type: "home" }),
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
          { label: "Хангыль: по шагам", items: introItems },
          { label: "Дальнейшие правила", items: [leaf("hangul/reading","Как продолжать чтение",{type:"hangul-index"}),...readingItems] },
          { label: "Дополнительно", items: optionalReading }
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
    if(path && retired(path))return null;
    if (!path) path = "home";
    if (path === "home") return { kind: "home", path, title: "База знаний", eyebrow: "Справочник · 공부 노트" };
    if (path === "course") return { kind: "course-index", path, title: "Курс по урокам", eyebrow: "Курс · 진도" };
    if (path.startsWith("course/")) {
      const l = lessonMap[path.slice(7)];
      if (l) return { kind: "lesson", path, title: l.title, eyebrow: "Курс", id: l.id, data: l };
    }
    if(path==="hangul/sound-symbolism")return {kind:"hangul-story",path,title:"Почему слова звучат по-разному",eyebrow:"Хангыль · любопытный факт"};
    if(path==="hangul/reading")return {kind:"hangul-index",path,title:"Как продолжать чтение",eyebrow:"Хангыль и чтение"};
    if(path.startsWith("hangul/lesson/")||path.startsWith("hangul/reading/")){
      const id=path.split("/").pop();
      if(H.has(id))return {kind:"hangul-topic",path,title:H.title(id),eyebrow:"Хангыль и чтение",id};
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
  const navLabels = {
    "g_eunneun": "Тема предложения",
    "g_iga": "Подлежащее",
    "g_eul": "Объект действия",
    "g_do": "Тоже",
    "g_hago": "И, вместе с",
    "g_eseo": "Место действия",
    "g_time_e": "Время",
    "g_apdwi": "Расположение",
    "g_ieyo": "Связка «быть»",
    "g_imnida": "Официальная речь",
    "g_anida": "Отрицание связки",
    "g_isseo": "Есть или нет",
    "g_ieisseo": "Где находится",
    "g_egayo": "Направление",
    "g_yeogi": "Здесь находится",
    "g_dem": "Этот, тот",
    "g_ayo": "Настоящее время",
    "g_formal_present": "Вежливая речь",
    "g_past": "Прошедшее время",
    "g_go": "Связь действий",
    "g_an": "Отрицание",
    "g_juseyo": "Просьба"
};
  const sections = {course:"Курс",lexicon:"Слова",numbers:"Числа и время",phrases:"Общение"};
  const shortLabel = item => navLabels[item.id] || item.title;
  function resumeCard(active) {
    const key="mist.navigator.last";
    let item=FLAT.find(i=>i.path===active && active!=="home");
    try {
      if(item) localStorage.setItem(key,item.path);
      else item=FLAT.find(i=>i.path===localStorage.getItem(key));
    } catch {}
    return `<div class="sn-scene"><span>서울　·　Сеул</span><b>${item?'Продолжим?':'С чего начнём?'}</b>
      <a href="${pathHref(item?.path||'course')}">${item?esc(shortLabel(item)):'Обзор курса'} ${icon('arrowRight',14)}</a></div>`;
  }
  function linkHtml(item, active) {
    const label=shortLabel(item);
    const formula=label===item.title?'':`<small lang="ko">${esc(item.title.split(': ').pop())}</small>`;
    return `<li><a class="kb-link ${item.path === active ? "is-active" : ""}" href="${pathHref(item.path)}" ${item.path === active ? 'aria-current="page"' : ""} data-kb-link="${esc(item.path)}">${esc(label)}${formula}</a></li>`;
  }

  function treeHtml(active) {
    return [...TREE].sort((a,b)=>Number(a.id==="about")-Number(b.id==="about")).map((group) => {
      const leaves = [];
      const subs = group.subgroups || [{ label: "", items: group.items || [] }];
      for (const s of subs) for (const it of s.items || []) leaves.push(it);
      const contains = leaves.some((x) => x.path === active);
      const open = active !== "home" && contains;
      const body = group.subgroups
        ? group.subgroups
            .map(
              (sub) => `<details class="sn-sub" name="sn-${group.id}" ${sub.items.some(i=>i.path===active)?"open":""}><summary>${esc(sub.label)}</summary><ul class="kb-links">${sub.items.map((it) => linkHtml(it, active)).join("")}</ul></details>`
            )
            .join("")
        : `<ul class="kb-links">${(group.items || []).map((it) => linkHtml(it, active)).join("")}</ul>`;
      return `<details name="sn-groups" class="kb-group" ${open ? "open" : ""}>
        <summary class="kb-group__summary">${icon(group.icon, 16)}<span>${esc(sections[group.id]||group.label)}</span><em>${leaves.length}</em>${icon("chevronDown", 14)}</summary>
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
    const rel = related.filter((r) => r && r.path && !retired(r.path) && resolve(r.path));
    return `<footer class="kb-foot">
      ${rel.length ? `<div class="kb-related"><div class="kb-related__label">${icon("link", 14)} Связанные статьи</div><div class="kb-related__links">${rel.map((r) => `<a href="${pathHref(r.path)}" class="kb-pill">${esc(r.label || r.title || r.path)} ${icon("arrowRight", 13)}</a>`).join("")}</div></div>` : ""}
      <nav class="kb-prevnext" aria-label="Соседние статьи">
        ${prev ? `<a href="${pathHref(prev.path)}" class="kb-prevnext__item">${icon("arrowLeft", 16)}<span><em>Предыдущая</em><b>${esc(prev.title)}</b></span></a>` : `<span></span>`}
        ${next ? `<a href="${pathHref(next.path)}" class="kb-prevnext__item kb-prevnext__item--next"><span><em>Следующая</em><b>${esc(next.title)}</b></span>${icon("arrowRight", 16)}</a>` : ""}
      </nav>
    </footer>`;
  }

  function supplement(path){
    const groups={
      'numbers/dates':['Как читаются даты','11 июля|칠월 십일 일','23 июня|유월 이십삼일','15 января|일월 십오일','8 марта|삼월 팔일','16 декабря|십이월 십육일','7 марта|삼월 칠 일','13 февраля|이월 십삼일','11 ноября|십일월 십일일','4 октября|시월 사일','19 сентября|구월 십구일'],
      'lexicon/holidays':['Праздники Кореи','15 мая · День учителя|스승의 날','1 июня · День ополчения|의병의 날','17 июля · День Конституции|제헌절','15 августа · День освобождения|광복절'],
      'lexicon/food':['В меню','Суп|국','Густой суп или рагу|찌개','Суп в названии блюда|탕','Острая перечная паста|고추장','Уксус|식초'],
      'lexicon/places':['Части света и регионы','Европа|유럽','Запад|서양','Восток|동양'],
      'lexicon/function':['В разговоре','Почти|거의','Конечно|그럼요'],
      'phrases/intro':['Реплики в разговоре','На самом деле|사실은','Добро пожаловать!|어서 오세요!','Правда?|그래요?','Тогда пойдём вместе.|그럼 같이 가요.'],
      'grammar/g_go':['Когда -고 значит «а»','Младший брат или сестра ест мясо, а я не ем.|동생은 고기를 먹고 저는 안 먹어요.']
    };
    const group=groups[path];
    if(!group)return '';
    return `<section class="kb-section"><h2>${group[0]}</h2>${path==='numbers/dates'?'<p>Запомни два исключения. Июнь — 유월, октябрь — 시월.</p>':''}<div class="sl-grid">${group.slice(1).map(pair=>{
      const [ru,ko]=pair.split('|');
      return `<div class="sl-tile"><small>${ru}</small><b lang="ko">${ko}</b><button type="button" class="sl-audio" data-action="woori-speak" data-speak="${ko}" aria-label="Послушать ${ko}">${icon('speaker',16)}</button></div>`;
    }).join('')}</div></section>`;
  }
  function publicHint(text){
    return /IMG_|\b[A-F\d]{8}\b|сверено|конспект|из тетради|в тетради|распознаван|пример составлен|из заметок/i.test(text||'')?'':text||'';
  }
  function cleanArticle(html){
    return html.replace(/<div class="kb-callout"><b>В конспекте также встречаются[\s\S]*?<\/div>/g,'')
      .replace(/ \(34B860BE\)| \(название в конспекте\)| — из конспектов и словаря-тетради| — из заметок за стр\. 146/g,'')
      .replace(/<div class="kb-callout"><b>Откуда:[\s\S]*?<\/div>/g,'')
      .replace(/Из конспекта IMG_\d+|; IMG_\d+|В записи IMG_\d+\/721E2237 важно различать:|Из CA918186: | \(из конспекта\)| · конспект| и ваших конспектов/g,'')
      .replace(/ \(828E582E\)| из конспектов CA918186 и 34B860BE| из (?:CA918186|34B860BE)/g,'')
      .replace(/<a [^>]*href="#\/kb\/(?:about\/[^"]+|lexicon\/notebook)"[^>]*>[^<]*<\/a>/g,'');
  }
  const retired=path=>path==='lexicon/notebook'||path.startsWith('about/');
  function wrap(path, inner, opts = {}) {
    const meta = META[path] || {};
    return `<div class="kb-article__body">
      <nav class="kb-breadcrumbs" aria-label="Навигация по базе знаний">${breadcrumbs(meta, path)}</nav>
      ${cleanArticle(inner)}
      ${supplement(path)}
      ${DATA.unit147.parts[path]?`<section class="kb-section vf-extra">${DATA.unit147.parts[path]}</section>`:""}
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
      { href: "#/kb/course", icon: "flag", title: "Курс по урокам", text: "Хангыль и уроки 1–6: цель, грамматика, чтение, слова.", meta: `${counts.lessons} ${plural(counts.lessons, ["блок", "блока", "блоков"])}` },
      { href: "#/kb/hangul/alphabet", icon: "volume", title: "Хангыль и чтение", text: "Алфавит, слоги, правила чтения и транскрипция.", meta: `Алфавит · ${counts.reading} правил` },
      { href: "#/kb/grammar/g_eunneun", icon: "layers", title: "Грамматика", text: "Частицы, связка, времена, даты и стили речи — основной курс и дополнения.", meta: `${counts.grammar} ${plural(counts.grammar, ["правило", "правила", "правил"])}` },
      { href: "#/kb/lexicon/people", icon: "book", title: "Лексика по темам", text: "Люди, предметы, места, еда, время, действия и другие словарные темы.", meta: `${counts.words} слов · ${counts.topics} тем` },
      { href: "#/kb/numbers/native", icon: "hash", title: "Числа, даты и время", text: "Исконно корейские и китайские числительные, цены, даты, время.", meta: "Шпаргалки + аудио" },
      { href: "#/kb/phrases/greetings", icon: "chat", title: "Фразы и этикет", text: "Приветствия, знакомство, просьбы, кафе и BTS-фразы.", meta: `Фразы · ${counts.bts} BTS` }
    ];
    return wrap(
      "home",
      `${headHtml({
        eyebrow: "Справочник · 공부 노트",
        title: "База знаний",
        ko: "지식 창고",
        lead: "Открой урок по порядку или выбери тему для повторения."
      })}
      <nav class="sl-grid" aria-label="Разделы справочника">${cards.map(c=>`<a class="sl-tile" href="${c.href}"><small>${icon(c.icon,17)} ${esc(c.meta)}</small><b>${esc(c.title)}</b><p>${esc(c.text)}</p></a>`).join('')}</nav>
      ${KO.Seoul.link('kb/lexicon/index','Найти слово по алфавиту')}
      <details class="m-more"><summary>Как пользоваться Woori</summary>${guide('about/how','')}</details>`,
      { source: "Woori · материалы: «서울대 한국어 1A» (стр. 24–147), конспекты, словарь-тетрадь", related: [{ label: "Курс по урокам", path: "course" }] }
    );
  }

  function renderPrepositions(art) {
    const rows = TABLES.allPrepositions || [];
    const core = rows.filter((r) => r.status === "core");
    const later = rows.filter((r) => r.status !== "core");
    return wrap(
      art.path,
      `${headHtml({
        eyebrow: "Грамматика · дополнение",
        title: "Все предлоги и частицы",
        ko: "조사 전체",
        lead: "Полная таблица-дополнение: ядро курса 1A и распространённые формы «позже». В корейском нет предлогов в русском смысле — это частицы после существительного и слова положения; одна форма может иметь несколько значений, поэтому строки сгруппированы по значениям.",
        chips: `<span class="kb-chip">${core.length} строк в курсе</span><span class="kb-chip kb-chip--soft">${later.length} строк позже</span>`
      })}
      <div class="kb-callout"><b>${icon("info", 15)} Как читать таблицу:</b> «в курсе» — формы, которые уже встречались в уроках 1–5; «позже» — расширение для чтения и будущих уроков. У каждого примера есть перевод. Урок 4 и уже известные предлоги — в <a href="#/kb/course/u4">уроке 4</a>.</div>
      <section class="kb-section"><h2>${icon("checkCircle", 18)} В курсе 1A</h2>${prepTable(core, { showStatus: false })}</section>
      <section class="kb-section"><h2>${icon("clock", 18)} Позже / для чтения</h2>${prepTable(later, { showStatus: true })}</section>
      <div class="kb-callout kb-callout--warm"><b>${icon("info", 15)} Частые ошибки:</b> <span class="ko">에</span> vs <span class="ko">에서</span> (место/направление vs место действия/«из»), <span class="ko">은/는</span> vs <span class="ko">이/가</span> (тема vs подлежащее), <span class="ko">하고</span> vs <span class="ko">-고</span> («и/с» vs «и затем»), <span class="ko">도</span> vs <span class="ko">만</span> («тоже» vs «только»). Сравнения — в <a href="#/kb/grammar/particles-e">에 и 에서</a> и <a href="#/kb/grammar/homographs">Одинаковая форма — разные значения</a>.</div>`,
      {
        related: [
          { label: "Урок 4: предлоги урока", path: "course/u4" },
          { label: "Все частицы (кратко)", path: "grammar/summary-particles" },
          { label: "에 и 에서", path: "grammar/particles-e" },
          { label: "Одинаковая форма — разные значения", path: "grammar/homographs" }
        ],
        source: "Woori · справочник: частицы и слова положения"
      }
    );
  }

  // Numeric reference sheets use either one record or two parallel records per row.
  function numberSheets(html){
    return html.replace(/<div class="kb-table-wrap">\s*<table\b[^>]*>([\s\S]*?)<\/table>\s*<\/div>/g,(original,table)=>{
      const headers=Array.from(table.matchAll(/<th>(.*?)<\/th>/g),m=>m[1]);
      const width=headers.indexOf('Звук')+1;
      if(![3,4].includes(width)||headers.length%width)return original;
      const rows=Array.from(table.matchAll(/<tr>([\s\S]*?)<\/tr>/g),m=>
        Array.from(m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g),cell=>cell[1].trim())).slice(1);
      if(!rows.length||rows.some(row=>row.length!==headers.length))return original;
      const items=[];
      for(let offset=0;offset<headers.length;offset+=width){
        for(const row of rows){
          const cells=row.slice(offset,offset+width);
          if(!cells.some(Boolean))continue;
          const [value,word,detail]=cells;
          const speech=cells[width-1].match(/data-speak="([^"]+)"/)?.[1];
          if(!speech)return original;
          items.push(`<div class="num-item" role="listitem"><b>${value}</b>
            <div><span lang="ko">${word}</span>${width===4&&detail!==value?`<small>${detail}</small>`:''}</div>
            <button type="button" class="sl-audio" data-action="woori-speak" data-speak="${esc(speech)}" aria-label="Послушать ${esc(speech)}">${icon('speaker',16)}</button></div>`);
        }
      }
      return `<div class="num-sheet"><div role="list" aria-label="${esc(headers.join(' · ').split(' · Звук')[0])}" class="num-list ${headers.length>width?'num-basic':''}">${items.join('')}</div></div>`;
    });
  }

  function guide(path,html){
    if(path.startsWith("numbers/"))return numberSheets(html);
    if(path==='about/how'){
      const steps=[
        ['home','Сегодня','Возвращайся к текущему шагу и открывай фразы за задание дня.'],
        ['learn','Мой курс','Открой «Все темы». В оглавлении можно найти правило, послушать пример и сохранить статью.'],
        ['trainer','Практика','В режиме «Всё и сразу» будет по одному заданию на каждую пройденную тему грамматики.'],
        ['listening','Слушаем','Начни со слов. Затем попробуй фразы, числа и диалоги.'],
        ['progress','Мой путь','Здесь живут статистика, банк ошибок, достижения и альбом.'],
        ['settings','Настройки','Смени тему, выбери цель или скачай резервную копию.']
      ];
      return '<nav class="sl-grid">'+steps.map(([to,name,hint],i)=>`<a class="sl-tile" href="#/${to}"><small>0${i+1} ${icon('chevronRight',15)}</small><b>${name}</b><p>${hint}</p></a>`).join('')+'</nav>';
    }
    return html.replace(/<div class="kb-stat-row">([\s\S]*?)\n\s*<\/div>/g,(_,body)=>{
      const stats=Array.from(body.matchAll(/<b>(.*?)<\/b><span>(.*?)<\/span>/g),m=>[m[2],m[2]==='слов в приложении'?DATA.vocab.length:m[1]]);
      return stats.length?KO.Seoul.facts(stats):_;
    });
  }

  function speechOverview(){
    return `<section class="kb-section"><h2>Как выбрать стиль</h2>
      <p>Представь, что ты говоришь «Я иду». Действие одно, а окончание зависит от того, с кем ты говоришь и насколько официальная обстановка.</p>
      <div class="kb-table-wrap"><table class="kb-table register-grid"><thead><tr><th>Стиль</th><th>Форма</th><th>Когда</th></tr></thead><tbody>
      <tr><td>Вежливый<br>해요체</td><td>가요<br>‑아요 / ‑어요</td><td>В кафе, с незнакомым человеком</td></tr>
      <tr><td>Официально-вежливый<br>하십시오체</td><td>갑니다<br>‑ㅂ니다 / ‑습니다</td><td>На собеседовании, в докладе</td></tr>
      <tr><td>Близкий<br>해체</td><td>가<br>‑아 / ‑어</td><td>С друзьями, когда договорились говорить на «ты»</td></tr>
      <tr><td>Простой письменный<br>해라체</td><td>간다<br>‑ㄴ다 / ‑는다</td><td>В дневнике или повествовании</td></tr>
      </tbody></table></div>
      <p>Если сомневаешься, начни с 해요체. В курсе мы подробно разбираем первые два стиля. Оба вежливые.</p>
      <h2>Как меняется окончание</h2>
      <p>Убери 다 и посмотри на основу. В разговоре после гласных ㅏ и ㅗ добавь ‑아요, после остальных — ‑어요. Звуки могут сливаться. Например, 가다 → 가요, 먹다 → 먹어요, 하다 → 해요.</p>
      <p>В официальной речи после гласной добавь ‑ㅂ니다, после согласной — ‑습니다. Сравни 가다 → 갑니다 и 먹다 → 먹습니다. Конечная ㄹ выпадает, как в 살다 → 삽니다.</p>
      <p>С существительными используй 이에요 после согласной и 예요 после гласной. В официальной речи в обоих случаях подойдёт 입니다.</p>
      <h3>Как представиться</h3></section>`;
  }

  function hangulLinks(ids){return '<div class="m-lessons">'+ids.map((id,i)=>'<a href="'+pathHref(H.path(id))+'"><small>'+ (i+1) +'</small><b>'+esc(H.title(id))+'</b><span>'+esc(H.short(id))+'</span></a>').join('')+'</div>'}
  function renderHangulArticle(art){const id=art.id;
    return wrap(art.path,headHtml({eyebrow:"Хангыль и чтение · 한글",title:H.title(id),lead:H.short(id)})+KO.Mist.theory({id})+'<a class="m-cta" href="#/step/'+id+'">Проверить навыки с Ури →</a>',{related:[{label:"Порядок тем",path:"hangul/alphabet"},{label:"Дальнейшие правила",path:"hangul/reading"}],source:"Национальный институт корейского языка · Национальный музей хангыля"});
  }
  function renderHangulIndex(art){return wrap(art.path,headHtml({eyebrow:"Хангыль и чтение",title:art.title,lead:"Правила после базового маршрута. Дополнительные правила не обязательны для завершения основы."})+'<h2>Следующие шаги</h2>'+hangulLinks(H.later)+'<h2>Дополнительно</h2>'+hangulLinks(H.optional)+'<p><a href="#/kb/hangul/sound-symbolism">Любопытный факт: почему слова звучат по-разному →</a></p>',{related:[{label:"Алфавит и слоги",path:"hangul/alphabet"}]});}
  function renderHangulStory(art){return wrap(art.path,headHtml({eyebrow:"Любопытный факт · не обязательно",title:art.title,lead:"Как гласные в некоторых корейских образных словах передают разницу ощущений. Для чтения желательно уже знать гласные, придыхательные согласные и патчим."})+H.soundStory(),{related:[{label:"Гласные",path:H.path("vowels")},{label:"Патчим",path:H.path("final")}]});}
  function renderHangulOverview(art){return wrap(art.path,headHtml({eyebrow:"Хангыль · 한글",title:"Алфавит и слоги",lead:"От формы букв к самостоятельному чтению: 14 шагов. Сначала открытые слоги, затем патчим и взаимодействие звуков."})+KO.Mist.vowelMap()+'<h2>Из чего состоит слог</h2><p><b lang="ko">한국</b> состоит из 한 = ㅎ + ㅏ + ㄴ и 국 = ㄱ + ㅜ + ㄱ. 19 согласных и 21 гласная буква; в том числе 10 простых гласных.</p><h2>Маршрут</h2>'+hangulLinks(H.order)+'<a class="m-cta" href="#/step/vowels">Начать с гласных →</a>',{related:[{label:"Обозначения звуков",path:"hangul/transcription"},{label:"Дальнейшие правила",path:"hangul/reading"}]});}
  function renderHangulNotation(art){return wrap(art.path,headHtml({eyebrow:"Хангыль · 발음",title:"Обозначения звуков",lead:"Корейские буквы и приблизительные подсказки для русского уха — не одно и то же."})+'<p>Запись хангылем — орфография. Квадратные скобки обозначают произношение: [국] — по-корейски, [к] — приблизительная русская подсказка. IPA [ɾ] — короткое касание языком между гласными; [l] — боковой звук в конце слога. Русские буквы не передают точное звучание.</p><p>ㅡ (으) — без округления губ, приблизительно «ы». ㅓ (어) отличается от округлённого ㅗ (오). [w] — быстрое округление губ, не русское «в». Предыхание и напряжение не обозначаем отдельной «х» или удвоением звука.</p>'+KO.Mist.vowelMap(),{related:[{label:"Положение согласной",path:H.path("r_voicing")},{label:"Гласные",path:H.path("vowels")}]});}
  function renderExtra(art) {
    if(art.path==="hangul/alphabet")return renderHangulOverview(art);
    if(art.path==="hangul/transcription")return renderHangulNotation(art);
    if (art.path === "grammar/prepositions") return renderPrepositions(art);
    const e = {...art.data};
    if(art.path==='hangul/alphabet')e.html=e.html.replace('<h2>Гласные</h2>','<h2>Гласные</h2>'+KO.Mist.vowelMap()).replace('<h2>Согласные</h2>','<h2>Согласные</h2>'+KO.Mist.organs());
    if(art.path==='grammar/compare-styles-tenses'){
      const names={g_imnida:'Официальная связка',g_ieyo:'Вежливая связка',g_past:'Прошедшее время',g_anida:'Отрицание',g_formal_present:'Официальное настоящее',g_ayo:'Вежливое настоящее',g_an:'Отрицание'};
      e.html=e.html.replace(/<a href="#\/kb\/grammar\/(g_\w+)">([^<]+)<\/a>/g,(link,id,label)=>{
        if(!names[id])return link;
        const name=/아니었|прошедшее отрицание/.test(label)?'Отрицание в прошлом':names[id];
        return `<a href="#/kb/grammar/${id}">${name}</a>`;
      }).replace(/<div class="kb-callout kb-callout--warm">[\s\S]*?<\/div>/,`
        <h2>Как задать вопрос</h2>
        <p>В официальной речи замени <b>‑ㅂ니다 / ‑습니다</b> на <b>‑ㅂ니까? / ‑습니까?</b> В разговоре оставь форму на <b>요</b> и подними голос в конце вопроса.</p>
        <div class="kb-table-wrap"><table class="kb-table"><thead><tr><th>Вопрос</th><th>Официально</th><th>Вежливо</th></tr></thead>
        <tbody><tr><td>Вы идёте?</td><td>갑니까?</td><td>가요?</td></tr>
        <tr><td>Вы ходили?</td><td>갔습니까?</td><td>갔어요?</td></tr>
        <tr><td>Вы студент?</td><td>학생입니까?</td><td>학생이에요?</td></tr>
        <tr><td>Вы были студентом?</td><td>학생이었습니까?</td><td>학생이었어요?</td></tr></tbody></table></div>`);

      e.lead='Сравни формы 가다 («идти») по строкам. В каждом столбце сохраняется один стиль речи.';
      e.html=e.html.replace(/<div class="kb-callout">[\s\S]*?<\/div>/,`
        <div class="kb-table-wrap"><table class="kb-table"><thead><tr><th>Время</th><th>Официально</th><th>Вежливо</th></tr></thead>
        <tbody><tr><td>Сейчас</td><td>갑니다</td><td>가요</td></tr>
        <tr><td>Вчера</td><td>갔습니다</td><td>갔어요</td></tr>
        <tr><td>Завтра</td><td>갈 겁니다</td><td>갈 거예요</td></tr></tbody></table></div>
        <p>Официальный стиль часто звучит в выступлениях, вежливый на 요 — в повседневных разговорах. Будущее пока дано для знакомства.</p>`);
    }
    const chips = "";
    return wrap(
      art.path,
      `${headHtml({ eyebrow: e.eyebrow, title: e.title, ko: e.ko, lead: e.lead, chips })}
       <div class="kb-rich">${guide(art.path,e.html||'')}</div>`,
      { related: e.links || [], source: "Woori · база знаний" }
    );
  }

  function grammarPath(id) {
    if (id === "g_greetings") return "phrases/greetings";
    if (id === "g_date") return "numbers/dates";
    return `grammar/${id}`;
  }

  function prepTable(rows, { showStatus = false } = {}) {
    if (!rows || !rows.length) return "";
    let current = "";
    let body = "";
    for (const row of rows) {
      if (row.group && row.group !== current) {
        current = row.group;
        body += `<tr class="kb-table__group"><td colspan="${showStatus ? 7 : 6}">${esc(current)}</td></tr>`;
      }
      const link = row.kbPath
        ? `<a href="${pathHref(row.kbPath)}">${esc(title(row.kbPath))}</a>`
        : `<span class="kb-muted">${row.status === "later" ? "позже" : "—"}</span>`;
      const status = showStatus
        ? `<td><span class="kb-chip ${row.status === "core" ? "kb-chip--ok" : "kb-chip--muted"}">${row.status === "core" ? "в курсе" : "позже"}</span></td>`
        : "";
      body += `<tr>
        <td><span class="ko"><b>${esc(row.form)}</b></span></td>
        <td>${esc(row.ru || "")}</td>
        <td>${esc(row.usage || "")}</td>
        <td><span class="ko">${esc(row.example || "")}</span><span class="kb-table__ru">${esc(row.exampleRu || "")}</span></td>
        <td>${link}</td>
        ${status}
      </tr>`;
    }
    return `<div class="kb-table-wrap"><table class="kb-table kb-table--preps">
      <thead><tr><th>Форма</th><th>Перевод / значение</th><th>Когда / контекст</th><th>Пример и перевод</th><th>Статья</th>${showStatus ? "<th>Статус</th>" : ""}</tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
  }

  function questionWordsTable() {
    const rows = TABLES.questionWords || [];
    if (!rows.length) return "";
    const body = rows
      .map((row) => {
        const link = row.kbPath ? `<a href="${pathHref(row.kbPath)}">${esc(title(row.kbPath))}</a>` : "—";
        return `<tr>
          <td><span class="ko"><b>${esc(row.word)}</b></span></td>
          <td>${esc(row.ru || "")}</td>
          <td>${esc(publicHint(row.note))}</td>
          <td><span class="ko">${esc(row.example || "")}</span><span class="kb-table__ru">${esc(row.exampleRu || "")}</span></td>
          <td>${link}</td>
        </tr>`;
      })
      .join("");
    return `<div class="kb-table-wrap"><table class="kb-table kb-table--qw">
      <thead><tr><th>Слово</th><th>Перевод</th><th>Когда / нюанс</th><th>Пример и перевод</th><th>Статья</th></tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
  }

  function positionTable(g) {
    const rows = TABLES.positionWords || [];
    if (!rows.length) return "";
    const body = rows
      .map((row, i) => {
        const audio = audioBtn({ kind: "grammar", id: g.id, index: i + 1, text: row.example }, "Прослушать пример");
        return `<tr>
          <td><span class="ko"><b>${esc(row.form)}</b></span></td>
          <td>${esc(row.ru || "")}</td>
          <td><span class="ko kb-table__formula">${esc(row.formula || "")}</span><span class="kb-table__rule">${esc(row.rule || "")}</span></td>
          <td><span class="ko">${esc(row.example || "")}</span><span class="kb-table__ru">${esc(row.exampleRu || "")}</span>${audio ? `<span class="kb-table__audio">${audio}</span>` : ""}</td>
        </tr>`;
      })
      .join("");
    return `<div class="kb-table-wrap"><table class="kb-table kb-table--position">
      <thead><tr><th>Частица</th><th>Значение</th><th>Формула и правило</th><th>Пример → перевод</th></tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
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
    const isPosition = g.id === "g_apdwi";
    const positionSection = isPosition
      ? `<section class="kb-section kb-section--position"><h2>${icon("list", 18)} Правила и примеры</h2><p class="kb-muted">Одна таблица: частица (слово положения), значение, формула, правило употребления и пример с переводом. Аудио — у каждого примера.</p>${positionTable(g)}<div class="kb-callout"><b>${icon("info", 15)} Как читать таблицу:</b> «частица» здесь — слово положения; перед <span class="ko">있어요/없어요</span> оно всегда стоит с <span class="ko">에</span>. Формула показывает модель, пример — готовое предложение с переводом. Уже известные предлоги — в <a href="#/kb/course/u4">уроке 4</a>; полная таблица — в <a href="#/kb/grammar/prepositions">дополнении «Все предлоги и частицы»</a>.</div></section>`
      : "";
    const meaningSection = `<section class="kb-section"><h2>${icon("lightbulb", 18)} Смысл</h2><p>${esc(g.meaning || "")}</p></section>`;
    return wrap(
      art.path,
      `${headHtml({ eyebrow: `${isGreeting ? "Фразы · этикет" : "Грамматика"} · ${lessonLabel(g.lesson)}`, title: g.title, ko: g.koTitle, lead: g.id==='g_speech'?'Как говорить с другом, незнакомым человеком и аудиторией.':g.short, chips: "", actions: "" })}
       ${g.id==='g_speech'?speechOverview():''}${KO.Mist.theory(g)}
       <section class="kb-section"><h2>Примеры</h2><div class="kb-examples">${examples}</div></section>
       <details class="m-more"><summary>Подробнее о правиле</summary>${meaningSection}<ul class="kb-list">${formation}</ul>${isPosition?positionSection:""}${g.nuance?`<p>${esc(g.nuance)}</p>`:""}</details>
       ${covered?actions:`<a class="m-cta" href="#/step/${g.id}">Попробовать с Ури</a>`}
       ${isGreeting ? `<div class="kb-callout"><b>Ещё фразы:</b> <a href="#/kb/phrases/intro">Знакомство</a> · <a href="#/kb/phrases/thanks">Благодарность и извинения</a> · <a href="#/kb/phrases/bts">BTS-фразы</a>.</div>` : ""}
       <div class="kb-train-note">${icon("practice", 15)} Хотите закрепить? <a href="#/kb/course/${esc(g.lesson)}">${esc(lessonLabel(g.lesson))}</a> · <a href="#/trainer">Тренажёр</a> · <a href="#/listening">Аудирование</a></div>`,
      {
        related: [
          ...relatedGrammar(g),
          ...(g.family === "copula" || g.family === "verb_present" || g.family === "verb_past" || g.family === "negation_verb" || g.family === "negation_copula" || g.family === "style_overview"
            ? [{ label: "Стили и времена: матрица", path: "grammar/compare-styles-tenses" }]
            : []),
          ...(g.homographGroup === "e" || g.homographGroup === "eseo"
            ? [{ label: "에 и 에서: время, место, направление", path: "grammar/particles-e" }]
            : g.homographGroup
              ? [{ label: "Одинаковая форма — разные значения", path: "grammar/homographs" }]
              : []),
          { label: "Курс: " + lessonLabel(g.lesson), path: `course/${g.lesson}` }
        ],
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
      `${headHtml({ eyebrow: "Правила чтения · 발음", title: r.title, ko: r.koTitle, lead: r.short, chips: "", actions: "" })}
       ${KO.Mist.theory(r)}
       <section class="kb-section"><h2>Пишем → слышим</h2><div class="kb-examples">${examples}</div></section>
       <details class="m-more"><summary>Правило и особенности</summary><p>${esc(r.rule)}</p><p>${esc(r.nuance||"")}</p></details>
       ${actions||`<a class="m-cta" href="#/step/${r.id}">Попробовать с Ури</a>`}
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
    const reading = DATA.reading.filter((r) => !r.optional && r.lesson === l.id);
    const words = DATA.vocab.filter((w) => w.lesson === l.id);
    const topics = [...new Set(words.map((w) => w.topic))].map((t) => topicMap[t]).filter(Boolean);
    const actions = `<button type="button" class="switch ${covered ? "is-on" : ""}" role="switch" aria-checked="${covered}" data-action="toggle-lesson" data-lesson-id="${esc(l.id)}"><span class="switch__thumb"></span><span class="switch__label">${covered ? "Пройдено" : l.started ? "В процессе" : "Не пройдено"}</span></button>${covered ? `<button type="button" class="btn btn--primary btn--sm" data-action="start-session" data-mode="daily" data-lesson-id="${esc(l.id)}">${icon("practice", 15)} Тренировать</button>` : ""}`;

    const rLinks = reading.map((r) => `<a class="kb-pill" href="${pathHref(`hangul/reading/${r.id}`)}">${esc(r.title)} ${icon("arrowRight", 12)}</a>`).join("");
    const tLinks = topics.map((t) => `<a class="kb-pill" href="${pathHref(`lexicon/${t.id}`)}">${t.emoji || ""} ${esc(t.title)} ${icon("arrowRight", 12)}</a>`).join("");
    return wrap(
      art.path,
      `${headHtml({ eyebrow: `서울대 한국어 1A · ${l.pages} · ${lessonLabel(l.id)}`, title:l.title, ko:l.ko, lead:l.goal, actions })}
       <div class="m-outline">${[
         ['Грамматика',grammar.filter(g=>!g.optional).length,'grammar'],
         ['Чтение',isIntro?H.order.length:reading.length,'reading'],['Слова',words.length,'words']
       ].filter(([,n])=>n).map(([name,n,id])=>`<button data-mist="jump/${id}">${name} <strong>${n}</strong></button>`).join('')}</div>
       ${isIntro?'<a class="m-cta" href="#/step/vowels">Начать с гласных →</a>':''}
       ${l.id==='u6'?'<a class="m-cta" href="#/step/counting">Как считать →</a>':''}
       ${grammar.length?`<section class="kb-section" id="part-grammar"><h2>Грамматика</h2><div class="m-lessons">${grammar.filter(g=>!g.optional).map(g=>`<a href="#/step/${g.id}"><small>${esc(g.title)}</small><b lang="ko">${esc(g.examples[0].ko)}</b><span>${esc(g.examples[0].ru)}</span></a>`).join('')}</div></section>`:''}
       ${isIntro?`<section class="kb-section" id="part-reading"><h2>Хангыль и чтение</h2>${hangulLinks(H.order)}</section>`:rLinks ? `<section class="kb-section" id="part-reading"><h2>${icon("ear", 18)} Чтение и произношение</h2><div class="kb-pills">${rLinks}</div></section>` : ""}
       ${tLinks ? `<section class="kb-section" id="part-words"><h2>${icon("book", 18)} Слова урока</h2><div class="kb-pills">${tLinks}</div><p class="kb-muted">Все слова — в статье темы; в тренажёре они появятся, когда урок отмечен пройденным.</p></section>` : ""}
       ${l.id === "u4" ? `<section class="kb-section kb-preps-u4"><h2>${icon("layers", 18)} Предлоги и частицы урока 4</h2><p class="kb-muted">Уже известные к уроку 4: место и направление, слова положения и базовые частицы. Строки — по значениям; у каждой формы — перевод, пример с переводом и ссылка на правило.</p>${prepTable(TABLES.u4Prepositions || [])}<div class="kb-callout"><b>${icon("info", 15)} Это не все предлоги:</b> полная таблица (ядро курса + формы «позже») — в дополнении <a href="#/kb/grammar/prepositions">«Все предлоги и частицы»</a>. Время <span class="ko">에</span> — в уроке 5, <a href="#/kb/grammar/g_time_e">отдельное правило</a>; «из» у <span class="ko">에서</span> — позже.</div></section>` : ""}
       <div class="kb-train-note">${icon("practice", 15)} ${covered ? `<a href="#/trainer">Тренажёр</a> · <a href="#/listening">Аудирование</a> · ` : ""}<a href="#/kb/course">Все уроки</a></div>`,
      {
        related: [
          { label: "Курс по урокам", path: "course" },
          ...(isIntro ? [{ label: "Алфавит и слоги", path: "hangul/alphabet" }] : []),
          ...(l.id === "u4" ? [{ label: "Дополнительные предложения", path: "course/u4-notes" }, { label: "Все предлоги и частицы (дополнение)", path: "grammar/prepositions" }] : []),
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
        const g = DATA.grammar.filter((x) => !x.optional && x.lesson === l.id).length;
        const r = DATA.reading.filter((x) => !x.optional && x.lesson === l.id).length;
        const w = DATA.vocab.filter((x) => x.lesson === l.id).length;
        return `<a class="sl-tile" href="${pathHref('course/'+l.id)}">
          <small>${covered?icon('checkCircle',16):icon('book',16)} ${esc(lessonLabel(l.id))} · ${esc(l.pages)}</small>
          <b>${esc(l.title)}</b><span lang="ko">${esc(l.ko)}</span>
          <p>${esc(l.goal)}</p><small>${[covered?'Пройдено':'',g?'Грамматика · '+g:'',r?'Чтение · '+r:'','Слова · '+w].filter(Boolean).join('　')}</small>
        </a>`;
      })
      .join("");
    return wrap(
      "course",
      `${headHtml({
        eyebrow: "Курс · 진도",
        title: "Курс по урокам",
        ko: "서울대 한국어 1A",
        lead: "Маршрут по учебнику: хангыль и чтение, уроки 1–5 и начало урока 6. Каждый урок — обзор, грамматика, чтение, слова.",
        chips: `<span class="kb-chip">${icon("flag", 12)} стр. 24–147</span><span class="kb-chip kb-chip--soft">7 блоков</span>`
      })}
      <div class="sl-grid">${rows}</div>
      <div class="kb-callout">Урок 6 · стр. 144–147. Еда, цены, вежливые просьбы и заказ в кафе.</div>`,
      {
        related: [{ label: "Обзор и помощь", path: "home" }],
        source: "서울대 한국어 1A · стр. 24–147 + конспекты"
      }
    );
  }

  const inPractice=w=>KO.Mist.wordEligible(w);
  function wordCard(w,detail=false) {
    const status=Store.status(Store.itemKey('vocab',w.id));
    const label={known:'В памяти',learning:'Учу',new:'Новое'}[status]||'Новое';
    const source=w.fromDictionary||w.fromNotes||w.fromExtra?'Лексика':lessonLabel(w.lesson);
    return `<article class="sl-tile sl-word" data-term="${esc(w.ko+' '+w.ru)}">
      <small>${esc(source)} · ${inPractice(w)?label:'Вне практики'}</small>
      <header>${detail?`<b lang="ko">${esc(w.ko)}</b>`:`<button class="sl-lookup" data-action="open-word" data-id="${esc(w.id)}"><b lang="ko">${esc(w.ko)}</b></button>`}${audioBtn({kind:'word',id:w.id,text:w.ko},'Послушать · '+w.ko)}</header>
      <div>${esc(w.ru)} <small>${esc(w.pos)}</small></div>
      ${w.example?.ko?`<div class="sl-sentence"><div><b lang="ko">${esc(w.example.ko)}</b><p>${esc(w.example.ru)}</p></div>${audioBtn({kind:'example',id:w.id,text:w.example.ko},'Пример · '+w.ko)}</div>`:''}
      <button type="button" class="m-text" data-mist="introduce/${esc(w.id)}" ${KO.Mist.wordIntroduced(w)?'disabled':''}>${KO.Mist.wordIntroduced(w)?'✓ Добавлено':'Добавить в практику'}</button>
      ${publicHint(w.note)?`<details><summary>Подсказка</summary><p>${esc(w.note)}</p></details>`:''}
    </article>`;
  }
  function dictionary(body){
    return `<div class="sl-dictionary"><input class="sl-search" type="search" placeholder="Поиск по слову или переводу" aria-label="Поиск в списке слов"><p role="status" hidden>Такого слова здесь нет. Попробуй другую часть слова.</p>${body}</div>`;
  }
  document.addEventListener('input',event=>{
    if(!event.target.matches?.('.sl-search'))return;
    const root=event.target.closest('.sl-dictionary');
    const term=event.target.value.trim().normalize().toLowerCase();
    for(const node of root.querySelectorAll('[data-term]'))node.hidden=!node.dataset.term.normalize().toLowerCase().includes(term);
    for(const group of root.querySelectorAll('.sl-letter'))group.hidden=!group.querySelector('[data-term]:not([hidden])');
    root.querySelector('[role=status]').hidden=!!root.querySelector('[data-term]:not([hidden])');
  });

  function renderTopic(art) {
    const topic = art.data;
    const words = DATA.vocab.filter((w) => w.topic === topic.id);
    const eligible = words.filter(inPractice);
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
        chips: `<span class="kb-chip">${icon("book", 12)} ${words.length} ${plural(words.length, ["слово", "слова", "слов"])}</span><span class="kb-chip kb-chip--soft">${eligible.length} в личной практике</span>`,
        actions
      })}
      ${topic.id === "function" ? `<section class="kb-section kb-question-words"><h2>${icon("info", 18)} Вопросительные слова</h2><p class="kb-muted">Все вопросительные слова собраны здесь: перевод, нюанс, пример с переводом и ссылка на правило. Карточки слов — ниже.</p>${questionWordsTable()}</section>` : ""}
      ${dictionary('<div class="sl-grid">'+sorted.map(w=>wordCard(w)).join('')+'</div>')}
      ${KO.Seoul.link('learn/select','Выбрать знакомые уроки для практики')}`,
      {
        related: [{ label: "Все темы", path: "lexicon/people" }, { label: "Алфавитный указатель", path: "lexicon/index" }],
        source: `Слова урока: ${[...new Set(words.map((w) => lessonLabel(w.lesson)))].join(", ")}`
      }
    );
  }

  function renderVocabIndex() {
    const sorted = DATA.vocab.slice().sort((a, b) => a.ko.localeCompare(b.ko, "ko"));
    const groups=new Map();
    for(const w of sorted){
      const letter='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((w.ko.charCodeAt(0)-0xac00)/588)]||'·';
      if(!groups.has(letter))groups.set(letter,[]);
      groups.get(letter).push(w);
    }
    const rows=Array.from(groups,([key,list])=>`<section class="sl-letter"><h2>${key}</h2>${list.map(w=>
      `<div class="sl-review" data-term="${esc(w.ko+' '+w.ru)}"><div><a lang="ko" href="${pathHref('lexicon/'+w.topic)}">${esc(w.ko)}</a> · ${esc(w.ru)}<small>${esc(topicMap[w.topic]?.title)} · ${esc(lessonLabel(w.lesson))}</small></div>${audioBtn({kind:'word',id:w.id,text:w.ko},'Послушать · '+w.ko)}</div>`).join('')}</section>`).join('');
    return wrap(
      "lexicon/index",
      `${headHtml({
        eyebrow: "Лексика · указатель",
        title: "Алфавитный указатель",
        ko: "가나다순",
        lead: `Все ${DATA.vocab.length} слов по алфавиту. Нажмите на слово — откроется тема, где есть пример и озвучка.`,
        chips: `<span class="kb-chip">${DATA.vocab.length} слов</span><span class="kb-chip kb-chip--soft">${DATA.topics.length} тем</span>`
      })}
      ${dictionary(rows)}`,
      { related: [{ label: "Лексика по темам", path: "lexicon/people" }], source: "서울대 한국어 1A + конспекты" }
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
        (song) => `<section class="kb-section"><h2>${icon("volume", 18)} ${esc(song)}</h2><div class="sl-grid">${bySong[song]
          .map((p) => `<article class="sl-tile"><header class="sl-sentence"><b lang="ko">${esc(p.korean)}</b>${sayBtn(p.korean,"Послушать фразу")}</header><p>${esc(p.russian)}</p></article>`)
          .join("")}</div></section>`
      )
      .join("");
    const quoteHtml = quotes.length
      ? `<section class="kb-section"><h2>${icon("star", 18)} Цитаты BTS</h2><div class="sl-grid">${quotes
          .map((q) => {
            const profile = (W.profiles || []).find((p) => p.id === q.memberId) || {};
            const img = profile.imageName ? `assets/woori/portraits/${profile.imageName}.png` : "";
            return `<figure class="sl-tile sl-quote"><figcaption>${img?`<img src="${esc(img)}" alt="" loading="lazy">`:''}${esc(q.artistName||profile.artistName)}${sayBtn(q.korean)}</figcaption><blockquote lang="ko">${esc(q.korean)}</blockquote><p>${esc(q.russian)}</p></figure>`;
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
    if (art.kind === "hangul-topic") return renderHangulArticle(art);
    if (art.kind === "hangul-index") return renderHangulIndex(art);
    if (art.kind === "hangul-story") return renderHangulStory(art);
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
    const active = retired(path||"") ? "home" : path || "home";
    return `<div class="kb-page mist-knowledge" data-kb-path="${esc(active)}">
      <div class="kb-layout">
        <button type="button" class="kb-tree-toggle" aria-controls="kb-tree" aria-haspopup="dialog" aria-expanded="false">
          ${icon("book",18)} Все темы ${icon("chevronRight",16)}
        </button>
        <aside class="kb-tree" id="kb-tree" aria-label="Дерево тем">
          <div class="kb-tree__head"><b>Все темы</b><span>${FLAT.length} ${plural(FLAT.length, ["статья", "статьи", "статей"])}</span>
            <button type="button" class="sn-close" aria-label="Закрыть оглавление" autofocus>${icon('x',18)}</button>
          </div>
          ${resumeCard(active)}
          <label class="kb-search">${icon("search", 16)}<input id="kb-search" aria-label="Поиск по справочнику" type="search" placeholder="Поиск по темам и 한국어" autocomplete="off" /></label>
          <div class="kb-search-results" id="kb-search-results" hidden></div>
          <div class="kb-tree__body">${treeHtml(active)}</div>
        </aside>
        <dialog class="sn-drawer" aria-label="Все темы"></dialog>
        <article class="kb-article" id="kb-article">${articleBody(active)}</article>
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
    if(path.startsWith("hangul/"))return art.title+" "+stripTags(articleBody(path));
    const parts = [art.title, art.eyebrow];
    if (art.kind === "extra") parts.push(art.data.lead, stripTags(guide(path,art.data.html||"")));
    else if (art.kind === "grammar") {
      const g = art.data;
      parts.push(g.koTitle, g.pattern, g.short, g.meaning, g.nuance, (g.formation || []).join(" "), (g.examples || []).map((e) => `${e.ko} ${e.ru}`).join(" "));
    } else if (art.kind === "reading") {
      const r = art.data;
      parts.push(r.koTitle, r.short, r.rule, r.nuance, (r.examples || []).map((e) => `${e.ko} ${e.read || ""} ${e.ru || ""}`).join(" "));
    } else if (art.kind === "lesson") {
      const l = art.data;
      parts.push(l.ko, l.subtitle, l.goal, l.description);
      for (const g of DATA.grammar.filter((x) => !x.optional && x.lesson === l.id)) parts.push(g.title, g.short);
      for (const r of DATA.reading.filter((x) => !x.optional && x.lesson === l.id)) parts.push(r.title, r.short);
      for (const w of DATA.vocab.filter((x) => x.lesson === l.id)) parts.push(w.ko, w.ru);
    } else if (art.kind === "topic") {
      const t = art.data;
      parts.push(t.ko, t.description);
      for (const w of DATA.vocab.filter((x) => x.topic === t.id)) parts.push(w.ko, w.ru, w.example?.ko || "", w.example?.ru || "", publicHint(w.note));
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
    return cleanArticle(parts.filter(Boolean).join(" "))+" "+stripTags(supplement(path));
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
    if (!query) return [];
    const scored = [];
    for (const item of searchIndex) {
      const title = item.title.toLowerCase();
      const text = item.text.toLowerCase();
      let score = 0;
      if (title.includes(query) || navLabels[item.path.split("/")[1]]?.toLowerCase().includes(query)) score += 20;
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
    if (!q.trim()) {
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
  }

  document.addEventListener("input", (event) => {
    if (event.target.id === "kb-search") handleSearch(event.target);
  });

  document.addEventListener("click", (event) => {
    const layout=event.target.closest(".mist-knowledge .kb-layout");
    if(!layout)return;
    const drawer=layout.querySelector(".sn-drawer");
    const toggle=layout.querySelector(".kb-tree-toggle");
    const tree=layout.querySelector(".kb-tree");
    if(toggle.contains(event.target)){
      drawer.append(tree);
      toggle.setAttribute("aria-expanded","true");
      drawer.addEventListener("close",()=>{
        toggle.after(tree);
        toggle.setAttribute("aria-expanded","false");
      },{once:true});
      drawer.showModal();
      revealActive();
    }else if(drawer.open && (event.target===drawer || event.target.closest(".sn-close, .kb-tree a"))){
      drawer.close();
    }
  });

  function revealActive(){
    const link=document.querySelector(".mist-knowledge .kb-link.is-active");
    if(!link?.offsetHeight)return;
    const list=link.closest(".kb-tree__body");
    const y=link.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(y<0 || y+link.offsetHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight/3;
  }
  window.addEventListener("resize",()=>{
    if(window.innerWidth>920)document.querySelector(".sn-drawer[open]")?.close();
  });
  document.addEventListener("toggle",e=>{
    if(!e.target.open || !e.target.matches(".kb-group,.sn-sub"))return;
    const list=e.target.closest(".mist-knowledge .kb-tree__body");
    if(!list || !list.clientHeight)return;
    if(e.target.querySelector(".is-active")?.offsetHeight)return revealActive();
    const top=e.target.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(top<0 || top>list.clientHeight-120)list.scrollTop+=top;
  },true);

  window.addEventListener("hashchange", () => { searchIndex = null; });

  KO.KB = { publicHint, retired, page, title, resolve, wordCard };
})();
