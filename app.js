/* Мой зал v2: план по дням недели, запись подходов, журнал тренировок, питание.
   Data is saved on every change to localStorage AND IndexedDB; on start the newer copy wins. */
(() => {
const { GROUPS, EX } = window.GYM;
const EXI = Object.fromEntries(EX.map(e => [e.id, e]));
const isW = z => z.k === 'w';
const work = x => x.sets.filter(z => !isW(z));
const wc = x => work(x).length;
const e1 = z => z.w > 0 && z.r > 0 ? (z.r === 1 ? z.w : z.w * (1 + z.r / 30)) : 0;
const fs1 = (z, isS) => isS ? z.r + ' с' : z.w > 0 ? `${fw(z.w)} × ${z.r}` : `${z.r} повт.`;
const KIND = { w: 'Разминка', d: 'Дроп-сет', f: 'До отказа' };
function registerCustom(list) {
  (list || []).forEach(c => { if (!c || !c.id || EXI[c.id] || !GROUPS[c.g]) return;
    const e = { id: c.id, g: c.g, z: GROUPS[c.g].zones[c.z] ? c.z : Object.keys(GROUPS[c.g].zones)[0], ru: c.ru, en: c.ru, sets: c.sets || 3, lo: c.lo || 8, hi: c.hi || 12, unit: c.unit || 'r', custom: 1,
      steps: { ru: ['Займи устойчивое положение', 'Делай движение медленно и на полную амплитуду', 'Без рывков, дыши ровно'], en: [] }, mist: { ru: 'Рывки и неполная амплитуда', en: '' } };
    EX.push(e); EXI[c.id] = e; });
}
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
const DEF = () => ({ v: 2, custom: [], body: [], photos: [], bar: 20, plan: DEFAULT_PLAN(), sessions: [], food: {}, rest: 90, profile: { sex: 'm', age: 25, h: 178, w: 75, act: 2, goal: 'bulk' }, saved: 0 });

/* ---------- storage: two copies, newest wins ---------- */
const LS = 'gym2';
let S = DEF(), saveState = 'ok';
function readLS() { try { const r = localStorage.getItem(LS); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
let idbP = null;
function idb() {
  if (!idbP) idbP = new Promise((res, rej) => { try { const q = indexedDB.open('gymapp', 2); q.onupgradeneeded = () => { const db = q.result; if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv'); if (!db.objectStoreNames.contains('ph')) db.createObjectStore('ph'); }; q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
  return idbP;
}
async function phPut(id, blob) { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('ph', 'readwrite'); t.objectStore('ph').put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function phGet(id) { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('ph').objectStore('ph').get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } }
async function phDel(id) { try { const db = await idb(); await new Promise(res => { const t = db.transaction('ph', 'readwrite'); t.objectStore('ph').delete(id); t.oncomplete = res; t.onerror = res; }); } catch (e) { } }
async function readIDB() { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(LS); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } }
async function writeIDB(o) { try { const db = await idb(); await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(o, LS); t.oncomplete = res; t.onerror = () => rej(t.error); }); return true; } catch (e) { return false; } }
function fix(o) {
  const d = DEF(); if (!o || typeof o !== 'object') return d;
  registerCustom(o.custom);
  const r = { ...d, ...o };
  r.custom = Array.isArray(o.custom) ? o.custom : []; r.body = Array.isArray(o.body) ? o.body : []; r.photos = Array.isArray(o.photos) ? o.photos : []; r.bar = o.bar || 20;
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
  for (const s of ss) { const e = s.ex.find(x => x.id === id && wc(x)); if (e) return { date: s.date, sets: work(e) }; }
  return null;
}
function bestFor(id) { let b = null; S.sessions.forEach(s => s.ex.forEach(e => { if (e.id === id) e.sets.forEach(x => { if (x.w > 0 && !isW(x) && (!b || x.w > b.w || (x.w === b.w && x.r > b.r))) b = { ...x, date: s.date }; }); })); return b; }
const fmtDate = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${DSH[dow(dt)]}, ${d} ${['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][m - 1]}`; };
const tonnage = s => s.ex.reduce((a, e) => a + work(e).reduce((b, x) => b + x.w * x.r, 0), 0);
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
let route = 'today', openTech = null, pickFor = null, moreSet = false, showHome = false, setKind = '', exRoute = null;
function header(title, sub) { return `<div style="margin:6px 0 4px"><h1 style="margin:0">${esc(title)}</h1>${sub ? `<p class="mute" style="margin:4px 0 0">${esc(sub)}</p>` : ''}</div>`; }

function vToday() {
  const s = sessToday(), wd = dow(new Date()), plan = S.plan[wd] || [];
  if (s && !s.done && !showHome) return vWorkout(s);
  let h = (s && !s.done ? resumeCard(s) : '') + weekStrip();
  if (s && s.done) {
    h += summaryCard(s);
  } else if (s && !s.done) {
  } else if (plan.length) {
    h += `<section class="card hero2"><div class="day">${DAYS[wd]} · сегодня</div><h1>${esc(titleOf(plan.map(x => x.id)))}</h1>
      <div class="strip">${plan.map(x => `<div class="sq">${cover(EXI[x.id], 'mq')}<span>${esc(EXI[x.id].ru)}</span></div>`).join('')}</div>
      <div class="meta">${plan.length} упражнений · ${plan.reduce((a, x) => a + x.sets, 0)} подходов · ~${Math.round(plan.reduce((a, x) => a + x.sets, 0) * 2.6)} мин</div>
      <button class="btn red big wide" data-act="start" data-v="${wd}">${ic('play')}Начать</button></section>`;
  } else {
    h += `<section class="card hero2"><div class="day">${DAYS[wd]} · сегодня</div><h1>День отдыха</h1><p class="mute" style="margin:6px 0 0">Мышцы растут, пока ты отдыхаешь. Хочешь потренироваться, выбери ниже.</p></section>`;
  }
  if (!s) {
    const other = [0, 1, 2, 3, 4, 5, 6].filter(j => j !== wd && (S.plan[j] || []).length);
    if (other.length) h += `<section class="card"><h3>Другая тренировка сегодня</h3><p class="help">Если пропустил прошлую. План на неделю не изменится.</p>
      <div class="daypick">${other.map(j => `<button class="btn ghost" data-act="start" data-v="${j}"><b>${DSH[j]}</b>&nbsp;${esc(titleOf(S.plan[j].map(x => x.id)))}</button>`).join('')}</div></section>`;
  }
  h += musclesCard() + progressCard() + `<a class="card bodylink" href="#body"><b>Тело</b><span>Вес, замеры и фото формы ›</span></a>`;
  return h;
}
function resumeCard(s) {
  const i = curIdx(s), d = s.ex.filter(e => wc(e) >= e.tgt[0]).length;
  return `<section class="card resume"><div class="day">Тренировка идёт</div><h1>${esc(s.title)}</h1>
    <p class="mute" style="margin:6px 0 12px">Ты остановился на упражнении ${i + 1} из ${s.ex.length}: <b style="color:var(--ink)">${esc(EXI[s.ex[i].id].ru)}</b>. Готово упражнений: ${d}, подходов: ${nSets(s)}.</p>
    <button class="btn red big wide" data-act="resume">${ic('play')}Вернуться к тренировке</button></section>`;
}
function weekStrip() {
  const d0 = new Date(); d0.setDate(d0.getDate() - dow(d0));
  const cells = [0, 1, 2, 3, 4, 5, 6].map(j => { const d = new Date(d0); d.setDate(d0.getDate() + j); const k = dkey(d); const done = S.sessions.some(s => s.date === k && nSets(s)); const pl = (S.plan[j] || []).length; return `<div class="wd${done ? ' done' : ''}${k === today() ? ' now' : ''}${pl ? ' pl' : ''}"><small>${DSH[j]}</small><i>${done ? ic('check') : d.getDate()}</i></div>`; }).join('');
  return `<section class="week">${cells}<div class="wsum"><b>${weekCount()}</b> из ${[0, 1, 2, 3, 4, 5, 6].filter(j => (S.plan[j] || []).length).length}<br><small>за неделю</small></div></section>`;
}
function weekCount() { const d = new Date(); d.setDate(d.getDate() - dow(d)); const k = dkey(d); return S.sessions.filter(s => s.date >= k && nSets(s)).length; }
function series(id) {
  return S.sessions.filter(s => s.ex.some(e => e.id === id && work(e).some(x => x.w > 0))).sort((a, b) => a.date.localeCompare(b.date))
    .map(s => { const ws = s.ex.filter(e => e.id === id).flatMap(work); return { d: s.date, w: Math.max(...ws.map(x => x.w)), m: Math.max(...ws.map(e1)) }; });
}
function spark(pts) {
  if (pts.length < 2) return '<div class="spk empty">нужно 2+ тренировки</div>';
  const ws = pts.map(p => p.w), mn = Math.min(...ws), mx = Math.max(...ws), W = 120, H = 36, r = mx - mn || 1;
  const xy = ws.map((w, i) => [i * W / (ws.length - 1), H - 4 - (w - mn) / r * (H - 8)]);
  return `<svg class="spk" viewBox="-3 0 ${W + 6} ${H}" aria-hidden="true"><polyline points="${xy.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="3.5" fill="currentColor"/></svg>`;
}
function progressCard() {
  const ids = [...new Set(S.sessions.flatMap(s => s.ex.filter(e => work(e).some(x => x.w > 0)).map(e => e.id)))].filter(id => EXI[id])
    .map(id => ({ id, p: series(id) })).sort((a, b) => b.p.length - a.p.length).slice(0, 5);
  if (!ids.length) return `<section class="card"><h3>Прогресс</h3><p class="help" style="margin:4px 0 0">После первой тренировки здесь появятся графики твоих весов и рекорды.</p></section>`;
  return `<section class="card"><h3>Прогресс по весам</h3><p class="help" style="margin:0 0 4px">Нажми на упражнение: график и вся история.</p>${ids.map(({ id, p }) => {
    const e = EXI[id], last = p.at(-1).w, first = p[0].w, dl = last - first;
    return `<a class="prg" href="#ex/${id}">${cover(e, 'mq', 'sph')}<div class="nm">${esc(e.ru)}<small>${p.length} трен. · рекорд ${fw(bestFor(id).w)} кг</small></div>${spark(p)}<div class="val"><b>${fw(last)}</b> кг<small class="${dl > 0 ? 'up' : ''}">${dl > 0 ? '+' + fw(dl) : dl < 0 ? fw(dl) : '='}</small></div></a>`;
  }).join('')}</section>`;
}
function cover(e, q, cls) {
  const v = (window.VIDEOS || {})[e.id];
  return v ? `<img class="${cls || 'cov'}" src="https://i.ytimg.com/vi/${v[0]}/${q || 'hq'}default.jpg" alt="" loading="lazy">` : `<div class="thumb sm">${ANAT.thumb(e.g, e.z)}</div>`;
}

function curIdx(s) {
  if (s.cur == null || s.cur >= s.ex.length) { const i = s.ex.findIndex(x => wc(x) < x.tgt[0]); s.cur = i < 0 ? Math.max(0, s.ex.length - 1) : i; }
  return s.cur;
}
function vWorkout(s) {
  if (!s.ex.length) return `<section class="card"><h2>${esc(s.title)}</h2><p class="help">В тренировке нет упражнений.</p><button class="btn red wide" data-act="addex">${ic('plus')}Добавить упражнение</button><button class="btn ghost wide" style="margin-top:8px" data-act="finish">Закончить</button></section>`;
  const i = curIdx(s), x = s.ex[i], doneEx = s.ex.filter(e => wc(e) >= e.tgt[0]).length;
  const min = s.start ? Math.max(0, Math.round((Date.now() - s.start) / 60000)) : 0;
  let h = `<div class="wohead"><div><small>${esc(s.title)}</small><b>Упражнение ${i + 1} из ${s.ex.length}</b></div><div class="woinfo">${doneEx}/${s.ex.length} готово<br><small>${min} мин</small></div></div>
    <div class="dots">${s.ex.map((e, j) => `<button class="dot${j === i ? ' on' : ''}${wc(e) >= e.tgt[0] ? ' done' : e.sets.length ? ' part' : ''}" data-act="go" data-v="${j}" aria-label="${esc(EXI[e.id].ru)}">${wc(e) >= e.tgt[0] ? ic('check') : j + 1}</button>`).join('')}</div>`;
  h += focusCard(s, x, i);
  h += `<div class="wonav"><button class="btn ghost" data-act="go" data-v="${i - 1}" ${i ? '' : 'disabled'}>← Назад</button><button class="btn ghost" data-act="go" data-v="${i + 1}" ${i < s.ex.length - 1 ? '' : 'disabled'}>Дальше →</button></div>
    <div class="exbar"><button class="btn sm ghost" data-act="tech" data-v="${i}">${ic('video')}${openTech === i ? 'Скрыть' : 'Техника'}</button><button class="btn sm ghost" data-act="swapex" data-v="${i}">${ic('swap')}Заменить</button><button class="btn sm ghost" data-act="rmex" data-v="${i}">Убрать</button></div>
    ${openTech === i ? `<div class="card wotech">${techHtml(EXI[x.id])}</div>` : ''}
    <div class="woend"><button class="btn ghost wide" data-act="addex">${ic('plus')}Добавить упражнение</button>
    <button class="btn ${doneEx === s.ex.length ? 'red big' : 'ghost'} wide" data-act="finish">${ic('check')}Закончить тренировку</button>
    <button class="linkbtn" data-act="delsess" data-v="${s.id}">Удалить эту тренировку</button></div>`;
  return h;
}
function suggest(id, n, lo, hi, l) {
  if (!l || !l.sets.length) return null;
  const top = Math.max(...l.sets.map(z => z.w)); if (!(top > 0)) return null;
  const work = l.sets.filter(z => z.w === top), allHi = l.sets.length >= n && work.every(z => z.r >= hi);
  const inc = top >= 40 ? 2.5 : top >= 12 ? 2 : 1;
  if (allHi) return { w: top + inc, msg: `В прошлый раз ты сделал все повторы с ${fw(top)} кг. Сегодня пробуй <b>${fw(top + inc)} кг</b>.`, up: true };
  if (work.some(z => z.r < lo)) return { w: top, msg: `В прошлый раз было тяжело (меньше ${lo} повторов). Оставь <b>${fw(top)} кг</b> и добей повторы.` };
  return { w: top, msg: `Оставь <b>${fw(top)} кг</b>. Когда сделаешь все подходы по ${hi}, добавим вес.` };
}
function focusCard(s, x, i) {
  const e = EXI[x.id], [n, lo, hi] = x.tgt, l = lastFor(x.id, s.id), b = bestFor(x.id), isS = e.unit === 's';
  const sg = isS ? null : suggest(x.id, n, lo, hi, l);
  const ws = work(x), k = ws.length, lastW = ws.at(-1), lastAny = x.sets.at(-1), lp = l ? (l.sets[k] || l.sets.at(-1)) : null;
  const wu = setKind === 'w';
  const w0 = wu ? (lastAny && isW(lastAny) ? lastAny.w : Math.round((sg ? sg.w : lp ? lp.w : 0) * 0.5 / 2.5) * 2.5) : lastW ? lastW.w : sg ? sg.w : lp ? lp.w : 0;
  const r0 = wu ? (lastAny && isW(lastAny) ? lastAny.r : 10) : lastW ? lastW.r : lp ? lp.r : lo;
  const done = k >= n, nextI = s.ex.findIndex((z, j) => j !== i && wc(z) < z.tgt[0]);
  const v = (window.VIDEOS || {})[e.id];
  const photo = v ? `<div class="vbox fph" data-ids="${v.join(',')}" data-i="0"><button class="vthumb" data-vp="play" aria-label="Видео: ${esc(e.ru)}"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="" loading="lazy"><span class="vplay">${ic('play')}</span></button></div>` : `<div class="nophoto"><div class="thumb">${ANAT.thumb(e.g, e.z)}</div><a class="btn sm ghost" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.ru + ' техника')}" target="_blank" rel="noopener">${ic('video')}Видео техники</a></div>`;
  const f = z => z ? fs1(z, isS) : '—';
  let wi = 0;
  const doneRows = x.sets.map((z, j) => { const w = isW(z); const lab = w ? '<i class="kd w">Р</i>' : `${++wi}${z.k ? `<i class="kd ${z.k}">${z.k === 'd' ? 'Д' : 'О'}</i>` : ''}`; const pv = w ? null : l && l.sets[wi - 1];
    return `<tr class="ok${w ? ' wu' : ''}"><td class="n">${lab}</td><td class="pv">${w ? '' : f(pv)}</td><td class="nw"><b>${f(z)}</b>${!w && b && z.t === b.t && z.w > 0 ? '<em>рекорд</em>' : ''}</td><td class="dx"><button data-act="delset" data-v="${i}" data-j="${j}" aria-label="Удалить подход">×</button></td></tr>`; }).join('');
  const pend = Math.max(n - k, done && !moreSet ? 0 : 1);
  const pendRows = Array.from({ length: pend }, (_, q) => `<tr class="${q === 0 ? 'cur' : ''}"><td class="n">${k + q + 1}</td><td class="pv">${f(l && l.sets[k + q])}</td><td class="nw">${q === 0 ? `<span>${wu ? 'разминка' : 'сейчас'}</span>` : ''}</td><td class="dx"></td></tr>`).join('');
  return `<section class="focus${done ? ' done' : ''}">${photo}
    <div class="fbody"><a class="fh" href="#ex/${e.id}"><h2>${esc(e.ru)}</h2><span>история ›</span></a><div class="fsub">${esc(zName(e.g, e.z))} · цель ${n} × ${lo}–${hi}${isS ? ' сек' : ''}</div>
    ${sg && !done ? `<div class="tip${sg.up ? ' up' : ''}">${sg.up ? '↑ ' : ''}${sg.msg}</div>` : !l ? '<div class="tip">Первый раз: начни с лёгкого веса и подбери рабочий.</div>' : ''}
    <table class="sets"><thead><tr><th>#</th><th>Прошлый раз</th><th>Сегодня</th><th></th></tr></thead><tbody>${doneRows}${pendRows}</tbody></table>
    <div class="restin" id="restin" ${restEnd > Date.now() ? '' : 'hidden'}><div><small>Отдых</small><b class="t">0:00</b></div><button class="btn sm ghost" data-act="rest30">+30 сек</button><button class="btn sm" data-act="skiprest">Готов</button></div>
    ${done ? `<div class="donebox">${ic('check')} Упражнение сделано</div>${nextI >= 0 ? `<button class="btn red big wide" data-act="go" data-v="${nextI}">Дальше: ${esc(EXI[s.ex[nextI].id].ru)} →</button>` : `<button class="btn red big wide" data-act="finish">${ic('check')}Всё сделано, закончить</button>`}${moreSet ? '' : `<button class="linkbtn" data-act="more" data-v="${i}">Сделать ещё подход</button>`}` : ''}
    <div class="steps2" ${done && !moreSet ? 'hidden' : ''}>
      <div class="kinds">${[['', 'Рабочий'], ['w', 'Разминка'], ['d', 'Дроп-сет'], ['f', 'До отказа']].map(([kk, t]) => `<button class="${setKind === kk ? 'on' : ''}" data-act="kind" data-v="${kk}">${t}</button>`).join('')}</div>
      ${isS ? '' : `<div class="stp"><small>Вес, кг <button class="plb" data-act="plates" data-f="w${i}">блины</button></small><div><button data-act="step" data-f="w${i}" data-d="-2.5">−</button><input id="w${i}" inputmode="decimal" value="${fw(w0)}"><button data-act="step" data-f="w${i}" data-d="2.5">+</button></div></div>`}
      <div class="stp"><small>${isS ? 'Секунды' : 'Повторы'}</small><div><button data-act="step" data-f="r${i}" data-d="${isS ? -5 : -1}">−</button><input id="r${i}" inputmode="numeric" value="${r0}"><button data-act="step" data-f="r${i}" data-d="${isS ? 5 : 1}">+</button></div></div>
      <button class="btn red big wide" data-act="addset" data-v="${i}">${ic('check')}${wu ? 'Записать разминку' : setKind ? 'Записать: ' + KIND[setKind].toLowerCase() : 'Записать подход ' + (k + 1)}</button>
    </div></div></section>`;
}

function vLog() {
  const ss = S.sessions.filter(s => nSets(s)).sort((a, b) => (b.date + (b.start || 0)).localeCompare(a.date + (a.start || 0)));
  let h = header('Журнал', ss.length ? `Все твои тренировки: ${ss.length}. Нажми, чтобы раскрыть.` : '');
  if (!ss.length) return h + `<section class="card"><p class="mute" style="margin:0">Пока пусто. Начни тренировку на вкладке «Сегодня», и каждый подход появится здесь.</p></section>`;
  h += `<section class="card">${ss.map(s => `<details class="sess"><summary><span><span class="d">${fmtDate(s.date)}</span><br><span class="mute small">${esc(s.title)}</span></span><span class="mute small" style="text-align:right">${nSets(s)} подх.<br>${Math.round(tonnage(s))} кг</span></summary>
    <table>${s.ex.filter(e => e.sets.length && EXI[e.id]).map(e => `<tr><td><a href="#ex/${e.id}">${esc(EXI[e.id].ru)}</a></td><td>${e.sets.map(z => (isW(z) ? 'Р ' : z.k === 'd' ? 'Д ' : z.k === 'f' ? 'О ' : '') + fs1(z, EXI[e.id].unit === 's')).join(', ')}</td></tr>`).join('')}</table>
    <div class="row" style="margin-top:8px">${s.date === today() ? `<button class="btn sm ghost" data-act="reopen">Продолжить</button>` : ''}<button class="btn sm ghost" data-act="delsess" data-v="${s.id}">Удалить</button></div></details>`).join('')}</section>`;
  const recs = {}; S.sessions.forEach(s => s.ex.forEach(e => { const b = bestFor(e.id); if (b) recs[e.id] = b; }));
  const rk = Object.keys(recs);
  if (rk.length) h += `<section class="card"><h3 style="margin:0">Личные рекорды</h3>${rk.filter(id => EXI[id]).map(id => `<div class="pex"><a class="nm" href="#ex/${id}">${esc(EXI[id].ru)}</a><b>${fw(recs[id].w)} кг × ${recs[id].r}</b></div>`).join('')}</section>`;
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
  ${installCard()}
  <section class="card"><h3>Перенос на другой телефон</h3><p class="help">Нажми «Скопировать код», отправь его себе в Telegram, на новом телефоне открой сайт, вставь код сюда и нажми «Загрузить».</p>
  <button class="btn ghost wide" data-act="codeout">Скопировать код</button><textarea id="codebox" rows="3" placeholder="Вставь код сюда" style="width:100%;margin-top:10px"></textarea><button class="btn ghost wide" style="margin-top:8px" data-act="codein">Загрузить из кода</button></section>
  <section class="card"><h3 style="margin:0">Начать с чистого листа</h3><p class="help">Удаляет все тренировки, план и питание.</p><button class="btn ghost wide" data-act="wipe">Удалить все данные</button></section>
  <p class="mute small" style="text-align:center">3D-модель: Quaternius (CC0). Видео: YouTube.</p>`;
}

/* ---------- render ---------- */
const TABS = [['today', 'Сегодня', '<path d="M4 9h16M4 5h16v15H4zM8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['log', 'Журнал', '<path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['plan', 'План', '<path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['food', 'Питание', '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['body', 'Тело', '<circle cx="12" cy="5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 10l7-1 7 1M12 9v6l-3 6M12 15l3 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['more', 'Ещё', '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>']];
function render(keepScroll) {
  const y = window.scrollY;
  const hs = decodeURIComponent(location.hash.slice(1));
  if (hs.startsWith('ex/')) { route = 'ex'; exRoute = hs.slice(3); } else { route = hs || 'today'; if (!TABS.some(t => t[0] === route)) route = 'today'; }
  $('#tabs').innerHTML = TABS.map(([k, n, p]) => `<a href="#${k}" class="${route === k ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${n}</a>`).join('');
  const v = $('#view');
  v.innerHTML = route === 'ex' ? vEx(exRoute) : route === 'body' ? vBody() : route === 'log' ? vLog() : route === 'plan' ? vPlan() : route === 'food' ? vFood() : route === 'more' ? vMore() : vToday();
  if (openTech != null || route === 'ex') MOTION.mount(v);
  if (route === 'body') loadPhotos();
  if (keepScroll) window.scrollTo(0, y);
  const as = sessToday(), rb = $('#resumebar');
  if (rb) { const on = as && !as.done && route !== 'today'; rb.hidden = !on; document.body.classList.toggle('hasresume', !!on); if (on) rb.querySelector('span').textContent = `${as.title} · упражнение ${curIdx(as) + 1} из ${as.ex.length}`; }
  if (restEnd > Date.now()) tickRest();
  badge();
}


/* ---------- charts ---------- */
function lineChart(pts, unit) {
  if (pts.length < 2) return `<p class="help" style="margin:6px 0 0">График появится после двух записей.</p>`;
  const W = 340, H = 150, L = 34, T = 12, B = 22, vs = pts.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), r = mx - mn || 1;
  const xy = pts.map((p, i) => [L + i * (W - L - 10) / (pts.length - 1), T + (1 - (p.v - mn) / r) * (H - T - B)]);
  const line = xy.map(q => q.map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График: от ${fw(pts[0].v)} до ${fw(pts.at(-1).v)} ${unit}">
    <line x1="${L}" x2="${W - 6}" y1="${T}" y2="${T}" class="gl"/><line x1="${L}" x2="${W - 6}" y1="${H - B}" y2="${H - B}" class="gl"/>
    <text x="${L - 6}" y="${T + 4}" text-anchor="end">${fw(Math.round(mx * 10) / 10)}</text><text x="${L - 6}" y="${H - B + 4}" text-anchor="end">${fw(Math.round(mn * 10) / 10)}</text>
    <text x="${L}" y="${H - 5}">${fmtDate(pts[0].d)}</text><text x="${W - 6}" y="${H - 5}" text-anchor="end">${fmtDate(pts.at(-1).d)}</text>
    <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${xy.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3" fill="currentColor"/>`).join('')}</svg>`;
}

/* ---------- exercise page ---------- */
function vEx(id) {
  const e = EXI[id]; if (!e) return header('Упражнение не найдено') + `<a class="btn ghost" href="#today">На главную</a>`;
  const isS = e.unit === 's', p = series(id), b = bestFor(id);
  const sess = S.sessions.filter(s => s.ex.some(x => x.id === id && x.sets.length)).sort((a, c) => (c.date + (c.start || 0)).localeCompare(a.date + (a.start || 0)));
  const m1 = p.length ? Math.max(...p.map(q => q.m)) : 0;
  let h = `<button class="linkbtn back" data-act="back">‹ Назад</button>
    <section class="card exhead">${cover(e, 'hq', 'exc0')}<div><h1>${esc(e.ru)}</h1><p class="mute" style="margin:4px 0 0">${esc(gName(e.g))} · ${esc(zName(e.g, e.z))}${e.custom ? ' · своё' : ''}</p></div></section>`;
  if (!isS) h += `<section class="grid3"><div class="card stat"><div class="num">${b ? fw(b.w) : '—'}</div><div class="lb">рекорд, кг${b ? ` (× ${b.r})` : ''}</div></div><div class="card stat"><div class="num">${m1 ? fw(Math.round(m1)) : '—'}</div><div class="lb">максимум на 1 раз, кг (расчёт)</div></div><div class="card stat"><div class="num">${sess.length}</div><div class="lb">тренировок</div></div></section>
    <section class="card"><h3>Лучший вес по тренировкам</h3><div class="chartw">${lineChart(p.map(q => ({ d: q.d, v: q.w })), 'кг')}</div>
    ${p.length > 1 ? `<h3 style="margin-top:14px">Максимум на 1 раз (расчёт)</h3><div class="chartw">${lineChart(p.map(q => ({ d: q.d, v: Math.round(q.m * 10) / 10 })), 'кг')}</div><p class="help" style="margin:4px 0 0">Считается по лучшему подходу: вес × (1 + повторы / 30). Разминка не учитывается.</p>` : ''}</section>`;
  h += `<section class="card"><h3>История</h3>${sess.length ? sess.map(s => { const sets = s.ex.filter(x => x.id === id).flatMap(x => x.sets);
    return `<div class="hrow"><div class="d">${fmtDate(s.date)}</div><div class="hs">${sets.map(z => `<span class="${isW(z) ? 'wu' : ''}${b && z.t === b.t ? ' pr' : ''}">${isW(z) ? 'Р ' : z.k === 'd' ? 'Д ' : z.k === 'f' ? 'О ' : ''}${fs1(z, isS)}</span>`).join('')}</div></div>`; }).join('') : '<p class="help" style="margin:0">Пока нет записей.</p>'}</section>
    <section class="card"><h3>Техника</h3>${techHtml(e)}</section>`;
  return h;
}

/* ---------- workout summary ---------- */
function before(s, x) { return x.id !== s.id && (x.date < s.date || (x.date === s.date && (x.start || 0) < (s.start || 0))); }
function summaryCard(s) {
  const min = s.start && s.end ? Math.max(1, Math.round((s.end - s.start) / 60000)) : 0, ton = Math.round(tonnage(s)), nw = s.ex.reduce((a, e) => a + wc(e), 0);
  const prs = [];
  s.ex.forEach(x => { const ws = work(x).filter(z => z.w > 0); if (!ws.length) return;
    let pb = null, pm = 0; S.sessions.filter(o => before(s, o)).forEach(o => o.ex.forEach(y => { if (y.id === x.id) work(y).forEach(z => { if (z.w > 0 && (!pb || z.w > pb.w || (z.w === pb.w && z.r > pb.r))) pb = z; pm = Math.max(pm, e1(z)); }); }));
    if (!pb) return;
    const top = ws.reduce((a, z) => (z.w > a.w || (z.w === a.w && z.r > a.r)) ? z : a), tm = Math.max(...ws.map(e1));
    if (top.w > pb.w || (top.w === pb.w && top.r > pb.r)) prs.push(`${EXI[x.id].ru}: ${fw(top.w)} кг × ${top.r}`);
    else if (tm > pm + 0.01) prs.push(`${EXI[x.id].ru}: максимум на 1 раз ${fw(Math.round(tm))} кг`); });
  const prev = S.sessions.filter(o => o.done && o.title === s.title && before(s, o) && nSets(o)).sort((a, c) => (c.date + (c.start || 0)).localeCompare(a.date + (a.start || 0)))[0];
  const dT = prev ? ton - Math.round(tonnage(prev)) : 0, pct = prev && tonnage(prev) ? Math.round(dT / tonnage(prev) * 100) : 0;
  return `<section class="card hero2 sum"><div class="day">Итоги · ${fmtDate(s.date)}</div><h1>${esc(s.title)}</h1>
    <div class="sumg"><div><b>${min || '—'}</b><small>минут</small></div><div><b>${nw}</b><small>рабочих подходов</small></div><div><b>${ton}</b><small>кг общий вес</small></div></div>
    ${prev ? `<p class="cmp ${dT >= 0 ? 'up' : 'down'}">${dT >= 0 ? '↑' : '↓'} ${dT >= 0 ? '+' : ''}${dT} кг (${pct >= 0 ? '+' : ''}${pct}%) по сравнению с прошлой такой тренировкой, ${fmtDate(prev.date)}</p>` : `<p class="cmp">Это первая такая тренировка: в следующий раз здесь будет сравнение.</p>`}
    ${prs.length ? `<div class="prs"><b>Новые рекорды: ${prs.length}</b>${prs.map(t => `<div>🏆 ${esc(t)}</div>`).join('')}</div>` : ''}
    <div class="sumex">${s.ex.filter(x => wc(x)).map(x => { const ws = work(x), t = ws.reduce((a, z) => (z.w > a.w || (z.w === a.w && z.r > a.r)) ? z : a, ws[0]); return `<a href="#ex/${x.id}"><span>${esc(EXI[x.id].ru)}</span><b>${ws.length} подх. · лучший ${fs1(t, EXI[x.id].unit === 's')}</b></a>`; }).join('')}</div>
    <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="reopen">Продолжить</button><a class="btn ghost" href="#log">Журнал</a></div></section>`;
}

/* ---------- muscles this week ---------- */
function musclesCard() {
  const d0 = new Date(); d0.setDate(d0.getDate() - dow(d0)); const k0 = dkey(d0), cnt = {};
  S.sessions.filter(s => s.date >= k0).forEach(s => s.ex.forEach(x => { const e = EXI[x.id]; if (e) cnt[e.g] = (cnt[e.g] || 0) + wc(x); }));
  const gs = Object.keys(GROUPS), lit = gs.filter(g => cnt[g]);
  return `<section class="card"><h3>Мышцы за неделю</h3><p class="help" style="margin:0 0 8px">Рабочие подходы с понедельника. Для роста обычно нужно 10–20 подходов на группу в неделю.</p>
    <div class="mw"><div class="mmap">${ANAT.map({ lit, click: false, labels: ['Спереди', 'Сзади'], aria: 'Мышцы, которые ты тренировал на этой неделе' })}</div>
    <div class="mbars">${gs.map(g => { const c = cnt[g] || 0; return `<div class="mb"><span>${esc(gName(g))}</span><i><u style="width:${Math.min(100, c / 20 * 100)}%" class="${c >= 10 ? 'ok' : c ? 'lo' : ''}"></u></i><b>${c}</b></div>`; }).join('')}</div></div></section>`;
}

/* ---------- body ---------- */
function vBody() {
  const b = S.body.slice().sort((a, c) => a.d.localeCompare(c.d)), t = b.find(x => x.d === today()) || {}, last = b.at(-1) || {};
  const F = [['w', 'Вес тела', 'кг'], ['chest', 'Грудь', 'см'], ['arm', 'Бицепс', 'см'], ['waist', 'Талия', 'см']];
  let h = header('Тело', 'Записывай вес и замеры раз в неделю, утром натощак. Фото формы хранятся только на этом телефоне.');
  h += `<section class="card"><h3>Сегодня, ${fmtDate(today())}</h3><div class="bform">${F.map(([k, n, u]) => `<label>${n}, ${u}<input id="b_${k}" inputmode="decimal" value="${t[k] != null ? fw(t[k]) : ''}" placeholder="${last[k] != null ? fw(last[k]) : ''}"></label>`).join('')}</div>
    <button class="btn red wide" style="margin-top:12px" data-act="bsave">Сохранить замеры</button></section>`;
  const ws = b.filter(x => x.w > 0);
  h += `<section class="card"><h3>Вес тела</h3>${ws.length ? `<div class="chartw">${lineChart(ws.map(x => ({ d: x.d, v: x.w })), 'кг')}</div>` : '<p class="help" style="margin:0">Запиши вес, и здесь появится график.</p>'}</section>`;
  if (b.length) h += `<section class="card"><h3>Все замеры</h3><table class="btab"><tr><th>Дата</th>${F.map(f => `<th>${f[1]}</th>`).join('')}<th></th></tr>${b.slice().reverse().map(x => `<tr><td>${fmtDate(x.d)}</td>${F.map(([k]) => `<td>${x[k] != null ? fw(x[k]) : '—'}</td>`).join('')}<td><button class="dxb" data-act="bdel" data-v="${x.d}" aria-label="Удалить">×</button></td></tr>`).join('')}</table></section>`;
  const ph = S.photos.slice().sort((a, c) => c.d.localeCompare(a.d));
  h += `<section class="card"><div class="between"><h3 style="margin:0">Фото формы</h3><label class="btn sm red" style="cursor:pointer">${ic('plus')}Добавить фото<input type="file" id="phin" accept="image/*" hidden></label></div>
    <p class="help" style="margin:6px 0 10px">Снимай в одном месте и при одном свете, тогда разница будет видна. Фото не попадают в код переноса.</p>
    ${ph.length ? `<div class="phgrid">${ph.map(x => `<button class="phc" data-act="phopen" data-v="${x.id}"><img data-ph="${x.id}" alt="Фото ${fmtDate(x.d)}"><span>${fmtDate(x.d)}</span></button>`).join('')}</div>` : '<p class="help" style="margin:0">Пока нет фото.</p>'}</section>`;
  return h;
}
const phURL = {};
async function loadPhotos() {
  for (const im of document.querySelectorAll('img[data-ph]')) { const id = im.dataset.ph;
    if (!phURL[id]) { const bl = await phGet(id); if (!bl) { im.closest('.phc')?.remove(); continue; } phURL[id] = URL.createObjectURL(bl); }
    im.src = phURL[id]; }
}
async function addPhoto(file) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
    const sc = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82)); const id = 'p' + uid();
    await phPut(id, blob); S.photos.push({ id, d: today() }); save(); render(true); toast('Фото сохранено');
  } catch (e) { toast('Не получилось сохранить фото'); }
}

/* ---------- plates ---------- */
function platesSheet(w) {
  const bar = S.bar, side = Math.max(0, (w - bar) / 2), P = [25, 20, 15, 10, 5, 2.5, 1.25]; let rest = side; const out = [];
  P.forEach(p => { while (rest >= p - 1e-9) { out.push(p); rest = Math.round((rest - p) * 100) / 100; } });
  $('#sheetIn').innerHTML = `<div class="between"><h2 style="margin:0">Блины на ${fw(w)} кг</h2><button class="x" data-act="close" aria-label="Закрыть">×</button></div>
    <p class="help">Гриф: ${[20, 15, 10].map(g => `<button class="btn sm ${g === bar ? 'red' : 'ghost'}" data-act="bar" data-v="${g}" data-w="${w}">${g} кг</button>`).join(' ')}</p>
    ${w < bar ? `<p>Вес меньше грифа.</p>` : `<p class="mute" style="margin:0 0 8px">На каждую сторону: <b style="color:var(--ink)">${fw(side)} кг</b></p>
    <div class="plates">${out.length ? out.map(p => `<span class="plt p${String(p).replace('.', '_')}">${fw(p)}</span>`).join('') : '<span class="mute">Только гриф</span>'}</div>
    ${rest > 0 ? `<p class="help">Не хватает ${fw(rest * 2)} кг: таких маленьких блинов нет.</p>` : ''}`}`;
  $('#sheet').hidden = false;
}

/* ---------- custom exercise ---------- */
function customForm() {
  $('#sheetIn').innerHTML = `<div class="between"><h2 style="margin:0">Своё упражнение</h2><button class="x" data-act="close" aria-label="Закрыть">×</button></div>
    <div class="cform"><label>Название<input id="c_n" placeholder="Например: Жим в тренажёре Hammer"></label>
    <label>Мышцы<select id="c_gz">${Object.entries(GROUPS).map(([g, G]) => Object.entries(G.zones).map(([z, Z]) => `<option value="${g}|${z}">${esc(G.ru)}: ${esc(Z[0])}</option>`).join('')).join('')}</select></label>
    <div class="grid3c"><label>Подходов<input id="c_s" inputmode="numeric" value="3"></label><label>Повторы от<input id="c_lo" inputmode="numeric" value="8"></label><label>до<input id="c_hi" inputmode="numeric" value="12"></label></div>
    <label>Считать<select id="c_u"><option value="r">повторы</option><option value="s">секунды</option></select></label>
    <button class="btn red wide" data-act="csave">Сохранить</button></div>`;
}

/* ---------- sheet (exercise picker) ---------- */
function openPicker(mode, ctx) {
  pickFor = { mode, ...ctx };
  let cur = null, title = 'Добавить упражнение';
  if (mode === 'swap') { cur = EXI[sessToday().ex[ctx.i].id]; title = 'Заменить: ' + cur.ru; }
  const groups = cur ? [cur.g, ...Object.keys(GROUPS).filter(g => g !== cur.g)] : Object.keys(GROUPS);
  const html = `<div class="between"><h2 style="margin:0">${esc(title)}</h2><button class="x" data-act="close" aria-label="Закрыть">×</button></div>
    <button class="btn ghost wide" style="margin-top:12px" data-act="cnew">${ic('plus')}Своё упражнение, которого нет в списке</button>
    ${cur ? `<div class="pcur">${cover(cur, 'mq', 'pimg')}<div><small>Сейчас</small><b>${esc(cur.ru)}</b><small>${esc(zName(cur.g, cur.z))}</small></div></div>` : ''}
    ${groups.map((g, gi) => `<h3 class="pgh">${esc(gName(g))}${gi === 0 && cur ? ' <small>· похожие сверху</small>' : ''}</h3><div class="pgrid">${EX.filter(e => e.g === g && (!cur || e.id !== cur.id)).sort((a, b) => cur ? (b.z === cur.z) - (a.z === cur.z) : 0).map(e => `<button class="pcard" data-act="pick" data-v="${e.id}">${cover(e, 'mq', 'pimg')}<b>${esc(e.ru)}</b><small>${esc(zName(e.g, e.z))}</small></button>`).join('')}</div>`).join('')}`;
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
  if (left <= 0) { clearInterval(restI); b.hidden = true; document.body.classList.remove('resting'); const inl = $('#restin'); if (inl) inl.hidden = true; if (restEnd) { beep(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } } restEnd = 0; return; }
  const t = Math.floor(left / 60) + ':' + pad(left % 60), inl = $('#restin');
  if (inl) { inl.hidden = false; inl.querySelector('.t').textContent = t; b.hidden = true; } else { b.hidden = false; b.querySelector('.t').textContent = t; }
  document.body.classList.toggle('resting', !b.hidden);
}
function beep() { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.3, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .6); o.start(); o.stop(actx.currentTime + .6); } catch (e) { } }

/* ---------- actions ---------- */
async function zip(str, dir) {
  if (!window.CompressionStream) return null;
  const st = new Blob([str]).stream().pipeThrough(dir ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(st).arrayBuffer());
}
async function codeOut() {
  const js = JSON.stringify(S); let code;
  try { const z = await zip(js, 1); code = z ? 'G1' + btoa(Array.from(z, c => String.fromCharCode(c)).join('')) : 'J1' + btoa(unescape(encodeURIComponent(js))); } catch (e) { code = 'J1' + btoa(unescape(encodeURIComponent(js))); }
  const box = $('#codebox'); box.value = code;
  try { await navigator.clipboard.writeText(code); toast('Код скопирован'); } catch (e) { box.select(); toast('Скопируй код из поля'); }
}
async function codeIn() {
  const c = ($('#codebox').value || '').trim();
  try {
    let js; const raw = atob(c.slice(2));
    if (c.startsWith('G1')) js = new TextDecoder().decode(await zip(Uint8Array.from(raw, ch => ch.charCodeAt(0)), 0));
    else if (c.startsWith('J1')) js = decodeURIComponent(escape(raw)); else throw 0;
    const o = JSON.parse(js); if (!o || !o.plan || !Array.isArray(o.sessions)) throw 0;
    S = fix(o); save(); render(); toast('Данные загружены');
  } catch (e) { toast('Код не подошёл'); }
}
let instEv = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; if (route === 'more') render(true); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installCard() {
  if (standalone()) return `<section class="card"><h3>Приложение установлено</h3><p class="help" style="margin:0">Ты открыл «Мой зал» с экрана «Домой». Если тренировок здесь нет, перенеси их кодом: в Safari нажми «Скопировать код» ниже, а здесь вставь его и нажми «Загрузить из кода».</p></section>`;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return `<section class="card"><h3>Установить на телефон</h3>
  ${instEv ? `<button class="btn red wide" data-act="install">Установить приложение</button>` : ios ? `<ol class="steps" style="margin:6px 0 0"><li>Сначала нажми «Скопировать код» ниже: в установленном приложении тренировки нужно будет вставить.</li><li>Открой сайт в Safari, нажми «Поделиться» (квадрат со стрелкой) и «На экран „Домой“».</li><li>Открой иконку «Мой зал», зайди в «Ещё», вставь код и нажми «Загрузить из кода».</li></ol>` : `<p class="help" style="margin:0">В Chrome открой меню ⋮ и выбери «Установить приложение» или «Добавить на главный экран».</p>`}
  <p class="help" style="margin:8px 0 0">Без интернета работает запись тренировок, план, журнал и питание. Видео с YouTube без интернета не откроются.</p></section>`;
}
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
    case 'home': showHome = true; openTech = null; if (location.hash && location.hash !== '#today') location.hash = 'today'; else { render(); window.scrollTo(0, 0); } break;
    case 'resume': showHome = false; openTech = null; if (location.hash && location.hash !== '#today') location.hash = 'today'; else { render(); window.scrollTo(0, 0); } break;
    case 'start': showHome = false; startFrom(+v); break;
    case 'reopen': if (s) { showHome = false; s.done = false; save(); location.hash = 'today'; render(); } break;
    case 'addset': {
      const i = +v, x = s.ex[i], e = EXI[x.id];
      const w = e.unit === 's' ? 0 : Math.max(0, num($('#w' + i).value)), r = Math.max(0, Math.round(num($('#r' + i).value)));
      if (!r) { toast('Укажи количество повторов'); break; }
      x.sets.push(setKind ? { w, r, t: Date.now(), k: setKind } : { w, r, t: Date.now() }); if (setKind === 'd' || setKind === 'f') setKind = ''; moreSet = false; save(); restEnd = Date.now() + S.rest * 1000; render(true); startRest();
      toast(isW(x.sets.at(-1)) ? 'Разминка записана' : wc(x) >= x.tgt[0] ? 'Упражнение сделано!' : `Подход ${wc(x)} сохранён`);
      break;
    }
    case 'delset': { const x = s.ex[+v]; x.sets.splice(+el.dataset.j, 1); save(); render(true); break; }
    case 'go': { const j = +v; if (j < 0 || j >= s.ex.length) break; s.cur = j; moreSet = false; setKind = ''; openTech = null; save(); render(); window.scrollTo(0, 0); break; }
    case 'more': moreSet = true; render(true); break;
    case 'step': { const f = $('#' + el.dataset.f); const nv = Math.max(0, Math.round((num(f.value) + +el.dataset.d) * 100) / 100); f.value = fw(nv); break; }
    case 'rest30': restEnd += 30000; tickRest(); break;
    case 'tech': openTech = openTech === +v ? null : +v; render(true); break;
    case 'swapex': openPicker('swap', { i: +v }); break;
    case 'rmex': if (!sure(el, s.ex[+v].sets.length ? 'Убрать вместе с подходами?' : 'Точно убрать?')) break; s.ex.splice(+v, 1); s.cur = Math.min(+v, s.ex.length - 1); retitle(s); openTech = null; save(); render(true); break;
    case 'addex': openPicker('add', {}); break;
    case 'padd': openPicker('plan', { j: +v }); break;
    case 'cnew': customForm(); break;
    case 'csave': {
      const n = $('#c_n').value.trim(); if (!n) { toast('Напиши название'); break; }
      const [g, z] = $('#c_gz').value.split('|'), lo = Math.max(1, Math.round(num($('#c_lo').value, 8))), c = { id: 'c_' + uid(), g, z, ru: n, sets: Math.max(1, Math.min(8, Math.round(num($('#c_s').value, 3)))), lo, hi: Math.max(lo, Math.round(num($('#c_hi').value, 12))), unit: $('#c_u').value };
      S.custom.push(c); registerCustom([c]); save(); toast('Упражнение создано');
      if (!pickFor) { closeSheet(); render(true); break; }
      el.dataset.v = c.id; }
    // falls through to pick with the new exercise
    case 'pick': {
      const vv = el.dataset.v, e = EXI[vv]; if (!e || !pickFor) break; const v = vv;
      if (pickFor.mode === 'swap') { const x = s.ex[pickFor.i]; x.id = v; x.tgt = [x.tgt[0], e.lo, e.hi]; retitle(s); openTech = null; toast('Заменено: ' + e.ru); }
      else if (pickFor.mode === 'add') { s.ex.push({ id: v, sets: [], tgt: [e.sets, e.lo, e.hi] }); s.cur = s.ex.length - 1; retitle(s); toast('Добавлено'); }
      else if (pickFor.mode === 'plan') { (S.plan[pickFor.j] = S.plan[pickFor.j] || []).push(X(v, e.sets, e.lo, e.hi)); toast('Добавлено в план'); }
      save(); closeSheet(); render(true); break;
    }
    case 'close': closeSheet(); break;
    case 'kind': setKind = v || ''; render(true); break;
    case 'plates': platesSheet(num($('#' + el.dataset.f).value)); break;
    case 'bar': S.bar = +v; save(); platesSheet(num(el.dataset.w)); break;
    case 'back': if (history.length > 1) history.back(); else location.hash = 'today'; break;
    case 'bsave': {
      const r = { d: today() }; let any = false;
      ['w', 'chest', 'arm', 'waist'].forEach(k => { const t = $('#b_' + k).value.trim(); if (t) { const n = num(t, NaN); if (n > 0) { r[k] = n; any = true; } } });
      if (!any) { toast('Впиши хотя бы одно число'); break; }
      S.body = S.body.filter(x => x.d !== r.d); S.body.push(r); if (r.w) S.profile.w = r.w; save(); render(true); toast('Замеры сохранены'); break;
    }
    case 'bdel': S.body = S.body.filter(x => x.d !== v); save(); render(true); break;
    case 'phopen': { const x = S.photos.find(q => q.id === v); if (!x) break; $('#sheetIn').innerHTML = `<div class="between"><h2 style="margin:0">${fmtDate(x.d)}</h2><button class="x" data-act="close" aria-label="Закрыть">×</button></div><img class="phbig" src="${phURL[v] || ''}" alt=""><button class="btn ghost wide" style="margin-top:10px" data-act="phdel" data-v="${v}">Удалить фото</button>`; $('#sheet').hidden = false; break; }
    case 'phdel': if (!sure(el, 'Точно удалить? Нажми ещё раз')) break; S.photos = S.photos.filter(q => q.id !== v); phDel(v); save(); closeSheet(); render(true); break;
    case 'finish': {
      if (!nSets(s)) { if (!sure(el, 'Ни одного подхода. Всё равно закончить?')) break; S.sessions = S.sessions.filter(x => x !== s); }
      else { s.done = true; s.end = Date.now(); s.ex = s.ex.filter(x => x.sets.length || true); }
      clearInterval(restI); $('#rest').hidden = true; restEnd = 0; openTech = null; save(); render(); window.scrollTo(0, 0); break;
    }
    case 'delsess': { const t = S.sessions.find(x => x.id === v); if (!t) break; $('#sheetIn').innerHTML = `<h2>Удалить тренировку?</h2><p class="help">${esc(t.title)}, ${fmtDate(t.date)}, подходов: ${nSets(t)}. Вернуть её будет нельзя.</p><div class="grid2" style="margin-top:14px"><button class="btn ghost" data-act="close">Отмена</button><button class="btn red" data-act="delyes" data-v="${t.id}">Удалить</button></div>`; pickFor = null; $('#sheet').hidden = false; break; }
    case 'delyes': S.sessions = S.sessions.filter(x => x.id !== v); clearInterval(restI); restEnd = 0; $('#rest').hidden = true; document.body.classList.remove('resting'); openTech = null; save(); closeSheet(); render(); window.scrollTo(0, 0); toast('Тренировка удалена'); break;
    case 'install': if (instEv) { instEv.prompt(); instEv.userChoice.finally(() => { instEv = null; render(true); }); } break;
    case 'codeout': codeOut(); break;
    case 'codein': codeIn(); break;
    case 'pset': { const x = S.plan[v][+el.dataset.i]; x.sets = Math.max(1, Math.min(8, x.sets + +el.dataset.d)); save(); render(true); break; }
    case 'pmove': { const p = S.plan[v], i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= p.length) break; [p[i], p[j]] = [p[j], p[i]]; save(); render(true); break; }
    case 'prm': S.plan[v].splice(+el.dataset.i, 1); save(); render(true); break;
    case 'pdefault': if (!sure(el, 'Заменить твой план рекомендованным?')) break; S.plan = DEFAULT_PLAN(); save(); render(true); toast('План обновлён'); break;
    case 'fadd': { const n = $('#fn').value.trim(), k = num($('#fk').value), p = num($('#fp').value); if (!n && !k) { toast('Напиши, что съел'); break; } (S.food[today()] = S.food[today()] || []).push({ n: n || 'Еда', k, p }); save(); render(true); break; }
    case 'fdel': S.food[today()].splice(+v, 1); save(); render(true); break;
    case 'rest': S.rest = +v; save(); render(true); break;
    case 'skiprest': restEnd = 0; clearInterval(restI); $('#rest').hidden = true; document.body.classList.remove('resting'); { const inl = $('#restin'); if (inl) inl.hidden = true; } break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const u = URL.createObjectURL(blob), aa = document.createElement('a'); aa.href = u; aa.download = `gym-backup-${today()}.json`; document.body.appendChild(aa); aa.click(); aa.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); break;
    }
    case 'wipe': if (!sure(el, 'Точно удалить ВСЁ? Нажми ещё раз')) break; S = DEF(); S.migrated = 1; save(); render(); toast('Данные удалены'); break;
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'phin' && t.files[0]) { addPhoto(t.files[0]); t.value = ''; return; }
  if (t.id === 'imp' && t.files[0]) { t.files[0].text().then(txt => { try { const o = JSON.parse(txt); if (!o || !o.plan || !Array.isArray(o.sessions)) throw 0; S = fix(o); save(); render(); toast('Копия загружена'); } catch (e) { toast('Это не похоже на копию'); } }); return; }
  if (t.dataset.act === 'prof') {
    const p = S.profile; p.w = num($('#pw').value, p.w); p.h = num($('#ph').value, p.h); p.age = num($('#pa').value, p.age); p.goal = $('#pg').value; p.sex = $('#ps').value; p.act = +$('#pact').value; save(); render(true);
  }
});
window.addEventListener('hashchange', () => { openTech = null; render(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } } });

/* ---------- boot ---------- */
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
(async () => {
  const a = readLS();
  S = fix(a); migrateOld(S); render();
  const b = await readIDB();
  if (b && (!a || (b.saved || 0) > (a.saved || 0))) { S = fix(b); render(); }
  if (!a || !b || (a.saved || 0) !== (b.saved || 0) || !S.saved) save();
})();
})();
