/**
 * Content Studio: бот + API для мини-аппа.
 * Работает внутри Google Таблицы (Расширения → Apps Script).
 *
 * Свойства скрипта (Настройки проекта → Свойства скрипта):
 *   BOT_TOKEN  — токен бота из BotFather (никому не показывать, в GitHub не класть)
 *   WEBAPP_URL — адрес мини-аппа на GitHub Pages, например https://name.github.io/Content-Studio/
 *   API_URL    — адрес веб-приложения этого скрипта (…/exec), появляется после «Развернуть»
 */

const SHEETS = {
  requests: 'Заявки',
  people: 'Люди',
  catalog: 'Каталог',
  sets: 'Сеты',
  elements: 'Элементы',
};

const REQ_HEAD = ['ID', 'Создана', 'Отдел', 'Модель', 'Коды', 'Срок', 'Бриф', 'Референсы',
  'Кастом', 'Ник фана', 'Формат', 'Уровень', 'Сумма', 'Статус', 'Обновлена', 'Автор', 'Уведомлено', 'Ступени', 'Локация', 'Объём', 'Образ', 'Имя для обращения', 'Не делать'];
const PEOPLE_HEAD = ['Telegram ID', 'Имя', 'Роль', 'Отдел', 'Модель'];
const CATALOG_HEAD = ['Код', 'Отдел', 'Название', 'Уровень', 'Что снять', 'Количество', 'Как снять', 'Избегать', 'Свет', 'Референсы'];

const SETS_HEAD = ['ID сета', 'Отдел', 'Линейка', 'Подгруппа', 'Название', 'Образ', 'Локация', 'Реквизит', 'Референсы', 'Основа', 'Категории'];
const ELEMENTS_HEAD = ['ID сета', 'Ступень', 'Формат', 'Объём', 'Уровень', 'Описание', 'Свет/ракурс', 'Не делать'];
const STAGES = ['Дразнилка', 'Трипвайер 1', 'Трипвайер 2', 'Основной', 'Апсейл', 'Даунсейл'];
const LINES = ['База', 'Тематическое', 'Сезонное'];
// Отделы и их разделы (раздел = префикс кода и столбец «Отдел» в заявках, каталоге и сетах)
const DEPARTMENTS = {
  SALES: ['DM'],
  BRAND: ['OF', 'FS', 'VIP', 'OT'],
  TRAFFIC: ['IG', 'TT', 'RD', 'TH', 'TV', 'YT'],
};
const DEPTS = [].concat.apply([], Object.keys(DEPARTMENTS).map(k => DEPARTMENTS[k]));
/** Разделы, доступные человеку: админ — все, сотрудник — разделы своего отдела. */
function sectionsOf_(p) {
  if (p.role === 'админ') return DEPTS;
  if (DEPARTMENTS[p.dept]) return DEPARTMENTS[p.dept];
  return DEPTS.indexOf(p.dept) >= 0 ? [p.dept] : [];
}
function departmentOf_(section) { return Object.keys(DEPARTMENTS).find(k => DEPARTMENTS[k].indexOf(section) >= 0) || ''; }
const ROLES = ['админ', 'отдел', 'модель'];
const STATUSES = ['Новая', 'В работе', 'Снято', 'Загружено', 'Отменена'];
const MODEL_STATUSES = ['В работе', 'Снято', 'Загружено'];
const FORMATS = ['Фото', 'Видео', 'Голосовое', 'Фото + видео'];
const LEVELS = ['SFW', 'Teasing', 'Explicit'];

