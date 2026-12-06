export const CONFIG = {
  title: "Эльфы против гоблинов",
  version: "0.4.13",
  debug: false,
  grid: { cols: 8, rows: 5 },
  layout: {
    maxW: 0.42,
    maxH: 0.55,
    anchorX: 0.61,
    anchorY: 0.605,
    maxDpr: 2,
    maxDprMobile: 1.5,
    mobileMaxW: 0.94,
    mobileMaxH: 0.5,
    mobileAnchorX: 0.5,
    mobileAnchorY: 0.62,
    safeTop: 0,
    safeBottom: 0,
  },
  step: 1 / 60,
  maxFrame: 0.25,
  introCps: 40,
  energy: {
    start: 50,
    skyStar: 25,
    skyDelay: 8,
    skyEvery: [30, 45],
    skyFall: 6,
    starLife: 8,
    hitPadding: 14,
    genGap: 5,
  },
  hazards: {
    giftFrom: 0,
    giftDelay: 25,
    giftEvery: [70, 90],
    giftValues: [25, 50, 75],
    giftLife: 12,
    giftFall: 4,
    driftFrom: 1,
    driftEvery: [22, 34],
    driftLife: 35,
    driftMax: 3,
    stormFrom: 3,
    stormEvery: [60, 90],
    stormTime: 9,
    stormFactor: 0.5,
  },
  treeLives: 3,
    waveRamp: { interval: 0.8, startCount: 3, firstGap: 9 },
  typeOrder: ["basic", "fast", "paper", "thief", "tank", "sapper", "shaman", "dancer"],
  typeRamp: { on: true, fullAt: 0.75 },
  boardAlpha: 0.6,
  shovelRefund: 0.5,
  maxSameSfx: 4,
  placeholderAlpha: 0.9,
  saveKey: "elves-vs-goblins:v1",
};

export const DIFFICULTY = {
  easy: { hp: 0.8, speed: 0.85, dps: 0.8, energyStart: 75, count: 0.8 },
  normal: { hp: 1.0, speed: 1.0, dps: 1.0, energyStart: 50, count: 1.0 },
  hard: { hp: 1.3, speed: 1.15, dps: 1.25, energyStart: 35, count: 1.25 },
  insane: { hp: 1.6, speed: 1.3, dps: 1.5, energyStart: 25, count: 1.5 },
};

export const KEYS = {
  cards: ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"],
  shovel: "KeyS",
  cancel: "Escape",
  pause: "Space",
  mute: "KeyM",
  fullscreen: "KeyF",
  debug: "F3",
  speed: "KeyX",
};

export const MODULE_COLORS = {
  core: { color: "#4da3ff", label: "Ядро · game.js (цикл, состояния, сетка)" },
  input: { color: "#4cd964", label: "Ввод · game.js (мышь, касание, клавиши)" },
  render: { color: "#b36bff", label: "Отрисовка · view.js" },
  enemies: { color: "#ff4d4d", label: "Волны и враги · game.js" },
  ui: { color: "#ffd60a", label: "Энергия и интерфейс · view.js" },
  save: { color: "#9aa0a6", label: "Сохранение · view.js" },
  audio: { color: "#ff9f43", label: "Звук · view.js" },
};

