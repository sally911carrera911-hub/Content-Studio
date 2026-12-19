/* Content Studio: мини-апп для заявок на контент.
 * Открывается из Telegram-бота. Адрес API приходит в параметре ?api=…
 * Без Telegram (или с ?demo=1) работает демо-режим на тестовых данных. */
(function () {
  'use strict';

  const tg = window.Telegram && window.Telegram.WebApp;
  const qs = new URLSearchParams(location.search);
  const API = qs.get('api') || '';
  const DEMO = qs.has('demo') || !API || !(tg && tg.initData);
  const D = window.DEFAULT_DATA;
  const I = (n, z) => window.ICON(n, z);
  const DI = (d, z) => window.DEPT_ICON(d, z);

  const STATUS = {
    'Новая': 'new', 'В работе': 'work', 'Снято': 'shot', 'Загружено': 'up', 'Отменена': 'cancel',
  };
  const MODEL_STEPS = ['В работе', 'Снято', 'Загружено'];
  const FORMATS = ['Фото', 'Видео', 'Голосовое', 'Фото + видео'];
  const LEVELS = ['SFW', 'Teasing', 'Explicit'];

  const S = {
    me: null, models: [], catalog: D.CATALOG, sets: D.SETS || [], elements: D.ELEMENTS || [],
    tab: 'new', dept: null, mtab: 'tasks', gsub: 'light', os: 'ios',
    form: { model: '', codes: {}, deadline: plusDays(2), brief: '', refs: '', mode: 'set', line: 'База', sub: '', sets: {} },
    custom: newCustom(),
    filter: { model: '', status: 'active' },
    preview: '',
    requests: [],
  };

  function newCustom(model) {
    return { model: model || '', format: 'Видео', volume: '', look: '', location: 'Спальня', callname: '', brief: '', avoid: '', refs: '',
      level: '', fan: '', price: '', deadline: plusDays(2) };
  }

  const $app = document.getElementById('app');

  /* ---------- утилиты ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function plusDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmtDay(s) {
    if (!s) return '';
    const d = new Date(s.slice(0, 10) + 'T12:00:00');
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' });
  }
  function toast(msg, err) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2600);
    if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(err ? 'error' : 'success');
  }
  function parseCodes(s) {
    const out = [];
    const re = /(DM|OF|VIP|RD|TH|IG|TT)\s*-?\s*0*(\d{1,2})(?:\s*[×xх*]\s*(\d+))?/gi;
    let r;
    while ((r = re.exec(String(s || '')))) out.push({ code: r[1].toUpperCase() + '-' + r[2].padStart(2, '0'), qty: r[3] ? +r[3] : 1 });
    return out;
  }
  function cat(code) { return S.catalog.find(c => c.code === code); }
  const STAGES = D.STAGES || ['Дразнилка', 'Трипвайер 1', 'Трипвайер 2', 'Основной', 'Апсейл', 'Даунсейл'];
  const LOCATIONS = ['Спальня', 'Ванная', 'Кухня', 'Гостиная', 'Улица'];
  const FMT_ICON = f => /видео/i.test(f) ? 'video' : /голос/i.test(f) ? 'mic' : 'image';
  function setById(id) { return S.sets.find(x => x.id === String(id || '').trim()); }
  /** Свои элементы сета или, если их нет, элементы базового сета (колонка «Основа»). */
  function elementsFor(id) {
    const own = S.elements.filter(e => e.set === id);
    if (own.length) return sortStages(own);
    const set = setById(id);
    return set && set.base ? sortStages(S.elements.filter(e => e.set === set.base)) : [];
  }
  function sortStages(a) { return a.slice().sort((x, y) => STAGES.indexOf(x.stage) - STAGES.indexOf(y.stage)); }
  const DEPS = D.DEPARTMENTS;
  function depOf(section) { return Object.keys(DEPS).find(k => DEPS[k].sections.indexOf(section) >= 0) || ''; }
  /** Разделы, доступные человеку (сервер присылает их в me.sections). */
  function deptsAllowed() {
    if (S.me.sections && S.me.sections.length) return S.me.sections;
    if (S.me.role === 'админ') return Object.keys(D.DEPTS);
    return DEPS[S.me.dept] ? DEPS[S.me.dept].sections : [S.me.dept];
  }
  function depsAllowed() { return Object.keys(DEPS).filter(k => DEPS[k].sections.some(x => deptsAllowed().indexOf(x) >= 0)); }
  function sectionsIn(dep) { return ((DEPS[dep] || {}).sections || []).filter(x => deptsAllowed().indexOf(x) >= 0); }
  const MONO = dep => `<span class="mono">${esc(DEPS[dep].mono)}</span>`;
  function links(s) {
    return String(s || '').split(/[\s,]+/).filter(Boolean).map(u => /^https?:\/\//i.test(u)
      ? `<a href="${esc(u)}" data-link="${esc(u)}">${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40))}</a>` : esc(u)).join('<br>');
  }

  /** Ссылка на картинку: по расширению или по известным фотохостингам. */
  function isImg(u) {
    return /\.(jpe?g|png|webp|gif)(\?|$)/i.test(u) || /^https?:\/\/(picsum\.photos|images\.unsplash\.com|i\.imgur\.com|i\.pinimg\.com)\//i.test(u);
  }
  function imgsOf(s) { return String(s || '').split(/[\s,]+/).filter(u => /^https?:\/\//i.test(u) && isImg(u)); }
  /** Полоска превью-фото для карточки сета. */
  function thumbs(s, max) {
    const im = imgsOf(s).slice(0, max || 4);
    return im.length ? `<div class="thumbs">${im.map(u => `<a data-link="${esc(u)}" href="${esc(u)}"><img src="${esc(u)}" alt="пример" loading="lazy"></a>`).join('')}</div>` : '';
  }
  function hasRefs(k) { return !!String(k.refs || '').trim(); }
  function refsBlock(s) {
    const items = String(s || '').split(/[\s,]+/).filter(u => /^https?:\/\//i.test(u));
    if (!items.length) return '';
    return `<div class="refgrid">${items.map(u => isImg(u)
      ? `<a data-link="${esc(u)}" href="${esc(u)}"><img src="${esc(u)}" alt="референс" loading="lazy"></a>`
      : `<a class="reflink" data-link="${esc(u)}" href="${esc(u)}">${I('link', 14)} ${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 34))}</a>`).join('')}</div>`;
  }
  /** Полная инструкция по коду: одна и та же для модели и для отделов. */
  function howTo(code, extraRefs) {
    const k = cat(code);
    if (!k) return `<h3>${esc(code)}</h3><p class="muted">Кода нет в каталоге.</p>`;
    const G = window.GUIDE;
    const sc = G && G.SC.find(x => x.id === k.light);
    const refs = refsBlock(k.refs) + refsBlock(extraRefs);
    return `<div class="mhead"><span class="tag">${DI(k.dept, 13)} ${esc((D.DEPTS[k.dept] || {}).label || k.dept)}</span><span class="lvl ${esc(k.level)}">${esc(k.level)}</span></div>
      <h2>${esc(k.code)} · ${esc(k.title)}</h2>
      <dl class="howdl"><dt>Что снять</dt><dd>${esc(k.what)}</dd><dt>Сколько</dt><dd>${esc(k.qty)}</dd>
      <dt>Как</dt><dd>${esc(k.how)}</dd><dt>Избегать</dt><dd>${esc(k.avoid)}</dd></dl>
      <div class="lbl">Референсы</div>${refs || '<div class="muted">Пока нет. Добавь ссылки в лист «Каталог», столбец «Референсы».</div>'}
      ${sc ? `<div class="lbl">Свет: ${esc(sc.name)}</div><div class="sch">${G.svg(sc)}</div><ol class="steps">${sc.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="nobox"><b>Не делать:</b> ${esc(sc.no)}</div>`
        : k.light === 'none' ? `<div class="lbl">Звук</div><ul class="steps">${(G ? G.SND : []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  }
  function openModal(html) {
    const m = document.getElementById('modal');
    m.querySelector('.mbody').innerHTML = html;
    m.hidden = false;
    m.querySelector('.sheet').scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { document.getElementById('modal').hidden = true; document.body.style.overflow = ''; }
  document.getElementById('modal').addEventListener('click', e => {
    if (e.target.id === 'modal' || e.target.closest('[data-close]')) { closeModal(); return; }
    const sb = e.target.closest('[data-sst]');
    if (sb) {
      sb.disabled = true;
      call('status', { id: sb.dataset.id, stage: sb.dataset.stage, status: sb.dataset.sst }).then(res => {
        const r = S.requests.find(x => x.id === sb.dataset.id);
        if (r && res.request) { r.status = res.request.status; r.stages = res.request.stages || r.stages; }
        toast(sb.dataset.stage + ': ' + sb.dataset.sst + '. Отдел получил уведомление');
        closeModal(); render();
      }).catch(err => { toast(err.message, true); sb.disabled = false; });
      return;
    }
    const a = e.target.closest('a[data-link]');
    if (a) { e.preventDefault(); tg && tg.openLink ? tg.openLink(a.dataset.link) : window.open(a.dataset.link, '_blank'); }
  });

  /* ---------- API ---------- */
  async function call(action, payload) {
    if (DEMO) return Demo.call(action, payload || {});
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // без preflight, Apps Script это любит
      body: JSON.stringify(Object.assign({ action, initData: tg.initData }, payload || {})),
    });
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || 'Ошибка');
    return j.data;
  }

  /* ---------- старт ---------- */
  async function boot() {
    if (tg) {
      tg.ready(); tg.expand();
      try { tg.setHeaderColor('#0a0a0b'); tg.setBackgroundColor('#0a0a0b'); if (tg.setBottomBarColor) tg.setBottomBarColor('#0a0a0b'); } catch (e) { /* старый клиент */ }
    }
    if (DEMO) Demo.bar();
    try {
      const r = await call('me');
      S.me = r.me; S.models = r.models || [];
      if (r.catalog && r.catalog.length) S.catalog = r.catalog;
      if (r.sets && r.sets.length) S.sets = r.sets;
      if (r.elements && r.elements.length) S.elements = r.elements;
      S.department = depsAllowed()[0] || '';
      S.dept = S.department ? sectionsIn(S.department)[0] : '';
      S.tab = S.me.role === 'модель' ? 'model' : 'new';
      const dep0 = S.me.role === 'отдел' ? depsAllowed()[0] : '';
      document.getElementById('who').innerHTML = `<span class="av">${dep0 ? esc(DEPS[dep0].mono) : I(S.me.role === 'модель' ? 'camera' : 'crown', 15)}</span><span>${esc(S.me.name)}<small>${esc(S.me.role === 'модель' ? 'модель' : S.me.role === 'админ' ? 'админ' : dep0)}</small></span>`;
      await load();
    } catch (e) {
      const m = String(e.message || e);
      if (m.indexOf('NO_ACCESS:') === 0) {
        $app.innerHTML = `<div class="box"><h3>Нет доступа</h3><p>Твой Telegram ID: <b>${esc(m.split(':')[1])}</b></p>
          <p class="muted">Перешли его менеджеру, чтобы тебе открыли кабинет.</p></div>`;
      } else {
        $app.innerHTML = `<div class="box"><h3>Не получилось загрузить</h3><p class="muted">${esc(m)}</p></div>`;
      }
    }
  }

  async function load() {
    try {
      if (S.me.role === 'модель') S.requests = (await call('list')).requests;
      else if (S.tab === 'list') S.requests = (await call('list', { dept: S.dept, department: S.department })).requests;
      else if (S.tab === 'preview' && S.preview) S.requests = (await call('list', { model: S.preview })).requests;
    } catch (e) { toast(e.message, true); }
    render();
  }

  function render() {
    if (S.me.role === 'модель') {
      const mt = [['tasks', 'Задачи', 'camera'], ['light', 'Свет', 'sun'], ['phone', 'Камера', 'phone'], ['rules', 'Правила', 'checklist']];
      $app.innerHTML = `<div class="tabs">${mt.map(([k, t, ic]) => `<button data-mtab="${k}" class="${S.mtab === k ? 'on' : ''}">${I(ic, 18)}<span>${t}</span></button>`).join('')}</div>` +
        (S.mtab === 'tasks' ? modelView(S.requests, true) : guideView(S.mtab));
      return;
    }
    const tabs = [['new', 'Заявка', 'plus'], ['custom', 'Кастом', 'dollar'], ['list', 'Заявки', 'list'], ['preview', 'Кабинет', 'eye'], ['guide', 'Гайд', 'book']]
      .filter(t => t[0] !== 'custom' || deptsAllowed().indexOf('DM') >= 0);
    let h = `<div class="tabs">${tabs.map(([k, t, ic]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${I(ic, 18)}<span>${t}</span></button>`).join('')}</div>`;
    if (S.tab === 'custom') S.dept = 'DM';
    else if (S.tab !== 'list' && !S.dept) S.dept = sectionsIn(S.department)[0];
    if (S.tab !== 'preview' && S.tab !== 'guide' && S.tab !== 'custom') h += deptPicker(S.tab === 'list');
    if (S.tab === 'guide') h += `<div class="chips" style="margin-bottom:12px">${[['light', 'Свет', 'sun'], ['phone', 'Камера', 'phone'], ['rules', 'Правила', 'checklist']].map(([k, t, ic]) => `<button class="chip ${S.gsub === k ? 'on' : ''}" data-gsub="${k}">${I(ic, 15)} ${t}</button>`).join('')}</div>` + guideView(S.gsub);
    if (S.tab === 'new') h += newForm();
    if (S.tab === 'custom') h += customForm();
    if (S.tab === 'list') h += listView();
    if (S.tab === 'preview') h += previewView();
    $app.innerHTML = h;
  }

  /* ---------- отдел ---------- */
  function deptPicker(allowAll) {
    const deps = depsAllowed();
    const secs = sectionsIn(S.department);
    const dep = DEPS[S.department];
    const depRow = deps.length > 1
      ? `<div class="deps">${deps.map(k => `<button class="dep ${S.department === k ? 'on' : ''}" data-dep="${k}">${MONO(k)}<span><b>${k}</b><small>${esc(DEPS[k].name)}</small></span></button>`).join('')}</div>`
      : `<div class="deptline">${MONO(S.department)}<span><b>${S.department}</b> <span class="muted">· ${esc(dep.name)}</span></span></div>`;
    const opts = allowAll && secs.length > 1 ? ['', ...secs] : secs;
    const secRow = opts.length > 1 ? `<div class="lbl">Раздел</div><div class="chips">${opts.map(k => `<button class="chip ${S.dept === k ? 'on' : ''}" data-dept="${k || '*'}">${k ? DI(k, 15) + ' ' + esc(D.DEPTS[k].label) : 'Все разделы'}</button>`).join('')}</div>` : '';
    const about = S.dept && D.DEPTS[S.dept] ? `<div class="muted" style="margin-top:8px">${esc(D.DEPTS[S.dept].about)}</div>` : '';
    return `<div class="box"><div class="lbl">Отдел</div>${depRow}${secRow}${about}</div>`;
  }

  function modelChips(sel, attr) {
    if (!S.models.length) return '<div class="muted">Моделей нет. Добавь их в лист «Люди».</div>';
    return `<div class="chips">${S.models.map(m => `<button class="chip ${sel === m.name ? 'on' : ''}" data-${attr}="${esc(m.name)}">${esc(m.name)}${m.hasTelegram ? '' : ' <small>(нет TG)</small>'}</button>`).join('')}</div>`;
  }

  /* ---------- новая заявка ---------- */
  function setPicker() {
    const f = S.form;
    const inDept = S.sets.filter(x => x.dept === S.dept);
    const lines = (D.LINES || ['База', 'Тематическое', 'Сезонное']).filter(l => inDept.some(x => x.line === l));
    if (lines.indexOf(f.line) < 0) f.line = lines[0];
    const cats = catList(inDept);
    const byCat = f.by === 'cat' && cats.length > 0;
    if (byCat && !cats.some(c => c.name === f.cat)) f.cat = cats[0].name;
    const subs = byCat ? [] : [...new Set(inDept.filter(x => x.line === f.line && x.sub).map(x => x.sub))];
    const list = byCat ? inDept.filter(x => setCats(x).indexOf(f.cat) >= 0)
      : inDept.filter(x => x.line === f.line && (!f.sub || x.sub === f.sub));
    const curCat = byCat ? cats.find(c => c.name === f.cat) : null;
    const picked = pickedSets();
    const toggle = cats.length ? `<div class="seg">${[['line', 'Линейки'], ['cat', 'Категории']].map(([k, t]) => `<button class="${(byCat ? 'cat' : 'line') === k ? 'on' : ''}" data-by="${k}">${t}</button>`).join('')}</div>` : '';
    return toggle + (byCat
      ? `<div class="lbl">Категория</div><div class="chips">${cats.map(c => `<button class="chip ${f.cat === c.name ? 'on' : ''}" data-cat="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>${curCat && curCat.note ? `<div class="muted" style="margin-top:6px">${esc(curCat.note)}</div>` : ''}`
      : `<div class="lbl">Линейка</div><div class="chips">${lines.map(l => `<button class="chip ${f.line === l ? 'on' : ''}" data-line="${esc(l)}">${esc(l)}</button>`).join('')}</div>`) + `
      ${subs.length ? `<div class="chips" style="margin-top:6px">${['', ...subs].map(x => `<button class="chip sm ${f.sub === x ? 'on' : ''}" data-sub="${esc(x)}">${esc(x || 'Все')}</button>`).join('')}</div>` : ''}
      <div class="lbl">Сет</div>
      <div class="codes">${list.map(x => `<div class="code ${f.sets[x.id] !== undefined ? 'on' : ''}" data-set="${esc(x.id)}">
          ${imgsOf(x.refs)[0] ? `<img class="cov" src="${esc(imgsOf(x.refs)[0])}" alt="" loading="lazy">` : ''}<span class="c">${esc(x.id)}</span>
          <span class="t">${esc(x.title)}${x.sub ? ` <span class="lvl SFW">${esc(x.sub)}</span>` : ''}${byCat ? ` <span class="lvl SFW">${esc(x.line)}</span>` : ''}<small>${esc(x.look)}</small>${setCats(x).length ? `<small class="cats">${setCats(x).map(esc).join(' · ')}</small>` : ''}</span>
          <button class="info" data-setinfo="${esc(x.id)}" title="Что входит в сет">?</button>
        </div>`).join('') || '<div class="muted">В этой линейке пока нет сетов. Добавь их в лист «Сеты».</div>'}</div>
      ${picked.length ? `<div class="lbl">Выбрано: ${picked.length} · локация для каждого</div>
      <div class="picked">${picked.map(({ set, loc }) => {
        const locs = set.location && LOCATIONS.indexOf(set.location) < 0 ? [set.location, ...LOCATIONS] : LOCATIONS;
        return `<div class="pk"><div class="pkh"><span class="c">${esc(set.id)}</span> ${esc(set.title)}<button class="info" data-set="${esc(set.id)}" title="Убрать">×</button></div>
          <div class="chips">${locs.map(l => `<button class="chip sm ${loc === l ? 'on' : ''}" data-sloc="${esc(set.id)}" data-l="${esc(l)}">${esc(l)}</button>`).join('')}</div></div>`;
      }).join('')}</div>` : '<div class="muted" style="margin-top:6px">Можно отметить сразу несколько сетов.</div>'}`;
  }

  /** Категории сета: из таблицы (столбец «Категории»), иначе из встроенного списка. */
  function setCats(x) {
    const v = x.cats || (D.SET_CATS_BY_ID || {})[x.id] || '';
    return String(v).split(/\s*,\s*/).filter(Boolean);
  }
  function catList(sets) {
    const known = D.SET_CATS || [];
    const used = [...new Set(sets.flatMap(setCats))];
    return known.filter(c => used.indexOf(c.name) >= 0).concat(used.filter(n => !known.some(c => c.name === n)).map(n => ({ name: n })));
  }

  /** Отмеченные сеты текущего раздела, в порядке выбора. */
  function pickedSets() {
    return Object.keys(S.form.sets).map(id => ({ set: setById(id), loc: S.form.sets[id] }))
      .filter(x => x.set && x.set.dept === S.dept)
      .map(x => ({ set: x.set, loc: x.loc || x.set.location || '' }));
  }

  function setsWord(n) {
    const a = n % 10, b = n % 100;
    return n + ' ' + (a === 1 && b !== 11 ? 'сет' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'сета' : 'сетов');
  }

  function newForm() {
    const f = S.form;
    const hasSets = S.sets.some(x => x.dept === S.dept);
    const setMode = hasSets && f.mode === 'set';
    if (setMode) {
      const picked = pickedSets();
      const ok = f.model && picked.length > 0;
      return `<div class="box">
        <div class="lbl">Модель</div>${modelChips(f.model, 'fmodel')}
        <div class="lbl">Что заказываем</div><div class="chips">${[['set', 'Сет'], ['codes', 'Отдельные коды']].map(([k, t]) => `<button class="chip ${f.mode === k ? 'on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>
        ${setPicker()}
        <div class="lbl">Срок</div><input type="date" data-f="deadline" value="${esc(f.deadline)}" min="${today()}">
        <div class="lbl">Бриф</div><textarea data-f="brief" placeholder="Что важно именно в этот раз">${esc(f.brief)}</textarea>
        <div class="lbl">Референсы</div><input type="text" data-f="refs" value="${esc(f.refs)}" placeholder="Ссылки через пробел">
      </div>
      ${ok ? `<div class="sec">${I('eye', 14)} Так увидит модель${picked.length > 1 ? ` · ${picked.length} карточки, одно уведомление` : ''}</div>` + picked.map(({ set, loc }) => card({ id: 'новая', dept: S.dept, model: f.model, status: 'Новая', codes: set.id,
        location: loc, stages: {}, deadline: f.deadline, brief: f.brief, refs: f.refs, custom: false }, { model: true, editable: false, preview: true })).join('') : ''}
      <button class="btn" data-act="send" ${ok ? '' : 'disabled'}>${picked.length > 1 ? 'Отправить ' + setsWord(picked.length) : 'Отправить сет' + (picked.length ? ' ' + esc(picked[0].set.id) : '')}</button>`;
    }
    const items = S.catalog.filter(c => c.dept === S.dept);
    const sel = Object.keys(f.codes).filter(k => k.indexOf(S.dept + '-') === 0);
    return `<div class="box">
      <div class="lbl">Модель</div>${modelChips(f.model, 'fmodel')}
      ${hasSets ? `<div class="lbl">Что заказываем</div><div class="chips">${[['set', 'Сет'], ['codes', 'Отдельные коды']].map(([k, t]) => `<button class="chip ${f.mode === k ? 'on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>` : ''}
      <div class="lbl">Что снять · ${esc(D.DEPTS[S.dept].label)}</div>
      <div class="codes">${items.map(c => {
        const q = f.codes[c.code];
        return `<div class="code ${q ? 'on' : ''}" data-code="${c.code}">
          <span class="c">${c.code}</span>
          <span class="t">${esc(c.title)} <span class="lvl ${esc(c.level)}">${esc(c.level)}</span><small>${esc(c.qty)}</small></span>
          <button class="info" data-howto="${c.code}" title="Как это снимать">?</button>
          ${q ? `<span class="step"><button data-dec="${c.code}">−</button><span>${q}</span><button data-inc="${c.code}">+</button></span>` : ''}
        </div>`;
      }).join('') || '<div class="muted">Для этого отдела кодов нет. Добавь их в лист «Каталог».</div>'}</div>
      <div class="lbl">Срок</div><input type="date" data-f="deadline" value="${esc(f.deadline)}" min="${today()}">
      <div class="lbl">Бриф</div><textarea data-f="brief" placeholder="Образ, настроение, важные детали">${esc(f.brief)}</textarea>
      <div class="lbl">Референсы</div><input type="text" data-f="refs" value="${esc(f.refs)}" placeholder="Ссылки через пробел">
    </div>
    ${sel.length ? `<div class="sec">${I('eye', 14)} Так увидит модель</div>` + card({ id: 'новая', dept: S.dept, model: f.model || 'модель', status: 'Новая',
      codes: sel.map(k => k + '×' + f.codes[k]).join(', '), deadline: f.deadline, brief: f.brief, refs: f.refs, custom: false }, { model: true, editable: false, preview: true }) : ''}
    <button class="btn" data-act="send" ${f.model && sel.length ? '' : 'disabled'}>Отправить модели${sel.length ? ' · ' + sel.length + ' код.' : ''}</button>`;
  }

  /* ---------- кастом ---------- */
  function customForm() {
    const f = S.custom;
    const ok = f.model && f.brief.trim();
    const num = (n, t) => `<div class="lbl"><span class="n">${n}</span>${t}</div>`;
    return `<div class="box">
      <div class="lbl">Модель</div>${modelChips(f.model, 'cmodel')}
    </div>
    <div class="box">
      <h3>${I('camera')} Карточка для модели</h3>
      ${num(1, 'Дедлайн')}<input type="date" data-c="deadline" value="${esc(f.deadline)}" min="${today()}">
      ${num(2, 'Формат')}<div class="chips">${['Фото', 'Видео', 'Фото + видео'].map(x => `<button class="chip ${f.format === x ? 'on' : ''}" data-cformat="${x}">${I(FMT_ICON(x), 14)} ${x}</button>`).join('')}</div>
      ${num(3, 'Объём')}<input type="text" data-c="volume" value="${esc(f.volume)}" placeholder="${/Фото/.test(f.format) && !/видео/.test(f.format) ? '10 шт.' : /\+/.test(f.format) ? '3 мин + 10 шт.' : '3 мин'}">
      ${num(4, 'Образ')}<input type="text" data-c="look" value="${esc(f.look)}" placeholder="Красное платье, каблуки, распущенные волосы">
      ${num(5, 'Локация')}<div class="chips">${LOCATIONS.map(l => `<button class="chip ${f.location === l ? 'on' : ''}" data-cloc="${esc(l)}">${esc(l)}</button>`).join('')}</div>
      ${num(6, 'Имя для обращения')}<input type="text" data-c="callname" value="${esc(f.callname)}" placeholder="Например: Джон. Пусто = без имени">
      ${num(7, 'Что происходит')}<textarea data-c="brief" placeholder="2–4 предложения: что делает модель, с чего начинается, чем заканчивается">${esc(f.brief)}</textarea>
      ${num(8, 'Не делать / особые пожелания')}<textarea data-c="avoid" style="min-height:60px" placeholder="Например: без музыки, смотреть в камеру">${esc(f.avoid)}</textarea>
      ${num(9, 'Референсы')}<input type="text" data-c="refs" value="${esc(f.refs)}" placeholder="Необязательно. Ссылки через пробел">
      <div class="lbl">Метка уровня <span class="opt">необязательно</span></div><div class="chips">${['', ...LEVELS].map(x => `<button class="chip sm ${f.level === x ? 'on' : ''}" data-clevel="${x}">${x || 'Без метки'}</button>`).join('')}</div>
    </div>
    <div class="box">
      <h3>${I('dollar')} Только для админки</h3>
      <div class="row2">
        <div><div class="lbl">Сумма, $</div><input type="number" data-c="price" value="${esc(f.price)}" min="0" placeholder="0"></div>
        <div><div class="lbl">Ник фана</div><input type="text" data-c="fan" value="${esc(f.fan)}" placeholder="@nickname"></div>
      </div>
      <div class="muted" style="margin-top:8px">Модель не видит сумму и ник фана.</div>
    </div>
    ${ok ? `<div class="sec">${I('eye', 14)} Так увидит модель</div>` + card(Object.assign({ id: 'новый', dept: S.dept, status: 'Новая', custom: true, codes: '' }, f, { price: '', fan: '' }), { model: true, editable: false, preview: true }) : ''}
    <button class="btn" data-act="sendcustom" ${ok ? '' : 'disabled'}>Отправить кастом</button>`;
  }

  /* ---------- список заявок ---------- */
  function listView() {
    let rows = S.requests.slice();
    if (S.filter.model) rows = rows.filter(r => r.model === S.filter.model);
    if (S.filter.status === 'active') rows = rows.filter(r => r.status !== 'Загружено' && r.status !== 'Отменена');
    else if (S.filter.status) rows = rows.filter(r => r.status === S.filter.status);
    rows.sort((a, b) => String(a.deadline || '9').localeCompare(String(b.deadline || '9')));
    const opts = [['active', 'Активные'], ['', 'Все'], ...Object.keys(STATUS).map(s => [s, s])];
    return `<div class="toolbar">
      <select data-filter="model"><option value="">Все модели</option>${S.models.map(m => `<option ${S.filter.model === m.name ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
      <select data-filter="status">${opts.map(([v, t]) => `<option value="${esc(v)}" ${S.filter.status === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
    </div>
    ${rows.map(r => card(r, { staff: true })).join('') || `<div class="empty">${I('list', 28)}<div>Заявок нет</div></div>`}`;
  }

  /* ---------- превью кабинета ---------- */
  function previewView() {
    return `<div class="box"><div class="lbl">Чей кабинет открыть</div>${modelChips(S.preview, 'pmodel')}</div>
      ${S.preview ? `<div class="banner">${I('eye', 16)} Так кабинет видит ${esc(S.preview)}. Кнопки статуса здесь не нажимаются.</div>` + modelView(S.requests, false, S.preview) : ''}`;
  }

  /* ---------- кабинет модели ---------- */
  function modelView(reqs, editable, name) {
    const nm = name || S.me.model || S.me.name;
    const weekAgo = plusDays(-7);
    const active = reqs.filter(r => r.status !== 'Загружено' && r.status !== 'Отменена')
      .sort((a, b) => (b.custom - a.custom) || String(a.deadline || '9').localeCompare(String(b.deadline || '9')));
    const done = reqs.filter(r => r.status === 'Загружено' && String(r.updated).slice(0, 10) >= weekAgo);
    const cnt = s => reqs.filter(r => r.status === s).length;
    return `<div class="hello"><span class="muted">Кабинет</span>${esc(nm)}</div>
      <div class="stats">
        <div class="stat">${I('spark', 16)}<b>${cnt('Новая')}</b><span>новых</span></div>
        <div class="stat">${I('camera', 16)}<b>${cnt('В работе') + cnt('Снято')}</b><span>в работе</span></div>
        <div class="stat">${I('upload', 16)}<b>${done.length}</b><span>загружено за 7 дней</span></div>
      </div>
      <div class="sec">Нужно снять</div>
      ${active.map(r => card(r, { model: true, editable })).join('') || `<div class="empty">${I('spark', 28)}<div>Новых задач нет</div></div>`}
      ${done.length ? `<div class="sec">Готово за неделю</div>${done.map(r => card(r, { model: true, editable })).join('')}` : ''}`;
  }

  /* ---------- карточка заявки ---------- */
  function card(r, o) {
    const late = r.deadline && r.deadline < today() && r.status !== 'Загружено';
    const set = setById(r.codes);
    const codes = set ? [] : parseCodes(r.codes);
    let h = `<div class="card s-${STATUS[r.status] || 'new'} ${r.custom ? 'custom' : ''}">
      <div class="head"><div>
        <div>${r.custom ? `<span class="tag hot">${I('dollar', 13)} Кастом</span>${r.level ? `<span class="lvl ${esc(r.level)}" style="margin-right:4px">${esc(r.level)}</span>` : ''}` : ''}<span class="tag">${DI(r.dept, 13)} ${esc((D.DEPTS[r.dept] || {}).label || r.dept)}</span><span class="tag">${esc(r.id)}</span></div>
        <div class="title">${o.staff ? esc(r.model) + ' · ' : ''}${r.custom ? esc(r.format || 'Кастом') : set ? `${esc(set.id)} · ${esc(set.title)}` : esc(codes.map(c => c.code + (c.qty > 1 ? '×' + c.qty : '')).join(', '))}</div>
        <div class="meta">${r.deadline ? `Срок: <span class="due ${late ? 'late' : ''}">${fmtDay(r.deadline)}${late ? ' · просрочено' : ''}</span>` : 'Без срока'}</div>
      </div><span class="pill s-${STATUS[r.status] || 'new'}">${esc(r.status)}</span></div>`;

    if (r.custom) {
      const row = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : '';
      h += `<dl class="howdl cust">${row('Формат', r.format)}${row('Объём', r.volume)}${row('Образ', r.look)}${row('Локация', r.location)}
        <dt>Обращение</dt><dd>${r.callname ? `по имени <b>${esc(r.callname)}</b>` : 'без имени'}</dd>
        ${row('Что происходит', r.brief)}${row('Не делать', r.avoid)}</dl>`;
      if (o.staff && (r.price || r.fan)) h += `<div class="custombox">${r.fan ? `Фан: <b>${esc(r.fan)}</b>` : ''}${r.price ? `<div class="price">$${esc(r.price)}</div>` : ''}</div>`;
    }
    if (set) {
      const st = r.stages || {};
      const els = elementsFor(set.id);
      const done = els.filter(e => st[e.stage] === 'Загружено').length;
      h += thumbs(set.refs + ' ' + (r.refs || ''));
      h += `<div class="setmeta">${I('user', 14)} ${esc(set.look)}<br>${I('grid', 14)} ${esc(r.location || set.location)} · ${esc(set.props)}</div>
        <div class="stages"><div class="stagehead"><span>Ступени</span><span>${done}/${els.length} загружено</span></div>
        ${els.map((e, n) => { const ss = st[e.stage] || 'Новая'; return `<button class="stage s-${STATUS[ss]}" data-stage="${esc(e.stage)}" data-sid="${esc(set.id)}" data-id="${esc(r.id)}" data-ed="${o.editable ? 1 : ''}">
          <span class="num">${n + 1}</span>
          <span class="sname">${esc(e.stage)}${e.stage === 'Даунсейл' ? ' <small class="br">ветка</small>' : ''}<small>${I(FMT_ICON(e.format), 12)} ${esc(e.format)} · ${esc(e.volume)}</small></span>
          <span class="lvl ${esc(e.level)}">${esc(e.level)}</span>
          <span class="pill s-${STATUS[ss]}">${esc(ss)}</span></button>`; }).join('') || '<div class="muted">У сета нет элементов. Заполни лист «Элементы».</div>'}</div>`;
    }
    if (o.model) {
      codes.forEach(c => {
        const k = cat(c.code);
        if (!k) { h += `<div class="task"><div class="name"><b>${esc(c.code)}</b> × ${c.qty}</div></div>`; return; }
        h += `<div class="task"><div class="name"><b>${esc(k.code)}</b> ${esc(k.title)} <span class="lvl ${esc(k.level)}">${esc(k.level)}</span>${c.qty > 1 ? ' × ' + c.qty : ''}</div>
          <div class="what">${esc(k.what)} <span class="muted">· ${esc(k.qty)}</span></div>
          <button class="howbtn" data-howto="${esc(k.code)}">${I('camera', 15)} Как снять${hasRefs(k) ? ' · референсы' : ''}</button>
        </div>`;
      });
    }
    if (r.brief && !r.custom) h += `<div class="brief">${esc(r.brief)}</div>`;
    if (r.refs) h += `<div class="refs" style="margin-top:8px"><span class="muted">Референсы:</span><br>${links(r.refs)}</div>`;

    if (o.model && !o.preview && !set) {
      h += `<div class="sbtns">${MODEL_STEPS.map(s => `<button ${o.editable ? `data-st="${esc(s)}" data-id="${esc(r.id)}"` : 'disabled'} class="${r.status === s ? 'on' : ''}">${I({ 'В работе': 'camera', 'Снято': 'check', 'Загружено': 'upload' }[s], 16)}<span>${s}</span></button>`).join('')}</div>`;
    } else if (o.staff) {
      h += `<div class="toolbar" style="margin:10px 0 0"><span class="muted">Статус</span>
        <select data-setst="${esc(r.id)}">${Object.keys(STATUS).map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`;
    }
    return h + '</div>';
  }

  function stageModal(setId, stage, reqId, editable) {
    const set = setById(setId);
    const e = elementsFor(setId).find(x => x.stage === stage);
    if (!set || !e) return '<p class="muted">Ступень не найдена</p>';
    const r = S.requests.find(x => x.id === reqId);
    const cur = (r && r.stages && r.stages[stage]) || 'Новая';
    return `<div class="mhead"><span class="tag">${DI(set.dept, 13)} ${esc(set.id)}</span><span class="lvl ${esc(e.level)}">${esc(e.level)}</span></div>
      <h2>${esc(stage)} · ${esc(set.title)}</h2>
      <dl class="howdl"><dt>Формат</dt><dd>${esc(e.format)}</dd><dt>Объём</dt><dd>${esc(e.volume)}</dd>
      <dt>Что снять</dt><dd>${esc(e.desc)}</dd><dt>Свет</dt><dd>${esc(e.light)}</dd><dt>Не делать</dt><dd>${esc(e.avoid)}</dd>
      <dt>Образ</dt><dd>${esc(set.look)}</dd><dt>Локация</dt><dd>${esc((r && r.location) || set.location)}</dd><dt>Реквизит</dt><dd>${esc(set.props)}</dd></dl>
      <div class="lbl">Референсы</div>${refsBlock(set.refs) + refsBlock(r && r.refs) || '<div class="muted">Пока нет. Добавь ссылки в лист «Сеты», столбец «Референсы».</div>'}
      ${editable ? `<div class="sbtns">${MODEL_STEPS.map(s => `<button data-sst="${esc(s)}" data-id="${esc(reqId)}" data-stage="${esc(stage)}" class="${cur === s ? 'on' : ''}">${I({ 'В работе': 'camera', 'Снято': 'check', 'Загружено': 'upload' }[s], 16)}<span>${s}</span></button>`).join('')}</div>` : ''}`;
  }
  function setInfo(setId) {
    const set = setById(setId);
    if (!set) return '';
    return `<div class="mhead"><span class="tag">${DI(set.dept, 13)} ${esc(set.line)}${set.sub ? ' · ' + esc(set.sub) : ''}</span></div>
      <h2>${esc(set.id)} · ${esc(set.title)}</h2>
      <dl class="howdl"><dt>Образ</dt><dd>${esc(set.look)}</dd><dt>Локация</dt><dd>${esc(set.location)}</dd><dt>Реквизит</dt><dd>${esc(set.props)}</dd></dl>
      <div class="lbl">Ступени</div>
      ${elementsFor(set.id).map((e, n) => `<div class="setrow"><div class="muted">${n + 1}. ${esc(e.stage)} · ${esc(e.format)} · ${esc(e.volume)} <span class="lvl ${esc(e.level)}">${esc(e.level)}</span></div><div>${esc(e.desc)}</div></div>`).join('')}
      ${set.refs ? '<div class="lbl">Референсы</div>' + refsBlock(set.refs) : ''}`;
  }

  /* ---------- гайд: свет, телефон, правила ---------- */
  function guideView(sub) {
    const G = window.GUIDE;
    if (!G) return '<div class="empty">Гайд не загрузился</div>';
    const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
    if (sub === 'light') {
      return G.SC.map(sc => `<div class="box sch" id="light-${sc.id}">${G.svg(sc)}
        <h3>${esc(sc.name)}</h3><div class="muted">Для чего: ${esc(sc.for)}</div>
        <ol class="steps">${li(sc.steps)}</ol><div class="nobox"><b>Не делать:</b> ${esc(sc.no)}</div></div>`).join('');
    }
    if (sub === 'phone') {
      const rows = S.os === 'ios' ? G.IOS : G.AND;
      return `<div class="box"><div class="chips">${[['ios', 'iPhone'], ['and', 'Android']].map(([k, t]) => `<button class="chip ${S.os === k ? 'on' : ''}" data-os="${k}">${t}</button>`).join('')}</div>
        <div class="set">${rows.map(r => `<div class="setrow"><div class="muted">${esc(r[0])}</div><b>${esc(r[1])}</b><div class="why">${esc(r[2])}</div></div>`).join('')}</div></div>
        <div class="box"><h3>${I('mic')} Звук</h3><ul class="steps">${li(G.SND)}</ul></div>
        <div class="box"><h3>${I('ratio')} Форматы</h3><div class="set">${G.FMT.map(r => `<div class="setrow"><div class="muted">${esc(r[0])}</div><b>${esc(r[1])}</b><div class="why">${esc(r[2])}</div></div>`).join('')}</div></div>`;
    }
    let ticks = {};
    try { ticks = JSON.parse(localStorage.getItem('cs-pre') || '{}'); } catch (e) { /* пусто */ }
    return `<div class="box"><h3>${I('checklist')} Перед съёмкой</h3>${G.PRE.map((x, i) => `<label class="tick"><input type="checkbox" data-pre="${i}" ${ticks[i] ? 'checked' : ''}> ${esc(x)}</label>`).join('')}
        <button class="linkbtn" data-preclear="1">Сбросить галочки</button></div>
      <div class="box"><h3>${I('video')} Во время съёмки</h3><ul class="steps">${li(G.DUR)}</ul></div>
      <div class="box"><h3>${I('upload')} После съёмки</h3><ul class="steps">${li(G.AFT)}</ul></div>
      <div class="box"><h3>${I('ban')} Никогда в кадре</h3><ul class="steps">${li(G.NEV)}</ul></div>
      <div class="box"><h3>${I('arrow')} Как не надо → как надо</h3>${G.PAIRS.map(p => `<div class="pair"><div class="bad">✗ ${esc(p[0])}</div><div class="good">✓ ${esc(p[1])}</div></div>`).join('')}</div>`;
  }

  /* ---------- события ---------- */
  $app.addEventListener('click', async e => {
    const b = e.target.closest('button, .code, a[data-link]');
    if (!b) return;
    const d = b.dataset;
    if (d.link) { e.preventDefault(); tg && tg.openLink ? tg.openLink(d.link) : window.open(d.link, '_blank'); return; }
    if (d.setinfo) { e.stopPropagation(); openModal(setInfo(d.setinfo)); return; }
    if (d.stage && d.sid) { openModal(stageModal(d.sid, d.stage, d.id, !!d.ed)); return; }
    if (d.mode) { S.form.mode = d.mode; render(); return; }
    if (d.line) { S.form.line = d.line; S.form.sub = ''; render(); return; }
    if (d.by) { S.form.by = d.by; render(); return; }
    if (d.cat) { S.form.cat = d.cat; render(); return; }
    if (d.sub !== undefined) { S.form.sub = d.sub; render(); return; }
    if (d.set) { e.stopPropagation(); if (S.form.sets[d.set] !== undefined) delete S.form.sets[d.set]; else S.form.sets[d.set] = ''; render(); return; }
    if (d.sloc) { S.form.sets[d.sloc] = d.l; render(); return; }
    if (d.howto) { e.stopPropagation(); openModal(howTo(d.howto)); return; }
    if (d.mtab) { S.mtab = d.mtab; render(); window.scrollTo(0, 0); return; }
    if (d.gsub) { S.gsub = d.gsub; render(); return; }
    if (d.os) { S.os = d.os; render(); return; }
    if (d.preclear) { localStorage.removeItem('cs-pre'); render(); return; }
    if (d.golight) {
      S.mtab = 'light'; render();
      const el = document.getElementById('light-' + d.golight);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (d.tab) { S.tab = d.tab; render(); if (d.tab === 'list' || d.tab === 'preview') load(); return; }
    if (d.dep) { S.department = d.dep; S.dept = S.tab === 'list' ? '' : sectionsIn(d.dep)[0]; render(); if (S.tab === 'list') load(); return; }
    if (d.dept) { S.dept = d.dept === '*' ? '' : d.dept; render(); if (S.tab === 'list') load(); return; }
    if (d.fmodel !== undefined) { S.form.model = d.fmodel; render(); return; }
    if (d.cmodel !== undefined) { S.custom.model = d.cmodel; render(); return; }
    if (d.cformat) { S.custom.format = d.cformat; render(); return; }
    if (d.cloc) { S.custom.location = d.cloc; render(); return; }
    if (d.clevel !== undefined) { S.custom.level = d.clevel; render(); return; }
    if (d.pmodel !== undefined) { S.preview = d.pmodel; load(); return; }
    if (d.inc) { e.stopPropagation(); S.form.codes[d.inc] = Math.min(99, S.form.codes[d.inc] + 1); render(); return; }
    if (d.dec) {
      e.stopPropagation();
      S.form.codes[d.dec] -= 1;
      if (S.form.codes[d.dec] <= 0) delete S.form.codes[d.dec];
      render(); return;
    }
    if (d.code) {
      if (S.form.codes[d.code]) delete S.form.codes[d.code]; else S.form.codes[d.code] = 1;
      render(); return;
    }
    if (d.act === 'send') return submit('create');
    if (d.act === 'sendcustom') return submit('custom');
    if (d.st) {
      b.disabled = true;
      try {
        await call('status', { id: d.id, status: d.st });
        const r = S.requests.find(x => x.id === d.id);
        if (r) { r.status = d.st; r.updated = new Date().toISOString().slice(0, 16).replace('T', ' '); }
        toast('Статус: ' + d.st + '. Отдел получил уведомление');
      } catch (err) { toast(err.message, true); }
      render();
    }
  });

  $app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.f) { S.form[t.dataset.f] = t.value; syncButtons(); }
    if (t.dataset.c) { S.custom[t.dataset.c] = t.value; syncButtons(); }
  });

  $app.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.pre !== undefined) {
      let ticks = {};
      try { ticks = JSON.parse(localStorage.getItem('cs-pre') || '{}'); } catch (err) { /* пусто */ }
      ticks[t.dataset.pre] = t.checked;
      localStorage.setItem('cs-pre', JSON.stringify(ticks));
      return;
    }
    if (t.dataset.filter) { S.filter[t.dataset.filter] = t.value; render(); return; }
    if (t.dataset.setst) {
      try {
        await call('status', { id: t.dataset.setst, status: t.value });
        const r = S.requests.find(x => x.id === t.dataset.setst);
        if (r) r.status = t.value;
        toast('Статус обновлён');
      } catch (err) { toast(err.message, true); }
      render();
    }
  });

  function syncButtons() {
    const b1 = $app.querySelector('[data-act=send]');
    if (b1) b1.disabled = !(S.form.model && Object.keys(S.form.codes).some(k => k.indexOf(S.dept + '-') === 0));
    const b2 = $app.querySelector('[data-act=sendcustom]');
    if (b2) b2.disabled = !(S.custom.model && S.custom.brief.trim());
  }

  async function submit(kind) {
    const btn = $app.querySelector(kind === 'create' ? '[data-act=send]' : '[data-act=sendcustom]');
    btn.disabled = true;
    try {
      let r;
      if (kind === 'create' && S.form.mode === 'set' && S.sets.some(x => x.dept === S.dept)) {
        const f = S.form;
        const sets = pickedSets().map(({ set, loc }) => ({ set: set.id, location: loc }));
        r = await call('create', { dept: S.dept, model: f.model, sets, deadline: f.deadline, brief: f.brief, refs: f.refs });
        Object.assign(S.form, { sets: {}, brief: '', refs: '', deadline: plusDays(2) });
      } else if (kind === 'create') {
        const f = S.form;
        const codes = Object.keys(f.codes).filter(k => k.indexOf(S.dept + '-') === 0).map(k => ({ code: k, qty: f.codes[k] }));
        r = await call('create', { dept: S.dept, model: f.model, codes, deadline: f.deadline, brief: f.brief, refs: f.refs });
        Object.assign(S.form, { codes: {}, deadline: plusDays(2), brief: '', refs: '' });
      } else {
        const c = S.custom;
        r = await call('custom', Object.assign({}, c, { dept: 'DM' }));
        S.custom = newCustom(c.model);
      }
      const n = (r.request.ids || [r.request.id]).length;
      toast(n > 1 ? 'Заявки ' + r.request.id + ' отправлены модели' : 'Заявка ' + r.request.id + ' отправлена модели');
      render();
    } catch (err) { toast(err.message, true); btn.disabled = false; }
  }

  /* ---------- демо-режим ---------- */
  const Demo = {
    key: 'cs-demo-v3',
    role: qs.get('as') || 'admin',
    people: {
      admin: { id: '1', name: 'Sally', role: 'админ', dept: '', model: '' },
      sales: { id: '2', name: 'Отдел продаж', role: 'отдел', dept: 'SALES', model: '' },
      brand: { id: '4', name: 'Бренд', role: 'отдел', dept: 'BRAND', model: '' },
      traffic: { id: '3', name: 'Моника', role: 'отдел', dept: 'TRAFFIC', model: '' },
      vena: { id: '10', name: 'Вена', role: 'модель', dept: '', model: 'Вена' },
      milan: { id: '11', name: 'Милан', role: 'модель', dept: '', model: 'Милан' },
    },
    db() {
      try { const j = JSON.parse(localStorage.getItem(this.key)); if (j) return j; } catch (e) { /* пусто */ }
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      return [
        { id: 'R-0001', created: now, dept: 'DM', model: 'Вена', codes: 'DM-04×1, DM-06×2', deadline: plusDays(1), brief: 'Образ: белое бельё, спальня. Имена для DM-06: Alex, Mike.', refs: 'https://pinterest.com/pin/example', custom: false, status: 'Новая', updated: now },
        { id: 'R-0002', created: now, dept: 'DM', model: 'Вена', codes: '', deadline: plusDays(2), brief: 'Сидишь на краю кровати, здороваешься по имени и рассказываешь, как ждала вечера. Медленно встаёшь, поворачиваешься, в конце воздушный поцелуй в камеру.', refs: '', custom: true, fan: '@john_77', format: 'Видео', level: 'Teasing', volume: '3 мин', look: 'Красное платье, каблуки', location: 'Спальня', callname: 'Джон', avoid: 'Без музыки, смотреть в камеру', price: '150', status: 'В работе', updated: now },
        { id: 'R-0003', created: now, dept: 'RD', model: 'Вена', codes: 'RD-01×1, RD-03×1', deadline: plusDays(3), brief: 'Верификация для r/example, ник на листке: vena_rd', refs: '', custom: false, status: 'Новая', updated: now },
        { id: 'R-0004', created: now, dept: 'IG', model: 'Милан', codes: 'IG-01×2, IG-02×1', deadline: plusDays(-1), brief: 'Тренд со звуком из заявки, ссылка ниже', refs: 'https://instagram.com/reel/example', custom: false, status: 'Снято', updated: now },
        { id: 'R-0006', created: now, dept: 'DM', model: 'Вена', codes: 'DM-T03', location: 'Спальня', stages: { 'Дразнилка': 'Загружено', 'Трипвайер 1': 'Снято', 'Трипвайер 2': 'В работе' }, deadline: plusDays(2), brief: 'Белый халат на голое тело, очки. Скрипт для JOI-части пришлём отдельно.', refs: '', custom: false, status: 'В работе', updated: now },
        { id: 'R-0005', created: now, dept: 'OF', model: 'Милан', codes: 'OF-01×1, OF-03×1', deadline: plusDays(4), brief: '', refs: '', custom: false, status: 'Загружено', updated: now },
      ];
    },
    save(rows) { localStorage.setItem(this.key, JSON.stringify(rows)); },
    async call(action, p) {
      await new Promise(r => setTimeout(r, 150));
      const me = this.people[this.role] || this.people.admin;
      const staff = me.role !== 'модель';
      let rows = this.db();
      const strip = a => a.map(r => { const x = Object.assign({}, r); delete x.price; delete x.fan; return x; });
      if (action === 'custom' && !String(p.brief || '').trim()) throw new Error('Опиши, что происходит в кастоме');
      if (action === 'me') return { me: Object.assign({}, me, { sections: staff ? (me.role === 'отдел' ? DEPS[me.dept].sections : Object.keys(D.DEPTS)) : [] }), models: staff ? [{ name: 'Вена', hasTelegram: true }, { name: 'Милан', hasTelegram: true }] : [], catalog: D.CATALOG, sets: D.SETS, elements: D.ELEMENTS };
      if (action === 'list') {
        if (!staff || p.model) return { requests: strip(rows.filter(r => r.model === (staff ? p.model : me.model) && r.status !== 'Отменена')) };
        const allowed = me.role === 'отдел' ? DEPS[me.dept].sections : Object.keys(D.DEPTS);
        const inDep = p.department ? DEPS[p.department].sections : allowed;
        return { requests: rows.filter(r => allowed.indexOf(r.dept) >= 0 && (p.dept ? r.dept === p.dept : inDep.indexOf(r.dept) >= 0)) };
      }
      if (action === 'create' || action === 'custom') {
        let n = rows.reduce((m, r) => Math.max(m, +r.id.slice(2)), 0);
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        const custom = action === 'custom';
        if (custom && !String(p.brief || '').trim()) throw new Error('Опиши кастом в брифе');
        const picks = !custom && p.sets && p.sets.length ? p.sets : [{ set: p.set, location: p.location }];
        const ids = picks.map(pk => {
          const id = 'R-' + String(++n).padStart(4, '0');
          rows.push({
            id, created: now, dept: p.dept, model: p.model,
            codes: custom ? '' : pk.set ? pk.set : p.codes.map(c => c.code + '×' + c.qty).join(', '), stages: {}, location: pk.location || p.location || '', volume: p.volume || '', look: p.look || '', callname: p.callname || '', avoid: p.avoid || '', deadline: p.deadline, brief: p.brief, refs: p.refs,
            custom, fan: p.fan || '', format: p.format || '', level: p.level || '', price: p.price || '', status: 'Новая', updated: now,
          });
          return id;
        });
        this.save(rows);
        return { request: { id: ids.join(', '), ids } };
      }
      if (action === 'status') {
        const r = rows.find(x => x.id === p.id);
        if (!staff && MODEL_STEPS.indexOf(p.status) < 0) throw new Error('Этот статус ставит менеджер');
        r.updated = new Date().toISOString().slice(0, 16).replace('T', ' ');
        if (p.stage) {
          r.stages = Object.assign({}, r.stages, { [p.stage]: p.status });
          const order = ['Новая', 'В работе', 'Снято', 'Загружено'];
          const vals = elementsFor(r.codes).map(e => order.indexOf(r.stages[e.stage] || 'Новая'));
          const min = Math.min(...vals);
          r.status = min === 0 && vals.some(v => v > 0) ? 'В работе' : order[min];
        } else r.status = p.status;
        this.save(rows);
        return { request: { id: r.id, status: r.status, stages: r.stages } };
      }
      throw new Error('Неизвестное действие');
    },
    bar() {
      const el = document.getElementById('demo');
      el.hidden = false;
      const roles = [['admin', 'Админ'], ['sales', 'SALES'], ['brand', 'BRAND'], ['traffic', 'TRAFFIC'], ['vena', 'Модель Вена'], ['milan', 'Модель Милан']];
      el.innerHTML = '<b>Демо</b> · смотреть как: ' + roles.map(([k, t]) => `<button data-as="${k}" class="${this.role === k ? 'on' : ''}">${t}</button>`).join('') +
        ' <button data-reset="1">Сбросить данные</button>';
      el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        const u = new URL(location.href);
        if (b.dataset.reset) localStorage.removeItem(this.key);
        if (b.dataset.as) u.searchParams.set('as', b.dataset.as);
        u.searchParams.set('demo', '1');
        location.href = u.toString();
      });
    },
  };

  boot();
})();
