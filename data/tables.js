/*
 * Структурированные таблицы для справочника:
 *   u4Prepositions   — предлоги/частицы и слова положения, уже известные к уроку 4;
 *   allPrepositions  — полное дополнение «все предлоги и частицы» (ядро + позже);
 *   questionWords    — вопросительные слова для темы «Служебные слова и вопросы».
 * Рендерятся в kb.js; ссылки kbPath проверяются check-content.
 */
window.KO_TABLES = {
  u4Prepositions: [
    // ── Место и направление ──────────────────────────────────────────────
    { group: "Место и направление", form: "에", ru: "в / на (место)", usage: "с 있어요 / 없어요 и словами положения", example: "학교에 있어요.", exampleRu: "Я в школе.", kbPath: "grammar/g_ieisseo" },
    { group: "Место и направление", form: "에", ru: "в / на (направление)", usage: "с глаголами движения 가요 / 와요", example: "학교에 가요.", exampleRu: "Иду в школу.", kbPath: "grammar/g_egayo" },
    { group: "Место и направление", form: "에서", ru: "в / на (место действия)", usage: "где происходит действие", example: "도서관에서 공부해요.", exampleRu: "Учусь в библиотеке.", kbPath: "grammar/g_eseo" },
    // ── Слова положения ──────────────────────────────────────────────────
    { group: "Слова положения (+ 에)", form: "앞", ru: "перед", usage: "N 앞에 있어요", example: "은행 앞에 있어요.", exampleRu: "(Находится) перед банком.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "뒤", ru: "за, позади", usage: "N 뒤에 있어요", example: "병원 뒤에 있어요.", exampleRu: "(Находится) за больницей.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "옆", ru: "рядом, сбоку", usage: "N 옆에 있어요", example: "병원 옆에 있어요.", exampleRu: "(Находится) рядом с больницей.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "위", ru: "на, сверху", usage: "N 위에 있어요", example: "책상 위에 있어요.", exampleRu: "(Находится) на столе.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "아래", ru: "под, снизу", usage: "N 아래에 있어요", example: "책상 아래에 있어요.", exampleRu: "(Находится) под столом.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "안", ru: "внутри, в", usage: "N 안에 있어요", example: "교실 안에 있어요.", exampleRu: "(Находится) в классе.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "밖", ru: "снаружи, вне", usage: "N 밖에 있어요", example: "집 밖에 있어요.", exampleRu: "(Находится) снаружи дома.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "사이", ru: "между", usage: "A와/과 B 사이에 있어요", example: "은행과 병원 사이에 있어요.", exampleRu: "(Находится) между банком и больницей.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "왼쪽", ru: "слева", usage: "N 왼쪽에 있어요", example: "은행 왼쪽에 있어요.", exampleRu: "(Находится) слева от банка.", kbPath: "grammar/g_apdwi" },
    { group: "Слова положения (+ 에)", form: "오른쪽", ru: "справа", usage: "N 오른쪽에 있어요", example: "은행 오른쪽에 있어요.", exampleRu: "(Находится) справа от банка.", kbPath: "grammar/g_apdwi" },
    // ── Уже знакомые частицы ─────────────────────────────────────────────
    { group: "Уже знакомые частицы", form: "은 / 는", ru: "тема; «что касается…»; контраст", usage: "начало фразы; противопоставление", example: "저는 학생이에요.", exampleRu: "Я студент.", kbPath: "grammar/g_eunneun" },
    { group: "Уже знакомые частицы", form: "이 / 가", ru: "подлежащее; кто / что", usage: "перед глаголом/прилагательным", example: "친구가 와요.", exampleRu: "Друг приходит.", kbPath: "grammar/g_iga" },
    { group: "Уже знакомые частицы", form: "을 / 를", ru: "объект", usage: "перед переходным глаголом", example: "책을 읽어요.", exampleRu: "Читаю книгу.", kbPath: "grammar/g_eul" },
    { group: "Уже знакомые частицы", form: "도", ru: "тоже, также", usage: "заменяет тему/подлежащее", example: "저도 학생이에요.", exampleRu: "Я тоже студент.", kbPath: "grammar/g_do" },
    { group: "Уже знакомые частицы", form: "하고", ru: "и; с (разг.)", usage: "два существительных; совместность", example: "친구하고 영화를 봐요.", exampleRu: "Смотрю фильм с другом.", kbPath: "grammar/g_hago" },
    { group: "Уже знакомые частицы", form: "과 / 와", ru: "и; с (офиц.)", usage: "после согласного — 과, после гласного — 와", example: "친구와 영화를 봐요.", exampleRu: "Смотрю фильм с другом.", kbPath: "grammar/g_hago" }
  ],

  allPrepositions: [
    // Кто / что / тема / объект
    { group: "Кто, что, тема, объект", form: "은 / 는", ru: "тема; «что касается…»; контраст", usage: "начало фразы; противопоставление", example: "저는 학생이에요. 친구는 의사예요.", exampleRu: "Я студент. А друг — врач.", kbPath: "grammar/g_eunneun", status: "core" },
    { group: "Кто, что, тема, объект", form: "이 / 가", ru: "подлежащее; кто / что", usage: "перед глаголом/прилагательным; с 있어요/없어요 и 아니에요", example: "친구가 와요.", exampleRu: "Друг приходит.", kbPath: "grammar/g_iga", status: "core" },
    { group: "Кто, что, тема, объект", form: "을 / 를", ru: "объект", usage: "перед переходным глаголом", example: "책을 읽어요.", exampleRu: "Читаю книгу.", kbPath: "grammar/g_eul", status: "core" },
    { group: "Кто, что, тема, объект", form: "도", ru: "тоже, также", usage: "заменяет тему/подлежащее", example: "저도 학생이에요.", exampleRu: "Я тоже студент.", kbPath: "grammar/g_do", status: "core" },
    { group: "Кто, что, тема, объект", form: "도", ru: "даже", usage: "с количеством/отрицанием: 하나도 없어요", example: "하나도 없어요.", exampleRu: "Совсем ничего нет.", kbPath: "grammar/homographs", status: "later" },
    { group: "Кто, что, тема, объект", form: "만", ru: "только", usage: "ограничение", example: "물만 마셔요.", exampleRu: "Пью только воду.", kbPath: "grammar/homographs", status: "later" },
    { group: "Кто, что, тема, объект", form: "만", ru: "всего (о количестве)", usage: "с временем/количеством", example: "한 시간만 기다려요.", exampleRu: "Подожду всего час.", kbPath: "grammar/homographs", status: "later" },
    { group: "Кто, что, тема, объект", form: "밖에", ru: "только (с отрицанием)", usage: "только с 없어요 / 못…", example: "물밖에 없어요.", exampleRu: "Есть только вода.", kbPath: "", status: "later" },
    // Место, направление, время, положение
    { group: "Место, направление, время, положение", form: "에", ru: "в / на (место)", usage: "с 있어요 / 없어요 и словами положения", example: "학교에 있어요.", exampleRu: "Я в школе.", kbPath: "grammar/g_ieisseo", status: "core" },
    { group: "Место, направление, время, положение", form: "에", ru: "в / на (направление)", usage: "с глаголами движения 가요 / 와요", example: "학교에 가요.", exampleRu: "Иду в школу.", kbPath: "grammar/g_egayo", status: "core" },
    { group: "Место, направление, время, положение", form: "에", ru: "в (время)", usage: "время, дата, день недели", example: "세 시에 만나요.", exampleRu: "Встретимся в три часа.", kbPath: "grammar/g_time_e", status: "core" },
    { group: "Место, направление, время, положение", form: "에서", ru: "в / на (место действия)", usage: "где происходит действие", example: "도서관에서 공부해요.", exampleRu: "Учусь в библиотеке.", kbPath: "grammar/g_eseo", status: "core" },
    { group: "Место, направление, время, положение", form: "에서", ru: "из / от (источник)", usage: "с глаголами движения: откуда", example: "부산에서 왔어요.", exampleRu: "Я приехал из Пусана.", kbPath: "grammar/particles-e", status: "later" },
    { group: "Место, направление, время, положение", form: "에게", ru: "кому (человеку)", usage: "одушевлённое лицо; нейтрально", example: "친구에게 전화해요.", exampleRu: "Звоню другу.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "한테", ru: "кому (человеку, разг.)", usage: "разговорный вариант 에게", example: "친구한테 전화해요.", exampleRu: "Звоню другу (разг.).", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "께", ru: "кому (вежл.)", usage: "почтительно: преподавателю, родителям", example: "선생님께 여쭤봐요.", exampleRu: "Спрашиваю у преподавателя (вежл.).", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "(으)로", ru: "в / на (направление)", usage: "направление движения", example: "학교로 가요.", exampleRu: "Иду в школу.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "(으)로", ru: "посредством, на (транспорте)", usage: "средство/способ", example: "버스로 가요.", exampleRu: "Еду на автобусе.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "(으)로", ru: "как, в качестве", usage: "роль/статус", example: "친구로 지내요.", exampleRu: "Общаемся как друзья.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "부터", ru: "с, от (начало)", usage: "время/место/порядок", example: "월요일부터 공부해요.", exampleRu: "Учусь с понедельника.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "까지", ru: "до (конец)", usage: "время/место/порядок", example: "금요일까지 일해요.", exampleRu: "Работаю до пятницы.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Место, направление, время, положение", form: "앞 / 뒤 / 옆 / 위 / 아래 / 안 / 밖 / 사이 / 왼쪽 / 오른쪽 + 에", ru: "перед / за / рядом / на / под / в / снаружи / между / слева / справа", usage: "слова положения + 에 있어요", example: "은행 앞에 있어요.", exampleRu: "(Находится) перед банком.", kbPath: "grammar/g_apdwi", status: "core" },
    // Связь, сравнение, совместность
    { group: "Связь, сравнение, совместность", form: "하고", ru: "и; с (разг.)", usage: "два существительных; совместность", example: "친구하고 영화를 봐요.", exampleRu: "Смотрю фильм с другом.", kbPath: "grammar/g_hago", status: "core" },
    { group: "Связь, сравнение, совместность", form: "과 / 와", ru: "и; с (офиц.)", usage: "после согласного — 과, после гласного — 와", example: "친구와 영화를 봐요.", exampleRu: "Смотрю фильм с другом.", kbPath: "grammar/g_hago", status: "core" },
    { group: "Связь, сравнение, совместность", form: "처럼", ru: "как, подобно", usage: "сравнение", example: "친구처럼 생겼어요.", exampleRu: "Похож на друга.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Связь, сравнение, совместность", form: "같이", ru: "как; вместе", usage: "сравнение; совместность (с 와/과)", example: "친구와 같이 가요.", exampleRu: "Иду вместе с другом.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Связь, сравнение, совместность", form: "보다", ru: "чем (сравнение)", usage: "A보다 B — «B больше/лучше, чем A»", example: "커피보다 차를 좋아해요.", exampleRu: "Люблю чай больше кофе.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Связь, сравнение, совместность", form: "마다", ru: "каждый, каждые", usage: "повторяемость", example: "날마다 운동해요.", exampleRu: "Каждый день занимаюсь спортом.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Связь, сравнение, совместность", form: "쯤", ru: "около, примерно", usage: "время/количество", example: "세 시쯤 만나요.", exampleRu: "Встретимся около трёх.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Связь, сравнение, совместность", form: "(이)나", ru: "или", usage: "выбор", example: "커피나 차를 마셔요.", exampleRu: "Пью кофе или чай.", kbPath: "grammar/prepositions", status: "later" },
    // Прочее / для чтения
    { group: "Прочее (для чтения)", form: "동안", ru: "в течение", usage: "период времени", example: "주말 동안 쉬었어요.", exampleRu: "Отдыхал в течение выходных.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "전 / 후", ru: "до / после", usage: "время/событие + 에", example: "수업 전에 커피를 마셔요.", exampleRu: "Перед уроком пью кофе.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "대신", ru: "вместо", usage: "замена", example: "커피 대신 차를 마셔요.", exampleRu: "Пью чай вместо кофе.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "위해", ru: "для", usage: "цель/адресат", example: "친구를 위해 준비했어요.", exampleRu: "Приготовил(а) для друга.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "통해", ru: "через, посредством", usage: "канал/средство", example: "인터넷을 통해 배워요.", exampleRu: "Учусь через интернет.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "에 대한 / 에 대해", ru: "о, про", usage: "тема", example: "한국 문화에 대한 책이에요.", exampleRu: "Это книга о корейской культуре.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "(으)로서 / (으)로써", ru: "как / посредством", usage: "роль / средство", example: "학생으로서 공부해요.", exampleRu: "Учусь как студент.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "조차 / 마저", ru: "даже", usage: "усиление, часто с отрицанием", example: "그 사람조차 몰라요.", exampleRu: "Даже тот человек не знает.", kbPath: "grammar/prepositions", status: "later" },
    { group: "Прочее (для чтения)", form: "커녕", ru: "не говоря уже о…", usage: "A커녕 B도 — «не то что A, даже B…»", example: "커피커녕 물도 없어요.", exampleRu: "Не то что кофе — даже воды нет.", kbPath: "grammar/prepositions", status: "later" }
  ],

  positionWords: [
    { form: "앞", ru: "перед", formula: "N + 앞에 있어요", rule: "Слово положения ставится после N; перед 있어요/없어요 всегда + 에. Антоним: 뒤.", example: "은행 앞에 있어요.", exampleRu: "(Находится) перед банком." },
    { form: "뒤", ru: "за, позади", formula: "N + 뒤에 있어요", rule: "За предметом; N + 뒤에 있어요. Антоним: 앞.", example: "약국이 병원 뒤에 있어요.", exampleRu: "Аптека за больницей." },
    { form: "옆", ru: "рядом, сбоку", formula: "N + 옆에 있어요", rule: "Рядом, сбоку от предмета; N + 옆에 있어요.", example: "백화점이 병원 옆에 있어요.", exampleRu: "Универмаг рядом с больницей." },
    { form: "위", ru: "на, сверху", formula: "N + 위에 있어요", rule: "На поверхности предмета; N + 위에 있어요. Антоним: 아래.", example: "책상 위에 책이 있어요.", exampleRu: "На столе книга." },
    { form: "아래", ru: "под, снизу", formula: "N + 아래에 있어요", rule: "Под предметом; N + 아래에 있어요. Антоним: 위.", example: "책상 아래에 가방이 있어요.", exampleRu: "Под столом сумка." },
    { form: "안", ru: "внутри, в", formula: "N + 안에 있어요", rule: "Внутри пространства; N + 안에 있어요. Антоним: 밖.", example: "교실 안에 책상이 있어요.", exampleRu: "В классе есть стол." },
    { form: "밖", ru: "снаружи, вне", formula: "N + 밖에 있어요", rule: "Снаружи, за пределами; N + 밖에 있어요. Антоним: 안.", example: "집 밖에 나무가 있어요.", exampleRu: "Снаружи дома есть дерево." },
    { form: "사이", ru: "между", formula: "A와/과 B 사이에 있어요", rule: "Между A и B: A와/과 B 사이에 있어요; 사이 + 에.", example: "은행과 병원 사이에 약국이 있어요.", exampleRu: "Между банком и больницей есть аптека." },
    { form: "왼쪽", ru: "слева", formula: "N + 왼쪽에 있어요", rule: "Слева от предмета; N + 왼쪽에 있어요. Антоним: 오른쪽.", example: "은행 왼쪽에 우체국이 있어요.", exampleRu: "Слева от банка — почта." },
    { form: "오른쪽", ru: "справа", formula: "N + 오른쪽에 있어요", rule: "Справа от предмета; N + 오른쪽에 있어요. Антоним: 왼쪽.", example: "은행 오른쪽에 약국이 있어요.", exampleRu: "Справа от банка — аптека." }
  ],

  questionWords: [
    { word: "누구", ru: "кто", note: "база; в роли подлежащего → 누가", example: "이분은 누구예요?", exampleRu: "Кто этот человек?", kbPath: "grammar/g_iga" },
    { word: "누가", ru: "кто (подлежащее)", note: "누구 + 가", example: "누가 선생님이에요?", exampleRu: "Кто преподаватель?", kbPath: "grammar/g_iga" },
    { word: "무엇", ru: "что", note: "книжное/письменное; в речи чаще 뭐", example: "무엇을 공부해요?", exampleRu: "Что вы изучаете?", kbPath: "grammar/g_eul" },
    { word: "뭐", ru: "что", note: "разговорное", example: "이게 뭐예요?", exampleRu: "Что это?", kbPath: "grammar/g_dem" },
    { word: "뭘", ru: "что (объект, разг.)", note: "무엇을 → 뭘", example: "뭘 먹어요?", exampleRu: "Что едите?", kbPath: "grammar/g_eul" },
    { word: "어디", ru: "где; куда", note: "с 에 — куда/где, с 에서 — где/откуда, с 로 — куда", example: "어디에 가요?", exampleRu: "Куда идёте?", kbPath: "grammar/g_egayo" },
    { word: "어디에", ru: "куда; где", note: "어디 + 에", example: "어디에 있어요?", exampleRu: "Где вы находитесь?", kbPath: "grammar/g_ieisseo" },
    { word: "어디에서", ru: "где; откуда", note: "어디 + 에서", example: "어디에서 공부해요?", exampleRu: "Где учитесь?", kbPath: "grammar/g_eseo" },
    { word: "어디로", ru: "куда", note: "어디 + 로 (частица 로 — позже)", example: "어디로 가요?", exampleRu: "Куда едете?", kbPath: "grammar/prepositions" },
    { word: "언제", ru: "когда", note: "", example: "생일이 언제예요?", exampleRu: "Когда день рождения?", kbPath: "numbers/dates" },
    { word: "왜", ru: "почему", note: "", example: "왜 안 가요?", exampleRu: "Почему не идёте?", kbPath: "grammar/g_an" },
    { word: "어떻게", ru: "как", note: "образ действия", example: "어떻게 가요?", exampleRu: "Как добраться?", kbPath: "grammar/g_egayo" },
    { word: "얼마", ru: "сколько (цена, количество)", note: "часто в вопросе 얼마예요?", example: "이거 얼마예요?", exampleRu: "Сколько это стоит?", kbPath: "numbers/big" },
    { word: "얼마나", ru: "насколько; сколько (степень, длительность)", note: "", example: "얼마나 자요?", exampleRu: "Сколько спите?", kbPath: "grammar/g_ayo" },
    { word: "몇", ru: "сколько (с числительным)", note: "몇 시, 몇 개, 몇 명", example: "몇 시예요?", exampleRu: "Который час?", kbPath: "numbers/time" },
    { word: "무슨", ru: "какой; что за", note: "перед существительным", example: "무슨 요일이에요?", exampleRu: "Какой день недели?", kbPath: "numbers/time" },
    { word: "어느", ru: "какой; который (из вариантов)", note: "выбор из группы", example: "어느 나라 사람이에요?", exampleRu: "Из какой страны?", kbPath: "lexicon/people" },
    { word: "어떤", ru: "какой; какого рода", note: "качество, характеристика", example: "어떤 사람을 좋아해요?", exampleRu: "Какие люди нравятся?", kbPath: "grammar/g_ayo" },
    { word: "누구의 / 뉘", ru: "чей", note: "누구의 — нейтрально; 뉘 — книжно", example: "누구의 책이에요?", exampleRu: "Чья книга?", kbPath: "grammar/g_ieyo" },
    { word: "며칠", ru: "какое число; сколько дней", note: "", example: "오늘이 며칠이에요?", exampleRu: "Какое сегодня число?", kbPath: "numbers/dates" },
    { word: "몇 시", ru: "который час", note: "몇 + 시", example: "지금 몇 시예요?", exampleRu: "Который сейчас час?", kbPath: "numbers/time" },
    { word: "무슨 요일", ru: "какой день недели", note: "무슨 + 요일", example: "오늘이 무슨 요일이에요?", exampleRu: "Какой сегодня день недели?", kbPath: "numbers/time" }
  ]
};