/* ---------------- Меню в таблице ---------------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Контент-бот')
    .addItem('1. Подготовить таблицу', 'setupSheets')
    .addItem('2. Подключить бота', 'connectBot')
    .addSeparator()
    .addItem('Разослать уведомления по новым строкам', 'notifyPending')
    .addItem('Проверить подключение', 'checkBot')
    .addToUi();
}

function setupSheets() {
  const ss = SpreadsheetApp.getActive();
  const req = ensureSheet_(ss, SHEETS.requests, REQ_HEAD);
  const people = ensureSheet_(ss, SHEETS.people, PEOPLE_HEAD);
  const cat = ensureSheet_(ss, SHEETS.catalog, CATALOG_HEAD);

  if (cat.getLastRow() < 2) {
    const rows = SEED_CATALOG.map(c => [c.code, c.dept, c.title, c.level, c.what, c.qty, c.how, c.avoid, c.light, c.refs || '']);
    cat.getRange(2, 1, rows.length, CATALOG_HEAD.length).setValues(rows);
  }
  const sets = ensureSheet_(ss, SHEETS.sets, SETS_HEAD);
  const els = ensureSheet_(ss, SHEETS.elements, ELEMENTS_HEAD);
  if (sets.getLastRow() < 2) {
    const rows = SEED_SETS.map(x => [x.id, x.dept, x.line, x.sub, x.title, x.look, x.location, x.props, x.refs, x.base, x.cats || '']);
    sets.getRange(2, 1, rows.length, SETS_HEAD.length).setValues(rows);
  }
  if (els.getLastRow() < 2) {
    const rows = SEED_ELEMENTS.map(x => [x.set, x.stage, x.format, x.volume, x.level, x.desc, x.light, x.avoid]);
    els.getRange(2, 1, rows.length, ELEMENTS_HEAD.length).setValues(rows);
  }
  // в старой таблице дописываем новые столбцы заголовка
  [[req, REQ_HEAD], [cat, CATALOG_HEAD]].forEach(([sh, head]) => {
    if (sh.getLastColumn() < head.length) sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  });
  if (people.getLastRow() < 2) {
    people.getRange(2, 1, 2, PEOPLE_HEAD.length).setValues([
      ['', 'Вена', 'модель', '', 'Вена'],
      ['', 'Милан', 'модель', '', 'Милан'],
    ]);
  }

  // Выпадающие списки, чтобы в таблице ничего не писать руками
  const list = (vals) => SpreadsheetApp.newDataValidation().requireValueInList(vals, true).setAllowInvalid(false).build();
  people.getRange('C2:C').setDataValidation(list(ROLES));
  people.getRange('D2:D').setDataValidation(list(Object.keys(DEPARTMENTS)));
  req.getRange('C2:C').setDataValidation(list(DEPTS));
  req.getRange('I2:I').setDataValidation(list(['да', '']));
  req.getRange('K2:K').setDataValidation(list(FORMATS));
  req.getRange('L2:L').setDataValidation(list(LEVELS));
  req.getRange('N2:N').setDataValidation(list(STATUSES));
  req.getRange('F2:F').setNumberFormat('dd.MM.yyyy');
  cat.getRange('B2:B').setDataValidation(list(DEPTS));
  cat.getRange('D2:D').setDataValidation(list(LEVELS));
  sets.getRange('B2:B').setDataValidation(list(DEPTS));
  sets.getRange('C2:C').setDataValidation(list(LINES));
  els.getRange('B2:B').setDataValidation(list(STAGES));
  els.getRange('E2:E').setDataValidation(list(LEVELS));
  cat.getRange('I2:I').setDataValidation(list(['win', 'ring', 'two', 'street', 'none']));
  refreshModelDropdown_();

  // Каждые 5 минут рассылаем уведомления по строкам, добавленным руками
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'notifyPending')) {
    ScriptApp.newTrigger('notifyPending').timeBased().everyMinutes(5).create();
  }
  toast_('Таблица готова. Впиши свой Telegram ID в лист «Люди» с ролью «админ».');
}

function connectBot() {
  const api = prop_('API_URL');
  const app = prop_('WEBAPP_URL');
  if (!prop_('BOT_TOKEN') || !api || !app) {
    throw new Error('Заполни свойства скрипта BOT_TOKEN, WEBAPP_URL и API_URL (см. инструкцию).');
  }
  const wh = tg_('setWebhook', { url: api, drop_pending_updates: true, allowed_updates: ['message'] });
  const mb = tg_('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Кабинет', web_app: { url: appUrl_() } } });
  tg_('setMyCommands', { commands: [{ command: 'start', description: 'Мой ID и кнопка кабинета' }] });
  toast_('Вебхук: ' + (wh.ok ? 'ок' : wh.description) + '. Кнопка: ' + (mb.ok ? 'ок' : mb.description));
}

function checkBot() {
  const info = tg_('getWebhookInfo', {});
  const r = info.result || {};
  SpreadsheetApp.getUi().alert(
    'Вебхук: ' + (r.url ? 'подключён' : 'НЕ подключён') +
    '\nВ очереди: ' + (r.pending_update_count || 0) +
    (r.last_error_message ? '\nПоследняя ошибка: ' + r.last_error_message : '\nОшибок нет'));
}

/* ---------------- Вход: Telegram и мини-апп ---------------- */