const TEXTS = {
  ru: {
    menu: {
      title: "Эльфы против гоблинов",
      cont: "Продолжить",
      progress: "Пройдено уровней",
      newConfirm: "Начать заново? Пройденные уровни и победы будут сброшены (настройки останутся).",
      subtitle: "Гоблины идут за подарками. Защитите ёлку!",
      play: "Играть",
      newGame: "Новая игра",
      resetData: "Сбросить все данные",
      settings: "Настройки",
      back: "Назад",
      howto: "Собирайте звёзды, ставьте эльфов на клетки и не пускайте гоблинов к ёлке.",
      best: "Рекорд",
      wins: "Побед",
      loading: "Загрузка…",
      keys: "1–9 карточки, S лопата, Пробел пауза, X ускорение, M звук, F во весь экран, F3 отладка",
      resetConfirm: "Точно сбросить весь прогресс, рекорды и открытых персонажей?",
      devOn: "Режим разработчика: вкл.", devOff: "Режим разработчика: выкл.",
    },
    levels: { title: "Выберите уровень", locked: "Заблокировано", start: "Начать", back: "Назад", unlocked: "Открыт персонаж" },
    hud: { wave: "Волна", energy: "Энергия", lives: "Жизни", shovel: "Лопата", mute: "Звук", next: "Следующая волна через" },
    intro: { tap: "Нажми, чтобы продолжить ▶", skip: "Esc — пропустить" },
    comicSkip: "Пропустить", finalBattleLabel: "ЩЕЛКУНЧИК  VS  МЫШИНЫЙ КОРОЛЬ", finalBattleSub: "Эльфы против мышиной армии",
    dev: { title: "Режим разработчика", level: "Уровень", wave: "Волна", jump: "Перейти к волне", battle: "Сразу к финальной битве" },
    settings: {
      title: "Настройки", language: "Язык", difficulty: "Сложность", music: "Музыка", sfx: "Звуки",
      mute: "Без звука", reset: "Сбросить прогресс", save: "Готово",
    },
    pause: { title: "Пауза", resume: "Продолжить", restart: "Заново", menu: "В меню" },
    win: { title: "Победа!", text: "Ёлка спасена, подарки целы.", paradeTitle: "Парад победителей", paradeText: "Щелкунчик и эльфы спасли Рождество. Пусть праздник продолжается!", next: "Следующий уровень", again: "Играть снова", levels: "К уровням", menu: "В меню" },
    lose: { title: "Гоблины победили", text: "Ёлка осталась без подарков.", again: "Попробовать снова", menu: "В меню" },
    hints: {
      noEnergy: "Не хватает энергии",
      cooldown: "Карточка ещё перезаряжается",
      occupied: "Клетка занята",
      wave: "Волна идёт!",
      bossWave: "Король гоблинов!", mouseKing: "Мышиный король!",
      giantUnlocked: "Открыт персонаж",
      mower: "Газонокосилка!",
      drift: "Сугроб! Расчистите его лопатой",
      storm: "Снежная буря! Эльфы замедлены",
    },
    rotate: "Поверните экран",
    difficulty: { easy: "Лёгкая", normal: "Обычная", hard: "Сложная", insane: "Безумная" },
    names: {
      generator: "Эльф-кочегар", shooter: "Эльф-снежкомёт", wall: "Пряничный страж", lights: "Эльф-электрик", candy: "Леденцовая мина",
      snowGiant: "Снежный великан", iceDragon: "Ледяной змей", polarBear: "Белый медведь", avalanche: "Лавина", lantern: "Фонарщик",
      basic: "Гоблин-воришка", fast: "Гоблин-лыжник", tank: "Гоблин-бронеходец", thief: "Гоблин-ниндзя",
      sapper: "Гоблин-бомбист", shaman: "Гоблин-шаман", boss: "Король гоблинов",
      flag: "Гоблин-знаменосец", paper: "Гоблин с газетой", dancer: "Гоблин-танцор", backup: "Гоблин-подтанцовщик",
      mouse: "Мышь-налётчик", mouseHero: "Мышиный камнемёт", mouseKing: "Мышиный король", nutcracker: "Щелкунчик", boxer: "Эльф-боксёр",
    },
    desc: {
      generator: "Каждые 11 секунд роняет звезду на поле (+25 энергии).",
      shooter: "Стреляет снежками по гоблинам в своей строке. Урон 20, перезарядка 1.4 с.",
      wall: "Толстая стена. 450 HP. Пока стоит — гоблины не проходят.",
      lights: "Бьёт молнией по всей строке сразу. Урон 7, перезарядка 2.2 с.",
      candy: "Мина. Взводится 5 секунд, потом взрывается при подходе гоблина. Урон 400 в радиусе 1.2 клетки.",
      snowGiant: "Великан-стена. 1600 HP, отбрасывает гоблинов на 0.6 клетки.",
      iceDragon: "Ледяной змей. Бьёт по строке и замедляет гоблинов (50% на 3 с).",
      polarBear: "Медведь бьёт лапой по 2 клеткам вперёд. Урон 60.",
      avalanche: "Один раз сносит всех гоблинов в строке. Исчезает после использования.",
      lantern: "Фонарщик. Стрелки в радиусе 1.5 клетки стреляют на 35% чаще.",
      basic: "Обычный гоблин. Бьёт эльфов мешком. 180 HP.",
      fast: "Быстрый лыжник. Хрупкий, но очень шустрый. 120 HP.",
      tank: "Гоблин в тяжёлой броне со щитом. 900 HP, медленный, но опасный.",
      thief: "Ниндзя. Добегает до ёлки, оборачивается и крадёт подарок.",
      sapper: "Гоблин-бомбист. Метает бомбы в эльфов впереди.",
      shaman: "Шаман. Лечит соседних гоблинов.",
      boss: "Король гоблинов. Призывает подмогу, очень толстый.",
      flag: "Знаменосец. Идёт первым и предвещает волну. 180 HP, бегает быстро.",
      paper: "Газета — щит (320). Порвёшь её — гоблин в ярости: бегает быстрее и бьёт сильнее. 220 HP.",
      dancer: "Выходит на поляну и призывает четырёх подтанцовщиков. Пока кто-то жив — вызывает новых. 320 HP.",
      backup: "Подтанцовщик. Держится вокруг танцора и прикрывает его. 200 HP.",
      mouse: "Быстрая прыгающая мышь. 25 HP.",
      mouseHero: "Мышиный воин. Бросает камни в эльфов. 70 HP.", mouseKing: "Повелитель мышиной армии. Выпускает из плаща быстрых мышей и камнемётов.",
      boxer: "Боксёр быстро атакует ближайших гоблинов. 520 HP, урон 42.",
    },
    tutorial: {
      star: "Нажмите на падающую звезду, чтобы собрать энергию.",
      cardGen: "Выберите карточку «Эльф-кочегар»: он создаёт новые звёзды.",
      placeGen: "Нажмите на подсвеченную клетку, чтобы поставить эльфа.",
      cardShoot: "Теперь выберите «Эльф-снежкомёт»: он стреляет по гоблинам.",
      placeShoot: "Поставьте снежкомёта на подсвеченную клетку: гоблины идут по этой строке.",
      shovel: "Лопата убирает эльфа и возвращает половину энергии. Нажмите на неё.",
      end: "Готово! Гоблины идут к ёлке, защищайте её. За победы открываются великаны!",
      next: "Начать",
      skip: "Пропустить обучение",
    },
    levelInfo: {
      tutorial: {
        name: "Обучение", subtitle: "Первые шаги",
        intro: ["Добро пожаловать! Я научу вас защищать ёлку.", "Собирайте звёзды кликом: за них покупаются эльфы. Выберите карточку и поставьте эльфа на клетку.", "Лопатой можно убрать эльфа. За победу на уровнях открываются великаны!"],
      },
      lvl1: {
        name: "Опушка леса", subtitle: "Первые гоблины",
        intro: ["Хо-хо-хо! С Рождеством! Но... кто украл мои подарки?!", "Гоблины идут через опушку. Собирайте звёзды и ставьте эльфов!"],
      },
      lvl2: {
        name: "Пряничная поляна", subtitle: "Гоблины поумнели",
        intro: ["Гоблины поумнели: прячутся за газетами!", "Пока газета цела — гоблин спокоен. Порвёте её — взбесится!", "А ещё поле заметает снегом. Сугробы расчищайте лопатой."],
      },
      lvl3: {
        name: "Ледяная роща", subtitle: "Сапёры и шаманы",
        intro: ["Ледяная роща. Воры уже тянут лапы к подаркам!", "Леденцовые мины взрываются, когда гоблин рядом. Только осторожно с бомбистами."],
      },
      lvl4: {
        name: "Ведьмина чаща", subtitle: "Электрики и великаны",
        intro: ["Ведьмина чаща. Тут танцуют гоблины, и их подтанцовка не кончается!", "Электрик бьёт по всей строке. Иногда налетает снежная буря — эльфы замедляются."],
      },
      lvl5: {
        name: "Трон гоблинов", subtitle: "Последняя битва с Королём гоблинов",
        intro: ["Эльфы добрались до трона. Король гоблинов сам выходит защищать своё королевство!", "Победите короля — и путь к Рождеству будет свободен."],
      },
      lvl6: {
        name: "Трон гоблинов 2", subtitle: "Мышиный король наносит ответный удар",
        intro: ["Король гоблинов повержен. Щелкунчик встречает на поле загадочного Мышиного короля.", "Но король не собирается сдаваться. Эльфы, приготовьте снежки!"],
      },
    },
  },

  kk: {
    menu: {
      title: "Эльфтер гоблиндерге қарсы",
      cont: "Жалғастыру",
      progress: "Өтілген деңгейлер",
      newConfirm: "Қайта бастайсыз ба? Өтілген деңгейлер мен жеңістер жойылады (баптаулар сақталады).",
      subtitle: "Гоблиндер сыйлықтарды ұрлауға келе жатыр. Шыршаны қорғаңыз!",
      play: "Ойнау",
      newGame: "Жаңа ойын",
      resetData: "Барлық деректерді өшіру",
      settings: "Баптаулар",
      back: "Артқа",
      howto: "Жұлдыздарды жинап, эльфтерді торларға қойыңыз және гоблиндерді шыршаға жібермеңіз.",
      best: "Рекорд",
      wins: "Жеңіс",
      loading: "Жүктелуде…",
      keys: "1–9 карточкалар, S күрек, Бос орын кідіріс, X жылдамдату, M дыбыс, F толық экран, F3 жөндеу",
      resetConfirm: "Барлық прогресс, рекорд және ашылған кейіпкерлер өшірілсін бе?",
      devOn: "Әзірлеуші режимі: қосулы", devOff: "Әзірлеуші режимі: өшірулі",
    },
    levels: { title: "Деңгейді таңдаңыз", locked: "Жабық", start: "Бастау", back: "Артқа", unlocked: "Ашылған кейіпкер" },
    hud: { wave: "Толқын", energy: "Қуат", lives: "Өмір", shovel: "Күрек", mute: "Дыбыс", next: "Келесі толқынға дейін" },
    intro: { tap: "Жалғастыру үшін басыңыз ▶", skip: "Esc — өткізу" },
    comicSkip: "Өткізу", finalBattleLabel: "ШАҚПАҚ САРБАЗ  VS  ТЫШҚАНДАР КОРОЛІ", finalBattleSub: "Эльфтер тышқандар әскеріне қарсы",
    dev: { title: "Әзірлеуші режимі", level: "Деңгей", wave: "Толқын", jump: "Толқынға өту", battle: "Соңғы шайқасқа бірден өту" },
    settings: {
      title: "Баптаулар", language: "Тіл", difficulty: "Қиындық", music: "Музыка", sfx: "Дыбыстар",
      mute: "Дыбыссыз", reset: "Прогресті өшіру", save: "Дайын",
    },
    pause: { title: "Кідіріс", resume: "Жалғастыру", restart: "Қайтадан", menu: "Мәзірге" },
    win: { title: "Жеңіс!", text: "Шырша аман, сыйлықтар түгел.", paradeTitle: "Жеңіс шеруі", paradeText: "Шақпақ сарбаз бен эльфтер Рождествоны құтқарды. Мереке жалғаса берсін!", next: "Келесі деңгей", again: "Қайта ойнау", levels: "Деңгейлерге", menu: "Мәзірге" },
    lose: { title: "Гоблиндер жеңді", text: "Шырша сыйлықсыз қалды.", again: "Қайталап көру", menu: "Мәзірге" },
    hints: {
      noEnergy: "Қуат жетпейді",
      cooldown: "Карточка әлі қайта зарядталуда",
      occupied: "Тор бос емес",
      wave: "Толқын басталды!",
      bossWave: "Гоблиндер королі!", mouseKing: "Тышқандар королі!",
      giantUnlocked: "Ашылған кейіпкер",
      mower: "Көгал шабатын машина!",
      drift: "Қар үйіндісі! Күрекпен тазалаңыз",
      storm: "Қар дауылы! Эльфтер баяулады",
    },
    rotate: "Экранды бұрыңыз",
    difficulty: { easy: "Жеңіл", normal: "Қалыпты", hard: "Қиын", insane: "Ақылсыз" },
    names: {
      generator: "Пешші эльф", shooter: "Қар лақтырушы эльф", wall: "Пряник күзетші", lights: "Электрик эльф", candy: "Кәмпит мина",
      snowGiant: "Қар алыбы", iceDragon: "Мұз айдаһары", polarBear: "Ақ аю", avalanche: "Көшкін", lantern: "Шамшы",
      basic: "Ұры гоблин", fast: "Шаңғышы гоблин", tank: "Гоблин-рыцарь", thief: "Гоблин-ниндзя",
      sapper: "Гоблин-бомбист", shaman: "Бақсы гоблин", boss: "Гоблиндер королі",
      flag: "Ту ұстаушы гоблин", paper: "Газетті гоблин", dancer: "Гоблин-биші", backup: "Қосымша биші гоблин",
      mouse: "Шапшаң секіретін тышқан", mouseHero: "Тас лақтырушы тышқан", mouseKing: "Тышқандар королі", nutcracker: "Шақпақ сарбаз", boxer: "Эльф-боксшы",
    },
    desc: {
      generator: "Әр 11 секунд сайын алаңға жұлдыз тастайды (+25 қуат).",
      shooter: "Өз қатарындағы гоблиндерге қар лақтырады. Зақым 20, қайта зарядталу 1.4 с.",
      wall: "Қалың қабырға. 450 HP. Тұрғанда гоблиндер өтпейді.",
      lights: "Бүкіл қатарға найзағаймен соғады. Зақым 7, қайта зарядталу 2.2 с.",
      candy: "Мина. 5 секундта қаруланады, кейін гоблин жақындағанда жарылады. Зақым 400, радиус 1.2 тор.",
      snowGiant: "Қабырға-алып. 1600 HP, гоблиндерді 0.6 торға кері итереді.",
      iceDragon: "Мұз айдаһары. Қатар бойынша соғады және гоблиндерді баяулатады (50% 3 с).",
      polarBear: "Аю табанымен 2 тор алға соғады. Зақым 60.",
      avalanche: "Қатардағы барлық гоблиндерді бір рет жояды. Кейін жоғалады.",
      lantern: "Шамшы. 1.5 тор радиустағы атқыштар 35% жиірек атады.",
      basic: "Қарапайым гоблин. Эльфтерді қаппен ұрады. 180 HP.",
      fast: "Жылдам шаңғышы. Нәзік, бірақ өте жүйрік. 120 HP.",
      tank: "Ауыр сауытты. 900 HP, баяу, бірақ қауіпті.",
      thief: "Ниндзя. Шыршаға жетіп, бұрылып, сыйлықты ұрлайды.",
      sapper: "Сапёр. Алдындағы эльфке бомба лақтырады.",
      shaman: "Бақсы. Көрші гоблиндерді емдейді.",
      boss: "Гоблиндер королі. Көмек шақырады, өте қалың.",
      flag: "Ту ұстаушы. Толқынды бастап келеді. 180 HP, жүйрік.",
      paper: "Газет — қалқан (320). Жыртсаңыз — гоблин ашуланып, жылдам жүгіріп, қатты ұрады. 220 HP.",
      dancer: "Алаңға шығып, төрт қосымша бишіні шақырады. Біреуі тірі тұрғанда жаңаларын шақыра береді. 320 HP.",
      backup: "Би тобының мүшесі. Бишінің қасында билеп тұрады. 200 HP.",
      mouse: "Жылдам секіретін, денсаулығы аз тышқан. 25 HP.",
      mouseHero: "Эльфтерге тас лақтыратын тышқан жауынгері. 70 HP.",
      mouseKing: "Тышқандар королі шапанының астынан әскерін шығарады.",
    },
    tutorial: {
      star: "Энергия жинау үшін түсіп жатқан жұлдызды басыңыз.",
      cardGen: "«Пешші эльф» карточкасын таңдаңыз: ол жаңа жұлдыздар жасайды.",
      placeGen: "Эльфті қою үшін жарқыраған торды басыңыз.",
      cardShoot: "Енді «Қар лақтырушы эльфті» таңдаңыз: ол гоблиндерді атады.",
      placeShoot: "Қар лақтырушыны жарқыраған торға қойыңыз: гоблиндер осы қатармен келеді.",
      shovel: "Күрек эльфті алып тастап, қуаттың жартысын қайтарады. Оны басыңыз.",
      end: "Дайын! Гоблиндер шыршаға келе жатыр, қорғаңыз. Жеңген сайын алыптар ашылады!",
      next: "Бастау",
      skip: "Оқуды өткізу",
    },
    levelInfo: {
      tutorial: {
        name: "Оқу", subtitle: "Алғашқы қадамдар",
        intro: ["Қош келдіңіз! Шыршаны қалай қорғау керектігін үйретемін.", "Жұлдыздарды басып жинаңыз: олармен эльфтер сатып алынады. Карточканы таңдап, эльфті торға қойыңыз.", "Күрекпен эльфті алып тастауға болады. Деңгейлерді жеңсеңіз, алыптар ашылады!"],
      },
      lvl1: {
        name: "Орман шеті", subtitle: "Алғашқы гоблиндер",
        intro: ["Хо-хо-хо! Рождество құтты болсын! Бірақ... менің сыйлықтарымды кім ұрлады?!", "Гоблиндер орман шетімен келе жатыр. Жұлдыздарды жинап, эльфтерді қойыңыз!"],
      },
      lvl2: {
        name: "Пряник алаңы", subtitle: "Гоблиндер ақылдана түсті",
        intro: ["Гоблиндер ақылдана түсті: газеттің артына тығылады!", "Газет аман кезде гоблин сабырлы. Жыртсаңыз — ашуланады!", "Алаңды қар басады. Қар үйінділерін күрекпен тазалаңыз."],
      },
      lvl3: {
        name: "Мұзды тоғай", subtitle: "Сапёрлер мен бақсылар",
        intro: ["Мұзды тоғай. Ұрылар сыйлықтарға қол созып қалды!", "Кәмпит миналар гоблин жақындағанда жарылады. Бомбистерден сақ болыңыз."],
      },
      lvl4: {
        name: "Сиқыршы орманы", subtitle: "Электриктер мен алыптар",
        intro: ["Сиқыршы орманы. Мұнда гоблиндер билейді, олардың би тобы таусылмайды!", "Электрик бүкіл қатарды соғады. Кейде қар дауылы көтеріліп, эльфтер баяулайды."],
      },
      lvl5: {
        name: "Гоблиндер тағы", subtitle: "Гоблиндер королімен соңғы шайқас",
        intro: ["Эльфтер таққа жетті. Гоблиндер королі өз патшалығын қорғауға өзі шықты!", "Корольді жеңіңіз — Рождествоға жол ашылады."],
      },
      lvl6: {
        name: "Гоблиндер тағы 2", subtitle: "Тышқандар королінің қарсы шабуылы",
        intro: ["Гоблиндер королі жеңілді. Алаңда Шақпақ сарбаз жұмбақ Тышқандар королімен кездеседі.", "Бірақ король берілгісі келмейді. Эльфтер, қар домалақтарын дайындаңдар!"],
      },
    },
  },

  en: {
    menu: {
      title: "Elves vs Goblins",
      cont: "Continue",
      progress: "Levels completed",
      newConfirm: "Start over? Completed levels and wins will be reset (settings are kept).",
      subtitle: "The goblins are coming for the presents. Protect the tree!",
      play: "Play",
      newGame: "New game",
      resetData: "Reset all data",
      settings: "Settings",
      back: "Back",
      howto: "Collect stars, place elves on the tiles and don't let the goblins reach the tree.",
      best: "Best",
      wins: "Wins",
      loading: "Loading…",
      keys: "1–9 cards, S shovel, Space pause, X speed up, M sound, F fullscreen, F3 debug",
      resetConfirm: "Really reset all progress, records and unlocked characters?",
      devOn: "Developer mode: ON", devOff: "Developer mode: OFF",
    },
    levels: { title: "Choose a level", locked: "Locked", start: "Start", back: "Back", unlocked: "Unlocked character" },
    hud: { wave: "Wave", energy: "Energy", lives: "Lives", shovel: "Shovel", mute: "Sound", next: "Next wave in" },
    intro: { tap: "Click to continue ▶", skip: "Esc — skip" },
    comicSkip: "Skip", finalBattleLabel: "THE NUTCRACKER VS THE MOUSE KING", finalBattleSub: "Elves against the mouse army",
    dev: { title: "Developer mode", level: "Level", wave: "Wave", jump: "Jump to wave", battle: "Go to final battle" },
    settings: {
      title: "Settings", language: "Language", difficulty: "Difficulty", music: "Music", sfx: "Sound effects",
      mute: "Mute", reset: "Reset progress", save: "Done",
    },
    pause: { title: "Paused", resume: "Resume", restart: "Restart", menu: "Menu" },
    win: { title: "Victory!", text: "The tree is safe and the presents are all there.", paradeTitle: "Victory Parade", paradeText: "The Nutcracker and the elves have saved Christmas. Let the celebration begin!", next: "Next level", again: "Play again", levels: "Levels", menu: "Menu" },
    lose: { title: "The goblins won", text: "The tree was left without presents.", again: "Try again", menu: "Menu" },
    hints: {
      noEnergy: "Not enough energy",
      cooldown: "Card is still recharging",
      occupied: "Tile is occupied",
      wave: "Wave incoming!",
      bossWave: "The Goblin King!", mouseKing: "The Mouse King!",
      giantUnlocked: "Character unlocked",
      mower: "Lawn mower!",
      drift: "Snow drift! Clear it with the shovel",
      storm: "Snowstorm! Elves are slowed",
    },
    rotate: "Rotate your screen",
    difficulty: { easy: "Easy", normal: "Normal", hard: "Hard", insane: "Insane" },
    names: {
      generator: "Stoker Elf", shooter: "Snowball Elf", wall: "Gingerbread Guard", lights: "Electrician Elf", candy: "Candy Mine",
      snowGiant: "Snow Giant", iceDragon: "Ice Serpent", polarBear: "Polar Bear", avalanche: "Avalanche", lantern: "Lantern Keeper",
      basic: "Thief Goblin", fast: "Skier Goblin", tank: "Armored Goblin Knight", thief: "Ninja Gift Thief",
      sapper: "Bomb-throwing Goblin", shaman: "Shaman Goblin", boss: "Goblin King",
      flag: "Goblin Standard-Bearer", paper: "Newspaper Goblin", dancer: "Dancer Goblin", backup: "Backup Dancer Goblin", mouse: "Raid Mouse", mouseHero: "Mouse Slinger", mouseKing: "Mouse King", nutcracker: "The Nutcracker", boxer: "Boxer Elf",
    },
    desc: {
      generator: "Drops a star onto the field every 11 seconds (+25 energy).",
      shooter: "Throws snowballs at goblins in its row. Damage 20, reload 1.4 s.",
      wall: "Thick wall. 450 HP. Goblins can't pass while it stands.",
      lights: "Strikes the whole row with lightning. Damage 7, reload 2.2 s.",
      candy: "Mine. Arms for 5 seconds, then explodes when a goblin comes near. Damage 400 within 1.2 tiles.",
      snowGiant: "Giant wall. 1600 HP, knocks goblins back 0.6 tiles.",
      iceDragon: "Ice serpent. Hits the row and slows goblins (50% for 3 s).",
      polarBear: "The bear swipes 2 tiles ahead. Damage 60.",
      avalanche: "Wipes every goblin in the row once. Disappears after use.",
      lantern: "Lantern Keeper. Shooters within 1.5 tiles fire 35% faster.",
      basic: "Plain goblin. Hits elves with a sack. 180 HP.",
      fast: "Fast skier. Fragile but very quick. 120 HP.",
      tank: "Heavy armored goblin. 900 HP, slow but dangerous.",
      thief: "Ninja. Reaches the tree, turns to face you and steals a gift.",
      sapper: "Sapper. Throws a bomb at the elf in front.",
      shaman: "Shaman. Heals nearby goblins.",
      boss: "The Goblin King. Summons reinforcements, very tough.",
      flag: "Standard-bearer. Arrives first and heralds a wave. 180 HP, fast.",
      paper: "The newspaper is a shield (320). Tear it and he rages: runs faster and hits harder. 220 HP.",
      dancer: "Runs onto the lawn and summons four backup dancers. While any survives, he keeps calling new ones. 320 HP.",
      backup: "Backup dancer. Holds formation around the dancer. 200 HP.",
      mouse: "A fast jumping mouse with little health. 25 HP.",
      mouseHero: "A mouse warrior that throws stones at elves. 70 HP.",
      mouseKing: "The Mouse King releases his army from beneath his cloak.",
    },
    tutorial: {
      star: "Click the falling star to collect energy.",
      cardGen: "Pick the Stoker Elf card: it makes new stars.",
      placeGen: "Click the highlighted tile to place the elf.",
      cardShoot: "Now pick the Snowball Elf: it shoots goblins.",
      placeShoot: "Place the snowball elf on the highlighted tile: the goblins come along this row.",
      shovel: "The shovel removes an elf and refunds half the energy. Click it.",
      end: "Done! The goblins are heading for the tree, defend it. Win levels to unlock the giants!",
      next: "Start",
      skip: "Skip tutorial",
    },
    levelInfo: {
      tutorial: {
        name: "Tutorial", subtitle: "First steps",
        intro: ["Welcome! I will teach you how to defend the tree.", "Click stars to collect them: they buy elves. Pick a card and place the elf on a tile.", "The shovel removes an elf. Win levels to unlock the giants!"],
      },
      lvl1: {
        name: "Forest Edge", subtitle: "The first goblins",
        intro: ["Ho-ho-ho! Merry Christmas! But... who stole my presents?!", "The goblins are coming through the forest edge. Collect stars and place your elves!"],
      },
      lvl2: {
        name: "Gingerbread Glade", subtitle: "The goblins got smarter",
        intro: ["The goblins got smarter: they hide behind newspapers!", "While the paper holds, the goblin stays calm. Tear it and he goes berserk!", "The field also gets buried in snow. Clear the drifts with the shovel."],
      },
      lvl3: {
        name: "Frozen Grove", subtitle: "Sappers and shamans",
        intro: ["Frozen Grove. The thieves are already reaching for the presents!", "Candy mines explode when a goblin is near. Watch out for the bombers."],
      },
      lvl4: {
        name: "Witch's Thicket", subtitle: "Electricians and giants",
        intro: ["Witch's Thicket. The goblins dance here, and their backup never ends!", "The electrician hits the whole row. Sometimes a snowstorm hits and slows your elves."],
      },
      lvl5: {
        name: "Goblin Throne", subtitle: "The final battle with the Goblin King",
        intro: ["The elves have reached the throne. The Goblin King comes out to defend his kingdom!", "Defeat the king and the road to Christmas will be clear."],
      },
      lvl6: {
        name: "Goblin Throne 2", subtitle: "The Mouse King strikes back",
        intro: ["The Goblin King has fallen. The Nutcracker meets a mysterious Mouse King on the field.", "But the king refuses to surrender. Elves, get your snowballs ready!"],
      },
    },
  },

  be: {
    menu: {
      title: "Эльфы супраць гоблінаў",
      cont: "Працягнуць",
      progress: "Пройдзена ўзроўняў",
      newConfirm: "Пачаць нанова? Пройдзеныя ўзроўні і перамогі будуць скінуты (наладкі застануцца).",
      subtitle: "Гобліны ідуць па падарункі. Абараніце ёлку!",
      play: "Гуляць",
      newGame: "Новая гульня",
      resetData: "Скінуць усе даныя",
      settings: "Наладкі",
      back: "Назад",
      howto: "Збірайце зоркі, стаўце эльфаў на клеткі і не пускайце гоблінаў да ёлкі.",
      best: "Рэкорд",
      wins: "Перамог",
      loading: "Загрузка…",
      keys: "1–9 карткі, S лапата, Прабел паўза, X паскарэнне, M гук, F на ўвесь экран, F3 адладка",
      resetConfirm: "Дакладна скінуць увесь прагрэс, рэкорды і адкрытых персанажаў?",
      devOn: "Рэжым распрацоўшчыка: уключаны", devOff: "Рэжым распрацоўшчыка: выключаны",
    },
    levels: { title: "Выберыце ўзровень", locked: "Заблакавана", start: "Пачаць", back: "Назад", unlocked: "Адкрыты персанаж" },
    hud: { wave: "Хваля", energy: "Энергія", lives: "Жыцці", shovel: "Лапата", mute: "Гук", next: "Наступная хваля праз" },
    intro: { tap: "Націсніце, каб працягнуць ▶", skip: "Esc — прапусціць" },
    comicSkip: "Прапусціць", finalBattleLabel: "ШЧАЎКУНЧЫК  VS  МЫШЫНЫ КАРОЛЬ", finalBattleSub: "Эльфы супраць мышынага войска",
    dev: { title: "Рэжым распрацоўшчыка", level: "Узровень", wave: "Хваля", jump: "Перайсці да хвалі", battle: "Адразу да фінальнай бітвы" },
    settings: {
      title: "Наладкі", language: "Мова", difficulty: "Складанасць", music: "Музыка", sfx: "Гукі",
      mute: "Без гуку", reset: "Скінуць прагрэс", save: "Гатова",
    },
    pause: { title: "Паўза", resume: "Працягнуць", restart: "Занову", menu: "У меню" },
    win: { title: "Перамога!", text: "Ёлка выратавана, падарункі цэлыя.", paradeTitle: "Парад пераможцаў", paradeText: "Шчаўкунчык і эльфы ўратавалі Каляды. Няхай свята працягваецца!", next: "Наступны ўзровень", again: "Гуляць зноў", levels: "Да ўзроўняў", menu: "У меню" },
    lose: { title: "Гобліны перамаглі", text: "Ёлка засталася без падарункаў.", again: "Паспрабаваць зноў", menu: "У меню" },
    hints: {
      noEnergy: "Не хапае энергіі",
      cooldown: "Картка яшчэ перазараджаецца",
      occupied: "Клетка занята",
      wave: "Хваля ідзе!",
      bossWave: "Кароль гоблінаў!", mouseKing: "Мышыны кароль!",
      giantUnlocked: "Адкрыты персанаж",
      mower: "Газонакасілка!",
      drift: "Гурба! Расчысціце лапатай",
      storm: "Снежная бура! Эльфы запаволены",
    },
    rotate: "Павярніце экран",
    difficulty: { easy: "Лёгкая", normal: "Звычайная", hard: "Складаная", insane: "Вар'яцкая" },
    names: {
      generator: "Эльф-качагар", shooter: "Эльф-снежкакідальнік", wall: "Пернікавы вартаўнік", lights: "Эльф-электрык", candy: "Цукеркавая міна",
      snowGiant: "Снежны велікан", iceDragon: "Ледзяны змей", polarBear: "Белы мядзведзь", avalanche: "Лавіна", lantern: "Ліхтарнік",
      basic: "Гоблін-зладзей", fast: "Гоблін-лыжнік", tank: "Гоблін-рыцар", thief: "Гоблін-ніндзя",
      sapper: "Гоблін-бамбіст", shaman: "Гоблін-шаман", boss: "Кароль гоблінаў",
      flag: "Гоблін-харугвеносец", paper: "Гоблін з газетай", dancer: "Гоблін-танцор", backup: "Гоблін-падтанцоўшчык",
      mouse: "Мыш-налётчык", mouseHero: "Мыш-камнямёт", mouseKing: "Мышыны кароль", nutcracker: "Шчаўкунчык", boxer: "Эльф-баксёр",
    },
    desc: {
      generator: "Кожныя 11 секунд кідае зорку на поле (+25 энергіі).",
      shooter: "Кідае снежкі ў гоблінаў у сваім радку. Урон 20, перазарадка 1.4 с.",
      wall: "Тоўстая сцяна. 450 HP. Пакуль стаіць — гобліны не праходзяць.",
      lights: "Б'е маланкай па ўсім радку адразу. Урон 7, перазарадка 2.2 с.",
      candy: "Міна. Узводзіцца 5 секунд, потым выбухае каля гобліна. Урон 400 у радыусе 1.2 клеткі.",
      snowGiant: "Вялікан-сцяна. 1600 HP, адкідвае гоблінаў на 0.6 клеткі.",
      iceDragon: "Ледзяны змей. Б'е па радку і запавольвае гоблінаў (50% на 3 с).",
      polarBear: "Мядзведзь б'е лапай на 2 клеткі наперад. Урон 60.",
      avalanche: "Адзін раз зносіць усіх гоблінаў у радку. Знікае пасля выкарыстання.",
      lantern: "Ліхтарнік. Стралкі ў радыусе 1.5 клеткі страляюць на 35% часцей.",
      basic: "Звычайны гоблін. Б'е эльфаў мяшком. 180 HP.",
      fast: "Хуткі лыжнік. Далікатны, але вельмі шустры. 120 HP.",
      tank: "Цяжкі браняходзец. 900 HP, павольны, але небяспечны.",
      thief: "Ніндзя. Дабягае да ёлкі, паварочваецца і крадзе падарунак.",
      sapper: "Сапёр. Кідае бомбу ў эльфа наперадзе.",
      shaman: "Шаман. Лечыць суседніх гоблінаў.",
      boss: "Кароль гоблінаў. Выклікае падмогу, вельмі тоўсты.",
      flag: "Харугвеносец. Ідзе першым і прадвесціць хвалю. 180 HP, хуткі.",
      paper: "Газета — шчыт (320). Парвеш — гоблін у лютасці: бегае хутчэй і б'е мацней. 220 HP.",
      dancer: "Выходзіць на паляну і клічыць чатырох падтанцоўшчыкаў. Пакуль хтосьці жывы — клічыць новых. 320 HP.",
      backup: "Падтанцоўшчык. Стаіць у страі танцора і танцуе. 200 HP.",
      mouse: "Хуткая мыш, якая скача. 25 HP.",
      mouseHero: "Мышыны воін кідае камяні ў эльфаў. 70 HP.",
      mouseKing: "Мышыны кароль выпускае з плашча сваё войска.",
      boxer: "Хутка б’е бліжэйшых гоблінаў. 520 HP, 42 урону.",
    },
    tutorial: {
      star: "Націсніце на падаючую зорку, каб сабраць энергію.",
      cardGen: "Выберыце картку «Эльф-качагар»: ён стварае новыя зоркі.",
      placeGen: "Націсніце на падсветленую клетку, каб паставіць эльфа.",
      cardShoot: "Цяпер выберыце «Эльф-снежкакідальнік»: ён страляе па гоблінах.",
      placeShoot: "Пастаўце снежкакідальніка на падсветленую клетку: гобліны ідуць па гэтым радку.",
      shovel: "Лапата прыбірае эльфа і вяртае палову энергіі. Націсніце на яе.",
      end: "Гатова! Гобліны ідуць да ёлкі, абараняйце яе. За перамогі адкрываюцца веліканы!",
      next: "Пачаць",
      skip: "Прапусціць навучанне",
    },
    levelInfo: {
      tutorial: {
        name: "Навучанне", subtitle: "Першыя крокі",
        intro: ["Сардэчна запрашаем! Я навучу вас абараняць ёлку.", "Збірайце зоркі клікам: за іх купляюцца эльфы. Выберыце картку і пастаўце эльфа на клетку.", "Лапатай можна прыбраць эльфа. За перамогі на ўзроўнях адкрываюцца веліканы!"],
      },
      lvl1: {
        name: "Узлесак", subtitle: "Першыя гобліны",
        intro: ["Хо-хо-хо! З Калядамі! Але... хто ўкраў мае падарункі?!", "Гобліны ідуць праз узлесак. Збірайце зоркі і стаўце эльфаў!"],
      },
      lvl2: {
        name: "Пернікавая паляна", subtitle: "Гобліны паразумнелі",
        intro: ["Гобліны паразумнелі: хаваюцца за газетамі!", "Пакуль газета цэлая — гоблін спакойны. Парвеш — азвярэе!", "А яшчэ поле замятае снегам. Гурбы расчышчайце лапатай."],
      },
      lvl3: {
        name: "Ледзяны гай", subtitle: "Сапёры і шаманы",
        intro: ["Ледзяны гай. Злодзеі ўжо цягнуць рукі да падарункаў!", "Цукеркавыя міны выбухаюць, калі побач гоблін. Асцярожна з бамбістамі."],
      },
      lvl4: {
        name: "Ведзьмін гушчар", subtitle: "Электрыкі і веліканы",
        intro: ["Ведзьмін гушчар. Тут танцуюць гобліны, і іх падтанцоўка не канчаецца!", "Электрык б'е па ўсім радку. Часам налятае снежная бура — эльфы запавольваюцца."],
      },
      lvl5: {
        name: "Трон гоблінаў", subtitle: "Апошняя бітва з Каралём гоблінаў",
        intro: ["Эльфы дабраліся да трона. Кароль гоблінаў сам выходзіць абараняць сваё каралеўства!", "Пераможце караля — і шлях да Калядаў будзе вольны."],
      },
      lvl6: {
        name: "Трон гоблінаў 2", subtitle: "Мышыны кароль наносіць адказны ўдар",
        intro: ["Кароль гоблінаў пераможаны. Шчаўкунчык сустракае на полі загадкавага Мышынага караля.", "Але кароль не збіраецца здавацца. Эльфы, рыхтуйце снежкі!"],
      },
    },
  },
};

