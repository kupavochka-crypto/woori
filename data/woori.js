/*
 * data/woori.js — Woori · 우리: BTS-слой для нового тренажёра «서울대 한국어 1A».
 *
 * Источник: старый проект korean-srs-web (только чтение):
 *   src/domain/greeting-quotes.ts  — BTS_PROFILES, MOTIVATIONAL_QUOTES (BTS_GREETING_QUOTES)
 *   src/domain/themes.ts           — BTS_GIF_NAMES, BTS_VICTORY_*, statusGifName, PORTRAIT_VARIANT_COUNT
 *   src/domain/phrases.ts          — BTS_PHRASE_DEFS (26 фраз)
 *   src/domain/gamification.ts     — achievementDefs() (9 достижений)
 *   src/domain/sources.ts          — ARTIST_ROLES, tierThreshold = (i + 1) * 200, песни Spring Day / Butter / Dynamite
 *   src/domain/guide-character.ts  — Ури / Uri
 *   vite.config.ts, index.html     — PWA-манифест и иконки
 *
 * Ассеты: assets/woori/portraits, assets/woori/gifs, assets/woori/icons.
 * Атрибуция и карта файлов — docs/woori-assets.md.
 *
 * Проверка: node --check data/woori.js; sandbox: window.KO_WOORI.
 */
