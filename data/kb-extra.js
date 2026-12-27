/*
 * 한국어 · Woori — дополнительные статьи базы знаний.
 * Грамматика/чтение/слова/курс/числа из listening.js собираются из основных данных;
 * здесь — авторские статьи (алфавит, числа, фразы, «О справочнике», сводные таблицы).
 */
window.KO_KB_EXTRA = {
  "hangul/alphabet": {
    eyebrow: "Хангыль · 한글",
    title: "Алфавит и слоги",
    ko: "한글",
    lead: "Хангыль — буквенное письмо: из согласных и гласных собираются слоги. Достаточно выучить 10 базовых гласных, 14 простых согласных и принцип сборки слога — дальше чтение идёт по правилам.",
    html: `
      <div class="kb-callout">
        <b>Главное:</b> корейский слог — это всегда «согласный + гласный» (иногда с конечным согласным). Например, <span class="ko">한</span> = <span class="ko">ㅎ</span> + <span class="ko">ㅏ</span> + <span class="ko">ㄴ</span>. Отдельная гласная в начале слога пишется с немым <span class="ko">ㅇ</span>: <span class="ko">아</span> = <span class="ko">ㅇ</span> + <span class="ko">ㅏ</span>.
      </div>

      <h2>Гласные</h2>
      <p>Базовые 10 гласных — их достаточно для большинства слогов. Ещё 11 — составные (сочетания базовых).</p>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Буква</th><th>Звук</th><th>Пример</th><th>Буква</th><th>Звук</th><th>Пример</th></tr></thead>
        <tbody>
          <tr><td class="ko">ㅏ</td><td>а</td><td class="ko">아 <button type="button" class="kb-say" data-action="woori-speak" data-speak="아">🔊</button></td><td class="ko">ㅑ</td><td>я</td><td class="ko">야 <button type="button" class="kb-say" data-action="woori-speak" data-speak="야">🔊</button></td></tr>
          <tr><td class="ko">ㅓ</td><td>о (между о и э)</td><td class="ko">어 <button type="button" class="kb-say" data-action="woori-speak" data-speak="어">🔊</button></td><td class="ko">ㅕ</td><td>ё / йо</td><td class="ko">여 <button type="button" class="kb-say" data-action="woori-speak" data-speak="여">🔊</button></td></tr>
          <tr><td class="ko">ㅗ</td><td>о (округлённое)</td><td class="ko">오 <button type="button" class="kb-say" data-action="woori-speak" data-speak="오">🔊</button></td><td class="ko">ㅛ</td><td>ё</td><td class="ko">요 <button type="button" class="kb-say" data-action="woori-speak" data-speak="요">🔊</button></td></tr>
          <tr><td class="ko">ㅜ</td><td>у</td><td class="ko">우 <button type="button" class="kb-say" data-action="woori-speak" data-speak="우">🔊</button></td><td class="ko">ㅠ</td><td>ю</td><td class="ko">유 <button type="button" class="kb-say" data-action="woori-speak" data-speak="유">🔊</button></td></tr>
          <tr><td class="ko">ㅡ</td><td>ы / у (губы не округлены)</td><td class="ko">으 <button type="button" class="kb-say" data-action="woori-speak" data-speak="으">🔊</button></td><td class="ko">ㅣ</td><td>и</td><td class="ko">이 <button type="button" class="kb-say" data-action="woori-speak" data-speak="이">🔊</button></td></tr>
        </tbody>
      </table></div>
      <p><b>Составные гласные:</b> <span class="ko">ㅐ</span> [э], <span class="ko">ㅒ</span> [йэ], <span class="ko">ㅔ</span> [э], <span class="ko">ㅖ</span> [йе], <span class="ko">ㅘ</span> [ва], <span class="ko">ㅙ</span> [вэ], <span class="ko">ㅚ</span> [ве/ое], <span class="ko">ㅝ</span> [во], <span class="ko">ㅞ</span> [вэ], <span class="ko">ㅟ</span> [ви], <span class="ko">ㅢ</span> [ый/и]. В современной речи <span class="ko">ㅐ</span> и <span class="ko">ㅔ</span> почти не различаются.</p>

      <h2>Согласные</h2>
      <p>Согласные различаются по силе: простые, придыхательные (с выдохом) и напряжённые (произносятся жёстче).</p>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Тип</th><th>Буквы</th><th>Звуки</th><th>Слоги с ㅏ</th></tr></thead>
        <tbody>
          <tr><td>Простые</td><td class="ko">ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ</td><td>к/г · н · т/д · р/л · м · п/б · с/ш · —/нъ · ч/дж</td><td class="ko">가 나 다 라 마 바 사 아 자</td></tr>
          <tr><td>Придыхательные</td><td class="ko">ㅋ ㅌ ㅍ ㅊ</td><td>кх · тх · пх · чх</td><td class="ko">카 타 파 차</td></tr>
          <tr><td>Напряжённые</td><td class="ko">ㄲ ㄸ ㅃ ㅆ ㅉ</td><td>кк · тт · пп · сс · чч</td><td class="ko">까 따 빠 싸 짜 <button type="button" class="kb-say" data-action="woori-speak" data-speak="까 따 빠 싸 짜">🔊</button></td></tr>
        </tbody>
      </table></div>
      <ul class="kb-list">
        <li><b>ㄱ, ㄷ, ㅂ, ㅈ</b> в начале слова звучат как [к], [т], [п], [ч], а между гласными озвончаются: <span class="ko">가방</span> [кабан], <span class="ko">바다</span> [пада].</li>
        <li><b>ㅅ, ㅆ</b> перед <span class="ko">ㅣ</span> и йотированными гласными читаются как [щ/ш]: <span class="ko">시</span> [щи], <span class="ko">씨</span> [щи]. Исключения — в правилах чтения.</li>
        <li><b>ㅇ</b> в начале слога не читается (просто «держит» гласную), а в конце — даёт носовой [нъ]: <span class="ko">아</span> [а], <span class="ko">방</span> [панъ].</li>
        <li><b>ㄹ</b> — это не «р» и не «л»: между гласными похож на [р], в конце слога — на [ль].</li>
      </ul>

      <h2>Как собрать слог</h2>
      <p>Слог строится по схеме: <b>согласный + гласный</b> → при необходимости <b>+ конечный согласный (받침)</b>.</p>
      <div class="kb-build-grid">
        <div class="kb-build"><span class="ko">ㅎ + ㅏ</span> → <span class="ko">하</span> <button type="button" class="kb-say" data-action="woori-speak" data-speak="하">🔊</button></div>
        <div class="kb-build"><span class="ko">ㅎ + ㅏ + ㄴ</span> → <span class="ko">한</span> <button type="button" class="kb-say" data-action="woori-speak" data-speak="한">🔊</button></div>
        <div class="kb-build"><span class="ko">ㅎ + ㅏ + ㄴ + ㄱ</span> → <span class="ko">한국</span> <button type="button" class="kb-say" data-action="woori-speak" data-speak="한국">🔊</button></div>
        <div class="kb-build"><span class="ko">ㅇ + ㅏ</span> → <span class="ko">아</span> <button type="button" class="kb-say" data-action="woori-speak" data-speak="아">🔊</button></div>
      </div>
      <p>Если слог начинается с гласной, пишется немое <span class="ko">ㅇ</span>. Если в конце слога стоит согласный, он называется <b>받침</b> и читается по особым правилам — см. <a href="#/kb/hangul/reading/r_batchim">받침: конечный согласный</a>.</p>

      <h2>Ударение и интонация</h2>
      <ul class="kb-list">
        <li>В корейском нет тонов; ударение в слове слабое, а фраза звучит ровнее, чем в русском.</li>
        <li>Вопросительная интонация поднимается к концу: <span class="ko">학생이에요?</span> — «Вы студент?».</li>
        <li>Смысл часто передаётся окончанием и частицами, а не ударением: <span class="ko">저는 학생이에요</span> — «Я студент».</li>
      </ul>
    `,
    links: [
      { label: "Правила чтения", path: "hangul/reading/r_batchim" },
      { label: "Транскрипция и ударение", path: "hangul/transcription" },
      { label: "Урок 1", path: "course/u1" }
    ]
  },

  "hangul/transcription": {
    eyebrow: "Хангыль · произношение",
    title: "Транскрипция и ударение",
    ko: "발음",
    lead: "В приложении используется практическая русская транскрипция: она помогает услышать слово, но не заменяет аудио и правила чтения.",
    html: `
      <div class="kb-callout"><b>Как читать записи в квадратных скобках.</b> Это не строгая МФА, а русская подсказка: <span class="ko">밥</span> [пап], <span class="ko">꽃</span> [ккот], <span class="ko">가방</span> [кабан]. Всегда сверяйтесь с аудио.</div>
      <h2>Основные соответствия</h2>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Корейский</th><th>Как слышится</th><th>Пример</th></tr></thead>
        <tbody>
          <tr><td class="ko">ㅓ</td><td>«о» без сильного округления, ближе к «э»</td><td class="ko">어머니 <button type="button" class="kb-say" data-action="woori-speak" data-speak="어머니">🔊</button></td></tr>
          <tr><td class="ko">ㅗ</td><td>округлённое «о»</td><td class="ko">오이 <button type="button" class="kb-say" data-action="woori-speak" data-speak="오이">🔊</button></td></tr>
          <tr><td class="ko">ㅡ</td><td>«ы» или «у» с расслабленными губами</td><td class="ko">우리 <button type="button" class="kb-say" data-action="woori-speak" data-speak="우리">🔊</button></td></tr>
          <tr><td class="ko">ㄹ</td><td>между гласными — «р», в конце слога — «ль»</td><td class="ko">나라 <button type="button" class="kb-say" data-action="woori-speak" data-speak="나라">🔊</button></td></tr>
          <tr><td class="ko">ㅅ / ㅆ + и</td><td>как «щ/ш»</td><td class="ko">시계 <button type="button" class="kb-say" data-action="woori-speak" data-speak="시계">🔊</button></td></tr>
        </tbody>
      </table></div>
      <h2>Что важно помнить</h2>
      <ul class="kb-list">
        <li>Написание и звучание расходятся: <span class="ko">꽃</span> пишется с ㅊ, а читается [꼳]; <span class="ko">읽어요</span> — [일거요].</li>
        <li>Конечные согласные «сводятся» к семи звукам; подробности — в разделе <a href="#/kb/hangul/reading/r_batchim">Правила чтения</a>.</li>
        <li>Вопросы и просьбы различаются интонацией и окончанием: <span class="ko">학생이에요?</span> vs <span class="ko">학생이에요.</span></li>
        <li>Озвучка в приложении — TTS (голос Yuna), не записи из учебника; для тонких нюансов слушайте больше примеров.</li>
      </ul>
    `,
    links: [{ label: "Правила чтения", path: "hangul/reading/r_batchim" }]
  },

  "numbers/native": {
    eyebrow: "Числа · исконно корейские",
    title: "Исконно корейские числительные 1–10",
    ko: "하나, 둘, 셋…",
    lead: "Используются при счёте предметов, людей, времени (часы) и в некоторых бытовых ситуациях.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table kb-table--center">
        <thead><tr><th>Число</th><th>Слово</th><th>Звук</th><th>Число</th><th>Слово</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>1</td><td class="ko">하나</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="하나">🔊</button></td><td>6</td><td class="ko">여섯</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="여섯">🔊</button></td></tr>
          <tr><td>2</td><td class="ko">둘</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="둘">🔊</button></td><td>7</td><td class="ko">일곱</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="일곱">🔊</button></td></tr>
          <tr><td>3</td><td class="ko">셋</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="셋">🔊</button></td><td>8</td><td class="ko">여덟</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="여덟">🔊</button></td></tr>
          <tr><td>4</td><td class="ko">넷</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="넷">🔊</button></td><td>9</td><td class="ko">아홉</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="아홉">🔊</button></td></tr>
          <tr><td>5</td><td class="ko">다섯</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="다섯">🔊</button></td><td>10</td><td class="ko">열</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="열">🔊</button></td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>Перед счётным словом</b> числа 1–4 меняют форму: <span class="ko">하나 → 한</span>, <span class="ko">둘 → 두</span>, <span class="ko">셋 → 세</span>, <span class="ko">넷 → 네</span>. Например: <span class="ko">커피 두 잔</span> — два стакана кофе, <span class="ko">사과 세 개</span> — три яблока, <span class="ko">세 시</span> — три часа. Числа с 5 не меняются: <span class="ko">다섯 명</span> — пять человек.</div>
      <h2>11–50 · исконно корейский ряд</h2><p>열하나 (11), 열둘 (12), 열다섯 (15), 스물 (20), 스물셋 (23), 서른 (30), 마흔 (40), 쉰 (50). Перед счётным словом 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네; 20 перед счётным словом 스무.</p><h2>Где встречается</h2>
      <ul class="kb-list">
        <li>Время на часах: <span class="ko">세 시</span> — 3 часа, <span class="ko">아홉 시</span> — 9 часов (см. <a href="#/kb/numbers/time">Время</a>).</li>
        <li>Счёт предметов, людей, животных: <span class="ko">사과가 하나 있어요</span>, <span class="ko">친구가 둘 있어요</span>.</li>
        <li>В учебнике 1A числа 1–10 встречаются на стр. 144–146; счётные слова — уже в грамматике урока 6 (после стр. 146).</li>
      </ul>
      <p class="kb-note">Потренировать на слух: <a href="#/listening/numbers">Аудирование → Числа → Уровень 1</a>.</p>
    `,
    links: [
      { label: "Китайские числительные", path: "numbers/sino" },
      { label: "Время", path: "numbers/time" },
      { label: "Аудирование: Числа", path: "listening" }
    ]
  },

  "numbers/sino": {
    eyebrow: "Числа · китайские",
    title: "Китайские числительные 0–10",
    ko: "영, 일, 이, 삼…",
    lead: "Основа для дат, цен, минут, номеров и больших чисел. В корейском эти числительные пришли из китайского.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table kb-table--center">
        <thead><tr><th>Число</th><th>Слово</th><th>Звук</th><th>Число</th><th>Слово</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>0</td><td class="ko">영 / 공</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="영">🔊</button></td><td>6</td><td class="ko">육</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="육">🔊</button></td></tr>
          <tr><td>1</td><td class="ko">일</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="일">🔊</button></td><td>7</td><td class="ko">칠</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="칠">🔊</button></td></tr>
          <tr><td>2</td><td class="ko">이</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="이">🔊</button></td><td>8</td><td class="ko">팔</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="팔">🔊</button></td></tr>
          <tr><td>3</td><td class="ko">삼</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="삼">🔊</button></td><td>9</td><td class="ko">구</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="구">🔊</button></td></tr>
          <tr><td>4</td><td class="ko">사</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="사">🔊</button></td><td>10</td><td class="ko">십</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="십">🔊</button></td></tr>
          <tr><td>5</td><td class="ko">오</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="오">🔊</button></td><td></td><td></td><td></td></tr>
        </tbody>
      </table></div>
      <h2>Где используются</h2>
      <ul class="kb-list">
        <li><b>Даты:</b> <span class="ko">오월 구 일</span> — 9 мая; <span class="ko">유월 십오 일</span> — 15 июня.</li>
        <li><b>Цены:</b> <span class="ko">삼천 원</span> — 3 000 вон; <span class="ko">만 원</span> — 10 000 вон.</li>
        <li><b>Минуты и номера:</b> <span class="ko">삼십 분</span> — 30 минут; <span class="ko">일 층</span> — первый этаж.</li>
        <li>Ноль: <span class="ko">영</span> обычно в математике, <span class="ko">공</span> часто в телефонных номерах. В денежных суммах нулевые разряды обычно не произносятся: 108 = 백팔.</li>
      </ul>
      <p class="kb-note">Не путайте: <span class="ko">이</span> (2, китайское) — это не <span class="ko">이</span> «этот» и не <span class="ko">이</span> «зуб»; смотрите на контекст.</p>
      <p class="kb-note">Потренировать: <a href="#/listening/numbers">Аудирование → Числа → Уровень 2</a>.</p>
    `,
    links: [
      { label: "11–99", path: "numbers/tens" },
      { label: "Даты и дни недели", path: "numbers/dates" },
      { label: "Чтение чисел", path: "hangul/reading/r_numbers" }
    ]
  },

  "numbers/tens": {
    eyebrow: "Числа · 11–99",
    title: "Числа от 11 до 99",
    ko: "십삼, 이십오, 구십구…",
    lead: "Десятки собираются из китайских числительных: «десять» + единицы. Никаких исключений — только порядок.",
    html: `
      <div class="kb-callout"><b>Формула:</b> десятки + единицы. <span class="ko">십</span> (10) + <span class="ko">삼</span> (3) = <span class="ko">십삼</span> (13). <span class="ko">이십</span> (20) + <span class="ko">오</span> (5) = <span class="ko">이십오</span> (25).</div>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Число</th><th>Корейский</th><th>Разбор</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>11</td><td class="ko">십일</td><td>10 + 1</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="십일">🔊</button></td></tr>
          <tr><td>13</td><td class="ko">십삼</td><td>10 + 3</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="십삼">🔊</button></td></tr>
          <tr><td>20</td><td class="ko">이십</td><td>2 × 10</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="이십">🔊</button></td></tr>
          <tr><td>25</td><td class="ko">이십오</td><td>20 + 5</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="이십오">🔊</button></td></tr>
          <tr><td>34</td><td class="ko">삼십사</td><td>30 + 4</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="삼십사">🔊</button></td></tr>
          <tr><td>47</td><td class="ko">사십칠</td><td>40 + 7</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="사십칠">🔊</button></td></tr>
          <tr><td>52</td><td class="ko">오십이</td><td>50 + 2</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="오십이">🔊</button></td></tr>
          <tr><td>68</td><td class="ko">육십팔</td><td>60 + 8</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="육십팔">🔊</button></td></tr>
          <tr><td>71</td><td class="ko">칠십일</td><td>70 + 1</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="칠십일">🔊</button></td></tr>
          <tr><td>99</td><td class="ko">구십구</td><td>90 + 9</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="구십구">🔊</button></td></tr>
        </tbody>
      </table></div>
      <h2>Десятки</h2>
      <p><span class="ko">십</span> 10 · <span class="ko">이십</span> 20 · <span class="ko">삼십</span> 30 · <span class="ko">사십</span> 40 · <span class="ko">오십</span> 50 · <span class="ko">육십</span> 60 · <span class="ko">칠십</span> 70 · <span class="ko">팔십</span> 80 · <span class="ko">구십</span> 90.</p>
      <div class="kb-callout"><b>Произношение:</b> <span class="ko">십육</span> (16) читается [심뉵] — согласный перед ㅇ меняется. Подробнее: <a href="#/kb/hangul/reading/r_numbers">Чтение чисел</a>.</div>
      <p class="kb-note">Потренировать: <a href="#/listening/numbers">Аудирование → Числа → Уровень 3</a>.</p>
    `,
    links: [
      { label: "Сотни, тысячи, цены", path: "numbers/big" },
      { label: "Чтение чисел", path: "hangul/reading/r_numbers" }
    ]
  },

  "numbers/big": {
    eyebrow: "Числа · 100 и больше",
    title: "Сотни, тысячи, цены",
    ko: "백, 천, 만…",
    lead: "Большие числа в корейском группируются по 10 000: 100, 1 000, 10 000, 100 000…",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Число</th><th>Корейский</th><th>Запись</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>100</td><td class="ko">백</td><td>100</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="백">🔊</button></td></tr>
          <tr><td>1 000</td><td class="ko">천</td><td>1 000</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="천">🔊</button></td></tr>
          <tr><td>10 000</td><td class="ko">만</td><td>10 000</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="만">🔊</button></td></tr>
          <tr><td>100 000</td><td class="ko">십만</td><td>10 × 10 000</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="십만">🔊</button></td></tr>
          <tr><td>108</td><td class="ko">백팔</td><td>100 + 8</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="백팔">🔊</button></td></tr>
          <tr><td>120</td><td class="ko">백이십</td><td>100 + 20</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="백이십">🔊</button></td></tr>
          <tr><td>180</td><td class="ko">백팔십</td><td>100 + 80</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="백팔십">🔊</button></td></tr>
          <tr><td>190</td><td class="ko">백구십</td><td>100 + 90</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="백구십">🔊</button></td></tr>
          <tr><td>888</td><td class="ko">팔백팔십팔</td><td>800 + 80 + 8</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="팔백팔십팔">🔊</button></td></tr>
          <tr><td>818</td><td class="ko">팔백십팔</td><td>800 + 10 + 8</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="팔백십팔">🔊</button></td></tr>
          <tr><td>808</td><td class="ko">팔백팔</td><td>800 + 8</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="팔백팔">🔊</button></td></tr>
        </tbody>
      </table></div>
      <h2>Цены</h2>
      <p>Денежная единица — <span class="ko">원</span> (вона). В устной речи <span class="ko">원</span> часто сокращают, но в учебнике пишут полностью:</p>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Цена</th><th>Корейский</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>1 000 вон</td><td class="ko">천 원</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="천 원">🔊</button></td></tr>
          <tr><td>3 000 вон</td><td class="ko">삼천 원</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="삼천 원">🔊</button></td></tr>
          <tr><td>5 000 вон</td><td class="ko">오천 원</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="오천 원">🔊</button></td></tr>
          <tr><td>10 000 вон</td><td class="ko">만 원</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="만 원">🔊</button></td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>Вопрос о цене:</b> <span class="ko">얼마예요?</span> — «Сколько стоит?»; ответ: <span class="ko">삼천 원이에요</span> — «Три тысячи вон».</div>
      <p class="kb-note">Потренировать: <a href="#/listening/numbers">Аудирование → Числа → Уровень 4</a>.</p>
    `,
    links: [
      { label: "Даты и дни недели", path: "numbers/dates" },
      { label: "Фразы: покупки", path: "phrases/requests" },
      { label: "Числительные 11–99", path: "numbers/tens" }
    ]
  },

  "numbers/time": {
    eyebrow: "Числа · время",
    title: "Время суток и частица N에",
    ko: "몇 시예요? · 세 시에",
    lead: "Часы называют исконно корейскими числительными, минуты — китайскими. Время действия оформляется частицей 에.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Время</th><th>Корейский</th><th>Звук</th></tr></thead>
        <tbody>
          <tr><td>1:00</td><td class="ko">한 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="한 시">🔊</button></td></tr>
          <tr><td>2:00</td><td class="ko">두 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="두 시">🔊</button></td></tr>
          <tr><td>3:00</td><td class="ko">세 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="세 시">🔊</button></td></tr>
          <tr><td>7:00</td><td class="ko">일곱 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="일곱 시">🔊</button></td></tr>
          <tr><td>9:00</td><td class="ko">아홉 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="아홉 시">🔊</button></td></tr>
          <tr><td>12:00</td><td class="ko">열두 시</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="열두 시">🔊</button></td></tr>
<tr><td>3:10</td><td class="ko">세 시 십 분</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="세 시 십 분">🔊</button></td></tr><tr><td>7:25</td><td class="ko">일곱 시 이십오 분</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="일곱 시 이십오 분">🔊</button></td></tr><tr><td>9:30</td><td class="ko">아홉 시 삼십 분</td><td><button type="button" class="kb-say" data-action="woori-speak" data-speak="아홉 시 삼십 분">🔊</button></td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>Вопрос:</b> <span class="ko">지금 몇 시예요?</span> — «Который сейчас час?». <b>Ответ:</b> <span class="ko">세 시예요</span> — «Три часа». <b>Когда?</b> <span class="ko">세 시에</span> — «в три часа».</div>
      <h2>Примеры</h2>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 아홉 시에 학교에 가요.">🔊</button><div><span class="ko">저는 아홉 시에 학교에 가요.</span><span class="ru">Я иду в школу в девять часов.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="어제는 세 시에 커피숍에 갔어요.">🔊</button><div><span class="ko">어제는 세 시에 커피숍에 갔어요.</span><span class="ru">Вчера в три часа я ходил в кофейню.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="주말에 열 시에 친구를 만나요.">🔊</button><div><span class="ko">주말에 열 시에 친구를 만나요.</span><span class="ru">На выходных в десять часов встречаюсь с другом.</span></div></div>
      </div>
      <p>Грамматика времени: <a href="#/kb/grammar/g_time_e">N에 (время)</a>. Даты и дни недели: <a href="#/kb/numbers/dates">Дата и день недели</a>.</p>
      <p class="kb-note">Потренировать: <a href="#/listening/numbers">Аудирование → Числа → Уровень 5</a>.</p>
    `,
    links: [
      { label: "N에 (время)", path: "grammar/g_time_e" },
      { label: "Дата и день недели", path: "numbers/dates" }
    ]
  },

  "phrases/intro": {
    eyebrow: "Фразы · знакомство",
    title: "Знакомство и представление",
    ko: "인사와 소개",
    lead: "Как поздороваться, назвать себя, спросить имя и страну. Все фразы — из уроков 1–2 и ваших конспектов.",
    html: `
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="안녕하세요?">🔊</button><div><span class="ko">안녕하세요?</span><span class="ru">Здравствуйте!</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 안나예요.">🔊</button><div><span class="ko">저는 안나예요.</span><span class="ru">Я Анна.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="이름이 뭐예요?">🔊</button><div><span class="ko">이름이 뭐예요?</span><span class="ru">Как вас зовут?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="어느 나라 사람이에요?">🔊</button><div><span class="ko">어느 나라 사람이에요?</span><span class="ru">Из какой вы страны?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 러시아 사람이에요.">🔊</button><div><span class="ko">저는 러시아 사람이에요.</span><span class="ru">Я из России.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="만나서 반가워요.">🔊</button><div><span class="ko">만나서 반가워요.</span><span class="ru">Приятно познакомиться.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 학생이에요.">🔊</button><div><span class="ko">저는 학생이에요.</span><span class="ru">Я студент.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 회사원이에요.">🔊</button><div><span class="ko">저는 회사원이에요.</span><span class="ru">Я офисный работник.</span></div></div>
      </div>
      <div class="kb-callout"><b>Формулы:</b> <span class="ko">저는 + N + 이에요/예요</span> — «Я …»; <span class="ko">N은/는 + N이에요/예요</span> — «N — это …»; <span class="ko">N이/가 아니에요</span> — «не …». Подробнее: <a href="#/kb/grammar/g_ieyo">이에요/예요</a>, <a href="#/kb/grammar/g_eunneun">은/는</a>.</div>
      <p>Полный диалог: <a href="#/kb/course/u1">Урок 1. Знакомство</a> · потренировать: <a href="#/trainer">Тренажёр</a> (выберите грамматику или слова).</p>
    `,
    links: [
      { label: "Приветствия и прощания", path: "phrases/greetings" },
      { label: "Урок 1", path: "course/u1" }
    ]
  },

  "phrases/thanks": {
    eyebrow: "Фразы · вежливость",
    title: "Благодарность и извинения",
    ko: "감사와 사과",
    lead: "Короткие вежливые формулы на каждый день.",
    html: `
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="감사합니다.">🔊</button><div><span class="ko">감사합니다.</span><span class="ru">Спасибо. (вежливо-официально)</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="고마워요.">🔊</button><div><span class="ko">고마워요.</span><span class="ru">Спасибо. (вежливо-неофициально)</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="미안합니다.">🔊</button><div><span class="ko">미안합니다.</span><span class="ru">Извините. (вежливо)</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="죄송합니다.">🔊</button><div><span class="ko">죄송합니다.</span><span class="ru">Извините. (более официально)</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="괜찮아요.">🔊</button><div><span class="ko">괜찮아요.</span><span class="ru">Всё в порядке. / Ничего страшного.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="아니요, 괜찮아요.">🔊</button><div><span class="ko">아니요, 괜찮아요.</span><span class="ru">Нет, всё в порядке.</span></div></div>
      </div>
      <div class="kb-callout"><b>Стиль:</b> <span class="ko">-습니다/ㅂ니다</span> — официально-вежливо (с незнакомыми, в кафе/магазине); <span class="ko">-아요/어요</span> — вежливо-неофициально (с преподавателем, знакомыми). Не смешивайте стили в одной реплике. См. <a href="#/kb/grammar/g_speech">Стили речи</a>.</div>
      <p>Приветствия и прощания: <a href="#/kb/phrases/greetings">Приветствия и прощания</a>.</p>
    `,
    links: [{ label: "Стили речи", path: "grammar/g_speech" }]
  },

  "phrases/requests": {
    eyebrow: "Фразы · просьбы и покупки",
    title: "Просьбы и покупки",
    ko: "부탁과 쇼핑",
    lead: "Попросить вещь, спросить цену и ответить продавцу.",
    html: `
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="이거 주세요.">🔊</button><div><span class="ko">이거 주세요.</span><span class="ru">Дайте, пожалуйста, вот это.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="커피 주세요.">🔊</button><div><span class="ko">커피 주세요.</span><span class="ru">Кофе, пожалуйста.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="볼펜 주세요.">🔊</button><div><span class="ko">볼펜 주세요.</span><span class="ru">Шариковую ручку, пожалуйста.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="이거 얼마예요?">🔊</button><div><span class="ko">이거 얼마예요?</span><span class="ru">Сколько это стоит?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="만 원이에요.">🔊</button><div><span class="ko">만 원이에요.</span><span class="ru">Десять тысяч вон.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="여기 있어요.">🔊</button><div><span class="ko">여기 있어요.</span><span class="ru">Вот, пожалуйста. (протягивая)</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="이거 뭐예요?">🔊</button><div><span class="ko">이거 뭐예요?</span><span class="ru">Что это?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="그거는 사전이에요.">🔊</button><div><span class="ko">그거는 사전이에요.</span><span class="ru">Это словарь.</span></div></div>
      </div>
      <div class="kb-callout"><b>Модель урока:</b> <span class="ko">N 주세요</span> — «дайте N, пожалуйста». В живой речи можно услышать и <span class="ko">N을/를 주세요</span>. См. <a href="#/kb/grammar/g_juseyo">N 주세요</a>.</div>
      <p>Диалоги: <a href="#/listening/dialogues">Аудирование → Диалоги</a> («В магазине», «В кафе»).</p>
    `,
    links: [
      { label: "N 주세요", path: "grammar/g_juseyo" },
      { label: "Заказ еды", path: "phrases/cafe" }
    ]
  },

  "phrases/cafe": {
    eyebrow: "Фразы · кафе и еда",
    title: "Заказ еды и напитков",
    ko: "카페와 식당",
    lead: "Как сделать заказ, узнать цену и поблагодарить. Фразы из урока 6 и диалогов аудирования.",
    html: `
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="뭐 주세요?">🔊</button><div><span class="ko">뭐 주세요?</span><span class="ru">Что будете заказывать? / Что дадите?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="비빔밥 주세요.">🔊</button><div><span class="ko">비빔밥 주세요.</span><span class="ru">Пибимпап, пожалуйста.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="콜라 주세요.">🔊</button><div><span class="ko">콜라 주세요.</span><span class="ru">Колу, пожалуйста.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="얼마예요?">🔊</button><div><span class="ko">얼마예요?</span><span class="ru">Сколько стоит?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="삼천 원이에요.">🔊</button><div><span class="ko">삼천 원이에요.</span><span class="ru">Три тысячи вон.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="여기 있어요.">🔊</button><div><span class="ko">여기 있어요.</span><span class="ru">Вот, пожалуйста.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="감사합니다.">🔊</button><div><span class="ko">감사합니다.</span><span class="ru">Спасибо.</span></div></div>
      </div>
      <div class="kb-callout"><b>Блюда урока 6:</b> <span class="ko">갈비탕</span>, <span class="ko">김치찌개</span>, <span class="ko">냉면</span>, <span class="ko">불고기</span>, <span class="ko">비빔밥</span>, <span class="ko">피자</span>, <span class="ko">햄버거</span>. Словарь: <a href="#/kb/lexicon/food">Еда и напитки</a>.</div>
      <p>Слушать диалоги: <a href="#/listening/dialogues">Аудирование → Диалоги</a>.</p>
    `,
    links: [
      { label: "Еда и напитки", path: "lexicon/food" },
      { label: "Числа и цены", path: "numbers/big" }
    ]
  },

  "grammar/summary-particles": {
    eyebrow: "Грамматика · шпаргалка",
    title: "Все частицы",
    ko: "조사 한눈에 보기",
    lead: "Частицы присоединяются к существительным и показывают роль слова в предложении. Ниже — всё, что встретилось в уроках 1–5.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Частица</th><th>Значение</th><th>Пример</th><th>Статья</th></tr></thead>
        <tbody>
          <tr><td class="ko">은 / 는</td><td>тема; «что касается…»</td><td class="ko">저는 학생이에요.</td><td><a href="#/kb/grammar/g_eunneun">открыть</a></td></tr>
          <tr><td class="ko">이 / 가</td><td>подлежащее; кто/что</td><td class="ko">친구가 와요.</td><td><a href="#/kb/grammar/g_iga">открыть</a></td></tr>
          <tr><td class="ko">을 / 를</td><td>дополнение</td><td class="ko">책을 읽어요.</td><td><a href="#/kb/grammar/g_eul">открыть</a></td></tr>
          <tr><td class="ko">에</td><td>место, направление, время</td><td class="ko">학교에 가요. 세 시에.</td><td><a href="#/kb/grammar/g_egayo">открыть</a></td></tr>
          <tr><td class="ko">에서</td><td>где происходит действие; «из»</td><td class="ko">도서관에서 공부해요.</td><td><a href="#/kb/grammar/g_eseo">открыть</a></td></tr>
          <tr><td class="ko">하고 / 과/와</td><td>«и», «с» (с кем/чем)</td><td class="ko">친구하고 영화를 봤어요.</td><td><a href="#/kb/grammar/g_hago">открыть</a></td></tr>
          <tr><td class="ko">도</td><td>«тоже», «также»</td><td class="ko">저도 학생이에요.</td><td><a href="#/kb/grammar/g_do">открыть</a></td></tr>
          <tr><td class="ko">앞 / 뒤 / 옆 / 위 / 아래 / 안 / 밖</td><td>положение в пространстве (+ 에)</td><td class="ko">은행이 병원 옆에 있어요.</td><td><a href="#/kb/grammar/g_apdwi">открыть</a></td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>Подсказка:</b> 은/는 и 이/가 выбираются по наличию конечного согласного (받침): есть 받침 → 은, 이, 을, 과; нет → 는, 가, 를, 와. Частица 에 не меняется.</div>
      <p>Тренировать: <a href="#/trainer" data-action="start-session" data-mode="grammar">Грамматика</a>.</p>
    `,
    links: [
      { label: "Полная таблица предлогов и частиц (дополнение)", path: "grammar/prepositions" },
      { label: "에 и 에서: время, место, направление", path: "grammar/particles-e" },
      { label: "Сводные таблицы: окончания", path: "grammar/summary-endings" }
    ]
  },

  "grammar/summary-endings": {
    eyebrow: "Грамматика · шпаргалка",
    title: "Окончания глаголов",
    ko: "동사 어미 한눈에 보기",
    lead: "Вежливые формы настоящего, прошедшего времени, связка «и затем» и отрицание — по урокам 3 и 5.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Форма</th><th>Значение</th><th>Пример</th><th>Статья</th></tr></thead>
        <tbody>
          <tr><td class="ko">V-아요 / 어요</td><td>настоящее, вежливо-неофициально</td><td class="ko">학교에 가요. 밥을 먹어요.</td><td><a href="#/kb/grammar/g_ayo">открыть</a></td></tr>
          <tr><td class="ko">V-았 / 었어요</td><td>прошедшее время</td><td class="ko">친구를 만났어요. 공부했어요.</td><td><a href="#/kb/grammar/g_past">открыть</a></td></tr>
          <tr><td class="ko">V-고</td><td>«и затем», связка действий</td><td class="ko">영화 보고 쇼핑했어요.</td><td><a href="#/kb/grammar/g_go">открыть</a></td></tr>
          <tr><td class="ko">안 V / V-지 않아요</td><td>отрицание</td><td class="ko">안 가요. 먹지 않아요.</td><td><a href="#/kb/grammar/g_an">открыть</a></td></tr>
          <tr><td class="ko">N 주세요</td><td>просьба «дайте, пожалуйста»</td><td class="ko">커피 주세요.</td><td><a href="#/kb/grammar/g_juseyo">открыть</a></td></tr>
        </tbody>
      </table></div>
      <h2>Как выбрать 아요 или 어요</h2>
      <ul class="kb-list">
        <li>Последняя гласная основы <b>ㅏ, ㅗ</b> → <span class="ko">-아요</span>: 가다 → 가요, 보다 → 봐요.</li>
        <li>Остальные гласные → <span class="ko">-어요</span>: 먹다 → 먹어요, 읽다 → 읽어요.</li>
        <li>하다 → <span class="ko">해요</span>: 공부하다 → 공부해요.</li>
        <li>Прошедшее: <span class="ko">-았어요 / -었어요 / 했어요</span>: 만나다 → 만났어요, 먹다 → 먹었어요, 공부하다 → 공부했어요.</li>
        <li>Исключения и стяжения: <span class="ko">듣다 → 들어요</span>, <span class="ko">쓰다 → 써요</span>, <span class="ko">마시다 → 마셔요</span>, <span class="ko">기다리다 → 기다려요</span>, <span class="ko">바쁘다 → 바빠요</span>.</li>
      </ul>
      <div class="kb-callout"><b>Важно:</b> в форме настоящего времени глагол стоит в конце предложения; порядок: <b>кто (은/는) + что (을/를) + где (에서) + глагол</b>. Пример: <span class="ko">저는 도서관에서 책을 읽어요.</span></div>
      <p>Тренировать: <a href="#/trainer" data-action="start-session" data-mode="grammar">Грамматика</a>.</p>
    `,
    links: [
      { label: "Стили и времена: матрица", path: "grammar/compare-styles-tenses" },
      { label: "Сводные таблицы: частицы", path: "grammar/summary-particles" }
    ]
  },

  "lexicon/notebook": {
    eyebrow: "Лексика · словарь-тетрадь",
    title: "Словарь-тетрадь: 21 страница",
    ko: "나의 단어장",
    lead: "Ваша рукописная тетрадь «слово — перевод» лежит в «фото конспектов». Часть страниц уже распознана; слова постепенно переносятся в темы и получают отметку «из словарика».",
    html: `
      <div class="kb-callout"><b>Статус:</b> 21 страница; распознаны все 21 (314 записей, 262 уникальных): <code>docs/dictionary-1…5.json</code>. <b>142 новых слова</b> добавлены в темы и тренажёр с меткой «из словарика», 81 совпало с уже бывшими; 39 неразборчивых/ошибочных записей исключены, явные ошибки исправлены. В тетради смешанные темы: существительные, профессии, страны, еда, глаголы, прилагательные, семья, тело, досуг, быт.</div>
      <h2>Что уже видно</h2>
      <ul class="kb-list">
        <li><b>Страницы 88AAE948, 98D69DA1, 977FFECB</b> — смешанные: предметы, еда, глаголы, животные; много слов вне уроков 1–5.</li>
        <li><b>03998655, 04E961A1, 145178B3, 161D0FAC, 1A5A4610</b> — существительные, места, быт, еда, приёмы пищи.</li>
        <li>В тетради встречаются спорные пары: «살다 — смотреть», «뭘 — скоро», «아끼다 — дешёвый», «과리 — мужчина, парни». Их нужно сверить перед переносом в тренажёр.</li>
      </ul>
      <h2>Как устроено</h2>
      <p>Слова из тетради получили метку <b>★ из словарика</b> и доступны в тренажёре независимо от уроков; знакомые слова объединены с карточками 1A, незнакомые разложены по темам (семья, дом, животные, тело, досуг, прилагательные, служебные слова и др.). Озвучены все слова и примеры; в v0.8 для всех 134 новых слов дописаны примеры с переводом (в тетради их не было).</p>
      <p>Спорные пары и исправления: 살다 — жить, 뭘 — что, 작다 — маленький, 적다 — маленький/мало, 아끼다 — беречь, 쇼핑 — шопинг, 한국말 — корейский язык, 과학 — наука, 사귀다 — встречаться/дружить, 울다 — плакать; полный список — в <a href="#/kb/about/audit">аудите</a>.</p>
      <p>Подробности: <a href="#/kb/about/materials">Материалы и сверка</a> · <a href="#/kb/about/limits">Что дальше</a>.</p>
    `,
    links: [
      { label: "Еда и напитки", path: "lexicon/food" },
      { label: "Материалы и сверка", path: "about/materials" }
    ]
  },

  "course/u4-notes": {
    eyebrow: "Курс · урок 4 · конспект",
    title: "Урок 4 · Дополнительные предложения (828E582E)",
    ko: "추가 문장",
    lead: "Предложения 6–15 из упражнения к уроку 4 и заметки на полях. Все 10 — в тренажёре: слова — в темах «Семья», «Дом и быт», «Животные и природа», «Город и места», «Действия», задания — в грамматике и «Разминке».",
    html: `
      <div class="kb-callout"><b>Откуда:</b> фото <code>828E582E</code> (упражнение урока 4, стр. 108–125). Все 10 предложений (6–15) — ниже; в №6 «카페에» зачёркнуто и исправлено на «카페에서» (с глаголом нужно 에서).</div>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 카페에서 커피를 마셔요.">🔊</button><div><span class="ko">6. 저는 카페에서 커피를 마셔요.</span><span class="ru">Я пью кофе в кафе.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="친구가 회사에 있어요.">🔊</button><div><span class="ko">7. 친구가 회사에 있어요.</span><span class="ru">Друг в компании / на работе.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 학교에서 한국어를 공부해요.">🔊</button><div><span class="ko">8. 저는 학교에서 한국어를 공부해요.</span><span class="ru">Я в школе (университете) изучаю корейский.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="엄마는 부엌에 있어요.">🔊</button><div><span class="ko">9. 엄마는 부엌에 있어요.</span><span class="ru">Мама на кухне.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="아빠는 회사에서 일해요.">🔊</button><div><span class="ko">10. 아빠는 회사에서 일해요.</span><span class="ru">Папа работает в компании.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="학생들이 교실에서 공부해요.">🔊</button><div><span class="ko">11. 학생들이 교실에서 공부해요.</span><span class="ru">Студенты учатся в аудитории.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="고양이가 침대에 있어요.">🔊</button><div><span class="ko">12. 고양이가 침대에 있어요.</span><span class="ru">Кошка на кровати.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저는 도서관에서 책을 읽어요.">🔊</button><div><span class="ko">13. 저는 도서관에서 책을 읽어요.</span><span class="ru">Я читаю книгу в библиотеке.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="친구가 공원에 있어요.">🔊</button><div><span class="ko">14. 친구가 공원에 있어요.</span><span class="ru">Друг в парке.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="아이들이 공원에서 놀아요.">🔊</button><div><span class="ko">15. 아이들이 공원에서 놀아요.</span><span class="ru">Дети играют в парке.</span></div></div>
      </div>
      <h2>Заметки на полях</h2>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="학교 앞 정류장">🔊</button><div><span class="ko">학교 앞 정류장</span><span class="ru">остановка перед школой</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="무슨 일이 있어요?">🔊</button><div><span class="ko">무슨 일이 있어요?</span><span class="ru">Что случилось? / Что произошло?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="제주도에 살아요?">🔊</button><div><span class="ko">제주도에 살아요?</span><span class="ru">Вы живёте на острове Чеджу?</span></div></div>
      </div>
      <h2>Новые слова — теперь в темах</h2>
      <div class="kb-pills">
        <a class="kb-pill" href="#/kb/lexicon/family">👨‍👩‍👧 Семья: 가족, 엄마, 아빠</a>
        <a class="kb-pill" href="#/kb/lexicon/home">🏠 Дом: 부엌, 침대</a>
        <a class="kb-pill" href="#/kb/lexicon/animals">🐾 Животные: 고양이</a>
        <a class="kb-pill" href="#/kb/lexicon/places">🗺️ Места: 제주도, 정류장</a>
        <a class="kb-pill" href="#/kb/lexicon/actions">🏃 Действия: 놀다, 살다</a>
      </div>
      <div class="kb-callout"><b>Грамматика:</b> N에 있어요/없어요, N에서, N에 가요/와요. Потренировать: <a href="#/kb/grammar/g_ieisseo">N에 있어요</a>, <a href="#/kb/grammar/g_eseo">N에서</a>. В тренажёре это задания <code>ex_u4note_1…7</code>.</div>
    `,
    links: [
      { label: "Урок 4", path: "course/u4" },
      { label: "N에 있어요 / 없어요", path: "grammar/g_ieisseo" },
      { label: "N에서", path: "grammar/g_eseo" }
    ]
  },

  "course/u5-notes": {
    eyebrow: "Курс · урок 5 · конспект",
    title: "Урок 5 · Заметки: прошедшее время",
    ko: "과거 시제 노트",
    lead: "Формы прошедшего времени и рассказ о вчерашнем дне из конспектов CA918186 и 34B860BE. Слова и формы уже в приложении; правило — в статье V-았/었어요.",
    html: `
      <h2>Формы из CA918186</h2>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Словарная форма</th><th>Прошедшее</th><th>Перевод</th></tr></thead>
        <tbody>
          <tr><td class="ko">받다</td><td class="ko">받았어요</td><td>получать → получил</td></tr>
          <tr><td class="ko">공부하다</td><td class="ko">공부했어요</td><td>учиться → учился</td></tr>
          <tr><td class="ko">읽다</td><td class="ko">읽었어요</td><td>читать → читал</td></tr>
          <tr><td class="ko">마시다</td><td class="ko">마셨어요</td><td>пить → пил</td></tr>
          <tr><td class="ko">먹다</td><td class="ko">먹었어요</td><td>есть → ел</td></tr>
          <tr><td class="ko">기다리다</td><td class="ko">기다렸어요</td><td>ждать → ждал</td></tr>
          <tr><td class="ko">가르치다</td><td class="ko">가르쳤어요</td><td>учить, преподавать → преподавал</td></tr>
          <tr><td class="ko">예쁘다</td><td class="ko">예뻤어요</td><td>красивый → был красивым</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>В конспекте также встречаются</b> неразборчивые формы (похожие на 적다 / 밟다 / 뵙다) — они не включены, чтобы не учить сомнительное. В тренажёре: 받다, 기다리다, 가르치다, 예쁘다 — в темах «Действия» и «Прилагательные».</div>
      <h2>Рассказ о вчерашнем дне (34B860BE)</h2>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="어제는 일요일이었어요.">🔊</button><div><span class="ko">어제는 일요일이었어요.</span><span class="ru">Вчера было воскресенье.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="친구와 함께 공원에 갔어요.">🔊</button><div><span class="ko">친구와 함께 공원에 갔어요.</span><span class="ru">Вместе с другом ходил в парк.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="저녁에 친구와 같이 영화를 봤어요.">🔊</button><div><span class="ko">저녁에 친구와 같이 영화를 봤어요.</span><span class="ru">Вечером вместе с другом смотрел фильм.</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="재미있었어요.">🔊</button><div><span class="ko">재미있었어요.</span><span class="ru">Было весело / интересно.</span></div></div>
      </div>
      <h2>Заметки на полях</h2>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="가다">🔊</button><div><span class="ko">가다</span><span class="ru">идти, ехать</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="오다">🔊</button><div><span class="ko">오다</span><span class="ru">приходить; 왔다 — пришёл</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="같이">🔊</button><div><span class="ko">같이</span><span class="ru">вместе</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="약국">🔊</button><div><span class="ko">약국</span><span class="ru">аптека</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="드라마">🔊</button><div><span class="ko">드라마</span><span class="ru">дорама</span></div></div>
      </div>
      <h2>Что добавлено в приложение</h2>
      <ul class="kb-list">
        <li><b>Грамматика:</b> в V-았/었어요 добавлены 받다 → 받았어요, 기다리다 → 기다렸어요, 가르치다 → 가르쳤어요, 예쁘다 → 예뻤어요, 재미있다 → 재미있었어요, связка <span class="ko">이었어요/였어요</span> и <span class="ko">아니었어요</span>.</li>
        <li><b>Упражнения:</b> «어제는 일요일이었어요», «주말은 재미있었어요» — в грамматике и «Разминке».</li>
        <li><b>Слова:</b> 받다, 기다리다, 가르치다, 예쁘다, 재미있다, 드라마, 함께 — в темах.</li>
        <li><b>Цены:</b> 108, 120, 180, 190, 818, 808 — теперь и в аудировании (уровень «Числа 4»).</li>
      </ul>
    `,
    links: [
      { label: "V-았/었어요", path: "grammar/g_past" },
      { label: "Урок 5", path: "course/u5" },
      { label: "Числа: сотни и цены", path: "numbers/big" }
    ]
  },

  "about/extra-notes": {
    eyebrow: "О справочнике · дополнительные заметки",
    title: "Доп. заметки: праздники, даты, -고",
    ko: "추가 노트",
    lead: "Две страницы конспекта (52F95EC5 и 6B066BF0): праздники Кореи, 10 дат с корейским чтением, фразы и заметка про -고. В программу 1A они не входили; теперь доступны как дополнительный материал.",
    html: `
      <div class="kb-callout"><b>Важно:</b> в прошлом аудите эти две страницы были описаны неверно («времена года, 고양이, способность»). При внимательном чтении выяснилось: 52F95EC5 — праздники и заметка о придыхании/слогах, 6B066BF0 — даты, фразы и -고. Ссылки на страницы на самих фото ведут на стр. 135–136 и 142–146, то есть это <b>дополнительные заметки внутри границы 146</b>, а не урок 7. «고양이» — из 828E582E, «더워요/추워요» — из словаря 88AAE948.</div>
      <h2>Праздники Кореи (52F95EC5)</h2>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Дата</th><th>Корейский</th><th>Перевод</th></tr></thead>
        <tbody>
          <tr><td>15 мая</td><td class="ko">스승의 날</td><td>День учителя</td></tr>
          <tr><td>1 июня</td><td class="ko">의병의 날</td><td>День армии справедливости (Ыйбён)</td></tr>
          <tr><td>17 июля</td><td class="ko">제헌절</td><td>День Конституции</td></tr>
          <tr><td>15 августа</td><td class="ko">광복절</td><td>День освобождения</td></tr>
        </tbody>
      </table></div>
      <p class="kb-note">В конспекте у 06.01 русская подпись сокращённая и странная («День прин. Справ-а»); корейское название — 의병의 날. Все четыре слова добавлены в тему <a href="#/kb/lexicon/holidays">«Праздники и памятные даты»</a> и в тренажёр.</p>
      <h2>Придыхание и слоги (52F95EC5)</h2>
      <div class="kb-callout"><b>Заметка:</b> «가 · 카 · 깡(?) — придыхание»; треугольник-схема «꿈 / 지게 / 배» с подписью «Судно» и русскими пометками «широкие слоги», «как лодку». Часть пометок неразборчива; это мнемоника к придыхательным/напряжённым согласным, а не отдельное правило. См. <a href="#/kb/hangul/reading/r_aspiration">придыхание</a> и <a href="#/kb/hangul/reading/r_tense">напряжённые согласные</a>.</div>
      <p>Слова со страницы: <span class="ko">꿈</span> — мечта, <span class="ko">거의</span> — почти, <span class="ko">그럼요</span> — конечно, <span class="ko">식초</span> — уксус (в тетради «식(초밥)»), <span class="ko">유럽</span> — Европа, <span class="ko">배</span> — лодка/судно. <span class="ko">서아 / 동아</span> — неразборчивые сокращения, не включены; <span class="ko">지게</span> — переносная рама, не включена в тренажёр.</p>
      <h2>Даты и фразы (6B066BF0)</h2>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Дата</th><th>Корейское чтение</th><th>Дата</th><th>Корейское чтение</th></tr></thead>
        <tbody>
          <tr><td>11 апреля</td><td class="ko">사월 십일일</td><td>23 июня</td><td class="ko">유월 이십삼일</td></tr>
          <tr><td>15 января</td><td class="ko">일월 십오일</td><td>8 марта</td><td class="ko">삼월 팔일</td></tr>
          <tr><td>16 декабря</td><td class="ko">십이월 십육일</td><td>4 марта</td><td class="ko">삼월 사일</td></tr>
          <tr><td>13 февраля</td><td class="ko">이월 십삼일</td><td>11 ноября</td><td class="ko">십일월 십일일</td></tr>
          <tr><td>4 октября</td><td class="ko">시월 사일</td><td>19 сентября</td><td class="ko">구월 십구일</td></tr>
        </tbody>
      </table></div>
      <p class="kb-note">Верхняя строка (04.11) обрезана краем фото; чтение восстановлено по образцу, уверенность средняя. Рядом с 03.08 — пометка «(Школьный)», смысл неясен.</p>
      <div class="kb-examples">
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="사실은">🔊</button><div><span class="ko">사실은</span><span class="ru">по правде говоря; на самом деле</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="어서 오세요!">🔊</button><div><span class="ko">어서 오세요!</span><span class="ru">Добро пожаловать!</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="그래요?">🔊</button><div><span class="ko">그래요?</span><span class="ru">Вот как? / Правда?</span></div></div>
        <div class="kb-example"><button type="button" class="kb-say" data-action="woori-speak" data-speak="그럼 같이 가요.">🔊</button><div><span class="ko">그럼 같이 가요.</span><span class="ru">Тогда пойдём вместе.</span></div></div>
      </div>
      <h2>-고: связь и противопоставление</h2>
      <p>В заметке: <b>-고</b> — «1) для связи двух действий; 2) для противопоставления». Первое значение уже в правиле <a href="#/kb/grammar/g_go">V-고</a>; второе — «…, а …»: <span class="ko">… 기를 닦고 …는 안 닦아요</span> — пример в конспекте читается неуверенно (первое слово похоже на «대…은»), поэтому в тренажёр не добавлен; смысл противопоставления понятен.</p>
      <div class="kb-callout"><b>Что добавлено в приложение:</b> 13 слов (4 праздника, 꿈, 거의, 그럼요, 식초, 유럽, 사실은, 어서 오세요, 그래요, 그럼) — в темы и тренажёр с меткой «доп. заметки»; статья и даты — здесь. В программу 7 блоков эти страницы не входят.</div>
    `,
    links: [
      { label: "Праздники и даты", path: "lexicon/holidays" },
      { label: "V-고", path: "grammar/g_go" },
      { label: "Аудит конспектов", path: "about/audit" }
    ]
  },

  "about/audit": {
    eyebrow: "О справочнике",
    title: "Аудит конспектов: что учтено",
    ko: "자료 점검",
    lead: "Итоговая сверка на 19.12.2026: уроки 1–5, словарь-тетрадь (все 21 страница) и дополнительные заметки разобраны; ниже — что где и что осталось.",
    html: `
      <div class="kb-stat-row">
        <div class="kb-stat"><b>60</b><span>уникальных страниц</span></div>
        <div class="kb-stat"><b>7</b><span>блоков курса</span></div>
        <div class="kb-stat"><b>21</b><span>страница словаря</span></div>
        <div class="kb-stat"><b>356</b><span>слов в приложении</span></div>
        <div class="kb-stat"><b>13</b><span>доп. слов из заметок</span></div>
      </div>
      <h2>Уроки и словарь: статус</h2>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Блок</th><th>Фото</th><th>В приложении</th><th>Статус</th></tr></thead>
        <tbody>
          <tr><td><b>Хангыль и чтение</b></td><td>4525–4535</td><td>алфавит, слоги, 9 правил чтения, 8 слов</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 1. Знакомство</b></td><td>4533–4541</td><td>7 правил, 41 слово, 16 упражнений</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 2. Предметы</b></td><td>4542–4546</td><td>5 правил, 30 слов, 12 упражнений</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 3. Действия</b></td><td>4547–4554</td><td>4 правила, 28 слов, 10 упражнений</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 4. Где это?</b></td><td>4555–4556 + 828E582E</td><td>4 правила, 31 слово, 16 упражнений; все 10 предложений 828E582E, заметки, 10 новых слов</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 5. Прошлое</b></td><td>3D5DF8B0, CA918186, 34B860BE</td><td>4 правила (V-았/었어요 + 이었어요/였어요, даты, N에, V-고), 38 слов, 13 упражнений</td><td>✅ полностью</td></tr>
          <tr><td><b>Урок 6. Еда и числа</b></td><td>F4F5E1C1</td><td>25 слов, числа и цены в KB и аудировании; урок выключен</td><td>⚠️ частично (стр. 144–146)</td></tr>
          <tr><td><b>Словарь-тетрадь</b></td><td>21 страница</td><td>распознаны все 21: 314 записей, 262 уникальных; 142 новых слова + 81 совпадение; 39 исключено; аудио, темы, метка «из словарика»</td><td>✅ перенесён</td></tr>
          <tr><td><b>Доп. заметки</b></td><td>52F95EC5, 6B066BF0</td><td>праздники (4), даты (10), фразы (5), -고, придыхание; 13 слов в темах</td><td>✅ учтено как доп. материал</td></tr>
        </tbody>
      </table></div>

      <h2>Урок 4 и 5: что закрыто</h2>
      <ul class="kb-list">
        <li><b>828E582E:</b> добавлены все 10 предложений (6–15), в т. ч. №6 «저는 카페에서 커피를 마셔요» (в конспекте «카페에» зачёркнуто и исправлено на «카페에서»), слова 가족, 엄마, 아빠, 부엌, 고양이, 침대, 놀다, 제주도, 정류장, 살다; 7 упражнений; заметки «학교 앞 정류장», «무슨 일이 있어요?», «제주도에 살아요?» — в статье «Урок 4 · Дополнительные предложения (828E582E)».</li>
        <li><b>Урок 5:</b> добавлены 받다 → 받았어요, 기다리다 → 기다렸어요, 가르치다 → 가르쳤어요, 예쁘다 → 예뻤어요, 재미있다 → 재미있었어요, связка <span class="ko">이었어요/였어요</span> и <span class="ko">아니었어요</span>, слова 드라마, 함께; 2 упражнения; числа 180/190/818/808 добавлены в аудирование (уровень «Числа 4», теперь 12 заданий). Статья: «Урок 5 · Заметки: прошедшее время».</li>
      </ul>

      <h2>Словарь-тетрадь: 21/21</h2>
      <ul class="kb-list">
        <li><b>Распознано всё:</b> 21 страница, 314 записей, 262 уникальных написания. <b>142 новых слова</b> добавлены в темы и тренажёр (метка «из словарика»), <b>81</b> совпало с уже бывшими словами — они тоже получили метку. Все слова озвучены; в v0.8 примеры с переводом дописаны для всех 134 новых слов (в тетради их не было).</li>
        <li><b>Исключено 39 записей:</b> неразборчивые и ошибочные пары вроде «낭 — салат», «젖본차 — повидло», «과리 — мужчина», «탤 —…», «직 — избить», «신붕 — учеб. заведение», «갓 = 개 = 게», «꽤주», «거자», «맥 — зёрнышки», «갑 — шес», «하치 — бутылка», «오자 — вода», «뺨?», «대블릿 — пианист», «콧볼 — ноздря»; служебные фразы «여기 있어요», «주세요» (уже есть в грамматике/фразах) и др.</li>
        <li><b>Исправлены явные ошибки тетради:</b> 살다 — жить (не «смотреть»), 뭘 — что (не «скоро»), 작다 — маленький, 적다 — маленький/мало, 아끼다 — беречь/экономить (не «дешёвый»), 쇼핑 — шопинг, 정리하다 — убирать, 한국말 — корейский язык, 회사 — компания, 식사 — еда, 과학 — наука, 사귀다 — встречаться/дружить, 울다 — плакать, 샤워하다 — принимать душ, 편지 — письмо, 소개 — знакомство, 돼지 — свинья, 목소리 — голос, 한문 — ханмун, 지하철 — метро, 짜장 — чаджан, 내 — мой, 해 — солнце, 고대 — древность; 실어요 → 싫다, 알아요 → 알다, 좋아요 → 좋다.</li>
        <li><b>Темы:</b> добавлены 8 новых тем (семья, дом и быт, животные и природа, тело, досуг, прилагательные, служебные слова, праздники) — всего 15 тем; 356 слов.</li>
      </ul>

      <h2>Дополнительные заметки (52F95EC5, 6B066BF0)</h2>
      <ul class="kb-list">
        <li>Это <b>не</b> «времена года / 고양이 / способность», как было ошибочно указано в прошлом аудите. 52F95EC5 — 4 праздника (스승의 날, 의병의 날, 제헌절, 광복절) и заметка о придыхании/слогах; 6B066BF0 — 10 дат, фразы (사실은, 어서 오세요, 그래요, 그럼) и -고 (связь/противопоставление). Ссылки на фото ведут на стр. 135–136 и 142–146 — это доп. заметки внутри границы 146.</li>
        <li>13 слов добавлены в темы (праздники, 꿈, 거의, 그럼요, 식초, 유럽, фразы) и в тренажёр с меткой «доп. заметки»; статья — «Доп. заметки: праздники, даты, -고». Неясные строки (пример -고, «서아/동아», «Л — ера», пометки возле схемы) не включены и описаны в статье.</li>
      </ul>

      <div class="kb-callout"><b>Осталось:</b> урок 6 — только начало (стр. 144–146; грамматика после 146 не входит); будущее время отложено; синхронизация Mac ↔ iPhone не выбрана; тема Stray Kids не переносилась; старый Woori — архив, данные не переносим. Аудио — TTS Yuna, не записи учебника.</div>
    `,
    links: [
      { label: "Доп. заметки", path: "about/extra-notes" },
      { label: "Материалы и сверка", path: "about/materials" },
      { label: "Что дальше", path: "about/limits" }
    ]
  },

  "about/how": {
    eyebrow: "О справочнике",
    title: "Как пользоваться",
    ko: "사용 안내",
    lead: "Woori · 우리 — учебник, справочник, тренажёр и аудирование по «서울대 한국어 1A» в одном приложении.",
    html: `
      <div class="kb-steps">
        <div class="kb-step"><span>1</span><div><b>Смотрите дерево слева</b><p>Слева — все темы: курс по урокам, хангыль, грамматика, лексика, числа, фразы. Нажмите тему — справа откроется статья. На телефоне дерево открывается кнопкой «Темы».</p></div></div>
        <div class="kb-step"><span>2</span><div><b>Читайте и слушайте</b><p>В статьях — правила, примеры с озвучкой, таблицы и подсказки. Кнопки «Тренировать» запускают нужный режим тренажёра или аудирования.</p></div></div>
        <div class="kb-step"><span>3</span><div><b>Тренируйтесь и возвращайтесь</b><p>Тренажёр и аудирование дают HP и открывают наставников BTS. Ошибки и повторения — в разделе «Прогресс».</p></div></div>
      </div>
      <h2>Разделы приложения</h2>
      <ul class="kb-list">
        <li><b>Главная</b> — приветствие BTS, наставник/HP, показатели дня и быстрый старт.</li>
        <li><b>Тренажёр</b> — тренировка дня, <b>разминка</b> (по одному заданию на каждое пройденное правило грамматики), слова, грамматика, чтение, письмо, мини-тест и работа над ошибками.</li>
        <li><b>Справочник</b> — эта база знаний: дерево и статьи.</li>
        <li><b>Аудирование</b> — слова, фразы, отдельный раздел чисел и короткие диалоги (18 уровней).</li>
        <li><b>Награды</b> — наставники BTS, HP, достижения и галерея.</li>
        <li><b>Прогресс</b> — активность, освоение, ошибки, экспорт/импорт и настройки.</li>
      </ul>
      <div class="kb-callout"><b>Границы:</b> учебник «서울대 한국어 1A» до стр. 146; уроки 1–5 сверены с конспектами; урок 6 — только начало (стр. 144–146). Грамматика после стр. 146 в программу не входит.</div>
      <p>Дальше: <a href="#/kb/about/sources">Источники и границы</a> · <a href="#/kb/course">Курс по урокам</a>.</p>
    `,
    links: [
      { label: "Источники и границы", path: "about/sources" },
      { label: "Курс по урокам", path: "course" }
    ]
  },

  "about/sources": {
    eyebrow: "О справочнике",
    title: "Источники и границы",
    ko: "출처와 범위",
    lead: "Что именно использовано и где заканчивается программа.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Блок</th><th>Конспект</th><th>Учебник</th><th>Статус</th></tr></thead>
        <tbody>
          <tr><td><b>Хангыль и чтение</b></td><td>фото 4525–4535</td><td>стр. 24–51</td><td>сверено</td></tr>
          <tr><td><b>Урок 1. Знакомство</b></td><td>фото 4533–4541</td><td>стр. 52–69</td><td>сверено</td></tr>
          <tr><td><b>Урок 2. Предметы</b></td><td>фото 4542–4546</td><td>стр. 70–89</td><td>сверено</td></tr>
          <tr><td><b>Урок 3. Действия</b></td><td>фото 4547–4554</td><td>стр. 90–107</td><td>сверено</td></tr>
          <tr><td><b>Урок 4. Где это?</b></td><td>фото 4555–4556, 828E582E</td><td>стр. 108–125</td><td>сверено; 828E582E — полностью</td></tr>
          <tr><td><b>Урок 5. Прошлое</b></td><td>фото 3D5DF8B0, CA918186, 34B860BE</td><td>стр. 126–143</td><td>сверено; слова и формы добавлены</td></tr>
          <tr><td><b>Урок 6. Еда и деньги</b></td><td>числа: F4F5E1C1; цены в 34B860BE</td><td>стр. 144–146</td><td>частично; в тренажёре выключен</td></tr>
          <tr><td><b>Словарь-тетрадь</b></td><td>21 страница; распознаны все 21 (314 записей)</td><td>—</td><td>перенесён: 142 новых слова + 81 совпадение</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b>Граница — стр. 146.</b> В программе: хангыль и чтение + уроки 1–5 + начало урока 6 (еда, числа, деньги). Грамматика урока 6 и уроки 7–8 не входят. Доп. заметки 52F95EC5 и 6B066BF0 (праздники, даты, фразы, -고) добавлены отдельно — это не урок 7; в 7 блоков курса они не входят.</div>
      <p>Подробная карта фото, дублей и словаря — в <a href="#/kb/about/materials">Материалах и сверке</a>.</p>
    `,
    links: [
      { label: "Материалы и сверка", path: "about/materials" },
      { label: "Что дальше", path: "about/limits" }
    ]
  },

  "about/materials": {
    eyebrow: "О справочнике",
    title: "Материалы и сверка",
    ko: "자료와 대조",
    lead: "Фото конспектов, дубли, заглушки и словарь: что где лежит и что уже использовано.",
    html: `
      <div class="kb-stat-row">
        <div class="kb-stat"><b>92</b><span>читаемых фото</span></div>
        <div class="kb-stat"><b>60</b><span>уникальных страниц</span></div>
        <div class="kb-stat"><b>32</b><span>дубля новых фото</span></div>
        <div class="kb-stat"><b>28</b><span>заглушек</span></div>
        <div class="kb-stat"><b>21</b><span>страница словаря</span></div>
      </div>
      <h2>Что где</h2>
      <ul class="kb-list">
        <li><b>Фото:</b> 32 старых <code>IMG_4525–IMG_4556</code> + 60 новых UUID-файлов; 32 новых — точные дубли, 28 — уникальные страницы.</li>
        <li><b>Заглушки:</b> 28 файлов <code>Изображение HEIF-4298-…-32…59.heic</code> по 135 байт; новые фото уже закрыли урок 5 и числа урока 6, заглушки можно удалить.</li>
        <li><b>Уникальные новые страницы:</b> урок 4 (828E582E), урок 5 (3D5DF8B0, CA918186, 34B860BE), числа урока 6 (F4F5E1C1), словарь (21 страница), доп. заметки (52F95EC5, 6B066BF0).</li>
        <li><b>Словарь:</b> 21 страница, распознаны все; 314 записей, 262 уникальных, 142 новых слова + 81 совпадение, 39 исключено. См. <a href="#/kb/lexicon/notebook">Словарь-тетрадь</a> и <a href="#/kb/about/audit">аудит</a>.</li>
      </ul>
      <p>Полная карта — в <code>docs/materials-map.md</code>; там же таблица дублей. OCR/распознавание картинок и Gemini не используются — словарь переносится вручную по распознанным страницам.</p>
    `,
    links: [
      { label: "Словарь-тетрадь", path: "lexicon/notebook" },
      { label: "Источники и границы", path: "about/sources" }
    ]
  },

  "about/limits": {
    eyebrow: "О справочнике",
    title: "Что дальше и ограничения",
    ko: "앞으로",
    lead: "Честный список того, что ещё не готово или работает не идеально.",
    html: `
      <ul class="kb-list">
        <li><b>Урок 6:</b> числа и цены подтверждены конспектом; еда/деньги — по учебнику стр. 144–146 (25 слов). Грамматика после стр. 146 не включена; урок 6 выключен по умолчанию — включите в курсе, если хотите его тренировать.</li>
        <li><b>Словарь-тетрадь:</b> распознаны все 21 страница; 39 неразборчивых/ошибочных записей исключены, явные ошибки исправлены (см. «Аудит конспектов»). В v0.8 для всех 134 новых слов дописаны примеры с переводом и озвучкой; у каждого слова в программе теперь есть пример.</li>
        <li><b>Объём практики (v0.8):</b> 25 правил и 176 упражнений по грамматике (включая 20 на сборку, 10 на переписывание и 23 на выбор по контексту/значению), 72 примера чтения, 7 форматов вопросов по словам, 366 слов (29 в «Служебных словах и вопросах»), 138 заданий аудирования, 1 260 аудиофайлов. Типы вопросов, упражнения, примеры, диалоги и варианты ответов перемешиваются; последний показанный вариант не повторяется подряд.</li>
        <li><b>Стили, времена и одинаковые формы (v0.8):</b> официально-вежливое настоящее (<span class="ko">-습니다/-ㅂ니다</span>) и прошедшее (<span class="ko">-았/었습니다</span>, <span class="ko">이었습니다/였습니다</span>, формальное отрицание) добавлены как расширение; матрица «Стили и времена», сравнения <span class="ko">에/에서</span> и других омоформ; ссылка на статью справочника — в каждом задании; перевод примера — в каждом пояснении.</li>
        <li><b>Доп. заметки (52F95EC5, 6B066BF0):</b> включены как дополнительный материал; часть строк неразборчива (пример -고, «서아/동아», пометки возле схемы) — они не добавлены.</li>
        <li><b>Аудио:</b> TTS (Yuna), не записи учебника; в диалогах два «голоса» — один TTS с разной высотой тона; BTS-фразы и приветствие — системный Web Speech.</li>
        <li><b>Аудирование:</b> 18 уровней, 8 диалогов, 138 заданий; ошибки слуха не попадают в SRS/банк ошибок.</li>
        <li><b>Синхронизация Mac ↔ iPhone:</b> пока экспорт/импорт JSON; общего облака нет.</li>
        <li><b>Старый Woori:</b> остаётся по старому адресу <a href="https://kupavochka-crypto.github.io/korean-srs/" target="_blank" rel="noopener">kupavochka-crypto.github.io/korean-srs</a>. BTS-портреты, GIF, цитаты, фразы, наставники и достижения перенесены как оформление и контент; старые слова, XP и прогресс <b>не переносятся</b> — новый прогресс начинается с нуля.</li>
        <li><b>Тема Stray Kids</b> не переносилась; старые SM-2-карточки и OCR/Gemini не используются.</li>
      </ul>
      <div class="kb-callout"><b>Следующие шаги:</b> синхронизация Mac ↔ iPhone → будущее время (после согласования) → больше диалогов/реальные голоса, экранная корейская раскладка, TOPIK-режим, лексические омонимы.</div>
    `,
    links: [
      { label: "Аудит конспектов", path: "about/audit" },
      { label: "Материалы и сверка", path: "about/materials" }
    ]
  },

  "grammar/compare-styles-tenses": {
    eyebrow: "Грамматика · сравнение",
    title: "Стили и времена: матрица",
    ko: "말투와 시제",
    lead: "Одна и та же грамматика в официально-вежливом и вежливом стиле, в настоящем и прошедшем времени. Будущее зарезервировано на будущее — формы показаны только для ориентира.",
    html: `
      <div class="kb-callout"><b>Как пользоваться:</b> выберите строку по смыслу («я студент», «я был студентом», «я не студент»…) и столбец по ситуации: <b>официально-вежливый</b> — преподаватель, начальник, объявление, документ; <b>вежливый</b> (вежливо-неофициальный) — повседневное общение, незнакомые люди, друзья. В одной реплике держитесь одного стиля.</div>
      <h3>Связка N: «это N / является N»</h3>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Смысл</th><th>Официально-вежливый</th><th>Вежливый</th><th>Правило</th></tr></thead>
        <tbody>
          <tr><td>Сейчас: «Я студент»</td><td><span class="ko">저는 학생입니다.</span><span class="kb-table__ru">Я студент.</span></td><td><span class="ko">저는 학생이에요.</span><span class="kb-table__ru">Я студент.</span></td><td><a href="#/kb/grammar/g_imnida">입니다</a> · <a href="#/kb/grammar/g_ieyo">이에요</a></td></tr>
          <tr><td>Вчера: «Я был студентом»</td><td><span class="ko">저는 학생이었습니다.</span><span class="kb-table__ru">Я был студентом.</span></td><td><span class="ko">저는 학생이었어요.</span><span class="kb-table__ru">Я был студентом.</span></td><td><a href="#/kb/grammar/g_past">прошедшее</a></td></tr>
          <tr><td>Отрицание: «Я не студент»</td><td><span class="ko">저는 학생이 아닙니다.</span><span class="kb-table__ru">Я не студент.</span></td><td><span class="ko">저는 학생이 아니에요.</span><span class="kb-table__ru">Я не студент.</span></td><td><a href="#/kb/grammar/g_anida">아니에요/아닙니다</a></td></tr>
          <tr><td>Отрицание в прошлом: «Я не был студентом»</td><td><span class="ko">저는 학생이 아니었습니다.</span><span class="kb-table__ru">Я не был студентом.</span></td><td><span class="ko">저는 학생이 아니었어요.</span><span class="kb-table__ru">Я не был студентом.</span></td><td><a href="#/kb/grammar/g_anida">아니었어요/아니었습니다</a></td></tr>
          <tr><td>Будущее: «Я буду студентом»</td><td><span class="ko">저는 학생일 겁니다.</span><span class="kb-table__ru">Я буду студентом (наверное).</span> <em>позже</em></td><td><span class="ko">저는 학생일 거예요.</span><span class="kb-table__ru">Я буду студентом (наверное).</span> <em>позже</em></td><td>будущее — позже</td></tr>
        </tbody>
      </table></div>
      <h3>Глаголы и прилагательные: «иду», «ходил», «не иду»</h3>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Смысл</th><th>Официально-вежливый</th><th>Вежливый</th><th>Правило</th></tr></thead>
        <tbody>
          <tr><td>Сейчас: «Иду в школу»</td><td><span class="ko">학교에 갑니다.</span><span class="kb-table__ru">Я иду в школу.</span></td><td><span class="ko">학교에 가요.</span><span class="kb-table__ru">Я иду в школу.</span></td><td><a href="#/kb/grammar/g_formal_present">-습니다/-ㅂ니다</a> · <a href="#/kb/grammar/g_ayo">-아요/어요</a></td></tr>
          <tr><td>Вчера: «Ходил в школу»</td><td><span class="ko">학교에 갔습니다.</span><span class="kb-table__ru">Я ходил в школу.</span></td><td><span class="ko">학교에 갔어요.</span><span class="kb-table__ru">Я ходил в школу.</span></td><td><a href="#/kb/grammar/g_past">-았/었습니다 · -았/었어요</a></td></tr>
          <tr><td>Отрицание: «Не хожу в школу»</td><td><span class="ko">학교에 가지 않습니다.</span><span class="kb-table__ru">Я не хожу в школу.</span></td><td><span class="ko">학교에 가지 않아요.</span><span class="kb-table__ru">Я не хожу в школу.</span></td><td><a href="#/kb/grammar/g_an">-지 않습니다 / -지 않아요</a></td></tr>
          <tr><td>Отрицание в прошлом: «Не ходил в школу»</td><td><span class="ko">학교에 가지 않았습니다.</span><span class="kb-table__ru">Я не ходил в школу.</span></td><td><span class="ko">학교에 가지 않았어요.</span><span class="kb-table__ru">Я не ходил в школу.</span></td><td><a href="#/kb/grammar/g_an">прошедшее отрицание</a></td></tr>
          <tr><td>Будущее: «Пойду в школу»</td><td><span class="ko">학교에 갈 겁니다.</span><span class="kb-table__ru">Я пойду в школу.</span> <em>позже</em></td><td><span class="ko">학교에 갈 거예요.</span><span class="kb-table__ru">Я пойду в школу.</span> <em>позже</em></td><td>будущее — позже</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout kb-callout--warm"><b> Вопросы:</b> официально — <span class="ko">갑니까?</span> / <span class="ko">갔습니까?</span> / <span class="ko">학생입니까?</span> / <span class="ko">학생이었습니까?</span>; вежливо — та же форма с вопросительной интонацией: <span class="ko">가요?</span> / <span class="ko">갔어요?</span> / <span class="ko">학생이에요?</span> / <span class="ko">학생이었어요?</span>.</div>
      <div class="kb-callout"><b> Будущее — позже:</b> в текущем курсе 1A будущего ещё нет; в таблице оставлены только ориентиры. Когда дойдём, разведём <span class="ko">-(으)ㄹ 거예요 / -(으)ㄹ 겁니다</span> (план/предположение), <span class="ko">-겠어요 / -겠습니다</span> (намерение/предположение) и <span class="ko">-을게요</span> (обещание) в отдельном правиле — это не «одно и то же будущее».</div>
      <div class="kb-callout"><b> Не смешивайте стили:</b> <span class="ko">저는 학생입니다</span> или <span class="ko">저는 학생이에요</span> — но не «저는 학생입니다이에요». В одном предложении/реплике держитесь выбранного стиля.</div>
      <p class="kb-muted">Потренировать переключение: «Грамматика» → задания «Перепишите официально / вежливо», «Вы говорите с преподавателем…», «Вчера…». Сравнение одинаковых форм — в статье <a href="#/kb/grammar/homographs">«Одинаковая форма — разные значения»</a>.</p>
    `,
    links: [
      { label: "Стили речи (обзор)", path: "grammar/g_speech" },
      { label: "Официальное настоящее", path: "grammar/g_formal_present" },
      { label: "Прошедшее время", path: "grammar/g_past" },
      { label: "Отрицание", path: "grammar/g_an" },
      { label: "Одинаковая форма — разные значения", path: "grammar/homographs" }
    ]
  },

  "grammar/homographs": {
    eyebrow: "Грамматика · контекст",
    title: "Одинаковая форма — разные значения",
    ko: "같은 모양, 다른 뜻",
    lead: "Частицы и окончания, которые пишутся одинаково, но в контексте значат разное. Смотрите не на форму, а на глагол, время и соседние слова.",
    html: `
      <div class="kb-callout"><b> Главное правило:</b> сначала определите функцию по контексту (какой глагол, время, количество), потом выбирайте форму. Одинаковая запись не значит одинаковый смысл.</div>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Форма</th><th>Значения</th><th>Примеры → перевод</th><th>Где разобрано</th></tr></thead>
        <tbody>
          <tr><td><b class="ko">에</b></td><td>время / направление / место / положение</td><td><span class="ko">세 시에 만나요.</span> → «Встретимся в три часа.»<br><span class="ko">학교에 가요.</span> → «Иду в школу.»<br><span class="ko">학교에 있어요.</span> → «Я в школе.»<br><span class="ko">은행 앞에 있어요.</span> → «(Находится) перед банком.»</td><td><a href="#/kb/grammar/particles-e">에 и 에서</a></td></tr>
          <tr><td><b class="ko">에서</b></td><td>место действия / «из, от» (позже)</td><td><span class="ko">도서관에서 공부해요.</span> → «Учусь в библиотеке.»<br><span class="ko">부산에서 왔어요.</span> → «Я приехал из Пусана.»</td><td><a href="#/kb/grammar/particles-e">에 и 에서</a></td></tr>
          <tr><td><b class="ko">하고</b></td><td>«и» (перечисление) / «с» (совместность)</td><td><span class="ko">지우개하고 연필 주세요.</span> → «Дайте ластик и карандаш.»<br><span class="ko">친구하고 영화를 봐요.</span> → «Смотрю фильм с другом.»</td><td><a href="#/kb/grammar/g_hago">N하고 / 과/와</a></td></tr>
          <tr><td><b class="ko">과 / 와</b></td><td>«и» / «с» (официальнее)</td><td><span class="ko">학생과 선생님</span> → «студент и преподаватель»<br><span class="ko">친구와 영화를 봐요.</span> → «Смотрю фильм с другом.»</td><td><a href="#/kb/grammar/g_hago">N하고 / 과/와</a></td></tr>
          <tr><td><b class="ko">-고</b></td><td>«и затем» (связка действий); позже: <span class="ko">-고 싶어요</span> (хотеть), <span class="ko">-고 있어요</span> (процесс)</td><td><span class="ko">밥을 먹고 커피를 마셔요.</span> → «Ем рис и пью кофе.»</td><td><a href="#/kb/grammar/g_go">V-고</a></td></tr>
          <tr><td><b class="ko">도</b></td><td>«тоже»; позже: «даже»</td><td><span class="ko">저도 학생이에요.</span> → «Я тоже студент.»<br><span class="ko">하나도 없어요.</span> → «Совсем ничего нет.» (позже)</td><td><a href="#/kb/grammar/g_do">N도</a></td></tr>
          <tr><td><b class="ko">만</b></td><td>«только» / «всего (о количестве)»; омоним <span class="ko">만</span> = 10 000 (в числах)</td><td><span class="ko">물만 마셔요.</span> → «Пью только воду.»<br><span class="ko">한 시간만 기다려요.</span> → «Подожду всего час.»<br><span class="ko">만 원</span> → «10 000 вон»</td><td>позже; <a href="#/kb/numbers/big">числа</a></td></tr>
          <tr><td><b class="ko">은 / 는</b></td><td>тема / контраст</td><td><span class="ko">저는 학생이에요.</span> → «Я студент.»<br><span class="ko">저는 학생이에요. 친구는 의사예요.</span> → «Я студент. А друг — врач.»</td><td><a href="#/kb/grammar/g_eunneun">은 / 는</a></td></tr>
          <tr><td><b class="ko">이 / 가</b></td><td>подлежащее / частица в отрицании и наличии</td><td><span class="ko">친구가 와요.</span> → «Друг приходит.»<br><span class="ko">친구가 아니에요.</span> → «Это не друг.»<br><span class="ko">친구가 있어요.</span> → «Есть друг.»</td><td><a href="#/kb/grammar/g_iga">이 / 가</a></td></tr>
          <tr><td><b class="ko">-아요 / 어요</b></td><td>настоящее / вопрос (та же форма + интонация)</td><td><span class="ko">학교에 가요.</span> → «Иду в школу.»<br><span class="ko">학교에 가요?</span> → «Вы идёте в школу?»</td><td><a href="#/kb/grammar/g_ayo">V-아요 / 어요</a></td></tr>
          <tr><td><b class="ko">-았 / 었어요</b></td><td>прошедшее событие / состояние-результат</td><td><span class="ko">어제 학교에 갔어요.</span> → «Вчера ходил в школу.»<br><span class="ko">결혼했어요.</span> → «Я женат / замужем.»<br><span class="ko">알았어요.</span> → «Понял(а).»</td><td><a href="#/kb/grammar/g_past">прошедшее</a></td></tr>
          <tr><td><b class="ko">-이에요 / 예요</b></td><td>«это N» / местоположение «это место»</td><td><span class="ko">여기가 학교예요.</span> → «Это школа.»<br><span class="ko">학교에 있어요.</span> → «Я в школе.» (место)</td><td><a href="#/kb/grammar/g_ieyo">이에요 / 예요</a></td></tr>
          <tr><td><b class="ko">안</b></td><td>отрицание «не» / «внутри» (слово положения)</td><td><span class="ko">안 가요.</span> → «Не иду.»<br><span class="ko">교실 안에 있어요.</span> → «(Находится) в классе.»</td><td><a href="#/kb/grammar/g_an">отрицание</a> · <a href="#/kb/grammar/g_apdwi">слова положения</a></td></tr>
        </tbody>
      </table></div>
      <h3>Позже: одинаковые формы, разные функции</h3>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Форма</th><th>Функции</th><th>Примеры → перевод</th></tr></thead>
        <tbody>
          <tr><td><b class="ko">-겠-</b></td><td>намерение/будущее / предположение</td><td><span class="ko">내일 가겠어요.</span> → «Завтра пойду.»<br><span class="ko">맛있겠어요.</span> → «Наверное, вкусно.»</td></tr>
          <tr><td><b class="ko">-(으)ㄹ 거예요</b></td><td>план/будущее / предположение</td><td><span class="ko">내일 갈 거예요.</span> → «Завтра пойду.»<br><span class="ko">비가 올 거예요.</span> → «Наверное, будет дождь.»</td></tr>
          <tr><td><b class="ko">-을게요</b></td><td>обещание/намерение</td><td><span class="ko">제가 할게요.</span> → «Я сделаю.»</td></tr>
          <tr><td><b class="ko">-아/어서</b></td><td>причина / последовательность</td><td><span class="ko">배가 아파서 병원에 가요.</span> → «Иду в больницу, потому что болит живот.»<br><span class="ko">친구를 만나서 영화를 봐요.</span> → «Встречаюсь с другом и смотрю фильм.»</td></tr>
          <tr><td><b class="ko">-(으)니까</b></td><td>причина / обнаружение</td><td><span class="ko">비가 오니까 우산을 가져가세요.</span> → «Возьмите зонт, потому что идёт дождь.»<br><span class="ko">가 보니까 좋아요.</span> → «Сходил — и оказалось, хорошо.»</td></tr>
          <tr><td><b class="ko">-는데</b></td><td>фон / контраст</td><td><span class="ko">지금 공부하는데 전화가 왔어요.</span> → «Я учился, и пришёл звонок.»<br><span class="ko">공부했는데 시험을 못 봤어요.</span> → «Учился, но не сдал экзамен.»</td></tr>
          <tr><td><b class="ko">-(으)세요 / -시-</b></td><td>вежливая просьба/вопрос / гоноратив</td><td><span class="ko">어디에 가세요?</span> → «Куда идёте?»<br><span class="ko">앉으세요.</span> → «Садитесь.»<br><span class="ko">선생님이 오세요.</span> → «Преподаватель приходит.»</td></tr>
          <tr><td><b class="ko">-아/어 보다</b></td><td>опыт / попытка</td><td><span class="ko">먹어 봤어요.</span> → «Пробовал(а).»<br><span class="ko">먹어 보세요.</span> → «Попробуйте.»</td></tr>
          <tr><td><b class="ko">-(으)로</b></td><td>направление / средство / статус</td><td><span class="ko">학교로 가요.</span> → «Иду в школу.»<br><span class="ko">버스로 가요.</span> → «Еду на автобусе.»<br><span class="ko">친구로 지내요.</span> → «Общаемся как друзья.»</td></tr>
          <tr><td><b class="ko">-지요 / -네요 / -군요 / -잖아요</b></td><td>подтверждение / удивление / новость / «ведь»</td><td><span class="ko">그렇지요?</span> → «Правда ведь?»<br><span class="ko">정말 좋네요!</span> → «Как же хорошо!»<br><span class="ko">학생이군요.</span> → «А, вы студент!»<br><span class="ko">그렇잖아요.</span> → «Ведь так и есть.»</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout kb-callout--warm"><b> Как тренировать:</b> в «Грамматике» есть задания «Что означает … в предложении?» — они привязаны к этой статье и к <a href="#/kb/grammar/particles-e">сравнению 에/에서</a>. В фидбеке всегда есть пример с переводом.</div>
      <p class="kb-muted">Лексические омонимы (слова, которые пишутся одинаково: <span class="ko">배</span> — живот/груша/корабль, <span class="ko">말</span> — речь/лошадь, <span class="ko">눈</span> — глаз/снег, <span class="ko">밤</span> — ночь/каштан) — отдельный слой; в эту статью не входят.</p>
    `,
    links: [
      { label: "에 и 에서: время, место, направление", path: "grammar/particles-e" },
      { label: "Стили и времена: матрица", path: "grammar/compare-styles-tenses" },
      { label: "Все предлоги и частицы (дополнение)", path: "grammar/prepositions" }
    ]
  },

  "grammar/particles-e": {
    eyebrow: "Грамматика · сравнение",
    title: "에 и 에서: время, место, направление",
    ko: "에 vs 에서",
    lead: "Одна из главных пар, где форма одинаковая, а функция разная. Смотрите на глагол и на то, что именно вы сообщаете: время, направление, место или место действия.",
    html: `
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>Форма</th><th>Функция</th><th>Пример → перевод</th><th>Подсказка</th><th>Правило</th></tr></thead>
        <tbody>
          <tr><td><b class="ko">에</b></td><td>время</td><td><span class="ko">세 시에 만나요.</span> → «Встретимся в три часа.»</td><td>слова времени: 세 시, 월요일, 주말</td><td><a href="#/kb/grammar/g_time_e">N에 (время)</a></td></tr>
          <tr><td><b class="ko">에</b></td><td>направление</td><td><span class="ko">학교에 가요.</span> → «Иду в школу.»</td><td>глаголы движения: 가요, 와요</td><td><a href="#/kb/grammar/g_egayo">N에 가요/와요</a></td></tr>
          <tr><td><b class="ko">에</b></td><td>место (нахождение)</td><td><span class="ko">학교에 있어요.</span> → «Я в школе.»</td><td>있어요 / 없어요</td><td><a href="#/kb/grammar/g_ieisseo">N에 있어요/없어요</a></td></tr>
          <tr><td><b class="ko">에</b></td><td>положение относительно предмета</td><td><span class="ko">은행 앞에 있어요.</span> → «(Находится) перед банком.»</td><td>앞/뒤/옆/위/아래/안/밖 + 에 있어요</td><td><a href="#/kb/grammar/g_apdwi">слова положения</a></td></tr>
          <tr><td><b class="ko">에서</b></td><td>место действия</td><td><span class="ko">도서관에서 공부해요.</span> → «Учусь в библиотеке.»</td><td>действие происходит в месте</td><td><a href="#/kb/grammar/g_eseo">N에서</a></td></tr>
          <tr><td><b class="ko">에서</b></td><td>«из, от» (источник) — позже</td><td><span class="ko">부산에서 왔어요.</span> → «Я приехал из Пусана.»</td><td>откуда? + 왔어요</td><td>позже (вне стр. 146)</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout kb-callout--warm"><b> Быстрый выбор:</b> время → <b>에</b>; иду/еду куда-то (가요/와요) → <b>에</b>; нахожусь где-то (있어요/없어요) → <b>에</b>; что-то делаю в месте (공부해요, 먹어요, 자요) → <b>에서</b>.</div>
      <h3>Пары для сравнения</h3>
      <div class="kb-table-wrap"><table class="kb-table">
        <thead><tr><th>С направлением/местом</th><th>С действием/источником</th></tr></thead>
        <tbody>
          <tr><td><span class="ko">학교에 가요.</span> → «Иду в школу.»</td><td><span class="ko">학교에서 공부해요.</span> → «Учусь в школе.»</td></tr>
          <tr><td><span class="ko">집에 있어요.</span> → «Я дома.»</td><td><span class="ko">집에서 자요.</span> → «Сплю дома.»</td></tr>
          <tr><td><span class="ko">은행에 가요.</span> → «Иду в банк.»</td><td><span class="ko">은행에서 일해요.</span> → «Работаю в банке.»</td></tr>
          <tr><td><span class="ko">부산에 가요.</span> → «Еду в Пусан.»</td><td><span class="ko">부산에서 왔어요.</span> → «Приехал из Пусана.» (позже)</td></tr>
        </tbody>
      </table></div>
      <div class="kb-callout"><b> Где тренировать:</b> «Грамматика» → вопросы «Что означает 에 / 에서 в предложении?», «В каком предложении 에 выражает положение?». В фидбеке — пример с переводом; ссылка на эту статью есть у каждого такого задания. Полная таблица — в <a href="#/kb/grammar/prepositions">дополнении «Все предлоги и частицы»</a>; остальные омоформы — в <a href="#/kb/grammar/homographs">«Одинаковая форма — разные значения»</a>.</div>
    `,
    links: [
      { label: "Одинаковая форма — разные значения", path: "grammar/homographs" },
      { label: "Все предлоги и частицы (дополнение)", path: "grammar/prepositions" },
      { label: "Урок 4: предлоги урока", path: "course/u4" }
    ]
  },

  "grammar/prepositions": {
    eyebrow: "Грамматика · дополнение",
    title: "Все предлоги и частицы",
    ko: "조사 전체",
    lead: "Полная таблица-дополнение: ядро курса 1A и формы «позже».",
    html: `<p>Полная таблица предлогов и частиц — в этом разделе; урок 4 и уже известные предлоги — в <a href="#/kb/course/u4">уроке 4</a>.</p>`,
    links: [
      { label: "Урок 4: предлоги урока", path: "course/u4" },
      { label: "Все частицы (кратко)", path: "grammar/summary-particles" }
    ]
  }

};
