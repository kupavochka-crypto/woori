/*
 * aurora.js — Aurora Glass v0.8.1: слой оформления поверх Woori-приложения.
 *
 * Задача: перевести существующий интерфейс (v0.5) на новый визуальный язык,
 * не меняя логику, данные и шаблоны app.js / woori.js / kb.js, которые
 * параллельно разрабатываются в другой сессии.
 *
 * Что делает:
 *  - добавляет аврора-фон и класс aurora-app;
 *  - меняет логотип на градиентный;
 *  - собирает верхнюю навигацию (Mac) и страницу-заголовок (телефон);
 *  - перестраивает главную: hero с приветствием BTS, стат-полоса,
 *    «Продолжить» (3 стеклянные карточки), строка наставника/HP;
 *  - оставляет остальные экраны как есть — их оформляет aurora-app.css.
 *
 * События приложения (data-action) сохраняются: кнопки используют те же
 * data-action="start-session", data-action="woori-greeting", data-speak и т. д.
 */
(function () {
  "use strict";

  if (window.__auroraGlass) return;
  window.__auroraGlass = true;

  var LOGO = "assets/woori/woori-logo-aurora.png";
  var NAV = [
    { key: "home", href: "#/home", label: "Сегодня" },
    { key: "study", href: "#/trainer", label: "Учёба" },
    { key: "reference", href: "#/kb/home", label: "Справочник" },
    { key: "listening", href: "#/listening", label: "Аудирование" },
    { key: "progress", href: "#/progress", label: "Прогресс" }
  ];
  var TITLES = {
    home: "Сегодня",
    study: "Учёба",
    reference: "Справочник",
    listening: "Аудирование",
    progress: "Прогресс",
    rewards: "Награды",
    settings: "Настройки"
  };

  var ICON_PATHS = {
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    book: '<path d="M12 6.5C10 5 7.5 4.5 4 5v13c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5V5c-3.5-.5-6 0-8 1.5z"/><path d="M12 6.5V19"/>',
    library: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/>',
    flame: '<path d="M12 3c1.5 3 5 4.5 5 9a5 5 0 0 1-10 0c0-1.5.5-2.6 1.5-3.5.3 1.2 1 2 2 2.5C10 8.5 10.5 5.5 12 3z"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name, size) {
    var s = size || 18;
    return (
      '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICON_PATHS[name] || ICON_PATHS.book) +
      "</svg>"
    );
  }

  function routeKey() {
    var h = location.hash || "#/home";
    if (h.indexOf("#/kb") === 0) return "reference";
    if (h.indexOf("#/trainer") === 0) return "study";
    if (h.indexOf("#/listening") === 0) return "listening";
    if (h.indexOf("#/progress") === 0) return "progress";
    if (h.indexOf("#/rewards") === 0) return "rewards";
    if (h.indexOf("#/settings") === 0) return "settings";
    return "home";
  }

  function ensureChrome() {
    var html = document.documentElement;
    if (!html.classList.contains("aurora-app")) html.classList.add("aurora-app");

    if (!document.querySelector(".aurora")) {
      var bg = document.createElement("div");
      bg.className = "aurora";
      bg.setAttribute("aria-hidden", "true");
      document.body.insertBefore(bg, document.body.firstChild);
    }

    // Градиентный логотип везде, где встречается старый
    document.querySelectorAll("img.w-brand__logo, img.boot__logo, .w-brand img").forEach(function (img) {
      if (img.getAttribute("src") !== LOGO) img.setAttribute("src", LOGO);
    });
  }

  function decorateHeader() {
    var inner = document.querySelector(".w-header__inner");
    if (!inner) return;
    var brand = inner.querySelector(".w-brand");
    var right = inner.querySelector(".w-header__right");
    var active = routeKey();

    var nav = inner.querySelector(".aurora-topnav");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "aurora-topnav";
      nav.setAttribute("aria-label", "Основная навигация");
      nav.innerHTML = NAV.map(function (item) {
        return '<a class="aurora-topnav__item" data-nav="' + item.key + '" href="' + item.href + '">' + esc(item.label) + "</a>";
      }).join("");
      if (right) inner.insertBefore(nav, right);
      else inner.appendChild(nav);
    }
    nav.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === active);
      if (link.getAttribute("data-nav") === active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    var page = inner.querySelector(".aurora-head-page");
    if (!page) {
      page = document.createElement("span");
      page.className = "aurora-head-page";
      if (brand && brand.nextSibling) inner.insertBefore(page, brand.nextSibling);
      else inner.appendChild(page);
    }
    page.textContent = TITLES[active] || "";
    inner.classList.add("aurora-head-inner");

    document.querySelectorAll(".w-version").forEach(function (el) {
      if (/v0\.[0-8]/i.test(el.textContent || "")) el.textContent = "v0.8.1 · Aurora";
    });

    // Подписи дока — как в новой навигации (5 вкладок, без «Наград»)
    var TAB_LABELS = {
      "#/home": "Сегодня",
      "#/trainer": "Учёба",
      "#/kb/home": "Справочник",
      "#/listening": "Аудирование",
      "#/progress": "Прогресс"
    };
    document.querySelectorAll(".w-tab").forEach(function (tab) {
      var href = tab.getAttribute("href");
      var label = TAB_LABELS[href];
      if (!label) return;
      var el = tab.querySelector(".w-tab__label");
      if (el && el.textContent !== label) el.textContent = label;
      if (tab.getAttribute("aria-label") !== label) tab.setAttribute("aria-label", label);
    });
  }

  /* ── Главная: hero + метрики + «Продолжить» + наставник ─────────────── */
  function buildHome() {
    var root = document.querySelector(".woori-home");
    if (!root || root.querySelector(".aurora-home")) return false;

    var g = root.querySelector(".w-greeting");
    var day = root.querySelector(".w-day");
    if (!g || !day) return false;

    var mentor = root.querySelector(".w-mentor");
    var course = root.querySelector(".w-course-card");
    var listen = root.querySelector(".w-listen-card");

    // Приветствие BTS
    var portrait = g.querySelector(".w-greeting__portrait img");
    var artist = (g.querySelector(".w-greeting__portrait span") || {}).textContent || "";
    artist = artist.trim();
    var quoteRu = ((g.querySelector(".w-greeting__ru") || {}).textContent || "").trim();
    var quoteKo = ((g.querySelector(".w-greeting__ko") || {}).textContent || "").trim();
    var speak = g.querySelector(".w-greeting__speak");
    var speakHtml = "";
    if (speak) {
      var sp = speak.cloneNode(true);
      sp.className = "aurora-audio-btn";
      speakHtml = sp.outerHTML;
    }
    var portraitSrc = portrait ? portrait.getAttribute("src") : "";
    var portraitAlt = portrait ? portrait.getAttribute("alt") || artist : artist;

    // Метрики из карточки «Показатели дня»
    var rowMap = {};
    day.querySelectorAll(".w-day__row").forEach(function (row) {
      var k = ((row.querySelector("b") || {}).textContent || "").trim();
      var v = ((row.querySelector("em") || {}).textContent || "").trim();
      if (k) rowMap[k] = v;
    });
    var goalPct = parseInt(((day.querySelector(".w-ring__center b") || {}).textContent || "0").replace(/[^\d]/g, ""), 10) || 0;

    var goalPill = document.querySelector(".w-header__pill--goal");
    var goal = parseInt(((goalPill && goalPill.querySelector("i")) || {}).textContent.replace(/[^\d]/g, ""), 10) || 12;
    var done = parseInt(((goalPill && goalPill.querySelector("b")) || {}).textContent.replace(/[^\d]/g, ""), 10) || 0;
    var streakPill = document.querySelector(".w-header__pill:not(.w-header__pill--goal)");
    var streak = (((streakPill && streakPill.querySelector("b")) || {}).textContent || rowMap["Серия"] || "0").trim();

    var lessonTitle = ((course && course.querySelector(".w-card-head h2")) || {}).textContent || "";
    lessonTitle = lessonTitle.trim();
    var sub = "Сегодня — " + goal + " заданий на 5–7 минут.";
    if (lessonTitle) sub += " Продолжаем: " + lessonTitle + ".";

    // Продолжить: курс
    var cards = [];
    if (course) {
      var cTitle = ((course.querySelector(".w-card-head h2") || {}).textContent || "").trim();
      var cFoot = ((course.querySelector(".w-course-card__foot > span") || {}).textContent || "").trim();
      var cPct = parseInt(((course.querySelector(".w-course-card__bar span") || {}).style || {}).width, 10) || 0;
      var cHref = ((course.querySelector(".w-course-card__actions a") || {}).getAttribute && course.querySelector(".w-course-card__actions a").getAttribute("href")) || "#/kb/course";
      if (cTitle) {
        cards.push({
          href: cHref,
          icon: "book",
          iconClass: "",
          title: cTitle,
          meta: cFoot || "Курс по урокам",
          pct: cPct + "%",
          pctNum: cPct,
          bar: true
        });
      }
    }

    // Продолжить: аудирование
    if (listen) {
      var lFoot = ((listen.querySelector(".w-listen-foot > span") || {}).textContent || "").trim();
      var lPct = parseInt(((listen.querySelector(".w-course-card__bar span") || {}).style || {}).width, 10) || 0;
      var lMatch = lFoot.match(/(\d+)\s+из\s+(\d+)/);
      var lMeta = lMatch ? lMatch[1] + " из " + lMatch[2] + " уровней · числа, фразы, диалоги" : "Числа, фразы и диалоги";
      cards.push({
        href: "#/listening/numbers",
        icon: "headphones",
        iconClass: "aurora-continue-card__icon--gold",
        title: "Аудирование · Числа",
        meta: lMeta,
        pct: lPct + "%",
        pctNum: lPct,
        bar: true
      });
    }

    // Продолжить: справочник
    cards.push({
      href: "#/kb/grammar/g_eunneun",
      icon: "library",
      iconClass: "aurora-continue-card__icon--cyan",
      title: "Справочник · 은/는 — тема",
      meta: "Грамматика · частицы · 4 минуты",
      pct: "4 мин",
      pctNum: 0,
      bar: false,
      chip: "★ из словарика"
    });

    var cardsHtml = cards.map(function (c) {
      var bottom = c.bar
        ? '<div class="aurora-continue-card__bottom"><div class="bar"><span style="width:' + Math.max(0, Math.min(100, c.pctNum)) + '%"></span></div>' + icon("chevronRight", 16) + "</div>"
        : '<div class="aurora-continue-card__bottom"><span class="aurora-chip aurora-chip--accent">' + esc(c.chip || "") + "</span>" + icon("chevronRight", 16) + "</div>";
      return (
        '<a class="aurora-continue-card" href="' + esc(c.href) + '">' +
        '<div class="aurora-continue-card__top"><span class="aurora-continue-card__icon ' + (c.iconClass || "") + '">' + icon(c.icon, 20) + '</span><span class="aurora-continue-card__pct">' + esc(c.pct) + "</span></div>" +
        '<div class="aurora-continue-card__body"><h3 class="aurora-continue-card__title">' + esc(c.title) + '</h3><p class="aurora-continue-card__meta">' + esc(c.meta) + "</p></div>" +
        bottom +
        "</a>"
      );
    }).join("");

    // Наставник
    var mentorHtml = "";
    if (mentor) {
      var mImg = mentor.querySelector(".w-mentor__avatar img");
      var mTitle = ((mentor.querySelector(".w-mentor__title") || {}).textContent || "").trim();
      var mSub = ((mentor.querySelector(".w-mentor__sub") || {}).textContent || "").trim();
      var mBar = ((mentor.querySelector(".w-mentor__bar span") || {}).style || {}).width || "0%";
      mentorHtml =
        '<div class="aurora-mentor-strip">' +
        '<a class="aurora-mentor-avatar" href="#/rewards" aria-label="Наставники и награды">' +
        (mImg ? '<img src="' + esc(mImg.getAttribute("src")) + '" alt="' + esc(mImg.getAttribute("alt") || "") + '">' : "") +
        "</a>" +
        '<div class="aurora-mentor-info"><b>' + esc(mTitle) + "</b><span>" + esc(mSub) + "</span></div>" +
        '<div class="aurora-mentor-bar" aria-hidden="true"><div class="bar"><span style="width:' + esc(mBar) + '"></span></div></div>' +
        '<a class="aurora-mentor-link" href="#/rewards">Награды ' + icon("chevronRight", 13) + "</a>" +
        "</div>";
    }

    var stats = [
      { icon: "target", tone: "1", value: goalPct + "%", label: "цель дня" },
      { icon: "book", tone: "2", value: rowMap["Слова"] || "—", label: "слова" },
      { icon: "headphones", tone: "3", value: rowMap["Аудио"] || "—", label: "аудирование" },
      { icon: "flame", tone: "4", value: streak + " дн.", label: "серия" }
    ];
    var statsHtml = stats.map(function (s) {
      return (
        '<div class="aurora-stat-item">' +
        '<span class="aurora-stat-icon aurora-stat-icon--' + s.tone + '">' + icon(s.icon, 18) + "</span>" +
        '<span><span class="aurora-stat-val">' + esc(s.value) + '</span><span class="aurora-stat-label">' + esc(s.label) + "</span></span>" +
        "</div>"
      );
    }).join("");

    var html =
      '<div class="aurora-home">' +
      '<section class="aurora-hero">' +
      '<div class="aurora-hero__copy">' +
      '<div class="aurora-eyebrow"><span class="aurora-spark">✦</span> Woori · 우리 · 서울대 한국어 1A</div>' +
      '<h1 class="aurora-hero__title">Корейский —<br>в своём <span class="grad">ритме</span>.</h1>' +
      '<p class="aurora-hero__sub">' + esc(sub) + "</p>" +
      '<div class="aurora-hero__actions">' +
      '<button type="button" class="aurora-btn aurora-btn--primary aurora-btn--lg" data-action="start-session" data-mode="daily"><span>Продолжить тренировку</span>' + icon("arrowRight", 16) + "</button>" +
      '<button type="button" class="aurora-btn aurora-btn--glass aurora-btn--lg" data-action="start-session" data-mode="review">' + icon("rotate", 16) + "<span>Разминка</span></button>" +
      '<a class="aurora-btn aurora-btn--glass aurora-btn--lg" href="#/kb/home">' + icon("library", 16) + "<span>Справочник</span></a>" +
      "</div>" +
      '<div class="aurora-hero__meta">' +
      '<span class="aurora-chip aurora-chip--gold">' + icon("flame", 12) + " Серия " + esc(streak) + " дн.</span>" +
      '<span class="aurora-chip">' + esc(done) + " из " + esc(goal) + " · цель дня</span>" +
      '<span class="aurora-hero__note">1A · до стр. 146</span>' +
      "</div>" +
      "</div>" +
      '<div class="aurora-hero__art">' +
      '<span class="aurora-orb aurora-orb--1" aria-hidden="true"></span>' +
      '<span class="aurora-orb aurora-orb--2" aria-hidden="true"></span>' +
      '<span class="aurora-orb aurora-orb--3" aria-hidden="true"></span>' +
      '<span class="aurora-shape aurora-shape--cube" aria-hidden="true"></span>' +
      '<span class="aurora-shape aurora-shape--pill" aria-hidden="true"></span>' +
      '<span class="aurora-spark aurora-spark--1" aria-hidden="true">✦</span>' +
      '<span class="aurora-spark aurora-spark--2" aria-hidden="true">✦</span>' +
      '<span class="aurora-spark aurora-spark--3" aria-hidden="true">✧</span>' +
      (portraitSrc
        ? '<button type="button" class="aurora-art-photo" data-action="woori-greeting" aria-label="Сменить приветствие BTS"><img src="' + esc(portraitSrc) + '" alt="' + esc(portraitAlt) + '"></button>'
        : "") +
      '<div class="aurora-quote">' +
      '<div class="aurora-quote__name">' + esc(artist || "BTS") + " · приветствие дня</div>" +
      '<p class="aurora-quote__ru">' + esc(quoteRu) + "</p>" +
      '<p class="aurora-quote__ko">' + esc(quoteKo) + (speakHtml ? " " + speakHtml : "") + "</p>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<div class="aurora-stats-strip" aria-label="Показатели дня">' + statsHtml + "</div>" +
      '<div class="aurora-section-head"><h2><span class="aurora-spark">✦</span> Продолжить</h2><a class="aurora-section-link" href="#/kb/course">Весь курс →</a></div>' +
      '<div class="aurora-cards-grid">' + cardsHtml + "</div>" +
      mentorHtml +
      "</div>";

    root.innerHTML = html;
    root.classList.add("woori-home--aurora");
    return true;
  }

  function decorate() {
    if (!document.body) return;
    ensureChrome();
    decorateHeader();
    if (!document.querySelector(".session-layer")) {
      var route = routeKey();
      if (route === "home") buildHome();
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      try {
        decorate();
      } catch (err) {
        // Оформление не должно ломать приложение
        if (window.console && console.warn) console.warn("[aurora]", err);
      }
    });
  }

  function boot() {
    ensureChrome();
    var app = document.getElementById("app");
    if (app) {
      var observer = new MutationObserver(schedule);
      observer.observe(app, { childList: true, subtree: true });
    }
    window.addEventListener("hashchange", schedule);
    document.addEventListener("ko:refresh", schedule);
    schedule();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