export const LANGS = { ru: "Русский", kk: "Қазақша", be: "Беларуская", en: "English" };

export const T = {};

export function setLang(code) {
  Object.assign(T, TEXTS[code] ?? TEXTS.ru);
}

setLang("ru");

T.finalStory = {
  ru: {
    intro: [
      { speaker: "Щелкунчик", who: "nutcracker", text: "Король гоблинов повержен. Подарки спасены... Но кто шевелится в снегу?" },
      { speaker: "Мышиный король", who: "king", text: "Рано празднуешь, Щелкунчик. Моя армия ещё не сказала последнего слова." },
      { speaker: "Щелкунчик", who: "nutcracker", text: "Эльфы, приготовьте снежки! Мы защитим Рождество!" },
      { speaker: "Мышиный король", who: "king", pose: "open", text: "Хватит разговоров! Выходите, мои мыши! Сметите их с поля!" },
    ],
    outro: [
      { speaker: "Мышиный король", who: "king", text: "Моя армия разбита... Неужели вы победили?" },
      { speaker: "Щелкунчик", who: "nutcracker", text: "Твои мыши больше не угрожают Рождеству." },
      { speaker: "Мышиный король", who: "king", text: "Сегодня вы победили, Щелкунчик. Я ухожу. Пусть это будет последнее сражение." },
    ],
  },
  kk: {
    intro: [
      { speaker: "Шақпақ сарбаз", who: "nutcracker", text: "Гоблиндер королі жеңілді. Сыйлықтар құтқарылды... Бірақ қар астында не қозғалып жатыр?" },
      { speaker: "Тышқандар королі", who: "king", text: "Әлі ерте қуанасың, Шақпақ сарбаз. Әскерім соңғы сөзін айтқан жоқ." },
      { speaker: "Шақпақ сарбаз", who: "nutcracker", text: "Эльфтер, қар домалақтарын дайындаңдар! Біз Рождествоны қорғаймыз!" },
      { speaker: "Тышқандар королі", who: "king", pose: "open", text: "Жетер! Шығыңдар, менің тышқандарым! Оларды алаңнан қуып жіберіңдер!" },
    ],
    outro: [
      { speaker: "Тышқандар королі", who: "king", text: "Әскерім жеңілді... Сендер шынымен жеңдіңдер ме?" },
      { speaker: "Шақпақ сарбаз", who: "nutcracker", text: "Енді сенің тышқандарың Рождествоға қауіп төндірмейді." },
      { speaker: "Тышқандар королі", who: "king", text: "Бүгін сендер жеңдіңдер, Шақпақ сарбаз. Мен кетемін. Бұл соңғы шайқас болсын." },
    ],
  },
  en: {
    intro: [
      { speaker: "The Nutcracker", who: "nutcracker", text: "The Goblin King is defeated. The presents are safe... But what is moving in the snow?" },
      { speaker: "The Mouse King", who: "king", text: "Do not celebrate yet, Nutcracker. My army has not had its final word." },
      { speaker: "The Nutcracker", who: "nutcracker", text: "Elves, get your snowballs ready! We will protect Christmas!" },
      { speaker: "The Mouse King", who: "king", pose: "open", text: "Enough talk! Come out, my mice! Drive them from the field!" },
    ],
    outro: [
      { speaker: "The Mouse King", who: "king", text: "My army is defeated... Have you really won?" },
      { speaker: "The Nutcracker", who: "nutcracker", text: "Your mice will threaten Christmas no more." },
      { speaker: "The Mouse King", who: "king", text: "You have won today, Nutcracker. I am leaving. Let this be our final battle." },
    ],
  },
  be: {
    intro: [
      { speaker: "Шчаўкунчык", who: "nutcracker", text: "Кароль гоблінаў пераможаны. Падарункі ўратаваныя... Але хто варушыцца ў снезе?" },
      { speaker: "Мышыны кароль", who: "king", text: "Рана святкуеш, Шчаўкунчык. Маё войска яшчэ не сказала апошняга слова." },
      { speaker: "Шчаўкунчык", who: "nutcracker", text: "Эльфы, рыхтуйце снежкі! Мы абаронім Каляды!" },
      { speaker: "Мышыны кароль", who: "king", pose: "open", text: "Хопіць размоў! Выходзьце, мае мышы! Зганіце іх з поля!" },
    ],
    outro: [
      { speaker: "Мышыны кароль", who: "king", text: "Маё войска разбіта... Няўжо вы перамаглі?" },
      { speaker: "Шчаўкунчык", who: "nutcracker", text: "Твае мышы больш не пагражаюць Калядам." },
      { speaker: "Мышыны кароль", who: "king", text: "Сёння вы перамаглі, Шчаўкунчык. Я сыходжу. Няхай гэта будзе апошняя бітва." },
    ],
  },
};


