/* Мой зал v2: план по дням недели, запись подходов, журнал тренировок, питание.
   Data is saved on every change to localStorage AND IndexedDB; on start the newer copy wins. */
(() => {
const { GROUPS, EX } = window.GYM;
const EXI = Object.fromEntries(EX.map(e => [e.id, e]));
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : d; };
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dkey(new Date());
const dow = d => (d.getDay() + 6) % 7;
const fw = w => (Math.round(w * 100) / 100).toString().replace('.', ',');
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const DSH = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const gName = g => GROUPS[g] ? GROUPS[g].ru : g;
const zName = (g, z) => GROUPS[g] && GROUPS[g].zones[z] ? GROUPS[g].zones[z][0] : '';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- default plan: Tue chest+biceps, Thu back+biceps, Sat legs+shoulders+traps ---------- */
const X = (id, sets, lo, hi) => ({ id, sets, lo, hi });
const DEFAULT_PLAN = () => ({
  0: [], 2: [], 4: [], 6: [],
  1: [X('bench', 4, 6, 8), X('incline_db', 3, 8, 10), X('dips_chest', 3, 8, 12), X('crossover', 3, 12, 15), X('bb_curl', 3, 8, 10), X('hammer', 3, 10, 12)],
  3: [X('pullup', 4, 6, 10), X('bb_row', 4, 6, 10), X('latpd', 3, 10, 12), X('seated_row', 3, 10, 12), X('incline_curl', 3, 10, 12), X('preacher', 2, 10, 12)],
  5: [X('squat', 4, 5, 8), X('rdl', 3, 8, 10), X('leg_press', 3, 10, 12), X('calf_stand', 4, 10, 15), X('ohp', 3, 6, 8), X('lat_raise', 4, 12, 15), X('rear_fly', 3, 12, 15), X('shrug_db', 3, 10, 12)]
});
const DEF = () => ({ v: 2, plan: DEFAULT_PLAN(), sessions: [], food: {}, rest: 90, profile: { sex: 'm', age: 25, h: 178, w: 75, act: 2, goal: 'bulk' }, saved: 0 });

/* ---------- storage: two copies, newest wins ---------- */
const LS = 'gym2';
let S = DEF(), saveState = 'ok';
function readLS() { try { const r = localStorage.getItem(LS); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
let idbP = null;
function idb() {
  if (!idbP) idbP = new Promise((res, rej) => { try { const q = indexedDB.open('gymapp', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
  return idbP;
}
async function readIDB() { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(LS); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } }
async function writeIDB(o) { try { const db = await idb(); await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(o, LS); t.oncomplete = res; t.onerror = () => rej(t.error); }); return true; } catch (e) { return false; } }
function fix(o) {
  const d = DEF(); if (!o || typeof o !== 'object') return d;
  const r = { ...d, ...o };
  r.plan = { ...d.plan, ...(o.plan || {}) };
  for (const k in r.plan) r.plan[k] = (r.plan[k] || []).filter(x => x && EXI[x.id]);
  r.sessions = Array.isArray(o.sessions) ? o.sessions : [];
  r.food = o.food || {}; r.profile = { ...d.profile, ...(o.profile || {}) };
  return r;
}
let saveT = 0;
function save() {
  S.saved = Date.now();
  let ok = true;
  try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { ok = false; }
  clearTimeout(saveT);
  saveT = setTimeout(async () => { const ok2 = await writeIDB(JSON.parse(JSON.stringify(S))); saveState = ok || ok2 ? 'ok' : 'err'; badge(); }, 150);
  saveState = ok ? 'ok' : 'err'; badge();
}
function badge() {
  const b = $('#saved'); if (!b) return;
  const t = S.saved ? new Date(S.saved) : null;
  b.className = 'saved' + (saveState === 'err' ? ' err' : '');
  b.innerHTML = `<i></i>${saveState === 'err' ? 'Не сохраняется!' : t ? 'Сохранено ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) : 'Сохранено'}`;
}
// one-time import of the old app's workouts (gymapp.v1)
function migrateOld(st) {
  try {
    const raw = localStorage.getItem('gymapp.v1'); if (!raw || st.migrated) return;
    const o = JSON.parse(raw); const days = o.days || {};
    for (const k of Object.keys(days).sort()) {
      const sets = (days[k].sets || []).filter(s => EXI[s.ex]); if (!sets.length) continue;
      if (st.sessions.some(x => x.date === k)) continue;
      const ex = []; sets.forEach(s => { let e = ex.find(x => x.id === s.ex); if (!e) { e = { id: s.ex, sets: [], tgt: [EXI[s.ex].sets, EXI[s.ex].lo, EXI[s.ex].hi] }; ex.push(e); } e.sets.push({ w: s.w || 0, r: s.r || 0, t: s.t || 0 }); });
      st.sessions.push({ id: uid(), date: k, title: titleOf(ex.map(x => x.id)), ex, done: true, start: sets[0].t || 0 });
    }
    if (o.settings && o.settings.profile) st.profile = { ...st.profile, ...o.settings.profile };
    st.migrated = 1;
  } catch (e) { }
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }

/* ---------- helpers ---------- */
function groupsOf(ids) { const g = []; ids.forEach(id => { const e = EXI[id]; if (e && !g.includes(e.g)) g.push(e.g); }); return g; }
function titleOf(ids) { const g = groupsOf(ids); return g.length ? g.map(gName).join(' + ') : 'Тренировка'; }
const sessToday = () => S.sessions.find(s => s.date === today());
function lastFor(id, exceptSid) {
  const ss = S.sessions.filter(s => s.id !== exceptSid && s.date <= today()).sort((a, b) => (b.date + (b.start || 0)).localeCompare(a.date + (a.start || 0)));
  for (const s of ss) { const e = s.ex.find(x => x.id === id && x.sets.length); if (e) return { date: s.date, sets: e.sets }; }
  return null;
}
function bestFor(id) { let b = null; S.sessions.forEach(s => s.ex.forEach(e => { if (e.id === id) e.sets.forEach(x => { if (x.w > 0 && (!b || x.w > b.w || (x.w === b.w && x.r > b.r))) b = { ...x, date: s.date }; }); })); return b; }
const fmtDate = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${DSH[dow(dt)]}, ${d} ${['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][m - 1]}`; };
const tonnage = s => s.ex.reduce((a, e) => a + e.sets.reduce((b, x) => b + x.w * x.r, 0), 0);
const nSets = s => s.ex.reduce((a, e) => a + e.sets.length, 0);
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2400); }
// two-tap confirm instead of confirm() dialogs
function sure(el, text) { if (el.dataset.sure) return true; el.dataset.sure = 1; el.dataset.old = el.innerHTML; el.classList.add('red'); el.textContent = text; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.innerHTML = el.dataset.old; el.classList.remove('red'); } }, 4000); return false; }
const IC = {
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', check: '<path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2" fill="currentColor"/><path d="M16 10l5-3v10l-5-3z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- video ---------- */
function vidHtml(e) {
  const v = (window.VIDEOS || {})[e.id];
  if (!v) return `<a class="btn ghost wide" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.ru + ' техника')}" target="_blank" rel="noopener">${ic('video')}Видео на YouTube</a>`;
  return `<div class="vbox" data-ids="${v.join(',')}" data-i="0"><button class="vthumb" data-vp="play" aria-label="Смотреть видео"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="" loading="lazy"><span class="vplay">${ic('play')}</span><span class="vlab">Видео техники</span></button>
  <div class="vrow">${v.length > 1 ? `<button class="btn sm ghost" data-vp="alt">${ic('swap')}Другое видео</button>` : ''}<a class="btn sm ghost" data-vp="yt" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">Открыть в YouTube</a></div></div>`;
}
function vidClick(b) {
  const box = b.closest('.vbox'); const ids = box.dataset.ids.split(','); let i = +box.dataset.i;
  if (b.dataset.vp === 'alt') { i = (i + 1) % ids.length; box.dataset.i = i; box.querySelector('[data-vp="yt"]').href = 'https://www.youtube.com/watch?v=' + ids[i]; }
  const f = box.querySelector('.vthumb, .vframe'); const fr = document.createElement('div'); fr.className = 'vframe';
  fr.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ids[i]}?autoplay=1&playsinline=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; f.replaceWith(fr);
}
function photoHtml(e) {
  const v = (window.VIDEOS || {})[e.id]; if (!v) return '';
  return `<div class="vbox ph" data-ids="${v.join(',')}" data-i="0"><button class="vthumb" data-vp="play" aria-label="Смотреть, как делать: ${esc(e.ru)}"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="${esc(e.ru)}" loading="lazy"><span class="vplay">${ic('play')}</span><span class="vlab">Нажми: видео прямо здесь</span></button></div>`;
}
const smallPhoto = e => { const v = (window.VIDEOS || {})[e.id]; return v ? `<img class="sph" src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg" alt="" loading="lazy">` : `<div class="thumb sm">${ANAT.thumb(e.g, e.z)}</div>`; };
function techHtml(e) {
  const L = { con: 'Усилие · выдох', hold: 'Сожми мышцу', ecc: 'Медленно назад · вдох', rest: 'Пауза', walk: 'Иди ровно, держи хват' };
  const steps = [...e.steps.ru, 'Не делай: ' + e.mist.ru];
  return `<div class="demo">${MOTION.svg(e.id, { L, steps }).replace('<div class="mwrap"', `<div class="mwrap" data-g="${e.g}" data-z="${e.z}"`)}<div class="dzone">${ANAT.thumb(e.g, e.z)}<span>${esc(zName(e.g, e.z))}</span></div></div>
  <ol class="steps">${e.steps.ru.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="banner" style="margin:0"><div><b>Частая ошибка:</b> ${esc(e.mist.ru)}</div></div>`;
}

/* ---------- views ---------- */
let route = 'today', openTech = null, pickFor = null;
function header(title, sub) { return `<div style="margin:6px 0 4px"><h1 style="margin:0">${esc(title)}</h1>${sub ? `<p class="mute" style="margin:4px 0 0">${esc(sub)}</p>` : ''}</div>`; }

function vToday() {
  const s = sessToday(), wd = dow(new Date()), plan = S.plan[wd] || [];
  if (s && !s.done) return vWorkout(s);
  let h = '';
  if (s && s.done) {
    h += `<section class="card hero" style="display:block"><div class="day">${DAYS[wd]} · сегодня</div><h1 class="groups">${esc(s.title)}</h1>
      <p style="margin:8px 0 0"><b class="ok">${ic('check')} Тренировка сохранена.</b> ${nSets(s)} подходов, тоннаж ${Math.round(tonnage(s))} кг.</p>
      <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="reopen">Продолжить</button><a class="btn ghost" href="#log">Открыть журнал</a></div></section>`;
  } else {
    const ids = plan.map(x => x.id);
    h += `<section class="card hero"><div class="htxt"><div class="day">${DAYS[wd]} · сегодня</div>
      <h1 class="groups${plan.length ? '' : ' rest'}">${plan.length ? groupsOf(ids).map(g => `<span>${esc(gName(g))}</span>`).join('') : 'День отдыха'}</h1>
      ${plan.length ? `<div class="pills"><span class="pill"><b>${plan.length}</b> упражнений</span><span class="pill"><b>${plan.reduce((a, x) => a + x.sets, 0)}</b> подходов</span></div>
      <button class="btn red big wide" data-act="start" data-v="${wd}">${ic('play')}Начать тренировку</button>` : `<p class="mute" style="margin:8px 0 0">Мышцы растут во время отдыха. Если всё-таки хочешь потренироваться, выбери тренировку ниже.</p>`}
      </div><div class="map">${ANAT.map({ lit: groupsOf(ids), click: false, labels: ['Спереди', 'Сзади'], aria: 'Мышцы' })}</div></section>`;
    const other = [0, 1, 2, 3, 4, 5, 6].filter(j => j !== wd && (S.plan[j] || []).length);
    if (other.length) h += `<section class="card"><h3 style="margin:0">Сегодня другая тренировка?</h3><p class="help">Например, если пропустил прошлую. План на неделю не изменится.</p>
      <div class="daypick">${other.map(j => `<button class="btn ghost" data-act="start" data-v="${j}">${DSH[j]}: ${esc(titleOf(S.plan[j].map(x => x.id)))}</button>`).join('')}</div></section>`;
    if (plan.length) h += `<section class="card"><h3 style="margin:0 0 6px">Что будет</h3>${plan.map((x, i) => { const e = EXI[x.id], l = lastFor(x.id); return `<div class="pex">${smallPhoto(e)}<span class="nm">${esc(e.ru)}<br><small class="mute">${esc(zName(e.g, e.z))}${l ? ` · прошлый раз ${fw(l.sets[0].w)}×${l.sets[0].r}` : ''}</small></span><b>${x.sets}×${x.lo}–${x.hi}</b></div>`; }).join('')}</section>`;
  }
  const last = S.sessions.filter(x => x.date !== today()).sort((a, b) => b.date.localeCompare(a.date))[0];
  const wk = weekCount();
  h += `<section class="grid3"><div class="card stat"><div class="num">${wk}</div><div class="lb">тренировок на этой неделе</div></div><div class="card stat"><div class="num">${S.sessions.filter(x => nSets(x)).length}</div><div class="lb">всего тренировок</div></div><div class="card stat"><div class="num" style="font-size:20px">${last ? fmtDate(last.date) : '—'}</div><div class="lb">прошлая тренировка</div></div></section>`;
  return h;
}
function weekCount() { const d = new Date(); d.setDate(d.getDate() - dow(d)); const k = dkey(d); return S.sessions.filter(s => s.date >= k && nSets(s)).length; }

function vWorkout(s) {
  const doneEx = s.ex.filter(e => e.sets.length >= e.tgt[0]).length;
  let h = `<section class="card" style="margin-top:6px"><div class="between"><div><div class="mute small">Тренировка · ${fmtDate(s.date)}</div><h1 style="margin:2px 0 0">${esc(s.title)}</h1></div><div class="big2">${doneEx}/${s.ex.length}</div></div>
    <p class="help" style="margin:8px 0 0">Сделал подход: проверь вес и повторы, нажми «+ Подход». Каждый подход сохраняется сразу.</p></section>`;
  h += s.ex.map((x, i) => exCard(s, x, i)).join('');
  h += `<button class="btn ghost wide" style="margin-top:12px" data-act="addex">${ic('plus')}Добавить упражнение</button>
    <button class="btn red big wide" style="margin-top:12px" data-act="finish">${ic('check')}Закончить тренировку</button>
    <button class="btn ghost wide" style="margin-top:8px" data-act="delsess" data-v="${s.id}">Удалить эту тренировку</button>`;
  return h;
}
function exCard(s, x, i) {
  const e = EXI[x.id], [n, lo, hi] = x.tgt, l = lastFor(x.id, s.id), b = bestFor(x.id);
  const lastSet = x.sets[x.sets.length - 1];
  const w0 = lastSet ? lastSet.w : l ? l.sets[0].w : 0, r0 = lastSet ? lastSet.r : l ? l.sets[0].r : lo;
  const isS = e.unit === 's';
  const rows = x.sets.map((z, j) => `<div class="setrow"><span class="n">${j + 1}</span><span class="v">${isS ? z.r + ' сек' : `${fw(z.w)} кг × ${z.r}`}</span>${b && z.t === b.t && z.w > 0 ? '<span class="pr">рекорд</span>' : ''}<button data-act="delset" data-v="${i}" data-j="${j}" aria-label="Удалить подход">×</button></div>`).join('');
  const done = x.sets.length >= n;
  return `<div class="exc${done ? ' done' : ''}" id="ex${i}"><div class="top"><div class="thumb">${ANAT.thumb(e.g, e.z)}</div><div style="flex:1;min-width:0"><h3>${i + 1}. ${esc(e.ru)}</h3><div class="mute small">${esc(zName(e.g, e.z))}</div></div><div class="tgt">${x.sets.length}/${n} × ${lo}–${hi}${isS ? 'с' : ''}</div></div>
    ${photoHtml(e)}
    ${l ? `<div class="prev">Прошлый раз (${fmtDate(l.date)}): <b>${l.sets.map(z => isS ? z.r + 'с' : fw(z.w) + '×' + z.r).join(', ')}</b></div>` : `<div class="prev">Первый раз: начни с лёгкого веса и подбери рабочий.</div>`}
    ${rows}
    <div class="addrow">${isS ? '<span></span>' : `<label>Вес, кг<input id="w${i}" inputmode="decimal" value="${fw(w0)}"></label>`}<label>${isS ? 'Секунды' : 'Повторы'}<input id="r${i}" inputmode="numeric" value="${r0}"></label><button class="btn red" data-act="addset" data-v="${i}">${ic('plus')}Подход</button></div>
    <div class="exbar"><button class="btn sm ghost" data-act="tech" data-v="${i}">${ic('video')}${openTech === i ? 'Скрыть технику' : '3D и техника'}</button><button class="btn sm ghost" data-act="swapex" data-v="${i}">${ic('swap')}Заменить</button><button class="btn sm ghost" data-act="rmex" data-v="${i}">Убрать</button></div>
    ${openTech === i ? `<div class="wotech" style="margin-top:10px">${techHtml(e)}</div>` : ''}</div>`;
}

function vLog() {
  const ss = S.sessions.filter(s => nSets(s)).sort((a, b) => (b.date + (b.start || 0)).localeCompare(a.date + (a.start || 0)));
  let h = header('Журнал', ss.length ? `Все твои тренировки: ${ss.length}. Нажми, чтобы раскрыть.` : '');
  if (!ss.length) return h + `<section class="card"><p class="mute" style="margin:0">Пока пусто. Начни тренировку на вкладке «Сегодня», и каждый подход появится здесь.</p></section>`;
  h += `<section class="card">${ss.map(s => `<details class="sess"><summary><span><span class="d">${fmtDate(s.date)}</span><br><span class="mute small">${esc(s.title)}</span></span><span class="mute small" style="text-align:right">${nSets(s)} подх.<br>${Math.round(tonnage(s))} кг</span></summary>
    <table>${s.ex.filter(e => e.sets.length).map(e => `<tr><td>${esc(EXI[e.id].ru)}</td><td>${e.sets.map(z => EXI[e.id].unit === 's' ? z.r + 'с' : fw(z.w) + '×' + z.r).join(', ')}</td></tr>`).join('')}</table>
    <div class="row" style="margin-top:8px">${s.date === today() ? `<button class="btn sm ghost" data-act="reopen">Продолжить</button>` : ''}<button class="btn sm ghost" data-act="delsess" data-v="${s.id}">Удалить</button></div></details>`).join('')}</section>`;
  const recs = {}; S.sessions.forEach(s => s.ex.forEach(e => { const b = bestFor(e.id); if (b) recs[e.id] = b; }));
  const rk = Object.keys(recs);
  if (rk.length) h += `<section class="card"><h3 style="margin:0">Личные рекорды</h3>${rk.map(id => `<div class="pex"><span class="nm">${esc(EXI[id].ru)}</span><b>${fw(recs[id].w)} кг × ${recs[id].r}</b></div>`).join('')}</section>`;
  return h;
}

function vPlan() {
  let h = header('План на неделю', 'Поставь упражнения на дни. Стрелки меняют порядок, «−/+» меняют число подходов.');
  for (let j = 0; j < 7; j++) {
    const p = S.plan[j] || [];
    h += `<section class="card pday"><div class="between"><div><b style="font-size:18px">${DAYS[j]}</b><div class="mute small">${p.length ? esc(titleOf(p.map(x => x.id))) : 'Отдых'}</div></div><button class="btn sm ghost" data-act="padd" data-v="${j}">${ic('plus')}Упражнение</button></div>
      ${p.map((x, i) => `<div class="pex"><span class="nm">${esc(EXI[x.id].ru)}<br><small class="mute">${x.lo}–${x.hi} повт.</small></span>
      <span class="mini"><button data-act="pset" data-v="${j}" data-i="${i}" data-d="-1" aria-label="меньше подходов">−</button><span>${x.sets} подх.</span><button data-act="pset" data-v="${j}" data-i="${i}" data-d="1" aria-label="больше подходов">+</button></span>
      <span class="mini"><button data-act="pmove" data-v="${j}" data-i="${i}" data-d="-1" aria-label="выше">↑</button><button data-act="pmove" data-v="${j}" data-i="${i}" data-d="1" aria-label="ниже">↓</button><button data-act="prm" data-v="${j}" data-i="${i}" aria-label="убрать">×</button></span></div>`).join('')}</section>`;
  }
  h += `<button class="btn ghost wide" style="margin-top:12px" data-act="pdefault">Вернуть рекомендованный план</button>`;
  return h;
}

function norms() {
  const p = S.profile, w = num(p.w, 75), h = num(p.h, 178), a = num(p.age, 25);
  const bmr = Math.round(10 * w + 6.25 * h - 5 * a + (p.sex === 'f' ? -161 : 5));
  const tdee = Math.round(bmr * [1.2, 1.375, 1.55, 1.725, 1.9][p.act ?? 2]);
  const kcal = Math.round(tdee * ({ bulk: 1.12, keep: 1, lose: 0.85, cut: 0.8 }[p.goal] || 1) / 10) * 10;
  const prot = Math.round(w * ({ bulk: 1.8, keep: 1.6, lose: 2, cut: 2.2 }[p.goal] || 1.8));
  const fat = Math.round(w * 0.9), carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  return { kcal, prot, fat, carbs };
}
function vFood() {
  const p = S.profile, n = norms(), list = S.food[today()] || [];
  const k = list.reduce((a, f) => a + num(f.k), 0), pr = list.reduce((a, f) => a + num(f.p), 0);
  const sel = (id, opts, v) => `<select id="${id}" data-act="prof">${opts.map(([val, t]) => `<option value="${val}"${String(v) === String(val) ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  return header('Питание') + `<section class="card"><h3 style="margin:0">Твоя норма в день</h3>
    <div class="nq"><div><b>${n.kcal}</b><span>ккал</span></div><div><b>${n.prot}</b><span>белок, г</span></div><div><b>${n.fat}</b><span>жиры, г</span></div><div><b>${n.carbs}</b><span>углев., г</span></div></div>
    <div class="grid2" style="margin-top:12px"><label class="f">Вес, кг<input id="pw" data-act="prof" inputmode="decimal" value="${p.w}"></label><label class="f">Рост, см<input id="ph" data-act="prof" inputmode="numeric" value="${p.h}"></label><label class="f">Возраст<input id="pa" data-act="prof" inputmode="numeric" value="${p.age}"></label>
    <label class="f">Цель${sel('pg', [['bulk', 'Набор массы'], ['keep', 'Поддержание'], ['lose', 'Похудение'], ['cut', 'Сушка']], p.goal)}</label>
    <label class="f">Пол${sel('ps', [['m', 'Мужской'], ['f', 'Женский']], p.sex)}</label><label class="f">Активность${sel('pact', [[0, 'Без спорта'], [1, '1–3 тренировки'], [2, '3–5 тренировок'], [3, '6–7 тренировок'], [4, 'Тяжёлая работа']], p.act)}</label></div></section>
    <section class="card"><div class="between"><h3 style="margin:0">Съедено сегодня</h3><span class="mute small">${Math.round(k)} / ${n.kcal} ккал · ${Math.round(pr)} / ${n.prot} г белка</span></div>
    <div class="bar${pr >= n.prot ? ' ok' : ''}" style="margin-top:8px"><i style="width:${Math.min(100, pr / n.prot * 100)}%"></i></div>
    ${list.map((f, i) => `<div class="setrow"><span class="v">${esc(f.n)}</span><span class="mute small">${Math.round(f.k)} ккал · ${Math.round(f.p)} г</span><button data-act="fdel" data-v="${i}" aria-label="Удалить">×</button></div>`).join('')}
    <div class="addrow" style="grid-template-columns:2fr 1fr 1fr"><label>Что съел<input id="fn" style="font-size:16px;text-align:left" placeholder="Курица 200 г"></label><label>Ккал<input id="fk" inputmode="numeric"></label><label>Белок, г<input id="fp" inputmode="numeric"></label></div>
    <button class="btn red wide" style="margin-top:8px" data-act="fadd">${ic('plus')}Добавить</button></section>`;
}

function vMore() {
  return header('Ещё') + `<section class="card"><h3 style="margin:0">Отдых между подходами</h3><div class="daypick">${[60, 90, 120, 180].map(v => `<button class="chip${S.rest === v ? ' on' : ''}" data-act="rest" data-v="${v}">${v} сек</button>`).join('')}</div></section>
  <section class="card"><h3 style="margin:0">Резервная копия</h3><p class="help">Все данные хранятся в этом браузере (в двух местах сразу). Раз в неделю скачивай копию: с ней можно перенести всё на другой телефон.</p>
  <div class="grid2"><button class="btn ghost" data-act="export">Скачать копию</button><label class="btn ghost" style="cursor:pointer">Загрузить копию<input type="file" id="imp" accept=".json,application/json" hidden></label></div></section>
  <section class="card"><h3 style="margin:0">Начать с чистого листа</h3><p class="help">Удаляет все тренировки, план и питание.</p><button class="btn ghost wide" data-act="wipe">Удалить все данные</button></section>
  <p class="mute small" style="text-align:center">3D-модель: Quaternius (CC0). Видео: YouTube.</p>`;
}

/* ---------- render ---------- */
const TABS = [['today', 'Сегодня', '<path d="M4 9h16M4 5h16v15H4zM8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['log', 'Журнал', '<path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['plan', 'План', '<path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['food', 'Питание', '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['more', 'Ещё', '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>']];
function render(keepScroll) {
  const y = window.scrollY;
  route = (location.hash.slice(1) || 'today'); if (!TABS.some(t => t[0] === route)) route = 'today';
  $('#tabs').innerHTML = TABS.map(([k, n, p]) => `<a href="#${k}" class="${route === k ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${n}</a>`).join('');
  const v = $('#view');
  v.innerHTML = route === 'log' ? vLog() : route === 'plan' ? vPlan() : route === 'food' ? vFood() : route === 'more' ? vMore() : vToday();
  if (openTech != null) MOTION.mount(v);
  if (keepScroll) window.scrollTo(0, y);
  badge();
}

/* ---------- sheet (exercise picker) ---------- */
function openPicker(mode, ctx) {
  pickFor = { mode, ...ctx };
  let cur = null, title = 'Добавить упражнение';
  if (mode === 'swap') { cur = EXI[sessToday().ex[ctx.i].id]; title = 'Заменить: ' + cur.ru; }
  const groups = cur ? [cur.g, ...Object.keys(GROUPS).filter(g => g !== cur.g)] : Object.keys(GROUPS);
  const html = `<div class="between"><h2 style="margin:0">${esc(title)}</h2><button class="x" data-act="close" aria-label="Закрыть">×</button></div>
    ${groups.map((g, gi) => `<details ${gi === 0 && cur ? 'open' : ''} style="margin-top:10px"><summary><b>${esc(gName(g))}</b></summary>${EX.filter(e => e.g === g && (!cur || e.id !== cur.id)).sort((a, b) => cur ? (b.z === cur.z) - (a.z === cur.z) : 0).map(e => `<button class="pick" data-act="pick" data-v="${e.id}">${esc(e.ru)}<small>${esc(zName(e.g, e.z))} · ${e.sets}×${e.lo}–${e.hi}</small></button>`).join('')}</details>`).join('')}`;
  $('#sheetIn').innerHTML = html; $('#sheet').hidden = false;
}
const closeSheet = () => { $('#sheet').hidden = true; pickFor = null; };

/* ---------- rest timer ---------- */
let restEnd = 0, restI = 0, actx = null;
function startRest() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { }
  restEnd = Date.now() + S.rest * 1000; clearInterval(restI); tickRest(); restI = setInterval(tickRest, 250);
}
function tickRest() {
  const b = $('#rest'), left = Math.ceil((restEnd - Date.now()) / 1000);
  if (left <= 0) { clearInterval(restI); b.hidden = true; if (restEnd) { beep(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } } restEnd = 0; return; }
  b.hidden = false; b.querySelector('.t').textContent = Math.floor(left / 60) + ':' + pad(left % 60);
}
function beep() { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.3, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .6); o.start(); o.stop(actx.currentTime + .6); } catch (e) { } }

/* ---------- actions ---------- */
function startFrom(j) {
  const plan = S.plan[j] || [];
  let s = sessToday();
  if (s) { s.done = false; save(); render(); return; }
  s = { id: uid(), date: today(), title: titleOf(plan.map(x => x.id)), ex: plan.map(x => ({ id: x.id, sets: [], tgt: [x.sets, x.lo, x.hi] })), done: false, start: Date.now() };
  S.sessions.push(s); save(); openTech = null; render(); window.scrollTo(0, 0);
}
function retitle(s) { s.title = titleOf(s.ex.map(x => x.id)); }
document.addEventListener('click', ev => {
  const vp = ev.target.closest('[data-vp]'); if (vp && vp.dataset.vp !== 'yt') { ev.preventDefault(); vidClick(vp); return; }
  const el = ev.target.closest('[data-act]'); if (!el) { if (ev.target.id === 'sheet') closeSheet(); return; }
  if (el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const a = el.dataset.act, v = el.dataset.v, s = sessToday();
  switch (a) {
    case 'start': startFrom(+v); break;
    case 'reopen': if (s) { s.done = false; save(); location.hash = 'today'; render(); } break;
    case 'addset': {
      const i = +v, x = s.ex[i], e = EXI[x.id];
      const w = e.unit === 's' ? 0 : Math.max(0, num($('#w' + i).value)), r = Math.max(0, Math.round(num($('#r' + i).value)));
      if (!r) { toast('Укажи количество повторов'); break; }
      x.sets.push({ w, r, t: Date.now() }); save(); render(true); startRest();
      toast(x.sets.length >= x.tgt[0] ? 'Упражнение сделано!' : `Подход ${x.sets.length} сохранён`);
      break;
    }
    case 'delset': { const x = s.ex[+v]; x.sets.splice(+el.dataset.j, 1); save(); render(true); break; }
    case 'tech': openTech = openTech === +v ? null : +v; render(true); break;
    case 'swapex': openPicker('swap', { i: +v }); break;
    case 'rmex': if (!sure(el, s.ex[+v].sets.length ? 'Убрать вместе с подходами?' : 'Точно убрать?')) break; s.ex.splice(+v, 1); retitle(s); openTech = null; save(); render(true); break;
    case 'addex': openPicker('add', {}); break;
    case 'padd': openPicker('plan', { j: +v }); break;
    case 'pick': {
      const e = EXI[v]; if (!e || !pickFor) break;
      if (pickFor.mode === 'swap') { const x = s.ex[pickFor.i]; x.id = v; x.tgt = [x.tgt[0], e.lo, e.hi]; retitle(s); openTech = null; toast('Заменено: ' + e.ru); }
      else if (pickFor.mode === 'add') { s.ex.push({ id: v, sets: [], tgt: [e.sets, e.lo, e.hi] }); retitle(s); toast('Добавлено'); }
      else if (pickFor.mode === 'plan') { (S.plan[pickFor.j] = S.plan[pickFor.j] || []).push(X(v, e.sets, e.lo, e.hi)); toast('Добавлено в план'); }
      save(); closeSheet(); render(true); break;
    }
    case 'close': closeSheet(); break;
    case 'finish': {
      if (!nSets(s)) { if (!sure(el, 'Ни одного подхода. Всё равно закончить?')) break; S.sessions = S.sessions.filter(x => x !== s); }
      else { s.done = true; s.end = Date.now(); s.ex = s.ex.filter(x => x.sets.length || true); }
      clearInterval(restI); $('#rest').hidden = true; restEnd = 0; openTech = null; save(); render(); window.scrollTo(0, 0); break;
    }
    case 'delsess': if (!sure(el, 'Удалить навсегда? Нажми ещё раз')) break; S.sessions = S.sessions.filter(x => x.id !== v); save(); render(true); toast('Тренировка удалена'); break;
    case 'pset': { const x = S.plan[v][+el.dataset.i]; x.sets = Math.max(1, Math.min(8, x.sets + +el.dataset.d)); save(); render(true); break; }
    case 'pmove': { const p = S.plan[v], i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= p.length) break; [p[i], p[j]] = [p[j], p[i]]; save(); render(true); break; }
    case 'prm': S.plan[v].splice(+el.dataset.i, 1); save(); render(true); break;
    case 'pdefault': if (!sure(el, 'Заменить твой план рекомендованным?')) break; S.plan = DEFAULT_PLAN(); save(); render(true); toast('План обновлён'); break;
    case 'fadd': { const n = $('#fn').value.trim(), k = num($('#fk').value), p = num($('#fp').value); if (!n && !k) { toast('Напиши, что съел'); break; } (S.food[today()] = S.food[today()] || []).push({ n: n || 'Еда', k, p }); save(); render(true); break; }
    case 'fdel': S.food[today()].splice(+v, 1); save(); render(true); break;
    case 'rest': S.rest = +v; save(); render(true); break;
    case 'skiprest': restEnd = 0; clearInterval(restI); $('#rest').hidden = true; break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const u = URL.createObjectURL(blob), aa = document.createElement('a'); aa.href = u; aa.download = `gym-backup-${today()}.json`; document.body.appendChild(aa); aa.click(); aa.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); break;
    }
    case 'wipe': if (!sure(el, 'Точно удалить ВСЁ? Нажми ещё раз')) break; S = DEF(); S.migrated = 1; save(); render(); toast('Данные удалены'); break;
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'imp' && t.files[0]) { t.files[0].text().then(txt => { try { const o = JSON.parse(txt); if (!o || !o.plan || !Array.isArray(o.sessions)) throw 0; S = fix(o); save(); render(); toast('Копия загружена'); } catch (e) { toast('Это не похоже на копию'); } }); return; }
  if (t.dataset.act === 'prof') {
    const p = S.profile; p.w = num($('#pw').value, p.w); p.h = num($('#ph').value, p.h); p.age = num($('#pa').value, p.age); p.goal = $('#pg').value; p.sex = $('#ps').value; p.act = +$('#pact').value; save(); render(true);
  }
});
window.addEventListener('hashchange', () => { openTech = null; render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } } });

/* ---------- boot ---------- */
(async () => {
  const a = readLS();
  S = fix(a); migrateOld(S); render();
  const b = await readIDB();
  if (b && (!a || (b.saved || 0) > (a.saved || 0))) { S = fix(b); render(); }
  if (!a || !b || (a.saved || 0) !== (b.saved || 0) || !S.saved) save();
})();
})();