function doGet() {
  return ContentService.createTextOutput('Content Studio API работает.');
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }

  if (body.update_id !== undefined) {
    try { handleUpdate_(body); } catch (err) { console.error(err); }
    return; // ничего не возвращаем: так Telegram получает 200 без редиректа
  }

  try {
    return json_({ ok: true, data: handleApi_(body) });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

/* ---------------- Бот ---------------- */

function handleUpdate_(u) {
  const cache = CacheService.getScriptCache();
  const key = 'upd_' + u.update_id;
  if (cache.get(key)) return; // Telegram иногда присылает повтор
  cache.put(key, '1', 21600);

  const m = u.message;
  if (!m || !m.chat || m.chat.type !== 'private') return;
  const id = String(m.from.id);
  const person = findPerson_(id);
  const name = [m.from.first_name, m.from.last_name].filter(Boolean).join(' ');

  if (!person) {
    send_(id, 'Привет! Твой Telegram ID: <code>' + id + '</code>\nПерешли его менеджеру, чтобы тебе открыли кабинет.');
    adminIds_().forEach(a => send_(a,
      'Новый человек в боте: ' + esc_(name) + (m.from.username ? ' @' + esc_(m.from.username) : '') +
      '\nID: <code>' + id + '</code>\nДобавь его в лист «Люди».'));
    return;
  }
  const hello = person.role === 'модель'
    ? 'Привет, ' + esc_(person.model || person.name) + '! Здесь твои задачи на съёмку.'
    : 'Привет, ' + esc_(person.name || name) + '! Роль: ' + person.role + (person.dept ? ', отдел ' + person.dept : '') + '.';
  send_(id, hello + '\nТвой ID: <code>' + id + '</code>', openButton_());
}

/* ---------------- API мини-аппа ---------------- */

function handleApi_(b) {
  const tgUser = verifyInitData_(b.initData || '');
  const me = findPerson_(String(tgUser.id));
  if (!me) throw new Error('NO_ACCESS:' + tgUser.id);
  const staff = me.role === 'админ' || me.role === 'отдел';

  switch (b.action) {
    case 'me':
      return {
        me: { id: me.id, name: me.name || tgUser.first_name, role: me.role, dept: me.dept, model: me.model,
          department: DEPARTMENTS[me.dept] ? me.dept : departmentOf_(me.dept), sections: staff ? sectionsOf_(me) : [] },
        models: staff ? models_() : [],
        catalog: readCatalog_(),
        sets: readSets_(),
        elements: readElements_(),
      };

    case 'list': {
      let rows = readRequests_();
      if (me.role === 'модель' || b.model) {
        // кабинет модели (или его превью для отдела): без отменённых и без суммы
        const model = me.role === 'модель' ? me.model : b.model;
        rows = rows.filter(r => r.model === model && r.status !== 'Отменена');
        rows.forEach(r => { delete r.price; delete r.fan; });
        return { requests: rows };
      }
      const allowed = sectionsOf_(me);
      rows = rows.filter(r => allowed.indexOf(r.dept) >= 0);
      if (b.dept) rows = rows.filter(r => r.dept === b.dept);
      else if (b.department && DEPARTMENTS[b.department]) rows = rows.filter(r => DEPARTMENTS[b.department].indexOf(r.dept) >= 0);
      return { requests: rows };
    }

    case 'create':
    case 'custom':
      if (!staff) throw new Error('Только для отделов');
      return { request: createRequest_(me, b) };

    case 'status':
      return { request: setStatus_(me, b.id, b.status, b.stage) };

    default:
      throw new Error('Неизвестное действие');
  }
}

function createRequest_(me, b) {
  const dept = b.dept;
  if (sectionsOf_(me).indexOf(dept) < 0) throw new Error('Выбери раздел своего отдела');
  if (!models_().some(m => m.name === b.model)) throw new Error('Выбери модель');
  const custom = b.action === 'custom';
  // Несколько сетов за раз: b.sets = [{set, location}], старый вариант b.set тоже работает.
  const picks = custom ? [] : (Array.isArray(b.sets) && b.sets.length ? b.sets : b.set ? [{ set: b.set, location: b.location }] : []);
  if (picks.length > 20) throw new Error('Не больше 20 сетов за раз');
  const allSets = picks.length ? readSets_() : [];
  const sets = picks.map(p => {
    const set = allSets.find(x => x.id === String(p && p.set) && x.dept === dept);
    if (!set) throw new Error('Сет ' + (p && p.set) + ' не найден в листе «Сеты»');
    return { set: set, location: clip_(p.location || set.location, 60) };
  });
  const codes = custom || sets.length ? '' : (b.codes || [])
    .filter(c => c && c.code && String(c.code).indexOf(dept + '-') === 0)
    .map(c => c.code + '×' + Math.max(1, Math.min(99, parseInt(c.qty, 10) || 1))).join(', ');
  if (!custom && !sets.length && !codes) throw new Error('Выбери хотя бы один код своего отдела');
  if (custom && !String(b.brief || '').trim()) throw new Error('Опиши, что происходит в кастоме');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  const reqs = [];
  try {
    const sh = sheet_(SHEETS.requests);
    let n = +nextId_(sh).slice(2);
    const now = new Date();
    const base = {
      created: now, dept: dept, model: b.model,
      deadline: b.deadline ? new Date(b.deadline + 'T12:00:00') : '',
      brief: clip_(b.brief, 2000), refs: clip_(b.refs, 1000),
      custom: custom ? 'да' : '', fan: custom ? clip_(b.fan, 100) : '',
      format: custom ? clip_(b.format, 30) : '', level: custom ? clip_(b.level, 30) : '',
      price: custom ? clip_(b.price, 30) : '', status: 'Новая', updated: now,
      author: me.name + ' (' + me.id + ')', notified: 'да',
      stages: '', location: custom ? clip_(b.location, 60) : '',
      volume: custom ? clip_(b.volume, 60) : '', look: custom ? clip_(b.look, 300) : '',
      callname: custom ? clip_(b.callname, 60) : '', avoid: custom ? clip_(b.avoid, 600) : '',
    };
    const variants = sets.length ? sets.map(x => ({ codes: x.set.id, stages: '{}', location: x.location })) : [{ codes: codes }];
    const rows = variants.map(v => {
      const req = Object.assign({}, base, v, { id: 'R-' + String(n++).padStart(4, '0') });
      reqs.push(req);
      return toRow_(req);
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  } finally {
    lock.releaseLock();
  }
  if (reqs.length === 1) notifyModel_(reqs[0]);
  else notifyModelMany_(reqs);
  return { id: reqs.map(r => r.id).join(', '), ids: reqs.map(r => r.id) };
}

function setStatus_(me, id, status, stage) {
  if (STATUSES.indexOf(status) < 0) throw new Error('Нет такого статуса');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let r;
  try {
    const sh = sheet_(SHEETS.requests);
    const data = sh.getDataRange().getValues();
    const i = data.findIndex((row, n) => n > 0 && String(row[0]) === String(id));
    if (i < 0) throw new Error('Заявка не найдена');
    r = fromRow_(data[i]);
    if (me.role === 'модель') {
      if (r.model !== me.model) throw new Error('Это не твоя заявка');
      if (MODEL_STATUSES.indexOf(status) < 0) throw new Error('Этот статус ставит менеджер');
    } else if (me.role === 'отдел' && sectionsOf_(me).indexOf(r.dept) < 0) {
      throw new Error('Заявка другого отдела');
    }
    r.updated = new Date();
    if (stage) {
      // статус одной ступени сета; общий статус считается по самой отстающей ступени
      if (STAGES.indexOf(stage) < 0) throw new Error('Нет такой ступени');
      const st = parseStages_(r.stages);
      st[stage] = status;
      r.stages = JSON.stringify(st);
      r.stage = stage;
      r.stageStatus = status;
      r.status = overallStatus_(st, elementsFor_(r.codes).map(e => e.stage));
      sh.getRange(i + 1, 18).setValue(r.stages);
    } else {
      r.status = status;
    }
    sh.getRange(i + 1, 14, 1, 2).setValues([[r.status, r.updated]]);
  } finally {
    lock.releaseLock();
  }
  if (me.role === 'модель') notifyDept_(r, me);
  else notifyModel_(r, true);
  return { id: r.id, status: r.status, stages: parseStages_(r.stages) };
}

function parseStages_(s) { try { return JSON.parse(s || '{}') || {}; } catch (e) { return {}; } }

function overallStatus_(st, stages) {
  const order = ['Новая', 'В работе', 'Снято', 'Загружено'];
  const vals = stages.map(x => order.indexOf(st[x] || 'Новая'));
  if (!vals.length) return 'Новая';
  const min = Math.min.apply(null, vals);
  if (min === 0 && vals.some(v => v > 0)) return 'В работе';
  return order[min];
}

/* ---------------- Сеты ---------------- */

function setLine_(r) {
  const set = readSets_().find(x => x.id === String(r.codes).trim());
  return set ? ' · ' + esc_(set.title) + (r.location || set.location ? ', ' + esc_(r.location || set.location) : '') : '';
}

function readSets_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEETS.sets);
  if (!sh || sh.getLastRow() < 2) return SEED_SETS;
  return sh.getDataRange().getValues().slice(1).filter(r => r[0]).map(r => ({
    id: String(r[0]).trim(), dept: String(r[1]).trim(), line: String(r[2]).trim(), sub: String(r[3]).trim(),
    title: String(r[4]), look: String(r[5]), location: String(r[6]), props: String(r[7]), refs: String(r[8] || ''),
    base: String(r[9] || '').trim(), cats: String(r[10] || '').trim(),
  }));
}

function readElements_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEETS.elements);
  if (!sh || sh.getLastRow() < 2) return SEED_ELEMENTS;
  return sh.getDataRange().getValues().slice(1).filter(r => r[0] && r[1]).map(r => ({
    set: String(r[0]).trim(), stage: String(r[1]).trim(), format: String(r[2]), volume: String(r[3]),
    level: String(r[4]), desc: String(r[5]), light: String(r[6]), avoid: String(r[7]),
  }));
}

