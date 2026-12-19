// Встроенный каталог: используется в демо-режиме и как запасной, если лист «Каталог» пуст.
// Основной источник после деплоя: лист «Каталог» в Google Таблице.
window.DEFAULT_DATA = {
 "DEPTS": {
  "DM": {
   "label": "DM",
   "name": "Личные сообщения",
   "about": "Заказывает отдел продаж. Контент для чата с фанами: голосовые, PPV, кастомы."
  },
  "OF": {
   "label": "OF/F",
   "name": "Страница OnlyFans / Fansly",
   "about": "Посты на стену, welcome-сообщение, тизеры к рассылкам."
  },
  "VIP": {
   "label": "VIP",
   "name": "Платный контент",
   "about": "Платные посты, рассылки и контент для платной страницы."
  },
  "RD": {
   "label": "Reddit",
   "name": "Reddit",
   "about": "Фото и видео под сабреддиты. Всегда по правилам конкретного саба."
  },
  "TH": {
   "label": "Threads",
   "name": "Threads",
   "about": "Лайфстайл и общение. Только SFW."
  },
  "IG": {
   "label": "Inst",
   "name": "Instagram",
   "about": "Reels, сторис, посты. Только SFW, по правилам платформы."
  },
  "TT": {
   "label": "TikTok",
   "name": "TikTok",
   "about": "Тренды и говорящая голова. Только SFW, по правилам платформы."
  }
 },
 "CATALOG": [
  {
   "code": "DM-01",
   "dept": "DM",
   "title": "Голосовое «доброе утро / спокойной ночи»",
   "level": "SFW",
   "what": "Тёплое короткое сообщение без имени, для массовой рассылки.",
   "qty": "10–20 сек",
   "how": "Тихая комната",
   "avoid": "Фоновый шум, телевизор",
   "light": "none"
  },
  {
   "code": "DM-02",
   "dept": "DM",
   "title": "Голосовое-флирт",
   "level": "Teasing",
   "what": "Флирт и интрига, мягкое приглашение посмотреть новое.",
   "qty": "20–40 сек",
   "how": "Тихая комната",
   "avoid": "Называть цены голосом",
   "light": "none"
  },
  {
   "code": "DM-03",
   "dept": "DM",
   "title": "Selfie «только для тебя»",
   "level": "SFW",
   "what": "Selfie как будто отправляешь одному человеку: улыбка, взгляд в камеру.",
   "qty": "5 кадров",
   "how": "Дневной свет, камера на уровне глаз",
   "avoid": "Одинаковые кадры подряд",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-dm-03-1/600/800 https://picsum.photos/seed/cs-dm-03-2/600/800"
  },
  {
   "code": "DM-04",
   "dept": "DM",
   "title": "PPV-сет",
   "level": "Teasing",
   "what": "Один образ, смена поз и ракурсов. Уходит платным сообщением.",
   "qty": "15–20 кадров",
   "how": "Мягкий свет, спальня",
   "avoid": "Брендовые логотипы в кадре",
   "light": "two",
   "refs": "https://picsum.photos/seed/cs-dm-04-1/600/800 https://picsum.photos/seed/cs-dm-04-2/600/800"
  },
  {
   "code": "DM-05",
   "dept": "DM",
   "title": "PPV-видео",
   "level": "Explicit",
   "what": "По брифу, только в рамках твоего согласованного уровня.",
   "qty": "3–8 мин",
   "how": "Вертикально",
   "avoid": "Всё, что не согласовано с тобой заранее",
   "light": "two",
   "refs": "https://picsum.photos/seed/cs-dm-05-1/600/800 https://picsum.photos/seed/cs-dm-05-2/600/800"
  },
  {
   "code": "DM-06",
   "dept": "DM",
   "title": "Фото с именем фана",
   "level": "SFW",
   "what": "Листок с именем + селфи. Имя указано в заявке.",
   "qty": "1–3 кадра",
   "how": "Дневной свет",
   "avoid": "Ошибка в имени: проверь дважды",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-dm-06-1/600/800 https://picsum.photos/seed/cs-dm-06-2/600/800"
  },
  {
   "code": "DM-07",
   "dept": "DM",
   "title": "Голосовые-ответы на возражения",
   "level": "SFW",
   "what": "Набор: «дорого», «потом посмотрю», «а ты реальная?». Скрипт пришлёт отдел продаж.",
   "qty": "5–7 шт. по 10 сек",
   "how": "Тихая комната",
   "avoid": "Читать с листа монотонно",
   "light": "none"
  },
  {
   "code": "OF-01",
   "dept": "OF",
   "title": "Selfie на стену",
   "level": "SFW",
   "what": "Утро, кофе, сборы. Естественно, без позирования.",
   "qty": "5–8 кадров",
   "how": "Дневной свет у окна",
   "avoid": "Фильтры-маски, беспорядок",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-of-01-1/600/800 https://picsum.photos/seed/cs-of-01-2/600/800"
  },
  {
   "code": "OF-02",
   "dept": "OF",
   "title": "Зеркальное селфи в образе",
   "level": "SFW",
   "what": "Полный рост, 2–3 позы.",
   "qty": "10 кадров",
   "how": "Тёплый свет, чистое зеркало",
   "avoid": "Телефон закрывает лицо",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-of-02-1/600/800 https://picsum.photos/seed/cs-of-02-2/600/800"
  },
  {
   "code": "OF-03",
   "dept": "OF",
   "title": "Видео-приветствие",
   "level": "SFW",
   "what": "Привет, пару слов о себе, приглашение написать в личку. Уходит в welcome.",
   "qty": "15–30 сек",
   "how": "Вертикально, лицо по центру",
   "avoid": "Музыка на фоне",
   "light": "ring",
   "refs": "https://picsum.photos/seed/cs-of-03-1/600/800 https://picsum.photos/seed/cs-of-03-2/600/800"
  },
  {
   "code": "OF-04",
   "dept": "OF",
   "title": "Мой день",
   "level": "SFW",
   "what": "Нарезка обычного дня: кофе, сборы, прогулка.",
   "qty": "3–5 клипов по 10 сек",
   "how": "Естественный свет",
   "avoid": "Адрес, вид из окна, номера машин",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-of-04-1/600/800 https://picsum.photos/seed/cs-of-04-2/600/800"
  },
  {
   "code": "OF-05",
   "dept": "OF",
   "title": "Тизер к рассылке",
   "level": "Teasing",
   "what": "Короткий фрагмент из VIP или PPV, обрывается на интересном.",
   "qty": "10–20 сек или 2–3 фото",
   "how": "Как в основном контенте",
   "avoid": "Показывать главное",
   "light": "two",
   "refs": "https://picsum.photos/seed/cs-of-05-1/600/800 https://picsum.photos/seed/cs-of-05-2/600/800"
  },
  {
   "code": "VIP-01",
   "dept": "VIP",
   "title": "Полный сет",
   "level": "Teasing",
   "what": "Тематический сет в одном образе, 2–3 локации в квартире.",
   "qty": "25–30 кадров",
   "how": "Мягкий свет, однотонный фон",
   "avoid": "Повтор образа из прошлых 4 недель",
   "light": "two",
   "refs": "https://picsum.photos/seed/cs-vip-01-1/600/800 https://picsum.photos/seed/cs-vip-01-2/600/800"
  },
  {
   "code": "VIP-02",
   "dept": "VIP",
   "title": "Полное видео",
   "level": "Explicit",
   "what": "По брифу, только в рамках твоего согласованного уровня.",
   "qty": "5–10 мин",
   "how": "Горизонтально и вертикально",
   "avoid": "Всё, что не согласовано с тобой заранее",
   "light": "two",
   "refs": "https://picsum.photos/seed/cs-vip-02-1/600/800 https://picsum.photos/seed/cs-vip-02-2/600/800"
  },
  {
   "code": "VIP-03",
   "dept": "VIP",
   "title": "Закулисье",
   "level": "SFW",
   "what": "Как готовишься к съёмке: макияж, выбор образа, смех, дубли.",
   "qty": "1–2 мин",
   "how": "Как есть",
   "avoid": "Чужие лица в кадре",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-vip-03-1/600/800 https://picsum.photos/seed/cs-vip-03-2/600/800"
  },
  {
   "code": "VIP-04",
   "dept": "VIP",
   "title": "Примерка образов",
   "level": "Teasing",
   "what": "3–5 образов, коротко комментируешь каждый.",
   "qty": "1–3 мин",
   "how": "Полный рост, штатив",
   "avoid": "Паузы, чтобы взять телефон",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-vip-04-1/600/800 https://picsum.photos/seed/cs-vip-04-2/600/800"
  },
  {
   "code": "RD-01",
   "dept": "RD",
   "title": "Верификация",
   "level": "SFW",
   "what": "Фото с листком: ник на Reddit, название саба и дата, от руки.",
   "qty": "2–3 кадра",
   "how": "Лицо и листок в фокусе",
   "avoid": "Печатный текст вместо руки",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-rd-01-1/600/800 https://picsum.photos/seed/cs-rd-01-2/600/800"
  },
  {
   "code": "RD-02",
   "dept": "RD",
   "title": "Фото под саб",
   "level": "SFW",
   "what": "Образ под тематику саба из заявки (спорт, косплей, домашнее и т.д.).",
   "qty": "5–10 кадров",
   "how": "Вертикально, естественно, как любительское",
   "avoid": "Студийный вид: на Reddit заходит «живое»",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-rd-02-1/600/800 https://picsum.photos/seed/cs-rd-02-2/600/800"
  },
  {
   "code": "RD-03",
   "dept": "RD",
   "title": "Серия одного образа",
   "level": "Teasing",
   "what": "3–5 разных кадров одного образа, чтобы постить в разные сабы.",
   "qty": "15 кадров",
   "how": "Разные ракурсы и фоны",
   "avoid": "Одинаковые кадры: сабы банят дубли",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-rd-03-1/600/800 https://picsum.photos/seed/cs-rd-03-2/600/800"
  },
  {
   "code": "RD-04",
   "dept": "RD",
   "title": "Короткое видео",
   "level": "Teasing",
   "what": "Короткий зацикленный клип: поворот, взгляд, улыбка.",
   "qty": "5–10 сек",
   "how": "Вертикально, без склеек",
   "avoid": "Водяные знаки других сайтов",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-rd-04-1/600/800 https://picsum.photos/seed/cs-rd-04-2/600/800"
  },
  {
   "code": "TH-01",
   "dept": "TH",
   "title": "Selfie + вопрос",
   "level": "SFW",
   "what": "Selfie, к которому пойдёт текст-вопрос подписчикам.",
   "qty": "3–5 кадров",
   "how": "Дневной свет",
   "avoid": "Откровенные образы",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-th-01-1/600/800 https://picsum.photos/seed/cs-th-01-2/600/800"
  },
  {
   "code": "TH-02",
   "dept": "TH",
   "title": "Лайфстайл-карусель",
   "level": "SFW",
   "what": "Еда, прогулка, образ дня, зеркало.",
   "qty": "5–8 кадров",
   "how": "Естественно",
   "avoid": "Откровенные образы",
   "light": "street",
   "refs": "https://picsum.photos/seed/cs-th-02-1/600/800 https://picsum.photos/seed/cs-th-02-2/600/800"
  },
  {
   "code": "IG-01",
   "dept": "IG",
   "title": "Reels по тренду",
   "level": "SFW",
   "what": "Тренд из заявки: звук и идея будут в комментарии.",
   "qty": "7–15 сек",
   "how": "Вертикально 9:16, свет спереди",
   "avoid": "Откровенные образы, ссылки на OF в кадре",
   "light": "ring",
   "refs": "https://picsum.photos/seed/cs-ig-01-1/600/800 https://picsum.photos/seed/cs-ig-01-2/600/800"
  },
  {
   "code": "IG-02",
   "dept": "IG",
   "title": "Сторис дня",
   "level": "SFW",
   "what": "5–7 коротких сторис: утро, дела, вечер.",
   "qty": "5–7 шт.",
   "how": "Вертикально",
   "avoid": "Геолокация и адрес",
   "light": "win",
   "refs": "https://picsum.photos/seed/cs-ig-02-1/600/800 https://picsum.photos/seed/cs-ig-02-2/600/800"
  },
  {
   "code": "IG-03",
   "dept": "IG",
   "title": "Пост-фото",
   "level": "SFW",
   "what": "Образ дня, красивый фон.",
   "qty": "5 кадров",
   "how": "Золотой час или окно",
   "avoid": "Откровенные образы",
   "light": "street",
   "refs": "https://picsum.photos/seed/cs-ig-03-1/600/800 https://picsum.photos/seed/cs-ig-03-2/600/800"
  },
  {
   "code": "TT-01",
   "dept": "TT",
   "title": "Тренд",
   "level": "SFW",
   "what": "Тренд из заявки: звук и идея будут в комментарии.",
   "qty": "7–15 сек",
   "how": "Вертикально 9:16",
   "avoid": "Откровенные образы, упоминание OF",
   "light": "ring",
   "refs": "https://picsum.photos/seed/cs-tt-01-1/600/800 https://picsum.photos/seed/cs-tt-01-2/600/800"
  },
  {
   "code": "TT-02",
   "dept": "TT",
   "title": "Говорящая голова / POV",
   "level": "SFW",
   "what": "Короткий рассказ или POV в камеру по теме из заявки.",
   "qty": "15–30 сек",
   "how": "Лицо по центру, тихо",
   "avoid": "Читать с экрана",
   "light": "ring",
   "refs": "https://picsum.photos/seed/cs-tt-02-1/600/800 https://picsum.photos/seed/cs-tt-02-2/600/800"
  },
  {
   "code": "TT-03",
   "dept": "TT",
   "title": "Собирайся со мной",
   "level": "SFW",
   "what": "Макияж и сборы, в конце готовый образ.",
   "qty": "30–60 сек",
   "how": "Свет спереди",
   "avoid": "Откровенные образы",
   "light": "ring",
   "refs": "https://picsum.photos/seed/cs-tt-03-1/600/800 https://picsum.photos/seed/cs-tt-03-2/600/800"
  },
  {"code":"FS-01","dept":"FS","title":"Пост на стену Fansly","level":"SFW","what":"Selfie или образ дня для стены Fansly.","qty":"5–8 кадров","how":"Дневной свет у окна","avoid":"Те же кадры, что ушли на OF","light":"win"},
  {"code":"FS-02","dept":"FS","title":"Тизер к рассылке Fansly","level":"Teasing","what":"Короткий фрагмент для анонса рассылки, обрывается на интересном.","qty":"10–20 сек или 2–3 фото","how":"Как в основном контенте","avoid":"Показывать главное","light":"two"},
  {"code":"OT-01","dept":"OT","title":"Задача по брифу","level":"SFW","what":"Всё, что не подходит под другие коды. Подробности в брифе заявки.","qty":"По брифу","how":"По брифу","avoid":"Начинать без брифа: уточни у отдела","light":"win"},
  {"code":"TV-01","dept":"TV","title":"Видео для OFTV","level":"SFW","what":"Горизонтальное видео по сценарию: влог, интервью, челлендж.","qty":"3–10 мин","how":"Горизонтально 16:9, свет спереди","avoid":"Откровенные образы: OFTV только SFW","light":"ring"},
  {"code":"TV-02","dept":"TV","title":"Разговорное видео","level":"SFW","what":"Говорящая голова по вопросам из заявки.","qty":"5–15 мин","how":"Горизонтально, тихая комната","avoid":"Читать с экрана","light":"ring"},
  {"code":"YT-01","dept":"YT","title":"Shorts","level":"SFW","what":"Вертикальный ролик по тренду или сценарию из заявки.","qty":"15–60 сек","how":"Вертикально 9:16, свет спереди","avoid":"Откровенные образы, упоминание OF","light":"ring"},
  {"code":"YT-02","dept":"YT","title":"Влог","level":"SFW","what":"Горизонтальный влог: день, поездка, сборы.","qty":"5–15 мин","how":"Горизонтально, естественный свет","avoid":"Адрес, номера машин, вид из окна","light":"street"}
 ],
 "LIGHT": {
  "win": {
   "name": "Окно сбоку",
   "for": "Selfie, сеты днём, Reddit, лайфстайл.",
   "steps": [
    "Встань в 1 метре от окна, повернись к нему лицом примерно наполовину (под 45°).",
    "С другой стороны поставь отражатель: белый лист, простыню или дверцу шкафа.",
    "Верхний свет в комнате выключи: он даёт жёлтые пятна и тени под глазами.",
    "Если солнце бьёт прямо, задёрни тюль: свет станет мягким."
   ],
   "no": "Стоять спиной к окну: лицо будет тёмным."
  },
  "ring": {
   "name": "Кольцевая лампа",
   "for": "Говорящая голова, Reels, TikTok, видео-приветствие.",
   "steps": [
    "Лампа прямо перед лицом, телефон в центре кольца.",
    "Высота: на уровне глаз или чуть выше.",
    "Тёплый или нейтральный свет (не холодный синий), яркость 60–80%.",
    "Расстояние до лица 50–80 см."
   ],
   "no": "Снимать в очках с кольцом в отражении: сдвинь лампу чуть вбок."
  },
  "two": {
   "name": "Две лампы",
   "for": "PPV и VIP сеты вечером, полные видео.",
   "steps": [
    "Основная лампа (софтбокс или лампа с абажуром) спереди-сбоку под 45°, чуть выше головы.",
    "Вторая лампа с другой стороны, в 2 раза слабее или дальше: она смягчает тени.",
    "Фон на 1–2 метра позади тебя, чтобы не было резкой тени на стене.",
    "Все лампы одной температуры: все тёплые или все нейтральные."
   ],
   "no": "Смешивать тёплые и холодные лампы: кожа будет разного цвета."
  },
  "street": {
   "name": "Улица, золотой час",
   "for": "Пост в Instagram, Threads, образ дня.",
   "steps": [
    "Снимай за 1 час до заката или через час после рассвета.",
    "Солнце сбоку-сзади: оно подсвечивает волосы, лицо в мягком свете.",
    "Если лицо тёмное, коснись лица на экране и подними яркость ползунком.",
    "Днём в яркое солнце уходи в тень дома или дерева."
   ],
   "no": "Снимать в полдень под прямым солнцем: тени под глазами и прищур."
  }
 }
};

