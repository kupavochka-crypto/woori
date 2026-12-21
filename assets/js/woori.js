/* 한국어 · Woori — BTS-слой: главная, награды, настройки, приветствие, HP, тема. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});
  const DATA = window.KO_DATA;
  const Store = KO.Store;
  const UI = KO.UI;
  const W = DATA.woori || {};
  const { icon, esc, plural } = UI;

  const GOAL_OPTIONS = [8, 12, 15, 20, 30];
  const DEFAULT_GOAL = 12;
  const VERSION = "v0.8.1 · Aurora";

  const TABS = [
    { route: "home", href: "#/home", label: "Главная", ko: "홈", icon: "home" },
    { route: "trainer", href: "#/trainer", label: "Тренажёр", ko: "연습", icon: "practice" },
    { route: "kb", href: "#/kb/home", label: "Справочник", ko: "공부", icon: "book" },
    { route: "listening", href: "#/listening", label: "Аудио", ko: "듣기", icon: "headphones" },
    { route: "rewards", href: "#/rewards", label: "Награды", ko: "등급", icon: "star" },
    { route: "progress", href: "#/progress", label: "Прогресс", ko: "통계", icon: "chart" }
  ];

  function pf() {
    return Store.wooriState ? Store.wooriState() : { xp: 0 };
  }

  function profiles() {
    return W.profiles || [];
  }

  function profileFor(id) {
    return profiles().find((p) => p.id === id) || profiles()[0] || null;
  }

  function basePortrait(p) {
    return p ? `assets/woori/portraits/${p.imageName}.png` : "";
  }

  function portraitOf(p, variant = 1) {
    if (!p) return "";
    const v = Math.min(Math.max(Number(variant) || 1, 1), W.portraitVariantCount || 7);
    const file = v === 1 ? p.imageName + ".png" : `${p.imageName}_${String(v).padStart(2, "0")}.png`;
    return `assets/woori/portraits/${file}`;
  }

  function greeting() {
    const w = pf();
    const id = w.greetingId || (profiles()[0] && profiles()[0].id) || "rm";
    const variant = Number(w.greetingVariant) || 1;
    if (W.api && W.api.resolveGreeting) return W.api.resolveGreeting(id, variant);
    const p = profileFor(id);
    return { id: p.id, artistName: p.artistName, imageName: p.imageName, role: p.role, korean: "", russian: "", variant, portrait: basePortrait(p) };
  }

  function nextGreeting() {
    const cur = greeting();
    if (W.api && W.api.nextPortrait) {
      const next = W.api.nextPortrait(cur.id, cur.variant);
      Store.setWoori({ greetingId: next.id, greetingVariant: next.variant });
    }
  }

  function mentorInfo() {
    const ps = profiles();
    const xp = pf().xp || 0;
    let idx = -1;
    for (let i = 0; i < ps.length; i++) if (xp >= ps[i].threshold) idx = i;
    const current = idx >= 0 ? ps[idx] : null;
    const next = idx < ps.length - 1 ? ps[idx + 1] : null;
    const base = current ? current.threshold : 0;
    const target = next ? next.threshold : current ? current.threshold : 200;
    const span = Math.max(1, target - base);
    const pct = current && !next ? 100 : Math.max(0, Math.min(100, Math.round(((xp - base) / span) * 100)));
    return {
      xp,
      level: idx + 1,
      current,
      next,
      remaining: next ? Math.max(0, next.threshold - xp) : 0,
      pct,
      avatar: current || next || ps[0] || null
    };
  }

  function currentLesson(stats) {
    const lessons = stats.lessons || [];
    return lessons.find((l) => l.started && !l.isCovered) || lessons.find((l) => !l.isCovered) || lessons[lessons.length - 1] || null;
  }

  function greetingCard() {
    const g = greeting();
    const fallback = `assets/woori/portraits/${g.imageName || "bts_rm"}.png`;
    return `<div class="w-greeting card" data-action="woori-greeting" role="button" tabindex="0" aria-label="Сменить приветствие BTS">
      <div class="w-greeting__portrait">
        <img src="${esc(g.portrait)}" alt="${esc(g.artistName || "")}" loading="eager" onerror="this.onerror=null;this.src='${esc(fallback)}'" />
        <span>${esc(g.artistName || "")}</span>
      </div>
      <div class="w-greeting__body">
        <p class="w-greeting__ru">${esc(g.russian || "")}</p>
        <div class="w-greeting__ko-row">
          <p class="w-greeting__ko ko">${esc(g.korean || "")}</p>
          <button type="button" class="w-icon-btn w-greeting__speak" data-action="woori-speak" data-speak="${esc(g.korean || "")}" aria-label="Прослушать цитату" title="Прослушать">${icon("volume", 15)}</button>
        </div>
        <span class="w-greeting__meta">${esc(g.artistName || "")}${g.role ? ` · ${esc(g.role)}` : ""} · нажмите, чтобы сменить</span>
      </div>
    </div>`;
  }

  function mentorCard() {
    const m = mentorInfo();
    const p = m.avatar;
    const title = m.current
      ? `Уровень ${m.level} · Наставник: ${m.current.artistName}`
      : `Уровень 0 · Следующий наставник: ${m.next ? m.next.artistName : "—"}`;
    const sub = m.next
      ? `${m.xp} HP · до «${m.next.artistName}» ещё ${m.remaining} HP`
      : `${m.xp} HP · все наставники открыты 💜`;
    return `<div class="w-mentor card">
      <a class="w-mentor__avatar" href="#/rewards" aria-label="Наставники и награды">${p ? `<img src="${esc(basePortrait(p))}" alt="${esc(p.artistName)}" loading="lazy" onerror="this.style.display='none'" />` : ""}</a>
      <div class="w-mentor__body">
        <div class="w-mentor__title">${esc(title)}</div>
        <div class="w-mentor__bar" role="progressbar" aria-valuenow="${m.pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${m.pct}%"></span></div>
        <div class="w-mentor__sub">${esc(sub)}</div>
      </div>
      <a class="w-mentor__link" href="#/rewards" aria-label="Открыть награды">${icon("chevronRight", 17)}</a>
    </div>`;
  }

  function ring(pct, label = "цель дня") {
    const value = Math.max(0, Math.min(100, Number(pct) || 0));
    const r = 46;
    const c = 2 * Math.PI * r;
    const off = c * (1 - value / 100);
    return `<div class="w-ring">
      <svg viewBox="0 0 120 120" width="116" height="116" aria-hidden="true">
        <circle cx="60" cy="60" r="${r}" class="w-ring__track"></circle>
        <circle cx="60" cy="60" r="${r}" class="w-ring__value" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"></circle>
      </svg>
      <div class="w-ring__center"><b>${Math.round(value)}%</b><span>${esc(label)}</span></div>
    </div>`;
  }

  function dayCard(stats) {
    const today = stats.today || { answers: 0 };
    const goal = stats.dailyGoal || DEFAULT_GOAL;
    const done = today.answers || 0;
    const goalDone = done >= goal;
    const yKey = (() => {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return Store.localDateKey(d);
    })();
    const yesterday = Store.raw().activity[yKey]?.answers || 0;
    const diff = done - yesterday;
    const diffText = diff === 0 ? "как вчера" : diff > 0 ? `+${diff} к вчера` : `${diff} к вчера`;
    const days = (stats.days || []).slice(-7);
    const weekDays = days.filter((d) => d.answers > 0).length;
    const weekDots = days
      .map((d) => {
        const dt = new Date(d.key + "T12:00:00");
        const wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"][dt.getDay()];
        return `<span class="w-week__day ${d.answers > 0 ? "is-on" : ""} ${d.isToday ? "is-today" : ""}" title="${d.answers} ${plural(d.answers, ["ответ", "ответа", "ответов"])}"><i>${d.answers > 0 ? icon("check", 11) : ""}</i><em>${wd}</em></span>`;
      })
      .join("");
    const listen = stats.listening || { totalLevels: 0, doneLevels: 0 };
    const listenPct = listen.totalLevels ? Math.round((listen.doneLevels / listen.totalLevels) * 100) : 0;
    const vocab = stats.vocab || { known: 0, eligible: 0 };
    const vocabPct = vocab.eligible ? Math.round((vocab.known / vocab.eligible) * 100) : 0;
    const rows = [
      { icon: "flame", label: "Серия", value: `${stats.streak} ${plural(stats.streak, ["день", "дня", "дней"])}`, pct: Math.min(100, Math.round((stats.streak / 7) * 100)), tone: "coral" },
      { icon: "book", label: "Слова", value: `${vocab.known} / ${vocab.eligible}`, pct: vocabPct, tone: "green" },
      { icon: "headphones", label: "Аудио", value: `${listen.doneLevels} / ${listen.totalLevels}`, pct: listenPct, tone: "blue" },
      { icon: "target", label: "Точность", value: `${stats.accuracy || 0}%`, pct: stats.accuracy || 0, tone: "ochre" }
    ];
    const ctaLabel = goalDone ? "Позаниматься ещё" : "Поехали!";
    const ctaCount = goalDone ? "" : ` <b>(${Math.max(0, goal - done)})</b>`;
    return `<section class="w-day card">
      <div class="w-day__head">
        <div><h2>Показатели дня</h2><span>Сегодня: ${done} ${plural(done, ["действие", "действия", "действий"])} (${esc(diffText)})</span></div>
        <a href="#/progress" class="w-text-link">Прогресс ${icon("arrowRight", 13)}</a>
      </div>
      <div class="w-day__body">
        ${ring(stats.dailyPct, "цель дня")}
        <div class="w-day__rows">
          ${rows
            .map(
              (r) => `<div class="w-day__row"><span class="w-day__row-icon w-day__row-icon--${r.tone}">${icon(r.icon, 16)}</span><div class="w-day__row-main"><div><b>${esc(r.label)}</b><em>${esc(r.value)}</em></div><span class="w-bar"><i style="width:${Math.max(0, Math.min(100, r.pct))}%"></i></span></div></div>`
            )
            .join("")}
        </div>
      </div>
      <div class="w-day__week">
        <div class="w-day__week-head"><b>Неделя</b><span>${weekDays} из 7 дней</span></div>
        <div class="w-week">${weekDots}</div>
      </div>
      <button type="button" class="w-cta" data-action="start-session" data-mode="daily">${icon("play", 18)}<span class="w-cta__ru">${esc(ctaLabel)}${ctaCount} <em>가자!</em></span>${icon("arrowRight", 18)}</button>
      ${goalDone ? `<div class="w-day__done">${icon("sparkles", 14)} Цель дня выполнена — отличный ритм!</div>` : ""}
    </section>`;
  }

  function quickCard() {
    const items = [
      { action: "start-session", mode: "review", icon: "rotate", ru: "Разминка", ko: "준비 운동" },
      { href: "#/trainer", icon: "practice", ru: "Тренажёр", ko: "연습" },
      { href: "#/listening", icon: "headphones", ru: "Аудио", ko: "듣기" },
      { href: "#/kb/lexicon/people", icon: "book", ru: "Слова", ko: "단어" },
      { href: "#/kb/grammar/g_eunneun", icon: "layers", ru: "Грамматика", ko: "문법" },
      { href: "#/kb/numbers/native", icon: "hash", ru: "Числа", ko: "숫자" },
      { href: "#/kb/phrases/bts", icon: "chat", ru: "BTS-фразы", ko: "표현" },
      { href: "#/rewards", icon: "star", ru: "Награды", ko: "등급" }
    ];
    return `<section class="w-quick card">
      <div class="w-card-head"><div><div class="eyebrow">Быстрые действия</div><h2>Куда пойдём?</h2></div></div>
      <div class="w-quick__grid">${items
        .map((it) =>
          it.action
            ? `<button type="button" class="w-quick__item w-quick__item--action" data-action="${it.action}" data-mode="${it.mode}"><span class="w-quick__icon">${icon(it.icon, 19)}</span><span><b>${esc(it.ru)}</b><em>${esc(it.ko)}</em></span></button>`
            : `<a class="w-quick__item" href="${it.href}"><span class="w-quick__icon">${icon(it.icon, 19)}</span><span><b>${esc(it.ru)}</b><em>${esc(it.ko)}</em></span></a>`
        )
        .join("")}</div>
    </section>`;
  }

  function courseCard(stats) {
    const l = currentLesson(stats);
    if (!l) return "";
    const covered = stats.coveredCount || 0;
    const total = stats.totalLessons || 7;
    const pct = Math.round((covered / Math.max(1, total)) * 100);
    const label = l.kind === "intro" ? "Хангыль" : `Урок ${l.number}`;
    return `<section class="w-card card w-course-card">
      <div class="w-card-head"><div><div class="eyebrow">Курс · 서울대 한국어 1A</div><h2>${esc(label)} · ${esc(l.title)}</h2></div><a href="#/kb/course" class="w-text-link">Все уроки ${icon("arrowRight", 13)}</a></div>
      <p class="w-course-card__desc">${esc(l.goal || l.description || "")}</p>
      <div class="w-course-card__bar"><span style="width:${pct}%"></span></div>
      <div class="w-course-card__foot"><span>${covered} из ${total} блоков отмечено</span><div class="w-course-card__actions"><a href="#/kb/course/${esc(l.id)}" class="btn btn--primary btn--sm">${icon("book", 14)} Открыть урок</a><a href="#/trainer" class="btn btn--ghost btn--sm">${icon("practice", 14)} Тренировать</a></div></div>
    </section>`;
  }

  function listenCard(stats) {
    const sections = stats.listening?.sections || [];
    if (!sections.length) return "";
    const doneLevels = stats.listening.doneLevels || 0;
    const totalLevels = stats.listening.totalLevels || 0;
    return `<section class="w-card card w-listen-card">
      <div class="w-card-head"><div><div class="eyebrow">Аудирование · 듣기</div><h2>Слушаем и различаем</h2></div><a href="#/listening" class="w-text-link">Все разделы ${icon("arrowRight", 13)}</a></div>
      <div class="w-listen-grid">${sections
        .map((s) => {
          const done = (s.levels || []).filter((l) => l.done).length;
          const total = (s.levels || []).length;
          return `<a class="w-listen-item" href="#/listening/${s.id}"><span class="w-listen-item__icon">${icon(s.icon || "ear", 18)}</span><span><b>${esc(s.title)}</b><em>${done} / ${total} ${plural(total, ["уровень", "уровня", "уровней"])}</em></span></a>`;
        })
        .join("")}</div>
      <div class="w-course-card__bar"><span style="width:${totalLevels ? Math.round((doneLevels / totalLevels) * 100) : 0}%"></span></div>
      <div class="w-listen-foot"><span>${doneLevels} из ${totalLevels} уровней пройдено · отдельный раздел чисел и 6 диалогов</span><a href="#/listening/numbers" class="btn btn--primary btn--sm">${icon("hash", 14)} Числа</a></div>
    </section>`;
  }

  function btsPhraseCard() {
    const phrases = W.phrases || [];
    if (!phrases.length) return "";
    const d = new Date();
    const idx = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) % phrases.length;
    const p = phrases[idx];
    return `<section class="w-bts card">
      <div class="w-bts__head"><span class="w-bts__emoji">💜</span><div><div class="eyebrow">BTS-фраза дня</div><span class="w-bts__song">${esc(p.song || "BTS")}</span></div><button type="button" class="w-icon-btn" data-action="woori-speak" data-speak="${esc(p.korean)}" aria-label="Прослушать фразу">${icon("volume", 15)}</button></div>
      <p class="w-bts__ko ko">${esc(p.korean)}</p>
      <p class="w-bts__ru">${esc(p.russian)}</p>
      <a href="#/kb/phrases/bts" class="w-text-link">Все BTS-фразы ${icon("arrowRight", 13)}</a>
    </section>`;
  }

  const MISSION_SONGS = [
    { name: "Butter", ko: "버터", emoji: "🧈" },
    { name: "Dynamite", ko: "다이너마이트", emoji: "💥" },
    { name: "Spring Day", ko: "봄날", emoji: "🌸" }
  ];

  function missionInfo() {
    const w = pf();
    const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const idx = Number.isInteger(w.missionIndex) ? ((w.missionIndex % MISSION_SONGS.length) + MISSION_SONGS.length) % MISSION_SONGS.length : day % MISSION_SONGS.length;
    return { index: idx, ...MISSION_SONGS[idx] };
  }

  function missionCard(stats) {
    const song = missionInfo();
    const goal = stats.dailyGoal || DEFAULT_GOAL;
    const done = stats.today?.answers || 0;
    const pct = Math.min(100, Math.round((done / Math.max(1, goal)) * 100));
    const complete = done >= goal;
    const left = Math.max(0, goal - done);
    return `<section class="w-mission card">
      <div class="w-mission__head">
        <span class="w-mission__icon">${song.emoji}</span>
        <div class="w-mission__title"><div class="eyebrow">Миссия дня</div><h2>BTS — ${esc(song.name)} <span class="ko">${esc(song.ko)}</span></h2></div>
        <button type="button" class="w-mission__switch" data-action="woori-mission" aria-label="Сменить миссию" title="Сменить миссию">${icon("refresh", 14)}</button>
      </div>
      <p class="w-mission__text">${complete ? `${icon("checkCircle", 14)} Миссия выполнена — +10 HP уже в копилке.` : `Выполнить цель дня: <b>${goal}</b> ${plural(goal, ["упражнение", "упражнения", "упражнений"])} · награда <b>+10 HP</b>`}</p>
      <div class="w-mission__bar"><span style="width:${pct}%"></span></div>
      <div class="w-mission__foot"><span>${complete ? "Отличный ритм!" : `Сегодня: ${done} из ${goal} · осталось ${left} ${plural(left, ["упражнение", "упражнения", "упражнений"])}`}</span><a href="#/trainer" class="w-text-link">К тренировке ${icon("arrowRight", 13)}</a></div>
    </section>`;
  }

  function homePage(stats) {
    return `<div class="woori-page woori-home">
      <div class="home-grid">
        <div class="home-col home-col--main">
          ${greetingCard()}
          ${mentorCard()}
          ${dayCard(stats)}
        </div>
        <div class="home-col home-col--side">
          ${missionCard(stats)}
          ${quickCard()}
          ${courseCard(stats)}
          ${listenCard(stats)}
          ${btsPhraseCard()}
        </div>
      </div>
      <div class="w-home-note">${icon("info", 13)} Woori · 우리 — «мы»: учимся вместе. Прогресс хранится в этом браузере; на iPhone приложение можно установить на экран «Домой».</div>
    </div>`;
  }

  // ── Достижения ───────────────────────────────────────────────────────────
  function achievementList(stats) {
    const startedWords = (stats.vocab?.known || 0) + (stats.vocab?.learning || 0);
    const knownWords = stats.vocab?.known || 0;
    const doneLevels = stats.listening?.doneLevels || 0;
    const dialogueDone = (stats.listening?.sections || [])
      .filter((s) => s.id === "dialogues")
      .reduce((n, s) => n + (s.levels || []).filter((l) => l.done).length, 0);
    const metrics = {
      words_10: { cur: startedWords, target: 10 },
      words_50: { cur: startedWords, target: 50 },
      reviews_100: { cur: stats.totalAnswers || 0, target: 100 },
      reviews_500: { cur: stats.totalAnswers || 0, target: 500 },
      streak_3: { cur: stats.streak || 0, target: 3 },
      streak_7: { cur: stats.streak || 0, target: 7 },
      mastered_10: { cur: knownWords, target: 10 },
      mastered_50: { cur: knownWords, target: 50 },
      accuracy_90: { cur: stats.accuracy || 0, target: 90, need: 30, total: stats.totalAnswers || 0 }
    };
    const oldIcons = { words_10: "book", words_50: "book", reviews_100: "repeat", reviews_500: "repeat", streak_3: "flame", streak_7: "flame", mastered_10: "award", mastered_50: "award", accuracy_90: "target" };
    const newDescriptions = {
      words_10: "10 слов начато в тренажёре",
      words_50: "50 слов начато в тренажёре",
      reviews_100: "100 ответов в тренажёре",
      reviews_500: "500 ответов в тренажёре",
      mastered_10: "10 слов в памяти",
      mastered_50: "50 слов в памяти",
      accuracy_90: "Точность 90% при 30+ ответах"
    };
    const base = (W.achievements || []).map((a) => {
      const m = metrics[a.id] || { cur: 0, target: 1 };
      const earned = a.id === "accuracy_90" ? m.total >= 30 && m.cur >= 90 : m.cur >= m.target;
      return { ...a, description: newDescriptions[a.id] || a.description, icon: oldIcons[a.id] || "star", earned, cur: m.cur, target: m.target, note: "" };
    });
    const extra = [
      { id: "grammar_10", title: "Знаток правил", description: "10 правил грамматики в памяти", icon: "layers", cur: stats.grammar?.known || 0, target: 10, earned: (stats.grammar?.known || 0) >= 10 },
      { id: "reading_5", title: "Чтец", description: "5 правил чтения в памяти", icon: "ear", cur: stats.reading?.known || 0, target: 5, earned: (stats.reading?.known || 0) >= 5 },
      { id: "listening_5", title: "Слухач", description: "5 уровней аудирования пройдено", icon: "headphones", cur: doneLevels, target: 5, earned: doneLevels >= 5 },
      { id: "dialogues_3", title: "Собеседник", description: "3 уровня диалогов пройдено", icon: "chat", cur: dialogueDone, target: 3, earned: dialogueDone >= 3 }
    ].map((a) => ({ ...a, note: "" }));
    return [...base, ...extra];
  }

  function rewardsPage(stats) {
    const m = mentorInfo();
    const ach = achievementList(stats);
    const earnedCount = ach.filter((a) => a.earned).length;
    const ps = profiles();
    const mentorCards = ps
      .map((p, i) => {
        const unlocked = m.xp >= p.threshold;
        const isCurrent = m.current && m.current.id === p.id;
        const left = Math.max(0, p.threshold - m.xp);
        return `<div class="w-mentor-card ${unlocked ? "is-unlocked" : "is-locked"} ${isCurrent ? "is-current" : ""}">
          <div class="w-mentor-card__img"><img src="${esc(portraitOf(p, 1))}" alt="${esc(p.artistName)}" loading="lazy" onerror="this.style.display='none'" />${unlocked ? "" : `<span class="w-mentor-card__lock">${icon("lock", 18)}</span>`}${isCurrent ? `<span class="w-mentor-card__crown">${icon("crown", 14)}</span>` : ""}</div>
          <b>${esc(p.artistName)}</b>
          <span>${esc(p.role || "")}</span>
          <em>${p.threshold} HP</em>
          ${isCurrent ? `<span class="w-badge w-badge--red">${icon("crown", 11)} наставник</span>` : unlocked ? `<span class="w-badge w-badge--ok">${icon("check", 11)} открыт</span>` : `<span class="w-badge w-badge--muted">${icon("lock", 11)} ещё ${left} HP</span>`}
        </div>`;
      })
      .join("");
    const achHtml = ach
      .map(
        (a) => `<div class="w-ach ${a.earned ? "is-earned" : ""}">
          <span class="w-ach__icon">${icon(a.icon, 18)}</span>
          <div><b>${esc(a.title)}</b><span>${esc(a.description)}</span>${a.note ? `<em>${esc(a.note)}</em>` : ""}</div>
          <span class="w-ach__state">${a.earned ? icon("checkCircle", 18) : `<em>${Math.min(a.cur, a.target)}/${a.target}</em>`}</span>
        </div>`
      )
      .join("");
    const unlockedMembers = ps.filter((p) => m.xp >= p.threshold);
    const galleryMembers = unlockedMembers.slice(0, 4);
    const gallery = galleryMembers.length
      ? galleryMembers
          .flatMap((p) => [1, 2, 3, 4, 5, 6, 7].map((v) => ({ p, v })))
          .map(({ p, v }) => `<img class="w-gallery__img" src="${esc(portraitOf(p, v))}" alt="${esc(p.artistName)}" loading="lazy" title="${esc(p.artistName)}" onerror="this.style.display='none'" />`)
          .join("")
      : `<div class="w-gallery-empty">${icon("lock", 16)} Первый наставник откроется на 200 HP — здесь появится его галерея.</div>`;
    const gifNames = (W.victoryGifNames || []).slice(0, 10);
    const gifs = gifNames.map((g) => `<img class="w-gif" src="assets/woori/gifs/${esc(g)}.gif" alt="BTS" loading="lazy" title="${esc(g)}" onerror="this.style.display='none'" />`).join("");
    return `<div class="woori-page woori-rewards">
      ${pageHead("Награды · 등급", "Награды и наставники", "HP капает за верные ответы, тренировки и аудирование. Каждые 200 HP открывают нового наставника BTS — от RM до Jungkook.", `<a href="#/home" class="btn btn--ghost btn--sm">${icon("home", 14)} На главную</a>`)}
      <section class="w-hp card">
        <div class="w-hp__top"><div><span class="eyebrow">Уровни и наставники</span><h2>${m.current ? `Уровень ${m.level} · ${esc(m.current.artistName)}` : "Уровень 0 · старт"}</h2></div><div class="w-hp__num"><b>${m.xp}</b><span>HP</span></div></div>
        <div class="w-mentor__bar w-mentor__bar--lg"><span style="width:${m.pct}%"></span></div>
        <div class="w-hp__foot"><span>${m.current ? `Наставник: <b>${esc(m.current.artistName)}</b> · ${esc(m.current.role || "")}` : "Первый наставник ждёт"}</span><span>${m.next ? `до «${esc(m.next.artistName)}» ещё <b>${m.remaining} HP</b>` : "все наставники открыты 💜"}</span></div>
        <div class="w-hp__hint">${icon("info", 13)} +3 HP за верный ответ, +1 за попытку, +10 за цель дня и +10 за пройденный уровень аудирования. HP растёт только из новых занятий — старые данные не переносятся.</div>
      </section>
      <section class="w-section">
        <div class="w-section__head"><h2>${icon("crown", 19)} Наставники</h2><span>${unlockedMembers.length} из ${ps.length} открыто</span></div>
        <div class="w-mentor-grid">${mentorCards}</div>
      </section>
      <section class="w-section">
        <div class="w-section__head"><h2>${icon("award", 19)} Достижения</h2><span>${earnedCount} из ${ach.length}</span></div>
        <div class="w-ach-grid">${achHtml}</div>
      </section>
      <section class="w-section">
        <div class="w-section__head"><h2>${icon("sparkles", 19)} Галерея BTS</h2><span>${unlockedMembers.length ? "открытые наставники" : "пока закрыта"}</span></div>
        <div class="w-gallery">${gallery}</div>
      </section>
      <section class="w-section">
        <div class="w-section__head"><h2>${icon("gift", 19)} GIF-награды</h2><span>за тренировки и аудирование</span></div>
        <div class="w-gifs">${gifs}</div>
        <div class="w-home-note">${icon("info", 13)} Портреты — Wikimedia Commons (CC), GIF — фанатские; только для личного использования. Атрибуция: <code>assets/woori/portraits/ATTRIBUTIONS.json</code>.</div>
      </section>
    </div>`;
  }

  // ── Настройки ─────────────────────────────────────────────────────────────
  function settingsPage(stats) {
    const w = pf();
    const color = ["system", "light", "dark"].includes(w.colorTheme) ? w.colorTheme : "system";
    const colorBtn = (val, label, ic) => `<button type="button" class="w-theme-btn ${color === val ? "is-active" : ""}" data-action="woori-color-theme" data-value="${val}">${icon(ic, 15)} ${label}</button>`;
    return `<div class="woori-page woori-settings">
      ${pageHead("Настройки · 설정", "Настройки", "Оформление, цель дня, резервные копии и установка на iPhone и Mac. Всё хранится локально в браузере.", `<span class="w-version">${VERSION}</span>`)}
      <section class="w-settings-group card">
        <div class="w-settings-group__title">${icon("sparkles", 16)} Оформление</div>
        <div class="w-setting-row"><div><b>Тема</b><span>BTS 💜 · Woori · 우리</span></div><span class="w-pill">BTS</span></div>
        <div class="w-setting-row"><div><b>Цветовая схема</b><span>Светлая, тёмная или как в системе</span></div><div class="w-theme-opts">${colorBtn("system", "Система", "settings")}${colorBtn("light", "Светлая", "sparkles")}${colorBtn("dark", "Тёмная", "star")}</div></div>
      </section>
      <section class="w-settings-group card">
        <div class="w-settings-group__title">${icon("target", 16)} Обучение</div>
        <div class="w-setting-row"><div><b>Цель дня</b><span>Сколько упражнений считать нормой; за цель дня +10 HP</span></div><div class="w-goal-opts">${GOAL_OPTIONS.map((g) => `<button type="button" class="w-goal-btn ${stats.dailyGoal === g ? "is-active" : ""}" data-action="set-goal" data-value="${g}">${g}</button>`).join("")}</div></div>
        <div class="w-setting-row"><div><b>Как растёт HP</b><span>+3 за верный ответ, +1 за попытку, +10 за цель дня, +10 за пройденный уровень аудирования</span></div><a href="#/rewards" class="btn btn--ghost btn--sm">${icon("award", 14)} Награды</a></div>
      </section>
      <section class="w-settings-group card">
        <div class="w-settings-group__title">${icon("download", 16)} Резервная копия</div>
        <div class="w-setting-row"><div><b>Экспорт и импорт прогресса</b><span>JSON с ответами, SRS, аудированием, HP, BTS-приветствием и настройками</span></div><div class="w-setting-actions"><button type="button" class="btn btn--ghost btn--sm" data-action="export-progress">${icon("download", 14)} Экспорт</button><button type="button" class="btn btn--ghost btn--sm" data-action="import-progress">${icon("upload", 14)} Импорт</button><input type="file" id="import-file" accept="application/json,.json" hidden /></div></div>
        <div class="w-setting-row"><div><b>Старый Woori — архив</b><span>Старая версия осталась по адресу <a href="https://kupavochka-crypto.github.io/korean-srs/" target="_blank" rel="noopener">kupavochka-crypto.github.io/korean-srs</a>. Данные из неё не переносятся: здесь только новый прогресс, новые слова и новый HP. BTS-портреты, GIF, цитаты и фразы перенесены как оформление и контент.</span></div><span class="w-pill">архив</span></div>
        ${Store.isPersistent() ? "" : `<div class="w-warn">${icon("info", 16)} Браузер не сохраняет данные на диск (например, режим инкогнито). Прогресс сохранится до закрытия вкладки — используйте экспорт.</div>`}
      </section>
      <section class="w-settings-group card">
        <div class="w-settings-group__title">${icon("headphones", 16)} Установка на iPhone и Mac</div>
        <div class="w-setting-row"><div><b>iPhone / iPad</b><span>Откройте <a href="https://kupavochka-crypto.github.io/woori/" target="_blank" rel="noopener">kupavochka-crypto.github.io/woori</a> в Safari → «Поделиться» → «На экран “Домой”» → «Добавить». Приложение откроется в полноэкранном режиме и будет работать офлайн после первой загрузки (HTTPS).</span></div><span class="w-pill">Safari</span></div>
        <div class="w-setting-row"><div><b>Mac</b><span>Chrome или Edge: значок установки в адресной строке → «Установить приложение». Safari: «Файл» → «Добавить на панель Dock».</span></div><span class="w-pill">PWA</span></div>
      </section>
      <section class="w-settings-group card">
        <div class="w-settings-group__title">${icon("book", 16)} О проекте</div>
        <div class="w-setting-row"><div><b>Woori · 우리</b><span>Учебник «서울대 한국어 1A» (стр. 24–146), ваши конспекты, словарь-тетрадь (21 стр.) и BTS-слой старого Woori. Прогресс здесь — только новый; старая версия осталась по адресу <a href="https://kupavochka-crypto.github.io/korean-srs/" target="_blank" rel="noopener">korean-srs</a>.</span></div><a href="#/kb/about/how" class="btn btn--ghost btn--sm">${icon("book", 14)} Справочник</a></div>
        <div class="w-setting-row"><div><b>Материалы и границы</b><span>Что сверено, что за стр. 146 и что дальше</span></div><div class="w-setting-actions"><a href="#/kb/about/sources" class="btn btn--ghost btn--sm">Источники</a><a href="#/kb/about/limits" class="btn btn--ghost btn--sm">Что дальше</a></div></div>
        <div class="w-setting-row w-setting-row--danger"><div><b>Сбросить прогресс</b><span>Удалит ответы, SRS, ошибки, аудирование, HP и BTS-настройки. Отметки уроков вернутся к исходным: хангыль и уроки 1–5 пройдены, урок 6 — нет.</span></div><button type="button" class="btn btn--danger-ghost btn--sm" data-action="reset-progress">${icon("trash", 14)} Сбросить</button></div>
      </section>
      <div class="w-settings-foot">Woori · 우리 — «мы». Сделано с 💜 для корейского. ${esc(VERSION)}</div>
    </div>`;
  }

  // ── Награда на итогах тренировки/аудирования ─────────────────────────────
  function rewardHtml({ kind = "trainer" } = {}) {
    if (!W.gifs || !W.gifs.length) return "";
    const g = greeting();
    const list = W.victoryGifNames && W.victoryGifNames.length ? W.victoryGifNames : W.gifs;
    const day = Math.floor(Date.now() / 86400000);
    const gif = list[day % list.length];
    const title = kind === "listening" ? "Слух — суперсила!" : "Тренировка засчитана!";
    const quote = g.russian || "Ты молодец!";
    const ko = g.korean || "잘했어요!";
    return `<div class="w-reward">
      <img class="w-reward__gif" src="assets/woori/gifs/${esc(gif)}.gif" alt="BTS" loading="lazy" onerror="this.style.display='none'" />
      <div class="w-reward__text">
        <span class="eyebrow">${icon("heart", 13)} BTS · Woori</span>
        <b>${esc(title)}</b>
        <p class="ko">${esc(ko)}</p>
        <span>${esc(quote)}${g.artistName ? ` — ${esc(g.artistName)}` : ""}</span>
      </div>
      <span class="w-reward__hp">${icon("heart", 14)} +HP</span>
    </div>`;
  }

  // ── Общие элементы ───────────────────────────────────────────────────────
  function pageHead(eyebrow, title, lead, aside = "") {
    return `<header class="w-head">
      <div><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ""}</div>
      ${aside ? `<div class="w-head__aside">${aside}</div>` : ""}
    </header>`;
  }

  function brandHtml() {
    return `<a class="w-brand" href="#/home" aria-label="Woori · на главную">
      <img class="w-brand__logo" src="assets/woori/icons/aurora-192.png" width="40" height="40" alt="" aria-hidden="true" />
      <span class="w-brand__text"><b>Woori · 우리</b><i>Корейский с любимой группой</i></span>
    </a>`;
  }

  function tabbarHtml(route) {
    return `<footer class="w-tabbar-shell"><nav class="w-tabbar" aria-label="Основная навигация">${TABS.map(
      (t) => `<a class="w-tab ${route === t.route ? "is-active" : ""}" href="${t.href}" ${route === t.route ? 'aria-current="page"' : ""}><span class="w-tab__icon">${icon(t.icon, 21)}</span><span class="w-tab__label">${esc(t.label)}</span><span class="w-tab__ko">${esc(t.ko)}</span></a>`
    ).join("")}</nav></footer>`;
  }

  function applyColorTheme() {
    const w = pf();
    const pref = ["light", "dark", "system"].includes(w.colorTheme) ? w.colorTheme : "system";
    let resolved = pref;
    if (pref === "system") {
      try {
        resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      } catch (e) {
        resolved = "light";
      }
    }
    document.documentElement.dataset.colorTheme = resolved;
    document.documentElement.style.colorScheme = resolved;
    document.documentElement.classList.toggle("w-dark", resolved === "dark");
    try {
      localStorage.setItem("woori_theme", pref);
    } catch (e) {}
  }

  // ── События ──────────────────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (action === "woori-speak") {
      e.preventDefault();
      e.stopPropagation();
      const text = el.dataset.speak || "";
      if (text) UI.speakKorean(text);
      return;
    }
    if (action === "woori-greeting") {
      nextGreeting();
      document.dispatchEvent(new CustomEvent("ko:refresh"));
      return;
    }
    if (action === "woori-color-theme") {
      const val = ["system", "light", "dark"].includes(el.dataset.value) ? el.dataset.value : "system";
      Store.setWoori({ colorTheme: val });
      applyColorTheme();
      document.dispatchEvent(new CustomEvent("ko:refresh"));
      return;
    }
    if (action === "woori-mission") {
      const cur = missionInfo();
      Store.setWoori({ missionIndex: (cur.index + 1) % MISSION_SONGS.length });
      document.dispatchEvent(new CustomEvent("ko:refresh"));
      return;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const t = e.target;
    if (t && t.matches && t.matches('[data-action="woori-greeting"]')) {
      e.preventDefault();
      nextGreeting();
      document.dispatchEvent(new CustomEvent("ko:refresh"));
    }
  });

  window.addEventListener("hashchange", () => {
    if (document.querySelector(".woori-rewards, .woori-settings")) window.scrollTo(0, 0);
  });

  try {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", () => { if ((pf().colorTheme || "system") === "system") applyColorTheme(); });
  } catch (e) {}

  KO.Woori = {
    TABS,
    homePage,
    rewardsPage,
    settingsPage,
    rewardHtml,
    greetingCard,
    brandHtml,
    tabbarHtml,
    pageHead,
    applyColorTheme,
    achievements: achievementList,
    mentorInfo,
    missionInfo,
    greeting
  };
})();