/** Свои элементы сета, а если их нет — элементы базового сета (колонка «Основа»). */
function elementsFor_(setId) {
  const all = readElements_();
  const own = all.filter(e => e.set === setId);
  if (own.length) return own;
  const set = readSets_().find(x => x.id === setId);
  return set && set.base ? all.filter(e => e.set === set.base) : [];
}

/* ---------------- Уведомления ---------------- */

function notifyModel_(r, statusOnly) {
  const ids = people_().filter(p => p.role === 'модель' && p.model === r.model && p.id).map(p => p.id)
    .filter((x, i, a) => a.indexOf(x) === i);
  if (!ids.length) return false;
  let text;
  if (statusOnly) {
    text = 'Заявка ' + r.id + ': статус «' + r.status + '»';
  } else {
    text = (r.custom ? '🔥 <b>Кастом</b> ' : '📸 <b>Новая заявка</b> ') + r.id + ' от ' + r.dept +
      (r.codes ? '\n' + esc_(r.codes) + setLine_(r) : '') +
      (r.custom && r.format ? '\n' + esc_(r.format) + (r.volume ? ', ' + esc_(r.volume) : '') + (r.callname ? '\nОбращение: ' + esc_(r.callname) : '') : '') +
      (r.deadline ? '\nСрок: ' + fmtDate_(r.deadline, 'dd.MM') : '') +
      (r.brief ? '\n\n' + esc_(clip_(r.brief, 300)) : '');
  }
  ids.forEach(id => send_(id, text, openButton_()));
  return true;
}