// Сеты DM (демо и запасной вариант)
window.DEFAULT_DATA.STAGES = ["Дразнилка","Трипвайер 1","Трипвайер 2","Основной","Апсейл","Даунсейл"];
window.DEFAULT_DATA.LINES = ["База","Тематическое","Сезонное"];
window.DEFAULT_DATA.SETS = [
 {
  "id": "DM-B01",
  "dept": "DM",
  "line": "База",
  "sub": "",
  "title": "Базовый сет",
  "look": "Бельё или домашний образ из твоего гардероба",
  "location": "Спальня",
  "props": "Без реквизита",
  "refs": "https://picsum.photos/seed/cs-dm-b01-1/600/800 https://picsum.photos/seed/cs-dm-b01-2/600/800 https://picsum.photos/seed/cs-dm-b01-3/600/800",
  "base": ""
 },
 {
  "id": "DM-T01",
  "dept": "DM",
  "line": "Тематическое",
  "sub": "Фетиши",
  "title": "Ноги",
  "look": "Чулки или босиком, педикюр обязателен",
  "location": "Спальня",
  "props": "Каблуки, чулки",
  "refs": "https://picsum.photos/seed/cs-dm-t01-1/600/800 https://picsum.photos/seed/cs-dm-t01-2/600/800 https://picsum.photos/seed/cs-dm-t01-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-T02",
  "dept": "DM",
  "line": "Тематическое",
  "sub": "Фетиши",
  "title": "JOI",
  "look": "Образ на выбор, акцент на голос и взгляд в камеру",
  "location": "Спальня",
  "props": "Скрипт от отдела продаж",
  "refs": "https://picsum.photos/seed/cs-dm-t02-1/600/800 https://picsum.photos/seed/cs-dm-t02-2/600/800 https://picsum.photos/seed/cs-dm-t02-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-T03",
  "dept": "DM",
  "line": "Тематическое",
  "sub": "Сюжеты",
  "title": "Медсестра",
  "look": "Костюм медсестры",
  "location": "Спальня",
  "props": "Стетоскоп, шапочка",
  "refs": "https://picsum.photos/seed/cs-dm-t03-1/600/800 https://picsum.photos/seed/cs-dm-t03-2/600/800 https://picsum.photos/seed/cs-dm-t03-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-T04",
  "dept": "DM",
  "line": "Тематическое",
  "sub": "Сюжеты",
  "title": "Домохозяйка",
  "look": "Фартук, домашний образ",
  "location": "Кухня",
  "props": "Фартук, посуда",
  "refs": "https://picsum.photos/seed/cs-dm-t04-1/600/800 https://picsum.photos/seed/cs-dm-t04-2/600/800 https://picsum.photos/seed/cs-dm-t04-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-S01",
  "dept": "DM",
  "line": "Сезонное",
  "sub": "",
  "title": "Рождество",
  "look": "Красное, белое, пушистое",
  "location": "Гостиная",
  "props": "Ёлка, гирлянда, колпак",
  "refs": "https://picsum.photos/seed/cs-dm-s01-1/600/800 https://picsum.photos/seed/cs-dm-s01-2/600/800 https://picsum.photos/seed/cs-dm-s01-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-S02",
  "dept": "DM",
  "line": "Сезонное",
  "sub": "",
  "title": "День благодарения",
  "look": "Тёплый осенний образ",
  "location": "Кухня",
  "props": "Тыква, плед",
  "refs": "https://picsum.photos/seed/cs-dm-s02-1/600/800 https://picsum.photos/seed/cs-dm-s02-2/600/800 https://picsum.photos/seed/cs-dm-s02-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-S03",
  "dept": "DM",
  "line": "Сезонное",
  "sub": "",
  "title": "День святого Валентина",
  "look": "Красное или розовое бельё",
  "location": "Спальня",
  "props": "Розы, лепестки, свечи",
  "refs": "https://picsum.photos/seed/cs-dm-s03-1/600/800 https://picsum.photos/seed/cs-dm-s03-2/600/800 https://picsum.photos/seed/cs-dm-s03-3/600/800",
  "base": "DM-B01"
 },
 {
  "id": "DM-S04",
  "dept": "DM",
  "line": "Сезонное",
  "sub": "",
  "title": "Хэллоуин",
  "look": "Костюм на выбор: ведьма, кошка, вампир",
  "location": "Гостиная",
  "props": "Тыква, свечи, маска",
  "refs": "https://picsum.photos/seed/cs-dm-s04-1/600/800 https://picsum.photos/seed/cs-dm-s04-2/600/800 https://picsum.photos/seed/cs-dm-s04-3/600/800",
  "base": "DM-B01"
 }
];
window.DEFAULT_DATA.ELEMENTS = [
 {
  "set": "DM-B01",
  "stage": "Дразнилка",
  "format": "Фото",
  "volume": "1–2 кадра",
  "level": "SFW",
  "desc": "Бесплатный тизер в чат: взгляд в камеру, намёк на образ.",
  "light": "Окно сбоку, на уровне глаз",
  "avoid": "Показывать весь образ сразу"
 },
 {
  "set": "DM-B01",
  "stage": "Трипвайер 1",
  "format": "Фото",
  "volume": "3–5 кадров",
  "level": "Teasing",
  "desc": "Недорогой первый PPV: образ целиком, 3–5 разных поз.",
  "light": "Окно сбоку или две лампы",
  "avoid": "Одинаковые кадры подряд"
 },
 {
  "set": "DM-B01",
  "stage": "Трипвайер 2",
  "format": "Видео",
  "volume": "30–60 сек",
  "level": "Teasing",
  "desc": "Короткое видео: медленный поворот, игра с образом.",
  "light": "Две лампы, вертикально",
  "avoid": "Резкие движения, склейки"
 },
 {
  "set": "DM-B01",
  "stage": "Основной",
  "format": "Видео + фото",
  "volume": "3–5 мин + 10–15 кадров",
  "level": "Explicit",
  "desc": "Главная продажа сета. Только в рамках твоего согласованного уровня.",
  "light": "Две лампы, горизонтально и вертикально",
  "avoid": "Всё, что не согласовано заранее"
 },
 {
  "set": "DM-B01",
  "stage": "Апсейл",
  "format": "Видео",
  "volume": "5–8 мин",
  "level": "Explicit",
  "desc": "Продолжение основного: ближе, дольше, в той же локации.",
  "light": "Как в основном",
  "avoid": "Смена образа или локации"
 },
 {
  "set": "DM-B01",
  "stage": "Даунсейл",
  "format": "Фото",
  "volume": "5–8 кадров",
  "level": "Teasing",
  "desc": "Ветка от основного: дешевле, для тех, кто не купил основной.",
  "light": "Как в основном",
  "avoid": "Повтор кадров из трипвайеров"
 }
];