export const ELVES = {
  generator: {
    emoji: "🍵", color: "#ff9f43", sprite: "elf_generator",
    kind: "producer", cost: 50, recharge: 6, hp: 120,
    produce: 25, every: 11,
  },
  shooter: {
    emoji: "❄️", color: "#58c26b", sprite: "elf_shooter",
    kind: "shooter", cost: 100, recharge: 5, hp: 140,
    damage: 25, every: 1.4, projSpeed: 6,
    projectile: "snowball",
    stateSprites: { aim: "elf_shooter_aim", throw: "elf_shooter_throw", after: "elf_shooter_after" },
  },
  wall: {
    emoji: "🍪", color: "#c98a4b", sprite: "elf_wall",
    kind: "wall", cost: 50, recharge: 12, hp: 800,
    hpFrames: ["elf_wall", "elf_wall_dmg1", "elf_wall_dmg2", "elf_wall_dmg3"],
  },
  lights: {
    emoji: "💡", color: "#ffe14d", sprite: "elf_lights",
    kind: "lightline", cost: 200, recharge: 9, hp: 180,
    damage: 18, every: 2.2,
    stateSprites: { aim: "elf_lights_angry" },
  },
  candy: {
    emoji: "🍬", color: "#ff6b81", sprite: "trap_candy",
    kind: "mine", cost: 25, recharge: 18, hp: 1,
    armedSprite: "trap_candy_armed",
    armTime: 5, damage: 400, radius: 1.2,
  },
};