/** Одно сообщение модели про несколько сетов сразу. */
function notifyModelMany_(reqs) {
  const r = reqs[0];
  const ids = people_().filter(p => p.role === 'модель' && p.model === r.model && p.id).map(p => p.id)
    .filter((x, i, a) => a.indexOf(x) === i);
  if (!ids.length) return false;
  const text = '📸 <b>Новые заявки: ' + reqs.length + ' сет' + (reqs.length < 5 ? 'а' : 'ов') + '</b> от ' + r.dept + '\n' +
    reqs.map(x => '• ' + x.id + ' ' + esc_(x.codes) + setLine_(x)).join('\n') +
    (r.deadline ? '\nСрок: ' + fmtDate_(r.deadline, 'dd.MM') : '') +
    (r.brief ? '\n\n' + esc_(clip_(r.brief, 300)) : '');
  ids.forEach(id => send_(id, text, openButton_()));
  return true;
}

function notifyDept_(r, by) {
  const authorId = (String(r.author).match(/\((\d+)\)\s*$/) || [])[1];
  const ids = people_().filter(p => p.id && p.role === 'отдел' && sectionsOf_(p).indexOf(r.dept) >= 0).map(p => p.id);
  if (authorId) ids.push(authorId);
  const uniq = ids.filter((x, i) => ids.indexOf(x) === i && x !== by.id);
  const text = (r.status === 'Загружено' ? '✅ ' : '🔄 ') + esc_(r.model) + ': заявка ' + r.id +
    (r.stage ? ', ступень «' + esc_(r.stage) + '» → «' + r.stageStatus + '». Весь сет: «' + r.status + '»' : ' → «' + r.status + '»') + (r.codes ? '\n' + esc_(r.codes) : '') + (r.custom ? '\nКастом для ' + esc_(r.fan || 'фана') : '');
  uniq.forEach(id => send_(id, text));
}