// Отделы и разделы
window.DEFAULT_DATA.DEPARTMENTS = {
 SALES: { mono: "S", name: "Продажи", icon: "dollar", sections: ["DM"] },
 BRAND: { mono: "B", name: "Бренд", icon: "spark", sections: ["OF", "FS", "VIP", "OT"] },
 TRAFFIC: { mono: "T", name: "Трафик", icon: "up", sections: ["IG", "TT", "RD", "TH", "TV", "YT"] }
};
Object.assign(window.DEFAULT_DATA.DEPTS, {
 OF: { label: "OnlyFans", name: "Страница OnlyFans", about: "Посты на стену, welcome-сообщение, тизеры к рассылкам." },
 FS: { label: "Fansly", name: "Страница Fansly", about: "Посты и тизеры для страницы Fansly." },
 VIP: { label: "VIP", name: "Платный контент", about: "Платные посты, рассылки и контент для платной страницы." },
 OT: { label: "Другое", name: "Другое", about: "Задачи бренда, которые не подходят под другие разделы." },
 IG: { label: "Inst", name: "Instagram", about: "Reels, сторис, посты. Только SFW, по правилам платформы." },
 TT: { label: "TikTok", name: "TikTok", about: "Тренды и говорящая голова. Только SFW, по правилам платформы." },
 RD: { label: "Reddit", name: "Reddit", about: "Фото и видео под сабреддиты. Всегда по правилам конкретного саба." },
 TH: { label: "Threads", name: "Threads", about: "Лайфстайл и общение. Только SFW." },
 TV: { label: "OFTV", name: "OFTV", about: "Горизонтальные SFW-видео для OFTV: влоги, интервью, челленджи." },
 YT: { label: "YouTube", name: "YouTube", about: "Shorts и влоги. Только SFW." }
});