export const ELF_ORDER = ["generator", "shooter", "wall", "candy"];

export const GIANTS = {
  snowGiant: {
    emoji: "⛄", color: "#cfe9ff", sprite: "giant_snow",
    kind: "wall", cost: 125, recharge: 20, hp: 1600,
    knockback: 0.6,
    unlock: { level: "lvl2" },
  },
  iceDragon: {
    emoji: "🐉", color: "#7fd0ff", sprite: "giant_dragon",
    kind: "lightline", cost: 250, recharge: 22, hp: 400,
    damage: 18, every: 2.5, slow: { factor: 0.5, time: 3 },
    unlock: { level: "lvl5" },
  },
  polarBear: {
    emoji: "🐻‍❄️", color: "#e8f1f7", sprite: "giant_bear",
    kind: "melee", cost: 300, recharge: 25, hp: 1200,
    damage: 60, every: 1.2, reach: 2,
    unlock: { level: "lvl4" },
  },
  avalanche: {
    emoji: "🏔️", color: "#b8d4e8", sprite: "giant_avalanche",
    kind: "avalancheRow", cost: 200, recharge: 45, hp: 1,
    damage: 9999,
    unlock: { level: "lvl3" },
  },
  lantern: {
    emoji: "🏮", color: "#ffb347", sprite: "giant_lantern",
    kind: "aura", cost: 175, recharge: 30, hp: 700,
    radius: 1.5, fireRateBonus: 0.35,
    unlock: { level: "lvl3" },
  },
  boxer: {
    emoji: "🥊", color: "#e35b58", sprite: "giant_boxer_idle",
    kind: "melee", cost: 150, recharge: 18, hp: 520,
    damage: 42, every: 0.8, reach: 1.4,
    stateSprites: { throw: ["giant_boxer_punch1", "giant_boxer_punch2"], after: "giant_boxer_guard", aim: "giant_boxer_guard" },
    unlock: { level: "lvl6" },
  },
};