/** Строки, добавленные в таблицу руками: проставляем ID и шлём уведомление модели. */
function notifyPending() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  const toSend = [];
  try {
    const sh = sheet_(SHEETS.requests);
    const data = sh.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row[3] || row[16]) continue; // нет модели или уже уведомлено
      while (row.length < REQ_HEAD.length) row.push('');
      if (!row[0]) { row[0] = nextId_(sh, data); data[i][0] = row[0]; }
      if (!row[1]) row[1] = new Date();
      if (!row[13]) row[13] = 'Новая';
      row[14] = new Date();
      row[16] = 'да';
      sh.getRange(i + 1, 1, 1, REQ_HEAD.length).setValues([row]);
      toSend.push(fromRow_(row));
    }
  } finally {
    lock.releaseLock();
  }
  toSend.forEach(r => notifyModel_(r));
}

/* ---------------- Данные ---------------- */

function readRequests_() {
  const data = sheet_(SHEETS.requests).getDataRange().getValues();
  return data.slice(1).filter(r => r[0] && r[3]).map(fromRow_).map(r => {
    r.created = fmtDate_(r.created, 'yyyy-MM-dd HH:mm');
    r.updated = fmtDate_(r.updated, 'yyyy-MM-dd HH:mm');
    r.deadline = fmtDate_(r.deadline, 'yyyy-MM-dd');
    r.custom = r.custom === 'да';
    r.stages = parseStages_(r.stages);
    delete r.author; delete r.notified;
    return r;
  });
}

function fromRow_(row) {
  const k = ['id', 'created', 'dept', 'model', 'codes', 'deadline', 'brief', 'refs', 'custom', 'fan',
    'format', 'level', 'price', 'status', 'updated', 'author', 'notified', 'stages', 'location',
    'volume', 'look', 'callname', 'avoid'];
  const o = {};
  k.forEach((key, i) => { o[key] = row[i] instanceof Date ? row[i] : (row[i] === undefined ? '' : String(row[i])); });
  if (!o.status) o.status = 'Новая';
  return o;
}

function toRow_(r) {
  return [r.id, r.created, r.dept, r.model, r.codes, r.deadline, r.brief, r.refs, r.custom, r.fan,
    r.format, r.level, r.price, r.status, r.updated, r.author, r.notified, r.stages || '', r.location || '',
    r.volume || '', r.look || '', r.callname || '', r.avoid || ''];
}

function readCatalog_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEETS.catalog);
  if (!sh || sh.getLastRow() < 2) return SEED_CATALOG;
  return sh.getDataRange().getValues().slice(1).filter(r => r[0]).map(r => ({
    code: String(r[0]).trim(), dept: String(r[1]), title: String(r[2]), level: String(r[3]), what: String(r[4]),
    qty: String(r[5]), how: String(r[6]), avoid: String(r[7]), light: String(r[8] || 'none'), refs: String(r[9] || ''),
  }));
}