/* Демо-фото для кодов без референсов (в рабочем боте фото берутся из таблицы). */
window.DEFAULT_DATA.CATALOG.forEach(c => {
  if (!c.refs && c.light !== 'none') c.refs = [1, 2].map(i => 'https://picsum.photos/seed/cs-' + c.code.toLowerCase() + '-' + i + '/600/800').join(' ');
});

/* Базовые сеты 2 и 3 и паки по категориям (только в «Базе») */
(function () {
  const D = window.DEFAULT_DATA;
  const pics = id => [1, 2, 3].map(i => 'https://picsum.photos/seed/cs-' + id.toLowerCase() + '-' + i + '/600/800').join(' ');
  const extra = [{"id": "DM-B02", "dept": "DM", "line": "База", "sub": "", "title": "Вечер дома", "look": "Мягкий домашний комплект или шёлковый халат", "location": "Гостиная", "props": "Плед, свечи, бокал", "base": "DM-B01"}, {"id": "DM-B03", "dept": "DM", "line": "База", "sub": "", "title": "Утро в постели", "look": "Оверсайз-рубашка или футболка поверх белья", "location": "Спальня", "props": "Кофе, белое постельное бельё", "base": "DM-B01"}].concat([{"id": "DM-B04", "dept": "DM", "line": "База", "sub": "", "title": "Selfie", "look": "Селфи от первого лица: лицо, улыбка, взгляд в камеру", "location": "Спальня", "props": "Без реквизита", "base": "DM-B01", "cats": "Selfie", "refs": "https://picsum.photos/seed/cs-dm-b04-1/600/800 https://picsum.photos/seed/cs-dm-b04-2/600/800 https://picsum.photos/seed/cs-dm-b04-3/600/800"}, {"id": "DM-B05", "dept": "DM", "line": "База", "sub": "", "title": "Boobs", "look": "Акцент на грудь: бельё, вырез, крупные планы", "location": "Спальня", "props": "Бельё на выбор", "base": "DM-B01", "cats": "Boobs", "refs": "https://picsum.photos/seed/cs-dm-b05-1/600/800 https://picsum.photos/seed/cs-dm-b05-2/600/800 https://picsum.photos/seed/cs-dm-b05-3/600/800"}, {"id": "DM-B06", "dept": "DM", "line": "База", "sub": "", "title": "Booty", "look": "Фигура сзади и в профиль: бёдра, линия спины", "location": "Спальня", "props": "Зеркало", "base": "DM-B01", "cats": "Booty", "refs": "https://picsum.photos/seed/cs-dm-b06-1/600/800 https://picsum.photos/seed/cs-dm-b06-2/600/800 https://picsum.photos/seed/cs-dm-b06-3/600/800"}, {"id": "DM-B07", "dept": "DM", "line": "База", "sub": "", "title": "Striptease", "look": "Медленный танец и постепенное раздевание", "location": "Спальня", "props": "Музыка, мягкий свет", "base": "DM-B01", "cats": "Striptease", "refs": "https://picsum.photos/seed/cs-dm-b07-1/600/800 https://picsum.photos/seed/cs-dm-b07-2/600/800 https://picsum.photos/seed/cs-dm-b07-3/600/800"}]);
  extra.forEach(x => { x.refs = x.refs || pics(x.id); x.cats = x.cats || ''; });
  const i = D.SETS.findIndex(x => x.id === 'DM-B01');
  D.SETS.splice(i + 1, 0, ...extra.filter(x => !D.SETS.some(y => y.id === x.id)));
  D.SET_CATS = [
    { name: 'Selfie', note: 'От первого лица, взгляд в камеру, лицо и улыбка' },
    { name: 'Boobs', note: 'Акцент на грудь: бельё, вырез, крупные планы' },
    { name: 'Booty', note: 'Фигура сзади и в профиль, бёдра, линия спины' },
    { name: 'Striptease', note: 'Медленный танец и постепенное раздевание' },
  ];
})();