const frames = (name, from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${name}_${String(from + i).padStart(2, "0")}`);

export const GOBLINS = {
  basic: {
    emoji: "👺", color: "#7bb661", sprite: "goblin_basic",
    hp: 145, speed: 0.12, dps: 22, size: 1,
    anim: {
      idle: ["goblin_basic"],
      walk: frames("goblin_basic", 1, 3),
      hit: frames("goblin_basic", 4, 12),
      fps: 10,
      walkFps: 6,
    },
  },
  fast: {
    emoji: "🎿", color: "#9be564", sprite: "goblin_fast",
    hp: 100, speed: 0.27, dps: 20, size: 1,
    anim: {
      idle: ["goblin_fast"],
      walk: frames("goblin_fast", 1, 4),
      hit: frames("goblin_fast", 5, 7),
      fps: 10, walkFps: 13,
    },
  },
  tank: {
    emoji: "🛡️", color: "#8a9a8b", sprite: "goblin_armored_01",
    hp: 720, speed: 0.077, dps: 36, size: 1.15,
    anim: {
      idle: ["goblin_armored_01"],
      walk: frames("goblin_armored", 1, 2),
      hit: frames("goblin_armored", 3, 6),
      fps: 8, walkFps: 7,
    },
  },
  thief: {
    emoji: "🥷", color: "#6b8e5a", sprite: "goblin_ninja_01",
    hp: 145, speed: 0.19, dps: 16, size: 1,
    ability: "steal",
    anim: {
      idle: ["goblin_ninja_01"],
      walk: frames("goblin_ninja", 1, 3),
      turn: ["goblin_ninja_04"],
      steal: frames("goblin_ninja", 5, 8),
      fps: 9, walkFps: 9,
    },
  },
  sapper: {
    emoji: "💣", color: "#6caa4d", sprite: "goblin_bomber_01",
    hp: 160, speed: 0.1, dps: 13, size: 1.08,
    ability: "bomb", bombEvery: 8, bombDamage: 130,
    anim: {
      idle: ["goblin_bomber_01"],
      walk: frames("goblin_bomber", 1, 4),
      throw: frames("goblin_bomber", 5, 8),
      fps: 10, walkFps: 7,
    },
  },
  shaman: {
    emoji: "🔮", color: "#a56bd6", sprite: "goblin_shaman_01",
    hp: 280, speed: 0.1, dps: 12, size: 1,
    ability: "heal", healEvery: 2.0, healAmount: 80, healRadius: 3.5,
    anim: {
      walk: frames("goblin_shaman", 1, 4),
      heal: frames("goblin_shaman", 5, 10),
      after: frames("goblin_shaman", 11, 12),
      walkFps: 6,
      healFps: 10,
      afterFps: 5,
      afterTime: 0.4,
    },
  },
  boss: {
    emoji: "👑", color: "#5c7a4a", sprite: "goblin_boss_01",
    hp: 5000, speed: 0.055, dps: 110, size: 2.0,
    ability: "summon", summonEvery: 8, summonType: "basic",
    isBoss: true,
    anim: {
      idle: ["goblin_boss_01"],
      walk: frames("goblin_boss", 1, 2),
      hit: frames("goblin_boss", 3, 4),
      fps: 8, walkFps: 5,
    },
  },
  flag: {
    emoji: "🚩", color: "#d94f4f", sprite: "goblin_flag_01",
    hp: 180, speed: 0.24, dps: 20, size: 1,
    anim: {
      idle: ["goblin_flag_01"],
      walk: frames("goblin_flag", 1, 3),
      hit: frames("goblin_flag", 4, 5),
      fps: 10, walkFps: 9,
    },
  },
  paper: {
    emoji: "📰", color: "#b9b28a", sprite: "goblin_paper_01",
    hp: 176, paper: 15, speed: 0.09, dps: 21, size: 1.05,
    rageSpeed: 25.2, rageDps: 1.7,
    anim: {
      idle: ["goblin_paper_01"],
      walk: frames("goblin_paper", 1, 2),
      surprise: frames("goblin_paper_04", 3, 4),
      run: frames("goblin_paper", 5, 7),
      fps: 10, walkFps: 6, runFps: 12,
    },
  },
  dancer: {
    emoji: "💃", color: "#e06bd6", sprite: "goblin_dancer_01",
    hp: 320, speed: 0.2, dps: 25, size: 1.1,
    ability: "dance", danceEvery: 7, danceMax: 30,
    anim: {
      idle: ["goblin_dancer_01"],
      walk: frames("goblin_dancer", 1, 8),
      dance: frames("goblin_dancer", 1, 8),
      fps: 8, walkFps: 8, danceFps: 8,
    },
  },
  backup: {
    emoji: "🕺", color: "#6bd6c4", sprite: "goblin_backup_01",
    hp: 200, speed: 0.09, dps: 22, size: 1,
    anim: {
      idle: ["goblin_backup_01"],
      walk: frames("goblin_backup", 1, 8),
      dance: frames("goblin_backup", 1, 8),
      fps: 8, walkFps: 8, danceFps: 8,
    },
  },
  mouse: {
    emoji: "🐭", color: "#b9a6a0", sprite: "mouse_runner_01",
    hp: 25, speed: 0.42, dps: 13, size: 0.62,
    anim: {
      idle: ["mouse_runner_01"],
      walk: frames("mouse_runner", 1, 4),
      hit: frames("mouse_runner", 1, 4),
      fps: 12, walkFps: 16,
    },
  },
  mouseHero: {
    emoji: "🐀", color: "#8e7771", sprite: "mouse_guard_01",
    hp: 70, speed: 0.2, dps: 18, size: 0.82,
    ability: "stone", rockEvery: 4.5, rockDamage: 45,
    anim: {
      idle: ["mouse_guard_01"],
      walk: frames("mouse_guard", 1, 2),
      throw: frames("mouse_guard", 3, 5),
      fps: 10, walkFps: 8,
    },
  },
    mouseKing: {
        emoji: "👑",
        color: "#8060a8",
        sprite: "mouse_king",
        hp: 1500,
        speed: 0.32,
        dps: 0,
        dpsMul: 1,
        rageDps: 1,
        size: 1.5,
        swordDamage: 25,
        swordCooldown: 1.5,
        swordAnimationDuration: 0.55,
        isBoss: true,
        anim: {
            idle: ["mouse_king"],
            walk: ["mouse_king"],
            hit: frames("mouse_king_sword", 1, 4),
            fps: 12,
            walkFps: 5
        }
}
};

export const MOUSE_KING = {
    hp: 1500,
    maxHp: 1500,
    speed: 0.32,
    swordDamage: 25,
    swordRange: 1.7,
    swordCooldown: 1.5,
    swordAnimationDuration: 0.55,
    swordHitMoment: 0.25,
    canAttackElves: true,
    canAttackNutcracker: true,
    swordFrames: [
        "mouse_king_sword_01",
        "mouse_king_sword_02",
        "mouse_king_sword_03",
        "mouse_king_sword_04"
    ]
};

export const LEVELS = [
  {
    id: "tutorial",
    tutorial: true,
    waves: [
      { delay: 25, spawns: [{ type: "basic", count: 3, interval: 10, start: 0, row: 2 }] },
      { delay: 10, spawns: [{ type: "basic", count: 4, interval: 8, start: 0, row: 2 }] },
    ],
  },
  {
    id: "lvl1",
    waves: [
      { delay: 20, spawns: [{ type: "basic", count: 3, interval: 10, start: 0 }] },
      { delay: 8, spawns: [{ type: "basic", count: 5, interval: 7, start: 0 }] },
      { delay: 8, spawns: [
          { type: "basic", count: 7, interval: 6, start: 0 },
          { type: "fast", count: 2, interval: 10, start: 12 }] },
    ],
  },
  {
    id: "lvl2",
    waves: [
      { delay: 16, spawns: [
          { type: "basic", count: 4, interval: 7, start: 0 },
          { type: "paper", count: 1, interval: 0, start: 10 }] },
      { delay: 8, spawns: [
          { type: "basic", count: 5, interval: 6, start: 0 },
          { type: "paper", count: 2, interval: 12, start: 8 }] },
      { delay: 8, spawns: [
          { type: "tank", count: 1, interval: 0, start: 6 },
          { type: "basic", count: 5, interval: 6, start: 0 },
          { type: "fast", count: 3, interval: 7, start: 4 }] },
      { delay: 8, spawns: [
          { type: "paper", count: 3, interval: 9, start: 0 },
          { type: "tank", count: 2, interval: 14, start: 8 },
          { type: "basic", count: 4, interval: 6, start: 4 }] },
    ],
  },
  {
    id: "lvl3",
    waves: [
      { delay: 12, spawns: [
          { type: "fast", count: 4, interval: 6, start: 0 },
          { type: "thief", count: 2, interval: 10, start: 6 },
          { type: "basic", count: 4, interval: 6, start: 12 }] },
      { delay: 8, spawns: [
          { type: "paper", count: 3, interval: 9, start: 0 },
          { type: "sapper", count: 2, interval: 12, start: 4 },
          { type: "basic", count: 4, interval: 6, start: 14 }] },
      { delay: 8, spawns: [
          { type: "tank", count: 2, interval: 12, start: 0 },
          { type: "thief", count: 3, interval: 8, start: 4 },
          { type: "fast", count: 4, interval: 5, start: 10 }] },
      { delay: 8, spawns: [
          { type: "sapper", count: 3, interval: 10, start: 0 },
          { type: "paper", count: 3, interval: 8, start: 6 },
          { type: "tank", count: 2, interval: 14, start: 10 }] },
      { delay: 8, spawns: [
          { type: "thief", count: 4, interval: 7, start: 0 },
          { type: "fast", count: 6, interval: 4, start: 4 },
          { type: "tank", count: 3, interval: 10, start: 8 },
          { type: "sapper", count: 2, interval: 12, start: 12 }] },
    ],
  },
  {
    id: "lvl4",
    waves: [
      { delay: 12, spawns: [
          { type: "shaman", count: 2, interval: 12, start: 0 },
          { type: "basic", count: 6, interval: 5, start: 3 },
          { type: "paper", count: 2, interval: 10, start: 8 }] },
      { delay: 8, spawns: [
          { type: "dancer", count: 1, interval: 0, start: 4 },
          { type: "fast", count: 5, interval: 5, start: 0 },
          { type: "thief", count: 2, interval: 10, start: 8 }] },
      { delay: 8, spawns: [
          { type: "tank", count: 3, interval: 10, start: 0 },
          { type: "shaman", count: 2, interval: 10, start: 4 },
          { type: "sapper", count: 2, interval: 12, start: 8 }] },
      { delay: 8, spawns: [
          { type: "dancer", count: 2, interval: 14, start: 2 },
          { type: "paper", count: 4, interval: 8, start: 6 },
          { type: "thief", count: 3, interval: 9, start: 10 }] },
      { delay: 8, spawns: [
          { type: "shaman", count: 3, interval: 9, start: 0 },
          { type: "tank", count: 3, interval: 10, start: 4 },
          { type: "fast", count: 6, interval: 4, start: 10 },
          { type: "sapper", count: 3, interval: 9, start: 14 }] },
      { delay: 8, spawns: [
          { type: "dancer", count: 2, interval: 14, start: 0 },
          { type: "tank", count: 4, interval: 9, start: 4 },
          { type: "thief", count: 4, interval: 7, start: 8 },
          { type: "paper", count: 4, interval: 8, start: 12 }] },
    ],
  },
  {
    id: "lvl5",
    waves: [
      { delay: 12, spawns: [
          { type: "tank", count: 3, interval: 10, start: 0 },
          { type: "sapper", count: 3, interval: 9, start: 6 },
          { type: "paper", count: 3, interval: 9, start: 8 }] },
      { delay: 8, spawns: [
          { type: "fast", count: 8, interval: 3, start: 0 },
          { type: "thief", count: 4, interval: 7, start: 8 },
          { type: "shaman", count: 2, interval: 10, start: 6 }] },
      { delay: 8, spawns: [
          { type: "dancer", count: 2, interval: 14, start: 0 },
          { type: "tank", count: 3, interval: 9, start: 4 },
          { type: "paper", count: 4, interval: 7, start: 10 }] },
      { delay: 8, spawns: [
          { type: "thief", count: 5, interval: 6, start: 0 },
          { type: "sapper", count: 4, interval: 8, start: 4 },
          { type: "shaman", count: 3, interval: 9, start: 8 },
          { type: "basic", count: 8, interval: 3, start: 14 }] },
      { delay: 8, spawns: [
          { type: "tank", count: 5, interval: 8, start: 0 },
          { type: "paper", count: 5, interval: 7, start: 4 },
          { type: "dancer", count: 2, interval: 16, start: 8 }] },
      { delay: 8, spawns: [
          { type: "fast", count: 10, interval: 3, start: 0 },
          { type: "thief", count: 5, interval: 6, start: 6 },
          { type: "shaman", count: 3, interval: 9, start: 10 },
          { type: "sapper", count: 3, interval: 9, start: 14 }] },
      { delay: 8, spawns: [
          { type: "tank", count: 5, interval: 7, start: 0 },
          { type: "dancer", count: 3, interval: 12, start: 0 },
          { type: "paper", count: 5, interval: 6, start: 4 },
          { type: "thief", count: 4, interval: 7, start: 12 },
          { type: "boss", count: 1, interval: 0, start: 18, row: 2 }] },
    ],
  },
];

const fifthChapter = LEVELS.find((level) => level.id === "lvl5");
LEVELS.push({
  id: "lvl6",
  waves: [
    ...fifthChapter.waves.map((wave, index) => ({
      ...wave,
      delay: Math.max(5, (wave.delay ?? 8) - 1),
      spawns: wave.spawns.filter((spawn) => spawn.type !== "boss").map((spawn) => ({
        ...spawn,
        count: Math.ceil(spawn.count * 1.12),
        start: spawn.start + (index === 0 ? 0 : 1),
      })),
    })),
    { delay: 6, finale: true, boss: true, spawns: [] },
  ],
});

export const WAVES = LEVELS[LEVELS.length - 1].waves;