function people_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEETS.people);
  if (!sh) return [];
  return sh.getDataRange().getValues().slice(1).map(r => ({
    id: String(r[0]).trim().replace(/\.0+$/, ''), name: String(r[1]).trim(),
    role: String(r[2]).trim().toLowerCase(), dept: String(r[3]).trim(), model: String(r[4]).trim(),
  })).filter(p => p.role);
}

function findPerson_(id) { return people_().find(p => p.id && p.id === id) || null; }
function adminIds_() { return people_().filter(p => p.role === 'админ' && p.id).map(p => p.id); }
function models_() {
  const seen = {};
  return people_().filter(p => p.role === 'модель' && p.model && !seen[p.model] && (seen[p.model] = 1))
    .map(p => ({ name: p.model, hasTelegram: !!p.id }));
}

function refreshModelDropdown_() {
  const names = models_().map(m => m.name);
  if (!names.length) return;
  sheet_(SHEETS.requests).getRange('D2:D').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(names, true).build());
}

function nextId_(sh, data) {
  data = data || sh.getDataRange().getValues();
  let max = 0;
  data.forEach(r => { const m = String(r[0]).match(/^R-(\d+)$/); if (m) max = Math.max(max, +m[1]); });
  return 'R-' + String(max + 1).padStart(4, '0');
}

/* ---------------- Проверка входа из Telegram ---------------- */

function verifyInitData_(initData) {
  if (!initData) throw new Error('Открой мини-апп из Telegram');
  const pairs = {};
  initData.split('&').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) pairs[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' '));
  });
  const hash = pairs.hash;
  delete pairs.hash;
  const check = Object.keys(pairs).sort().map(k => k + '=' + pairs[k]).join('\n');
  const bytes = s => Utilities.newBlob(s).getBytes();
  const secret = Utilities.computeHmacSha256Signature(bytes(prop_('BOT_TOKEN')), bytes('WebAppData'));
  const sign = Utilities.computeHmacSha256Signature(bytes(check), secret)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
  if (sign !== hash) throw new Error('Вход не подтверждён Telegram');
  if (Date.now() / 1000 - Number(pairs.auth_date || 0) > 7 * 86400) throw new Error('Сессия устарела, открой кабинет заново');
  return JSON.parse(pairs.user || '{}');
}

/* ---------------- Telegram ---------------- */

function tg_(method, payload) {
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + prop_('BOT_TOKEN') + '/' + method, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true,
  });
  try { return JSON.parse(res.getContentText()); } catch (e) { return { ok: false, description: res.getContentText() }; }
}

function send_(chatId, text, markup) {
  const p = { chat_id: chatId, text: text, parse_mode: 'HTML', disable_web_page_preview: true };
  if (markup) p.reply_markup = markup;
  const r = tg_('sendMessage', p);
  if (!r.ok) console.warn('sendMessage ' + chatId + ': ' + r.description);
  return r;
}

function openButton_() {
  if (!prop_('WEBAPP_URL')) return null;
  return { inline_keyboard: [[{ text: 'Открыть кабинет', web_app: { url: appUrl_() } }]] };
}

/** Адрес мини-аппа с адресом API в параметре: так в коде на GitHub ничего настраивать не нужно. */
function appUrl_() {
  // v= меняется при каждом подключении/отправке: Telegram не держит старую версию сайта в кэше
  return prop_('WEBAPP_URL') + (prop_('WEBAPP_URL').indexOf('?') < 0 ? '?' : '&') + 'api=' + encodeURIComponent(prop_('API_URL')) +
    '&v=' + Math.floor(Date.now() / 60000);
}

/* ---------------- Утилиты ---------------- */

function prop_(k) { return (PropertiesService.getScriptProperties().getProperty(k) || '').trim(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function esc_(s) { return String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function clip_(s, n) { return String(s || '').trim().slice(0, n); }
function sheet_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) throw new Error('Нет листа «' + name + '». Запусти «Подготовить таблицу».');
  return sh;
}
function fmtDate_(d, f) {
  if (!(d instanceof Date)) return d ? String(d) : '';
  return Utilities.formatDate(d, Session.getScriptTimeZone(), f);
}
function toast_(msg) { console.log(msg); try { SpreadsheetApp.getActive().toast(msg, 'Контент-бот', 10); } catch (e) { /* запуск из редактора */ } }
function ensureSheet_(ss, name, head) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