(function () {
  "use strict";

  /* Пороги HP: RM 200 → Jin 400 → SUGA 600 → j-hope 800 → Jimin 1000 → V 1200 → Jungkook 1400
     (в старом коде — (i + 1) * 200 в порядке BTS_PROFILES). */
  var PORTRAIT_VARIANT_COUNT = 7;

  var PATHS = {
    portraitsDir: "assets/woori/portraits",
    gifDir: "assets/woori/gifs",
    iconDir: "assets/woori/icons",
    victoryPortraitDir: "assets/woori/portraits/victory",
    attributions: "assets/woori/portraits/ATTRIBUTIONS.json"
  };

  var PROFILES = [
    { id: "rm", artistName: "RM", imageName: "bts_rm", role: "Лидер", threshold: 200, variants: 7 },
    { id: "jin", artistName: "Jin", imageName: "bts_jin", role: "Вокал", threshold: 400, variants: 7 },
    { id: "suga", artistName: "SUGA", imageName: "bts_suga", role: "Рэп", threshold: 600, variants: 7 },
    { id: "jhope", artistName: "j-hope", imageName: "bts_jhope", role: "Танцы", threshold: 800, variants: 7 },
    { id: "jimin", artistName: "Jimin", imageName: "bts_jimin", role: "Вокал", threshold: 1000, variants: 7 },
    { id: "v", artistName: "V", imageName: "bts_v", role: "Вокал", threshold: 1200, variants: 7 },
    { id: "jungkook", artistName: "Jungkook", imageName: "bts_jungkook", role: "Вокал", threshold: 1400, variants: 7 }
  ];

  /*
   * Цитаты из старого greeting-quotes.ts: MOTIVATIONAL_QUOTES === BTS_GREETING_QUOTES (56 шт.).
   *
   * В старом коде это ОБЩИЙ пул темы, а не авторские цитаты участников (комментарий в исходнике:
   * "Theme-level motivational phrases — not attributed to portrait subjects").
   * Привязка к участнику возникает только в resolveGreeting() по слоту:
   *     quoteIndex = (memberIndex * 7 + (variant - 1)) % 56
   * где variant — вариант портрета 1…7. Эти слоты и зафиксированы ниже:
   *   binding: "greeting-slot" — memberId/artistName/variant = слот приветствия (НЕ автор цитаты);
   *   binding: "pool-only"     — цитаты с индексами 49…55: в BTS-слоты не попадают
   *                              (7 участников × 7 вариантов = 49 слотов), memberId: null, artistName: "BTS".
   * Поле chinese из старого пула не переносилось: новый проект только корейский.
   */
  var QUOTES = [
    // ── RM — слоты variant 1–7 ──
    { id: "bts_quote_01", memberId: "rm", artistName: "RM", korean: "오늘의 너는 어제보다 강해", russian: "Сегодня ты сильнее, чем вчера", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_02", memberId: "rm", artistName: "RM", korean: "멈추지 않는 것만으로도 충분해", russian: "Главное — не останавливаться", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_03", memberId: "rm", artistName: "RM", korean: "작은 한 걸음도 이미 성장이야", russian: "Даже маленький шаг — это уже прогресс", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_04", memberId: "rm", artistName: "RM", korean: "미소부터 시작하면 길이 밝아져", russian: "Начни с улыбки — путь станет светлее", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_05", memberId: "rm", artistName: "RM", korean: "자신에게는 다정하게, 앞으로는 용기 있게", russian: "Будь мягче к себе и смелее вперёд", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_06", memberId: "rm", artistName: "RM", korean: "네 리듬대로 가도 괜찮아", russian: "Иди своим ритмом — он тоже верный", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_07", memberId: "rm", artistName: "RM", korean: "한 번 더 하면 이미 더 가까워져", russian: "Ещё одна попытка — и ты уже ближе", variant: 7, binding: "greeting-slot" },
    // ── Jin — слоты variant 1–7 ──
    { id: "bts_quote_08", memberId: "jin", artistName: "Jin", korean: "새로운 날마다 넌 한 걸음씩 올라가", russian: "С каждым днём ты поднимаешься выше", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_09", memberId: "jin", artistName: "Jin", korean: "서두르지 마, 모든 게 제때 온다", russian: "Не торопись — всё придёт в свой срок", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_10", memberId: "jin", artistName: "Jin", korean: "다시 도전해 봐, 포기하지 마", russian: "Попробуй ещё раз — и не сдавайся", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_11", memberId: "jin", artistName: "Jin", korean: "어둠 속에서도 넌 빛나고 있어", russian: "Даже в темноте ты сияешь", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_12", memberId: "jin", artistName: "Jin", korean: "오늘도 넌 정말 잘하고 있어", russian: "Сегодня ты тоже молодец", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_13", memberId: "jin", artistName: "Jin", korean: "너 자신을 있는 그대로 두려워하지 마", russian: "Не бойся быть собой", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_14", memberId: "jin", artistName: "Jin", korean: "하나씩 천천히, 넌 할 수 있어", russian: "Шаг за шагом — у тебя получится", variant: 7, binding: "greeting-slot" },
    // ── SUGA — слоты variant 1–7 ──
    { id: "bts_quote_15", memberId: "suga", artistName: "SUGA", korean: "미소 지어 봐, 넌 올바른 길에 있어", russian: "Улыбнись — ты на верном пути", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_16", memberId: "suga", artistName: "SUGA", korean: "오늘도 넌 충분히 잘하고 있어", russian: "Сегодня ты уже достаточно старался", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_17", memberId: "suga", artistName: "SUGA", korean: "포기하지 않으면 반드시 닿을 거야", russian: "Не сдавайся — ты обязательно дойдёшь", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_18", memberId: "suga", artistName: "SUGA", korean: "실수도 성장의 일부야", russian: "Ошибки — это часть роста", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_19", memberId: "suga", artistName: "SUGA", korean: "작게 시작해도 괜찮아, 계속 가", russian: "Начни с малого — и двигайся дальше", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_20", memberId: "suga", artistName: "SUGA", korean: "넌 생각보다 훨씬 강해", russian: "Ты сильнее, чем думаешь", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_21", memberId: "suga", artistName: "SUGA", korean: "오늘의 너도 이미 충분히 좋아", russian: "Сегодняшний ты — уже достаточно хорош", variant: 7, binding: "greeting-slot" },
    // ── j-hope — слоты variant 1–7 ──
    { id: "bts_quote_22", memberId: "jhope", artistName: "j-hope", korean: "천천히 가도 괜찮아", russian: "Медленно — тоже нормально", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_23", memberId: "jhope", artistName: "j-hope", korean: "매일이 새로운 기회야", russian: "Каждый день — новая возможность", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_24", memberId: "jhope", artistName: "j-hope", korean: "자신을 믿어, 넌 해낼 수 있어", russian: "Верь в себя — ты справишься", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_25", memberId: "jhope", artistName: "j-hope", korean: "남과 비교하지 마", russian: "Не сравнивай себя с другими", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_26", memberId: "jhope", artistName: "j-hope", korean: "네 길은 오직 네 것이야", russian: "Твой путь — только твой", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_27", memberId: "jhope", artistName: "j-hope", korean: "오늘 딱 한 걸음만 내딛어", russian: "Сделай сегодня хотя бы один шаг", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_28", memberId: "jhope", artistName: "j-hope", korean: "배우는 것도 용기야", russian: "Учиться — это тоже смелость", variant: 7, binding: "greeting-slot" },
    // ── Jimin — слоты variant 1–7 ──
    { id: "bts_quote_29", memberId: "jimin", artistName: "Jimin", korean: "완벽하지 않아도 괜찮아", russian: "Не идеально — тоже хорошо", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_30", memberId: "jimin", artistName: "Jimin", korean: "쉬는 것도 여정의 일부야", russian: "Отдых — тоже часть пути", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_31", memberId: "jimin", artistName: "Jimin", korean: "내일은 생각보다 가벼울 거야", russian: "Завтра будет легче, чем кажется", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_32", memberId: "jimin", artistName: "Jimin", korean: "넌 이미 많이 왔어", russian: "Ты уже далеко зашёл", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_33", memberId: "jimin", artistName: "Jimin", korean: "말은 연습하면 늘어", russian: "Слова приходят с практикой", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_34", memberId: "jimin", artistName: "Jimin", korean: "단어 하나도 작은 승리야", russian: "Каждое слово — маленькая победа", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_35", memberId: "jimin", artistName: "Jimin", korean: "틀려도 괜찮아, 시도해", russian: "Не бойся ошибаться — пробуй", variant: 7, binding: "greeting-slot" },
    // ── V — слоты variant 1–7 ──
    { id: "bts_quote_36", memberId: "v", artistName: "V", korean: "오늘이 어제보다 나아", russian: "Сегодня лучше, чем вчера", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_37", memberId: "v", artistName: "V", korean: "인내도 힘이야", russian: "Терпение тоже сила", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_38", memberId: "v", artistName: "V", korean: "넌 올바른 길을 가고 있어", russian: "Ты на правильном пути", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_39", memberId: "v", artistName: "V", korean: "지금 할 수 있는 것부터 시작해", russian: "Начни с того, что можешь сейчас", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_40", memberId: "v", artistName: "V", korean: "작은 발전도 발전이야", russian: "Маленький прогресс — тоже прогресс", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_41", memberId: "v", artistName: "V", korean: "오늘은 자신에게 친절하게", russian: "Будь добр к себе сегодня", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_42", memberId: "v", artistName: "V", korean: "넌 분명 해낼 거야", russian: "У тебя всё получится", variant: 7, binding: "greeting-slot" },
    // ── Jungkook — слоты variant 1–7 ──
    { id: "bts_quote_43", memberId: "jungkook", artistName: "Jungkook", korean: "매일이 꿈에 가까워지는 날", russian: "Каждый день — шаг к мечте", variant: 1, binding: "greeting-slot" },
    { id: "bts_quote_44", memberId: "jungkook", artistName: "Jungkook", korean: "멈추지 마, 넌 가까워", russian: "Не останавливайся — ты близко", variant: 2, binding: "greeting-slot" },
    { id: "bts_quote_45", memberId: "jungkook", artistName: "Jungkook", korean: "점수가 아니라 너를 위해 배워", russian: "Учись ради себя, не ради оценок", variant: 3, binding: "greeting-slot" },
    { id: "bts_quote_46", memberId: "jungkook", artistName: "Jungkook", korean: "오늘은 공부하기 좋은 날", russian: "Сегодня — хороший день для учёбы", variant: 4, binding: "greeting-slot" },
    { id: "bts_quote_47", memberId: "jungkook", artistName: "Jungkook", korean: "넌 몰라도 자라고 있어", russian: "Ты растёшь, даже если не замечаешь", variant: 5, binding: "greeting-slot" },
    { id: "bts_quote_48", memberId: "jungkook", artistName: "Jungkook", korean: "오늘 할 수 있는 최선을 해", russian: "Сделай лучшее, что можешь сегодня", variant: 6, binding: "greeting-slot" },
    { id: "bts_quote_49", memberId: "jungkook", artistName: "Jungkook", korean: "두려워 말고 앞으로", russian: "Вперёд — без страха", variant: 7, binding: "greeting-slot" },
    // ── Общий пул темы (индексы 49–55): в BTS-слоты не попадает ──
    { id: "bts_quote_50", memberId: null, artistName: "BTS", korean: "매일 아침은 새로운 시작이야", russian: "Каждое утро — новый старт", variant: null, binding: "pool-only" },
    { id: "bts_quote_51", memberId: null, artistName: "BTS", korean: "조금씩 쌓이면 큰 힘이 돼", russian: "Малое складывается в большую силу", variant: null, binding: "pool-only" },
    { id: "bts_quote_52", memberId: null, artistName: "BTS", korean: "오늘의 노력이 내일을 바꿔", russian: "Сегодняшние усилия меняют завтра", variant: null, binding: "pool-only" },
    { id: "bts_quote_53", memberId: null, artistName: "BTS", korean: "너만의 속도로 충분해", russian: "Твоего темпа достаточно", variant: null, binding: "pool-only" },
    { id: "bts_quote_54", memberId: null, artistName: "BTS", korean: "한국어 한 문장도 큰 성취야", russian: "Одно предложение по-корейски — уже успех", variant: null, binding: "pool-only" },
    { id: "bts_quote_55", memberId: null, artistName: "BTS", korean: "꾸준함이 가장 큰 재능이야", russian: "Постоянство — главный талант", variant: null, binding: "pool-only" },
    { id: "bts_quote_56", memberId: null, artistName: "BTS", korean: "지금 이 순간도 잘하고 있어", russian: "Ты хорошо справляешься прямо сейчас", variant: null, binding: "pool-only" }
  ];

  /* Фразы из песен: BTS_PHRASE_DEFS; песня восстановлена по sourcePackId. */
  var PHRASES = [
    // ── Spring Day (봄날) · 9 фраз ──
    { korean: "보고 싶다", russian: "Я скучаю по тебе", song: "Spring Day", songKo: "봄날" },
    { korean: "다시 만나자", russian: "Давай встретимся снова", song: "Spring Day", songKo: "봄날" },
    { korean: "얼마나 기다렸어", russian: "Как долго я ждал", song: "Spring Day", songKo: "봄날" },
    { korean: "눈이 내린다", russian: "Идёт снег", song: "Spring Day", songKo: "봄날" },
    { korean: "봄이 오면", russian: "Когда придёт весна", song: "Spring Day", songKo: "봄날" },
    { korean: "조금만 더", russian: "Ещё чуть-чуть", song: "Spring Day", songKo: "봄날" },
    { korean: "손을 잡아", russian: "Возьми меня за руку", song: "Spring Day", songKo: "봄날" },
    { korean: "마음이 따뜻해", russian: "На душе тепло", song: "Spring Day", songKo: "봄날" },
    { korean: "잊지 마", russian: "Не забывай", song: "Spring Day", songKo: "봄날" },
    // ── Butter (Butter) · 8 фраз ──
    { korean: "괜찮아", russian: "Всё в порядке", song: "Butter", songKo: "Butter" },
    { korean: "춤을 춰요", russian: "Танцую", song: "Butter", songKo: "Butter" },
    { korean: "노래를 불러요", russian: "Пою песню", song: "Butter", songKo: "Butter" },
    { korean: "기분이 좋아요", russian: "Настроение хорошее", song: "Butter", songKo: "Butter" },
    { korean: "자유롭게", russian: "Свободно", song: "Butter", songKo: "Butter" },
    { korean: "우리 함께", russian: "Мы вместе", song: "Butter", songKo: "Butter" },
    { korean: "같이 가자", russian: "Пойдём вместе", song: "Butter", songKo: "Butter" },
    { korean: "내일도 보자", russian: "Увидимся и завтра", song: "Butter", songKo: "Butter" },
    // ── Dynamite (Dynamite) · 9 фраз ──
    { korean: "사랑해", russian: "Я люблю тебя", song: "Dynamite", songKo: "Dynamite" },
    { korean: "오늘 하루", russian: "Сегодняшний день", song: "Dynamite", songKo: "Dynamite" },
    { korean: "너를 생각해", russian: "Я думаю о тебе", song: "Dynamite", songKo: "Dynamite" },
    { korean: "빛이 나다", russian: "Сиять", song: "Dynamite", songKo: "Dynamite" },
    { korean: "꿈꿔 왔어", russian: "Я мечтал об этом", song: "Dynamite", songKo: "Dynamite" },
    { korean: "끝까지", russian: "До конца", song: "Dynamite", songKo: "Dynamite" },
    { korean: "지금 이 순간", russian: "В этот момент", song: "Dynamite", songKo: "Dynamite" },
    { korean: "함께 빛나자", russian: "Давай сиять вместе", song: "Dynamite", songKo: "Dynamite" },
    { korean: "하루하루", russian: "День за днём", song: "Dynamite", songKo: "Dynamite" }
  ];

  /* Достижения: achievementDefs() из gamification.ts; icon — имена иконок старого Shoelace-набора. */
  var ACHIEVEMENTS = [
    { id: "words_10", title: "Первые слова", description: "10 слов в словаре", icon: "book" },
    { id: "words_50", title: "Словолюб", description: "50 слов в словаре", icon: "journals" },
    { id: "reviews_100", title: "Сто раз", description: "100 повторений карточек", icon: "folder" },
    { id: "reviews_500", title: "Полтысячи", description: "500 повторений карточек", icon: "fire" },
    { id: "streak_3", title: "Первый шаг", description: "3 дня подряд", icon: "flower1" },
    { id: "streak_7", title: "Неделя сил", description: "7 дней подряд", icon: "stars" },
    { id: "mastered_10", title: "Коллекционер", description: "10 выученных слов", icon: "award" },
    { id: "mastered_50", title: "Мастер словаря", description: "50 выученных слов", icon: "gem" },
    { id: "accuracy_90", title: "Снайпер", description: "Точность 90% (30+ повторов)", icon: "bullseye" }
  ];

  var GIF_NAMES = [
    "bts_jhope_01",
    "bts_jhope_02",
    "bts_jhope_smile",
    "bts_jimin_01",
    "bts_jimin_02",
    "bts_jimin_concert",
    "bts_jin_black_swan",
    "bts_jin_idol",
    "bts_jin_life_goes_on",
    "bts_jk_please_wait",
    "bts_jungkook_01",
    "bts_jungkook_02",
    "bts_jungkook_03",
    "bts_rm_black_swan",
    "bts_rm_life_goes_on",
    "bts_rm_wink",
    "bts_suga_01",
    "bts_suga_02",
    "bts_suga_dna",
    "bts_v_01",
    "bts_v_02",
    "bts_v_life_goes_on"
  ];

  var VICTORY_GIF_NAMES = [
    "bts_jimin_concert",
    "bts_jin_idol",
    "bts_jhope_smile",
    "bts_jungkook_01",
    "bts_jungkook_02",
    "bts_jungkook_03",
    "bts_jhope_01",
    "bts_jhope_02",
    "bts_v_01",
    "bts_v_02"
  ];

  /* В старом проекте victory-портретов нет (public/portraits/victory/ — только .gitkeep);
     список сохранён как в themes.ts — файлы можно положить в assets/woori/portraits/victory/. */
  var VICTORY_PORTRAIT_NAMES = [
    "bts_rm_victory",
    "bts_jin_victory",
    "bts_suga_victory",
    "bts_jhope_victory",
    "bts_jimin_victory",
    "bts_v_victory",
    "bts_jungkook_victory"
  ];

  var ICONS = [
    { file: "aurora-192.png", width: 192, height: 192, use: "pwa-any" },
    { file: "aurora-512.png", width: 512, height: 512, use: "pwa-any" },
    { file: "aurora-maskable-512.png", width: 512, height: 512, use: "pwa-maskable" },
    { file: "aurora-apple-touch.png", width: 180, height: 180, use: "apple-touch-icon" },
    { file: "aurora-favicon-32.png", width: 32, height: 32, use: "favicon" }
  ];

  /* Короткий онбординг/подсказка Ури — адаптация старого OnboardingFlow (без китайского и OCR). */
  var ONBOARDING = [
    {
      id: "intro",
      title: "Привет, я — Ури!",
      text: "По-корейски 우리 — это «мы». Не «я зубрю один», а учимся вместе: твои слова, твой прогресс, наша команда."
    },
    {
      id: "mentors",
      title: "HP и наставники",
      text: "За тренировки и правильные ответы капает HP. Пороги наставников: RM — 200, Jin — 400, SUGA — 600, j-hope — 800, Jimin — 1000, V — 1200, Jungkook — 1400. Чем больше учишься, тем больше участников открывается."
    },
    {
      id: "rewards",
      title: "GIF-награды и BTS-фразы",
      text: "После удачной тренировки или аудирования — GIF или портрет участника и цитата. В справочнике — 26 фраз из Spring Day, Butter и Dynamite."
    },
    {
      id: "tempo",
      title: "Твой темп",
      text: "Учись по «서울대 한국어 1A»: слова, грамматика, чтение и аудирование. Главное — заглядывать каждый день хотя бы на одну короткую тренировку."
    }
  ];

  // ── Помощники: повторяют поведение старого themes.ts / sources.ts ─────────
  function memberById(id) {
    return PROFILES.filter(function (p) { return p.id === id; })[0] || null;
  }

  function memberByImageName(imageName) {
    return PROFILES.filter(function (p) { return p.imageName === imageName; })[0] || null;
  }

  function quoteById(id) {
    return QUOTES.filter(function (q) { return q.id === id; })[0] || null;
  }

  /** Индекс цитаты в общем пуле: (memberIndex * 7 + (variant - 1)) % 56 (как quoteIndexForSlot). */
  function quoteIndexForSlot(memberId, variant) {
    var idx = Math.max(0, PROFILES.findIndex(function (p) { return p.id === memberId; }));
    var v = Math.min(Math.max(Math.floor(Number(variant) || 1), 1), PORTRAIT_VARIANT_COUNT);
    return (idx * PORTRAIT_VARIANT_COUNT + (v - 1)) % QUOTES.length;
  }

  function quoteForSlot(memberId, variant) {
    return QUOTES[quoteIndexForSlot(memberId, variant)] || null;
  }

  /** 7 цитат слота участника (variant 1…7) по порядку. */
  function quotesForMember(memberId) {
    return QUOTES.filter(function (q) { return q.memberId === memberId; })
      .sort(function (a, b) { return a.variant - b.variant; });
  }

  /** Как старый resolveGreeting(): профиль + цитата слота + путь к портрету. */
  function resolveGreeting(memberId, variant) {
    var profile = memberById(memberId) || PROFILES[0];
    var v = Math.min(Math.max(Math.floor(Number(variant) || 1), 1), PORTRAIT_VARIANT_COUNT);
    var quote = quoteForSlot(profile.id, v);
    return {
      id: profile.id,
      artistName: profile.artistName,
      imageName: profile.imageName,
      role: profile.role,
      korean: quote ? quote.korean : "",
      russian: quote ? quote.russian : "",
      quoteId: quote ? quote.id : null,
      variant: v,
      portrait: portraitUrl(profile.imageName, v)
    };
  }

  /** Как старый nextGreetingPortrait(): variant 1→2→…→7, затем следующий участник с variant 1. */
  function nextPortrait(memberId, variant) {
    var idx = Math.max(0, PROFILES.findIndex(function (p) { return p.id === memberId; }));
    var cur = Math.min(Math.max(Math.floor(Number(variant) || 1), 1), PORTRAIT_VARIANT_COUNT);
    if (cur < PORTRAIT_VARIANT_COUNT) {
      return { id: PROFILES[idx].id, variant: cur + 1 };
    }
    return { id: PROFILES[(idx + 1) % PROFILES.length].id, variant: 1 };
  }

  /** ["bts_rm", "bts_rm_02", … "bts_rm_07"] — как portraitVariantNames(). */
  function portraitVariantNames(baseName) {
    var names = [baseName];
    for (var i = 2; i <= PORTRAIT_VARIANT_COUNT; i++) {
      names.push(baseName + "_" + String(i).padStart(2, "0"));
    }
    return names;
  }

  /** Имя файла портрета для variant 1…7: bts_rm.png, bts_rm_02.png … bts_rm_07.png. */
  function portraitFile(imageName, variant) {
    var v = Math.min(Math.max(Math.floor(Number(variant) || 1), 1), PORTRAIT_VARIANT_COUNT);
    return v === 1 ? imageName + ".png" : imageName + "_" + String(v).padStart(2, "0") + ".png";
  }

  /** Относительный путь от корня проекта: assets/woori/portraits/bts_rm_03.png. */
  function portraitUrl(imageName, variant) {
    return PATHS.portraitsDir + "/" + portraitFile(imageName, variant);
  }

  function gifUrl(name) {
    return PATHS.gifDir + "/" + name + ".gif";
  }

  function iconUrl(file) {
    return PATHS.iconDir + "/" + file;
  }

  window.KO_WOORI = {
    meta: {
      brand: "Woori",
      hangul: "우리",
      brandFull: "Woori · 우리",
      slogan: "Корейский с любимой группой",
      subtitle: "서울대 한국어 1A · тренажёр",
      group: "BTS",
      groupEmoji: "💜",
      themeId: "bts",
      guideName: "Ури",
      guideNameEn: "Uri",
      brandMeaning: "우리 — «мы»",
      source: "korean-srs-web — BTS-слой; движок и контент — новый тренажёр «서울대 한국어 1A»"
    },

    paths: PATHS,

    icons: ICONS,

    /* PWA-манифест из старого vite.config.ts; описание адаптировано под новый проект. */
    pwa: {
      name: "Woori · 우리",
      shortName: "Woori",
      description: "Корейский с любимой группой — тренажёр по «서울대 한국어 1A»",
      themeColor: "#F2EEFF",
      backgroundColor: "#F2EEFF",
      display: "standalone",
      orientation: "portrait",
      icons: [
        { src: "assets/woori/icons/aurora-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "assets/woori/icons/aurora-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "assets/woori/icons/aurora-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
      ],
      favicon: "assets/woori/icons/aurora-favicon-32.png",
      appleTouchIcon: "assets/woori/icons/aurora-apple-touch.png",
      appleMobileWebAppTitle: "Woori"
    },

    /* BTS-профили в порядке старых уровней (BTS_PROFILES). variants = 7: base + _02…_07. */
    profiles: PROFILES,

    quotes: QUOTES,

    quotesNote: "В старом коде BTS_GREETING_QUOTES — общий пул мотивационных цитат темы (не авторские цитаты участников). Привязка к участнику — только слотовая: quoteIndex = (memberIndex * 7 + (variant - 1)) % 56. У 49 цитат memberId/artistName/variant — слот приветствия (binding: \"greeting-slot\"), у 7 цитат с индексами 49–55 — binding: \"pool-only\", memberId: null, artistName: \"BTS\".",

    phrases: PHRASES,

    achievements: ACHIEVEMENTS,

    gifs: GIF_NAMES,
    statusGifName: "bts_jk_please_wait",
    victoryGifNames: VICTORY_GIF_NAMES,
    victoryPortraitNames: VICTORY_PORTRAIT_NAMES,
    portraitVariantCount: PORTRAIT_VARIANT_COUNT,

    onboarding: ONBOARDING,

    guide: {
      character: {
        name: "Ури",
        nameEn: "Uri",
        appName: "Woori",
        appNameHangul: "우리",
        meaningRu: "«мы»",
        greeting: "Привет, я — Ури!"
      },
      steps: ONBOARDING
    },

    /* Необязательные помощники (повторяют старую логику; данные — в полях выше). */
    api: {
      memberById: memberById,
      memberByImageName: memberByImageName,
      quoteById: quoteById,
      quoteIndexForSlot: quoteIndexForSlot,
      quoteForSlot: quoteForSlot,
      quotesForMember: quotesForMember,
      resolveGreeting: resolveGreeting,
      nextPortrait: nextPortrait,
      portraitVariantNames: portraitVariantNames,
      portraitFile: portraitFile,
      portraitUrl: portraitUrl,
      gifUrl: gifUrl,
      iconUrl: iconUrl
    }
  };
})();
