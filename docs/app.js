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
    me: null, models: [], catalog: D.CATALOG,
    tab: 'new', dept: null, mtab: 'tasks', gsub: 'light', os: 'ios',
    form: { model: '', codes: {}, deadline: plusDays(2), brief: '', refs: '' },
    custom: { model: '', fan: '', format: 'Видео', level: 'Teasing', price: '', deadline: plusDays(2), brief: '', refs: '' },
    filter: { model: '', status: 'active' },
    preview: '',
    requests: [],
  };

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
  function deptsAllowed() { return S.me.role === 'админ' ? Object.keys(D.DEPTS) : [S.me.dept]; }
  function links(s) {
    return String(s || '').split(/[\s,]+/).filter(Boolean).map(u => /^https?:\/\//i.test(u)
      ? `<a href="${esc(u)}" data-link="${esc(u)}">${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40))}</a>` : esc(u)).join('<br>');
  }

  function hasRefs(k) { return !!String(k.refs || '').trim(); }
  function refsBlock(s) {
    const items = String(s || '').split(/[\s,]+/).filter(u => /^https?:\/\//i.test(u));
    if (!items.length) return '';
    return `<div class="refgrid">${items.map(u => /\.(jpe?g|png|webp|gif)(\?|$)/i.test(u)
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
      S.dept = deptsAllowed()[0];
      S.tab = S.me.role === 'модель' ? 'model' : 'new';
      document.getElementById('who').innerHTML = `<span class="av">${I(S.me.role === 'модель' ? 'camera' : S.me.role === 'админ' ? 'crown' : 'user', 15)}</span><span>${esc(S.me.name)}<small>${esc(S.me.role === 'модель' ? 'модель' : S.me.role === 'админ' ? 'админ' : 'отдел ' + S.me.dept)}</small></span>`;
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
      else if (S.tab === 'list') S.requests = (await call('list', { dept: S.dept })).requests;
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
    const tabs = [['new', 'Заявка', 'plus'], ['custom', 'Кастом', 'dollar'], ['list', 'Заявки', 'list'], ['preview', 'Кабинет', 'eye'], ['guide', 'Гайд', 'book']];
    let h = `<div class="tabs">${tabs.map(([k, t, ic]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${I(ic, 18)}<span>${t}</span></button>`).join('')}</div>`;
    if (S.tab !== 'preview' && S.tab !== 'guide') h += deptPicker();
    if (S.tab === 'guide') h += `<div class="chips" style="margin-bottom:12px">${[['light', 'Свет', 'sun'], ['phone', 'Камера', 'phone'], ['rules', 'Правила', 'checklist']].map(([k, t, ic]) => `<button class="chip ${S.gsub === k ? 'on' : ''}" data-gsub="${k}">${I(ic, 15)} ${t}</button>`).join('')}</div>` + guideView(S.gsub);
    if (S.tab === 'new') h += newForm();
    if (S.tab === 'custom') h += customForm();
    if (S.tab === 'list') h += listView();
    if (S.tab === 'preview') h += previewView();
    $app.innerHTML = h;
  }

  /* ---------- отдел ---------- */
  function deptPicker() {
    const ds = deptsAllowed();
    if (ds.length === 1) {
      const d = D.DEPTS[ds[0]];
      return `<div class="box"><div class="lbl">Твой отдел</div><div class="deptline">${DI(ds[0], 20)}<b>${esc(d ? d.label + ' · ' + d.name : ds[0])}</b></div></div>`;
    }
    return `<div class="box"><div class="lbl">Отдел</div><div class="chips">${ds.map(k =>
      `<button class="chip ${S.dept === k ? 'on' : ''}" data-dept="${k}">${DI(k, 15)} ${esc(D.DEPTS[k].label)}</button>`).join('')}</div>
      <div class="muted" style="margin-top:6px">${esc(D.DEPTS[S.dept].about)}</div></div>`;
  }

  function modelChips(sel, attr) {
    if (!S.models.length) return '<div class="muted">Моделей нет. Добавь их в лист «Люди».</div>';
    return `<div class="chips">${S.models.map(m => `<button class="chip ${sel === m.name ? 'on' : ''}" data-${attr}="${esc(m.name)}">${esc(m.name)}${m.hasTelegram ? '' : ' <small>(нет TG)</small>'}</button>`).join('')}</div>`;
  }

  /* ---------- новая заявка ---------- */
  function newForm() {
    const f = S.form;
    const items = S.catalog.filter(c => c.dept === S.dept);
    const sel = Object.keys(f.codes).filter(k => k.indexOf(S.dept + '-') === 0);
    return `<div class="box">
      <div class="lbl">Модель</div>${modelChips(f.model, 'fmodel')}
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
    return `<div class="box">
      <div class="lbl">Модель</div>${modelChips(f.model, 'cmodel')}
      <div class="lbl">Ник фана</div><input type="text" data-c="fan" value="${esc(f.fan)}" placeholder="@nickname">
      <div class="lbl">Формат</div><div class="chips">${FORMATS.map(x => `<button class="chip ${f.format === x ? 'on' : ''}" data-cformat="${x}">${x}</button>`).join('')}</div>
      <div class="lbl">Уровень</div><div class="chips">${LEVELS.map(x => `<button class="chip ${f.level === x ? 'on' : ''}" data-clevel="${x}">${x}</button>`).join('')}</div>
      <div class="lbl">Бриф</div><textarea data-c="brief" placeholder="Что именно хочет фан: образ, фразы, длительность, имя в кадре">${esc(f.brief)}</textarea>
      <div class="row2">
        <div><div class="lbl">Сумма, $</div><input type="number" data-c="price" value="${esc(f.price)}" min="0" placeholder="0"></div>
        <div><div class="lbl">Срок</div><input type="date" data-c="deadline" value="${esc(f.deadline)}" min="${today()}"></div>
      </div>
      <div class="muted" style="margin-top:4px">Сумму видят только админ и отделы. Модель её не видит.</div>
      <div class="lbl">Референсы</div><input type="text" data-c="refs" value="${esc(f.refs)}" placeholder="Ссылки через пробел">
    </div>
    <button class="btn" data-act="sendcustom" ${f.model && f.brief.trim() ? '' : 'disabled'}>Отправить кастом</button>`;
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
    const codes = parseCodes(r.codes);
    let h = `<div class="card s-${STATUS[r.status] || 'new'} ${r.custom ? 'custom' : ''}">
      <div class="head"><div>
        <div>${r.custom ? `<span class="tag hot">${I('dollar', 13)} Кастом</span>` : ''}<span class="tag">${DI(r.dept, 13)} ${esc((D.DEPTS[r.dept] || {}).label || r.dept)}</span><span class="tag">${esc(r.id)}</span></div>
        <div class="title">${o.staff ? esc(r.model) + ' · ' : ''}${r.custom ? esc(r.format || 'Кастом') : esc(codes.map(c => c.code + (c.qty > 1 ? '×' + c.qty : '')).join(', '))}</div>
        <div class="meta">${r.deadline ? `Срок: <span class="due ${late ? 'late' : ''}">${fmtDay(r.deadline)}${late ? ' · просрочено' : ''}</span>` : 'Без срока'}</div>
      </div><span class="pill s-${STATUS[r.status] || 'new'}">${esc(r.status)}</span></div>`;

    if (r.custom) {
      h += `<div class="custombox"><b>Для ${esc(r.fan || 'фана')}</b> · ${esc(r.format)}${r.level ? ' · ' + esc(r.level) : ''}
        ${o.staff && r.price ? `<div class="price">Сумма: $${esc(r.price)}</div>` : ''}</div>`;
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
    if (r.brief) h += `<div class="brief">${esc(r.brief)}</div>`;
    if (r.refs) h += `<div class="refs" style="margin-top:8px"><span class="muted">Референсы:</span><br>${links(r.refs)}</div>`;

    if (o.model && !o.preview) {
      h += `<div class="sbtns">${MODEL_STEPS.map(s => `<button ${o.editable ? `data-st="${esc(s)}" data-id="${esc(r.id)}"` : 'disabled'} class="${r.status === s ? 'on' : ''}">${I({ 'В работе': 'camera', 'Снято': 'check', 'Загружено': 'upload' }[s], 16)}<span>${s}</span></button>`).join('')}</div>`;
    } else if (o.staff) {
      h += `<div class="toolbar" style="margin:10px 0 0"><span class="muted">Статус</span>
        <select data-setst="${esc(r.id)}">${Object.keys(STATUS).map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`;
    }
    return h + '</div>';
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
    if (d.dept) { S.dept = d.dept; render(); if (S.tab === 'list') load(); return; }
    if (d.fmodel !== undefined) { S.form.model = d.fmodel; render(); return; }
    if (d.cmodel !== undefined) { S.custom.model = d.cmodel; render(); return; }
    if (d.cformat) { S.custom.format = d.cformat; render(); return; }
    if (d.clevel) { S.custom.level = d.clevel; render(); return; }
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
      if (kind === 'create') {
        const f = S.form;
        const codes = Object.keys(f.codes).filter(k => k.indexOf(S.dept + '-') === 0).map(k => ({ code: k, qty: f.codes[k] }));
        r = await call('create', { dept: S.dept, model: f.model, codes, deadline: f.deadline, brief: f.brief, refs: f.refs });
        S.form = { model: f.model, codes: {}, deadline: plusDays(2), brief: '', refs: '' };
      } else {
        const c = S.custom;
        r = await call('custom', Object.assign({ dept: S.dept }, c));
        S.custom = { model: c.model, fan: '', format: c.format, level: c.level, price: '', deadline: plusDays(2), brief: '', refs: '' };
      }
      toast('Заявка ' + r.request.id + ' отправлена модели');
      render();
    } catch (err) { toast(err.message, true); btn.disabled = false; }
  }

  /* ---------- демо-режим ---------- */
  const Demo = {
    key: 'cs-demo-v1',
    role: qs.get('as') || 'admin',
    people: {
      admin: { id: '1', name: 'Sally', role: 'админ', dept: '', model: '' },
      dm: { id: '2', name: 'Отдел продаж', role: 'отдел', dept: 'DM', model: '' },
      rd: { id: '3', name: 'Моника', role: 'отдел', dept: 'RD', model: '' },
      vena: { id: '10', name: 'Вена', role: 'модель', dept: '', model: 'Вена' },
      milan: { id: '11', name: 'Милан', role: 'модель', dept: '', model: 'Милан' },
    },
    db() {
      try { const j = JSON.parse(localStorage.getItem(this.key)); if (j) return j; } catch (e) { /* пусто */ }
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      return [
        { id: 'R-0001', created: now, dept: 'DM', model: 'Вена', codes: 'DM-04×1, DM-06×2', deadline: plusDays(1), brief: 'Образ: белое бельё, спальня. Имена для DM-06: Alex, Mike.', refs: 'https://pinterest.com/pin/example', custom: false, status: 'Новая', updated: now },
        { id: 'R-0002', created: now, dept: 'DM', model: 'Вена', codes: '', deadline: plusDays(2), brief: 'Видео 3 мин: красное платье, обращение по имени «Джон», в конце воздушный поцелуй.', refs: '', custom: true, fan: '@john_77', format: 'Видео', level: 'Teasing', price: '150', status: 'В работе', updated: now },
        { id: 'R-0003', created: now, dept: 'RD', model: 'Вена', codes: 'RD-01×1, RD-03×1', deadline: plusDays(3), brief: 'Верификация для r/example, ник на листке: vena_rd', refs: '', custom: false, status: 'Новая', updated: now },
        { id: 'R-0004', created: now, dept: 'IG', model: 'Милан', codes: 'IG-01×2, IG-02×1', deadline: plusDays(-1), brief: 'Тренд со звуком из заявки, ссылка ниже', refs: 'https://instagram.com/reel/example', custom: false, status: 'Снято', updated: now },
        { id: 'R-0005', created: now, dept: 'OF', model: 'Милан', codes: 'OF-01×1, OF-03×1', deadline: plusDays(4), brief: '', refs: '', custom: false, status: 'Загружено', updated: now },
      ];
    },
    save(rows) { localStorage.setItem(this.key, JSON.stringify(rows)); },
    async call(action, p) {
      await new Promise(r => setTimeout(r, 150));
      const me = this.people[this.role] || this.people.admin;
      const staff = me.role !== 'модель';
      let rows = this.db();
      const strip = a => a.map(r => { const x = Object.assign({}, r); delete x.price; return x; });
      if (action === 'me') return { me, models: staff ? [{ name: 'Вена', hasTelegram: true }, { name: 'Милан', hasTelegram: true }] : [], catalog: D.CATALOG };
      if (action === 'list') {
        if (!staff || p.model) return { requests: strip(rows.filter(r => r.model === (staff ? p.model : me.model) && r.status !== 'Отменена')) };
        const dept = me.role === 'отдел' ? me.dept : p.dept;
        return { requests: rows.filter(r => !dept || r.dept === dept) };
      }
      if (action === 'create' || action === 'custom') {
        const id = 'R-' + String(rows.reduce((m, r) => Math.max(m, +r.id.slice(2)), 0) + 1).padStart(4, '0');
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        const custom = action === 'custom';
        if (custom && !String(p.brief || '').trim()) throw new Error('Опиши кастом в брифе');
        rows.push({
          id, created: now, dept: me.role === 'отдел' ? me.dept : p.dept, model: p.model,
          codes: custom ? '' : p.codes.map(c => c.code + '×' + c.qty).join(', '), deadline: p.deadline, brief: p.brief, refs: p.refs,
          custom, fan: p.fan || '', format: p.format || '', level: p.level || '', price: p.price || '', status: 'Новая', updated: now,
        });
        this.save(rows);
        return { request: { id } };
      }
      if (action === 'status') {
        const r = rows.find(x => x.id === p.id);
        if (!staff && MODEL_STEPS.indexOf(p.status) < 0) throw new Error('Этот статус ставит менеджер');
        r.status = p.status; r.updated = new Date().toISOString().slice(0, 16).replace('T', ' ');
        this.save(rows);
        return { request: { id: r.id, status: r.status } };
      }
      throw new Error('Неизвестное действие');
    },
    bar() {
      const el = document.getElementById('demo');
      el.hidden = false;
      const roles = [['admin', 'Админ'], ['dm', 'Отдел DM'], ['rd', 'Отдел Reddit'], ['vena', 'Модель Вена'], ['milan', 'Модель Милан']];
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
