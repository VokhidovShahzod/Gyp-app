{
const { GROUPS, EX, WARMUP, RECIPES, SUPPS, PROGRAMS } = window.GYM;
const EXI = Object.fromEntries(EX.map(e => [e.id, e]));
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : d; };
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dow = d => (d.getDay() + 6) % 7;
const fmtW = w => (Math.round(w * 100) / 100).toString().replace('.', ',');

/* ---------- text ---------- */
const TX = {
  ru: { brand:'Мой зал', today:'Сегодня', exercises:'Упражнения', food:'Питание', coach:'Тренер', more:'Ещё',
    days:['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'], dshort:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],
    rest:'День отдыха', restTip:'Мышцы растут во время отдыха. Поешь белка и выспись.', nextW:'Следующая тренировка', start:'Начать тренировку', continue:'Продолжить тренировку',
    warm:'Разминка', plan:'План на день', setsReps:'подходы × повторы', last:'В прошлый раз', tryNext:'попробуй', first:'Первый раз: подбери вес',
    tech:'Техника', mistake:'Частая ошибка', video:'Видео техники', swap:'Заменить', note:'Заметка', notePh:'Например: сиденье на 4, хват шире', history:'История', pr:'Рекорд', newPR:'Новый рекорд!',
    streak:'недель подряд', thisWeek:'тренировок на этой неделе', total:'всего тренировок', water:'Вода', glasses:'стаканов по 250 мл', sleep:'Сон', hours:'ч', feel:'Самочувствие',
    moods:['Плохо','Так себе','Норм','Хорошо','Огонь'], lowE:'Сон или самочувствие слабые. Сегодня сделай на 1 подход меньше и сними 10% веса.',
    suppsToday:'Добавки на сегодня', remWater:'Выпито {a} из {b} стаканов воды.', remWell:'Отметь, как спал и как себя чувствуешь.', remTrain:'Сегодня: {g}. Не забудь форму и воду.',
    tomorrow:'Завтра: {g}.', set:'Подход', of:'из', weight:'Вес, кг', reps:'Повторы', secs:'Секунды', done:'Подход сделан', restT:'Отдых', skip:'Пропустить', next:'Дальше', prev:'Назад',
    finish:'Закончить', skipEx:'Пропустить упражнение', woDone:'Тренировка закончена', tonnage:'Тоннаж', setsDone:'Подходов', prs:'Рекордов', close:'Закрыть',
    logSet:'Записать подход', add:'Добавить', alt:'Похожие на эту же зону', calc:'Калькулятор калорий', sex:'Пол', male:'Мужской', female:'Женский', age:'Возраст', height:'Рост, см', bw:'Вес, кг',
    act:'Активность', acts:['Сидячая работа, без спорта','1–3 тренировки в неделю','3–5 тренировок в неделю','6–7 тренировок','Тяжёлая работа и спорт'],
    goal:'Цель', goals:{bulk:'Набор массы',keep:'Поддержание',lose:'Похудение',cut:'Сушка'}, kcal:'ккал', protein:'Белок', fat:'Жиры', carbs:'Углеводы', g:'г',
    perDay:'в день', bmr:'Обмен в покое', tdee:'Расход за день', diary:'Дневник питания', eaten:'Съедено сегодня', left:'Осталось', addFood:'Добавить еду',
    name:'Название', byPhoto:'По фото', photoTip:'Сфотографируй тарелку. Оценка примерная, проверь цифры перед добавлением.', analyzing:'Смотрю на фото…',
    photoFail:'Не удалось распознать фото. Введи вручную.', recipes:'Рецепты', all:'Все', forBulk:'Для массы', forCut:'Для сушки', minutes:'мин', portion:'порция',
    ingredients:'Ингредиенты', how:'Как готовить', eatThis:'Добавить в дневник', menu:'Меню на день под твою норму', another:'Другое меню', supps:'Добавки: что работает',
    vyes:'Работает', vok:'По ситуации', vno:'Не стоит', iTake:'Принимаю', coachT:'ИИ-тренер', coachPh:'Спроси что угодно: чем заменить жим, что съесть после зала…', send:'Отправить',
    coachHi:'Привет! Я знаю твой план, цель и норму. Спрашивай про упражнения, технику, питание или восстановление.', coachOff:'ИИ-тренер недоступен в этом просмотре. Открой приложение на claude.ai.',
    coachQ:['Чем заменить жим лёжа?','Что съесть после тренировки?','Почему не растёт вес в жиме?'], thinking:'Думаю…', clear:'Очистить',
    myPlan:'Мой план на неделю', planTip:'Нажимай на группы мышц, чтобы поставить их на день.', programs:'Готовые программы', apply:'Поставить', applied:'План обновлён',
    settings:'Настройки', theme:'Тема', tAuto:'Авто', tDark:'Тёмная', tLight:'Светлая', restLen:'Отдых между подходами, сек', lang:'Язык',
    backup:'Резервная копия', backupTip:'Скопируй данные и сохрани в заметках или отправь себе. Чтобы восстановить, вставь текст или выбери файл.',
    copy:'Скопировать данные', copied:'Скопировано', restore:'Восстановить', sure:'Точно заменить все данные?', restored:'Данные восстановлены', badData:'Не похоже на резервную копию',
    pasteHere:'Вставь сюда текст копии', file:'Из файла', log:'Журнал тренировок', noLog:'Пока нет записанных тренировок.', synced:'Данные сохраняются в твоём аккаунте Claude и доступны на других устройствах.',
    local:'Данные сохранены только в этом браузере. Делай резервные копии.', delete:'Удалить', bodyMap:'Нажми на мышцу', otherDay:'Посмотреть другой день', sample:'Пример', remove:'Убрать',
    zones:'Зоны', noEx:'Нет упражнений', seconds:'с', dayDone:'Тренировка уже записана сегодня', sets:'подх.', recs:'Личные рекорды', none:'пока нет'
  },
  en: { brand:'My Gym', today:'Today', exercises:'Exercises', food:'Nutrition', coach:'Coach', more:'More',
    days:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], dshort:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    rest:'Rest day', restTip:'Muscles grow while you rest. Eat your protein and sleep well.', nextW:'Next workout', start:'Start workout', continue:'Continue workout',
    warm:'Warm-up', plan:'Today\'s plan', setsReps:'sets × reps', last:'Last time', tryNext:'try', first:'First time: find your weight',
    tech:'Technique', mistake:'Common mistake', video:'Technique video', swap:'Swap', note:'Note', notePh:'E.g. seat on 4, wider grip', history:'History', pr:'Record', newPR:'New record!',
    streak:'weeks in a row', thisWeek:'workouts this week', total:'total workouts', water:'Water', glasses:'glasses of 250 ml', sleep:'Sleep', hours:'h', feel:'How you feel',
    moods:['Bad','Meh','OK','Good','Great'], lowE:'Low sleep or energy. Do one set less today and drop the weight by 10%.',
    suppsToday:'Today\'s supplements', remWater:'{a} of {b} glasses of water so far.', remWell:'Log how you slept and how you feel.', remTrain:'Today: {g}. Bring water.',
    tomorrow:'Tomorrow: {g}.', set:'Set', of:'of', weight:'Weight, kg', reps:'Reps', secs:'Seconds', done:'Set done', restT:'Rest', skip:'Skip', next:'Next', prev:'Back',
    finish:'Finish', skipEx:'Skip exercise', woDone:'Workout complete', tonnage:'Volume', setsDone:'Sets', prs:'Records', close:'Close',
    logSet:'Log a set', add:'Add', alt:'Alternatives for the same zone', calc:'Calorie calculator', sex:'Sex', male:'Male', female:'Female', age:'Age', height:'Height, cm', bw:'Weight, kg',
    act:'Activity', acts:['Desk job, no sport','1–3 workouts a week','3–5 workouts a week','6–7 workouts','Physical job plus sport'],
    goal:'Goal', goals:{bulk:'Build muscle',keep:'Maintain',lose:'Lose weight',cut:'Cut (dry)'}, kcal:'kcal', protein:'Protein', fat:'Fat', carbs:'Carbs', g:'g',
    perDay:'per day', bmr:'Resting burn', tdee:'Daily burn', diary:'Food diary', eaten:'Eaten today', left:'Left', addFood:'Add food',
    name:'Name', byPhoto:'From photo', photoTip:'Snap your plate. The estimate is rough, check the numbers before adding.', analyzing:'Looking at the photo…',
    photoFail:'Could not read the photo. Enter it by hand.', recipes:'Recipes', all:'All', forBulk:'For bulking', forCut:'For cutting', minutes:'min', portion:'portion',
    ingredients:'Ingredients', how:'How to cook', eatThis:'Add to diary', menu:'Day menu for your target', another:'Another menu', supps:'Supplements: what works',
    vyes:'Works', vok:'Depends', vno:'Skip it', iTake:'I take it', coachT:'AI coach', coachPh:'Ask anything: what replaces bench press, what to eat after the gym…', send:'Send',
    coachHi:'Hi! I know your plan, goal and targets. Ask about exercises, form, food or recovery.', coachOff:'The AI coach is not available in this view. Open the app on claude.ai.',
    coachQ:['What can replace bench press?','What should I eat after training?','Why is my bench stuck?'], thinking:'Thinking…', clear:'Clear',
    myPlan:'My weekly plan', planTip:'Tap muscle groups to put them on a day.', programs:'Ready-made programs', apply:'Use', applied:'Plan updated',
    settings:'Settings', theme:'Theme', tAuto:'Auto', tDark:'Dark', tLight:'Light', restLen:'Rest between sets, sec', lang:'Language',
    backup:'Backup', backupTip:'Copy your data and keep it in notes or send it to yourself. To restore, paste the text or choose a file.',
    copy:'Copy data', copied:'Copied', restore:'Restore', sure:'Replace all your data?', restored:'Data restored', badData:'This does not look like a backup',
    pasteHere:'Paste backup text here', file:'From file', log:'Workout log', noLog:'No workouts logged yet.', synced:'Your data is saved to your Claude account and works on your other devices.',
    local:'Data is saved in this browser only. Make backups.', delete:'Delete', bodyMap:'Tap a muscle', otherDay:'See another day', sample:'Sample', remove:'Remove',
    zones:'Zones', noEx:'No exercises', seconds:'s', dayDone:'Workout already logged today', sets:'sets', recs:'Personal records', none:'none yet'
  }
};

/* ---------- state ---------- */
const LS = 'gymapp.v1';
const DEF_SET = () => ({ lang: 'ru', theme: 'auto', profile: { sex: 'm', age: 25, h: 178, w: 75, act: 2, goal: 'bulk' },
  split: { 1: ['chest', 'biceps'], 3: ['back', 'biceps'], 5: ['legs', 'shoulders', 'traps'] }, choice: {}, swap: {}, notes: {}, mySupps: ['creatine'], rest: 90 });
let S = { settings: DEF_SET(), days: {} };
try { const raw = localStorage.getItem(LS); if (raw) { const o = JSON.parse(raw); if (o && o.settings) S = { settings: { ...DEF_SET(), ...o.settings }, days: o.days || {} }; } } catch (e) {}
const st = () => S.settings;
const lang = () => (st().lang === 'en' ? 'en' : 'ru');
const T = k => TX[lang()][k] ?? TX.ru[k] ?? k;
const L = v => Array.isArray(v) ? v[lang() === 'en' ? 1 : 0] : (v && typeof v === 'object' ? (v[lang()] ?? v.ru) : v);
const gName = g => GROUPS[g] ? GROUPS[g][lang()] : g;
const zName = (g, z) => GROUPS[g] && GROUPS[g].zones[z] ? L(GROUPS[g].zones[z]) : z;
const exName = e => e[lang()];
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

const PRESETS = [
  { sid: 'creatine', ru: 'Креатин', en: 'Creatine', dose: '5 г', doseEn: '5 g', time: '09:00', days: 'all' },
  { sid: 'gainer', ru: 'Гейнер', en: 'Mass gainer', dose: '1 порция', doseEn: '1 serving', time: '20:00', days: 'train' },
  { sid: 'citrulline', ru: 'Цитруллин', en: 'Citrulline', dose: '6–8 г, за 40 мин до зала', doseEn: '6–8 g, 40 min before gym', time: '17:20', days: 'train' },
  { sid: 'whey', ru: 'Протеин', en: 'Protein shake', dose: '1 порция после зала', doseEn: '1 scoop after gym', time: '19:30', days: 'train' },
  { sid: 'caffeine', ru: 'Предтрен / кофеин', en: 'Pre-workout / caffeine', dose: '200 мг', doseEn: '200 mg', time: '17:30', days: 'train' },
  { sid: 'omega3', ru: 'Омега-3', en: 'Omega-3', dose: '2 капсулы с едой', doseEn: '2 caps with food', time: '13:00', days: 'all' },
  { sid: 'vitd', ru: 'Витамин D', en: 'Vitamin D', dose: '2000 МЕ', doseEn: '2000 IU', time: '09:00', days: 'all' }
];
function rems() {
  if (!Array.isArray(st().rem)) st().rem = (st().mySupps || []).map(sid => { const p = PRESETS.find(x => x.sid === sid); return p ? { id: 'r' + sid, sid, name: lang() === 'en' ? p.en : p.ru, dose: lang() === 'en' ? p.doseEn : p.dose, time: p.time, days: p.days } : null; }).filter(Boolean);
  return st().rem;
}
function remToday(r, i = dow(new Date())) { return r.days === 'all' || (r.days === 'train' ? groupsOn(i).length > 0 : groupsOn(i).length === 0); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
let dbRef = null; const pending = {}; const inflight = {};
function persist() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
function touchSettings() { st().u = Date.now(); persist(); queue('settings'); }
function day(k = dkey(new Date())) { if (!S.days[k]) S.days[k] = { d: k, sets: [], food: [], water: 0, sleep: null, mood: null, supps: [] }; return S.days[k]; }
function touchDay(k) { S.days[k].u = Date.now(); persist(); queue('day:' + k); }

/* ---------- account sync (db), local first ---------- */
function queue(key) { if (!dbRef) return; clearTimeout(pending[key]); pending[key] = setTimeout(() => writeDoc(key), 700); }
async function writeDoc(key) {
  if (inflight[key]) { queue(key); return; }
  inflight[key] = true;
  try {
    if (key === 'settings') await dbRef.db.doc(`data/users/${dbRef.id}/settings`).set(JSON.parse(JSON.stringify(st())));
    else { const k = key.slice(4); if (S.days[k]) await dbRef.db.doc(`data/users/${dbRef.id}/lists/days/${k}`).set(JSON.parse(JSON.stringify(S.days[k]))); }
  } catch (e) {} finally { inflight[key] = false; }
}
async function initSync() {
  if (!window.claude || !window.claude.use) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const sSnap = await db.doc(`data/users/${id}/settings`).get();
    const dSnap = await db.collection(`data/users/${id}/lists/days`).get();
    if ((sSnap.metadata && sSnap.metadata.fromCache) || (dSnap.metadata && dSnap.metadata.fromCache)) return;
    dbRef = { db, id };
    const push = [];
    if (sSnap.exists) { const r = sSnap.data(); if ((r.u || 0) > (st().u || 0)) S.settings = { ...DEF_SET(), ...JSON.parse(JSON.stringify(r)) }; else if (st().u) push.push('settings'); }
    else if (st().u) push.push('settings');
    const seen = new Set();
    for (const s of dSnap.docs || []) { const r = s.data(); if (!r || !r.d) continue; seen.add(r.d); const loc = S.days[r.d]; if (!loc || (r.u || 0) > (loc.u || 0)) S.days[r.d] = JSON.parse(JSON.stringify(r)); else if ((loc.u || 0) > (r.u || 0)) push.push('day:' + r.d); }
    for (const k in S.days) if (!seen.has(k) && S.days[k].u) push.push('day:' + k);
    persist(); push.forEach(queue); applyTheme(); render();
  } catch (e) {}
}

/* ---------- helpers: plan, history ---------- */
function rawOn(i) { return (st().split[i] || []).filter(g => GROUPS[g]); }
function groupsOn(i) { if (Number(i) === dow(new Date())) { const D = S.days[dkey(new Date())]; if (D && Array.isArray(D.override)) return D.override.filter(g => GROUPS[g]); } return rawOn(i); }
function missed() {
  const t = new Date(); const D = S.days[dkey(t)]; if (D && (Array.isArray(D.override) || D.sets.length)) return null;
  for (let b = 1; b <= 3; b++) { const d = new Date(t); d.setDate(t.getDate() - b); const k = dkey(d); const gs = rawOn(dow(d)); const dd = S.days[k];
    if (dd && dd.sets.length) return null;
    if (gs.length) return dd && dd.moved ? null : { k, gs, b, wd: dow(d) }; }
  return null;
}
const PRIO = {
  chest: ['bench', 'incline_db', 'dips_chest', 'fly', 'crossover', 'incline_bb', 'low_cross', 'decline', 'pushup'],
  back: ['pullup', 'bb_row', 'latpd', 'seated_row', 'hyper', 'db_row', 'tbar', 'straight_pd', 'deadlift'],
  legs: ['squat', 'rdl', 'leg_press', 'leg_curl', 'calf_stand', 'hip_thrust', 'bulgarian', 'leg_ext', 'calf_seat'],
  shoulders: ['ohp', 'lat_raise', 'rear_fly', 'cable_lat', 'face_pull', 'db_press', 'front_raise', 'reverse_pec'],
  biceps: ['bb_curl', 'incline_curl', 'hammer', 'preacher', 'bayesian', 'conc'],
  triceps: ['cgbp', 'french', 'pushdown', 'overhead_ext', 'dips_tri'],
  traps: ['shrug_bb', 'cs_row', 'shrug_db', 'upright'],
  abs: ['hang_raise', 'cable_crunch', 'russian', 'plank', 'crunch'],
  forearms: ['wrist_curl', 'farmer']
};
const BIG = ['chest', 'back', 'legs', 'shoulders'];
function countFor(g, gs) {
  const n = gs.length, nBig = gs.filter(x => BIG.includes(x)).length;
  if (n >= 4) return BIG.includes(g) ? 2 : 1;
  if (BIG.includes(g)) return nBig >= 2 ? 4 : 5;
  if (g === 'traps' || g === 'forearms') return 2;
  return n <= 2 ? 3 : 2;
}
function resolve(id) { const seen = new Set(); while (st().swap && st().swap[id] && !seen.has(id)) { seen.add(id); id = st().swap[id]; } return id; }
function exFor(g, gs) {
  const out = []; const used = new Set();
  for (const id of PRIO[g] || []) { const r = resolve(id); const e = EXI[r]; if (e && !used.has(r)) { used.add(r); out.push(e); } if (out.length >= countFor(g, gs)) break; }
  return out;
}
const gkey = gs => gs.join(',');
function planItems(i) {
  const gs = groupsOn(i); if (!gs.length) return [];
  const D = S.days[dkey(new Date())];
  if (i === dow(new Date()) && D && D.ai && D.ai.key === gkey(gs)) {
    const it = D.ai.items.map(x => ({ ...x, e: EXI[resolve(x.id)] })).filter(x => x.e && gs.includes(x.e.g));
    if (it.length) return it.map(x => ({ e: x.e, sets: x.sets || x.e.sets, lo: x.lo || x.e.lo, hi: x.hi || x.e.hi, why: x.why || '' }));
  }
  const seen = new Set(); const out = [];
  gs.forEach(g => exFor(g, gs).forEach(e => { if (!seen.has(e.id)) { seen.add(e.id); out.push({ e, sets: countFor(g, gs) >= 5 ? Math.min(e.sets, 3) : e.sets, lo: e.lo, hi: e.hi, why: '' }); } }));
  return out;
}
function planFor(i) { return planItems(i).map(x => x.e); }
let aiBusy = false, aiTried = '';
async function aiPlan(force) {
  const ti = dow(new Date()), gs = groupsOn(ti), k = dkey(new Date()), D = day(k);
  if (!gs.length || aiBusy) return;
  if (!force && ((D.ai && D.ai.key === gkey(gs)) || aiTried === k + gkey(gs))) return;
  aiTried = k + gkey(gs);
  const sample = await window.claude?.use?.('sample').catch(() => null);
  if (!sample) { if (force) toast(T('coachOff')); return; }
  aiBusy = true; render();
  const cat = EX.filter(e => gs.includes(e.g)).map(e => `${e.id} | ${e.g} | ${e.z} | ${e.en}`).join('\n');
  const hist = trainedDays().sort().slice(-6).map(d => `${d}: ` + S.days[d].sets.filter(s => EXI[s.ex] && gs.includes(EXI[s.ex].g)).map(s => `${s.ex} ${s.w}x${s.r}`).join(', ')).filter(x => !x.endsWith(': ')).join('\n');
  const p = st().profile;
  const counts = gs.map(g => `${g}: ${countFor(g, gs)}`).join(', ');
  const prompt = `You are an experienced strength coach. Build today's gym workout.
Muscle groups today: ${gs.join(', ')}. Exercises per group (target, may be ±1): ${counts}.
Lifter: ${p.sex === 'f' ? 'female' : 'male'}, ${p.age} y, ${p.w} kg, goal ${p.goal}. Sleep last night: ${D.sleep ?? 'unknown'} h, mood ${D.mood == null ? 'unknown' : D.mood + 1 + '/5'}.
Recent sessions for these groups:\n${hist || 'none'}
Rules: start each group with a heavy compound, then cover every zone of the group (e.g. chest: upper, mid, lower; back: width, thickness, lower back), isolation last. Vary from the most recent session when possible. Use ONLY ids from this catalog (id | group | zone | name):
${cat}
Reply ONLY with JSON: {"tip": one short sentence for today in ${lang() === 'en' ? 'English' : 'Russian'}, "items": [{"id": string, "sets": number, "lo": min reps, "hi": max reps, "why": up to 8 words in ${lang() === 'en' ? 'English' : 'Russian'} on why this exercise}]} ordered as they should be done, grouped by muscle group in the order given.`;
  try {
    const r = await sample.json(prompt, { cache: false });
    const items = (r && Array.isArray(r.items) ? r.items : []).filter(x => x && EXI[x.id] && gs.includes(EXI[x.id].g)).slice(0, 14)
      .map(x => ({ id: x.id, sets: Math.max(1, Math.min(6, Math.round(num(x.sets, 3)))), lo: Math.max(1, Math.round(num(x.lo, EXI[x.id].lo))), hi: Math.max(1, Math.round(num(x.hi, EXI[x.id].hi))), why: String(x.why || '').slice(0, 80) }));
    if (items.length >= gs.length) { D.ai = { key: gkey(gs), items, tip: String(r.tip || '').slice(0, 200), lang: lang(), t: Date.now() }; touchDay(k); }
    else if (force) toast(lang() === 'en' ? 'AI could not build a plan, showing the standard one.' : 'ИИ не смог подобрать, показываю стандартный план.');
  } catch (e) { if (force) toast(lang() === 'en' ? 'AI is unavailable right now.' : 'ИИ сейчас недоступен.'); }
  aiBusy = false; render();
}
const e1 = (s, e) => e.unit === 's' || !s.w ? s.r : s.w * (1 + s.r / 30);
function lastSets(id, before) { const ks = Object.keys(S.days).filter(k => k < before).sort().reverse(); for (const k of ks) { const ss = S.days[k].sets.filter(s => s.ex === id); if (ss.length) return { k, ss }; } return null; }
function best(id, excludeT) { let b = null; for (const k in S.days) for (const s of S.days[k].sets) if (s.ex === id && s.t !== excludeT) { const v = e1(s, EXI[id]); if (!b || v > b.v) b = { v, s, k }; } return b; }
function suggest(e) {
  const l = lastSets(e.id, dkey(new Date()));
  if (!l) return null;
  const top = l.ss.reduce((a, s) => (s.w > a.w ? s : a), l.ss[0]);
  const atTop = l.ss.filter(s => s.w === top.w);
  const allHi = atTop.every(s => s.r >= e.hi);
  if (e.unit === 's') return { last: l, w: top.w, r: Math.min(top.r + 5, e.hi + 15), txt: `${top.r}${T('seconds')}` };
  if (allHi && top.w > 0) return { last: l, w: top.w + 2.5, r: e.lo, txt: `${fmtW(top.w)} × ${top.r}` };
  return { last: l, w: top.w, r: Math.min(Math.max(...atTop.map(s => s.r)) + 1, e.hi), txt: `${fmtW(top.w)} × ${top.r}` };
}
function trainedDays() { return Object.keys(S.days).filter(k => S.days[k].sets.length); }
function streakWeeks() {
  const has = new Set(trainedDays().map(k => { const d = parseKey(k); d.setDate(d.getDate() - dow(d)); return dkey(d); }));
  const d = new Date(); d.setDate(d.getDate() - dow(d)); let n = 0;
  if (!has.has(dkey(d))) d.setDate(d.getDate() - 7);
  while (has.has(dkey(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}
function norms() {
  const p = st().profile, w = num(p.w, 75), h = num(p.h, 178), a = num(p.age, 25);
  const bmr = Math.round(10 * w + 6.25 * h - 5 * a + (p.sex === 'f' ? -161 : 5));
  const tdee = Math.round(bmr * [1.2, 1.375, 1.55, 1.725, 1.9][p.act ?? 2]);
  const adj = { bulk: 1.12, keep: 1, lose: 0.85, cut: 0.8 }[p.goal] || 1;
  const kcal = Math.round(tdee * adj / 10) * 10;
  const prot = Math.round(w * ({ bulk: 1.8, keep: 1.6, lose: 2, cut: 2.2 }[p.goal] || 1.8));
  const fat = Math.round(w * (p.goal === 'cut' ? 0.8 : 0.9));
  const carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const water = Math.max(6, Math.round(w * 0.035 / 0.25));
  return { bmr, tdee, kcal, prot, fat, carbs, water };
}
const yt = e => `https://www.youtube.com/results?search_query=${encodeURIComponent(lang() === 'en' ? e.en + ' proper form' : e.ru + ' техника выполнения')}`;

/* Embedded YouTube player (GitHub Pages build). Shows a thumbnail; tapping plays the video inside the app. */
function vidHtml(e, compact) {
  const v = (window.VIDEOS || {})[e.id];
  if (!v) return `<a class="btn ghost wide" href="${yt(e)}" target="_blank" rel="noopener">${ic('video')}${esc(lang() === 'en' ? 'Watch on YouTube' : 'Смотреть на YouTube')}</a>`;
  const en = lang() === 'en';
  return `<div class="vbox${compact ? ' compact' : ''}" data-ids="${v.join(',')}" data-i="0">
    <button class="vthumb" data-vp="play" aria-label="${esc(en ? 'Play video' : 'Смотреть видео')}"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="" loading="lazy"><span class="vplay">${ic('play')}</span><span class="vlab">${esc(en ? 'Technique video' : 'Видео техники')}</span></button>
    <div class="vrow">${v.length > 1 ? `<button class="btn sm ghost" data-vp="alt">${ic('swap')}${esc(en ? 'Another video' : 'Другое видео')}</button>` : ''}<a class="btn sm ghost" data-vp="yt" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">${esc(en ? 'Open in YouTube' : 'Открыть в YouTube')}</a></div></div>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-vp]'); if (!b || b.dataset.vp === 'yt') return;
  const box = b.closest('.vbox'); if (!box) return; ev.preventDefault();
  const ids = box.dataset.ids.split(','); let i = +box.dataset.i;
  const play = id => { const f = box.querySelector('.vthumb, .vframe'); const fr = document.createElement('div'); fr.className = 'vframe'; fr.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; f.replaceWith(fr); };
  if (b.dataset.vp === 'play') play(ids[i]);
  if (b.dataset.vp === 'alt') { i = (i + 1) % ids.length; box.dataset.i = i; const a = box.querySelector('[data-vp="yt"]'); if (a) a.href = 'https://www.youtube.com/watch?v=' + ids[i]; play(ids[i]); }
});

/* ---------- body map ---------- */
function bodyMap(lit = [], click = false) {
  return ANAT.map({ lit, click, labels: lang() === 'en' ? ['Front', 'Back'] : ['Спереди', 'Сзади'], aria: esc(T('bodyMap')) });
}
const IC = {
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  flame: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 3s1-3 0-7z" fill="currentColor"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" fill="currentColor"/>',
  moon: '<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z" fill="currentColor"/>',
  fork: '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  spark: '<path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="currentColor"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2" fill="currentColor"/><path d="M16 10l5-3v10l-5-3z" fill="currentColor"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
  check: '<path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- UI bits ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
function demoHtml(e) {
  const en = lang() === 'en';
  const L = en ? { con: 'Lift · breathe out', hold: 'Squeeze the muscle', ecc: 'Slowly back · breathe in', rest: 'Reset', walk: 'Walk tall, grip hard' } : { con: 'Усилие · выдох', hold: 'Сожми мышцу', ecc: 'Медленно назад · вдох', rest: 'Пауза', walk: 'Иди ровно, держи хват' };
  const steps = [...e.steps[lang()], (en ? 'Avoid: ' : 'Не делай: ') + e.mist[lang()]];
  return `<div class="demo">${MOTION.svg(e.id, { L, steps }).replace('<div class="mwrap"', `<div class="mwrap" data-g="${e.g}" data-z="${e.z}"`)}<div class="dzone">${ANAT.thumb(e.g, e.z)}<span>${esc(zName(e.g, e.z))}</span></div></div>`;
}
function openSheet(html) { $('#sheetIn').innerHTML = html; $('#sheet').hidden = false; MOTION.mount($('#sheetIn')); }
function closeSheet() { $('#sheet').hidden = true; }
let selDay = null;
const ICONS = {
  today: '<path d="M4 9h16M4 5h16v15H4zM8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  ex: '<path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  food: '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  coach: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  more: '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>'
};
function tabs(cur) { $('#tabs').innerHTML = [['today', T('today')], ['ex', T('exercises')], ['food', T('food')], ['coach', T('coach')], ['more', T('more')]].map(([k, n]) => `<a href="#${k}" class="${cur === k ? 'on' : ''}" ${cur === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${esc(n)}</a>`).join(''); }
function applyTheme() {
  if (st().theme === 'light') document.documentElement.dataset.mode = 'light'; else delete document.documentElement.dataset.mode;
  document.documentElement.lang = lang(); $('#brand').textContent = T('brand');
  $('#l-ru').classList.toggle('on', lang() === 'ru'); $('#l-en').classList.toggle('on', lang() === 'en');
}
function exRow(e, withHint = true, it = null, no = 0) {
  const sg = withHint ? suggest(e) : null; const b = best(e.id);
  const lo = it ? it.lo : e.lo, hi = it ? it.hi : e.hi, sets = it ? it.sets : e.sets; const reps = e.unit === 's' ? `${lo}–${hi}${T('seconds')}` : `${lo}–${hi}`;
  let hint = '';
  if (withHint) hint = sg ? `<div class="hint">${esc(T('last'))}: ${esc(sg.txt)} · ${esc(T('tryNext'))} <b>${e.unit === 's' ? sg.r + T('seconds') : fmtW(sg.w) + ' × ' + sg.r}</b></div>` : `<div class="hint mute">${esc(T('first'))}</div>`;
  return `<div class="ex" data-act="exopen" data-v="${e.id}" role="button" tabindex="0"><div class="thumb">${ANAT.thumb(e.g, e.z)}${no ? `<span class="no">${no}</span>` : ''}</div><div><div class="nm">${esc(exName(e))}</div><div class="meta">${esc(zName(e.g, e.z))}${b && b.s.w ? ` · <span class="tag">${esc(T('pr'))} ${fmtW(b.s.w)}×${b.s.r}</span>` : ''}</div></div><div class="sr">${sets}×${reps}</div>${it && it.why ? `<div class="why">${esc(it.why)}</div>` : ''}${hint}</div>`;
}

/* ---------- views ---------- */
function vToday() {
  const now = new Date(), ti = dow(now), k = dkey(now), D = day(k);
  const i = selDay ?? ti, isToday = i === ti;
  const gs = groupsOn(i), items = planItems(i), plan = items.map(x => x.e), n = norms();
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - ti);
  const wk = T('dshort').map((d, j) => { const dd = new Date(weekStart); dd.setDate(weekStart.getDate() + j); const done = S.days[dkey(dd)] && S.days[dkey(dd)].sets.length; return `<button data-act="selday" data-v="${j}" class="${groupsOn(j).length ? 'tr' : ''}${done ? ' done' : ''}${j === ti ? ' now' : ''}${j === i ? ' sel' : ''}" aria-pressed="${j === i}">${esc(d)}<i></i></button>`; }).join('');
  let nextTxt = '';
  if (!gs.length) { for (let s = 1; s <= 7; s++) { const j = (i + s) % 7; if (groupsOn(j).length) { nextTxt = `${T('nextW')}: ${T('days')[j]}, ${groupsOn(j).map(gName).join(' + ')}`; break; } } }
  const banners = [];
  if (isToday) {
    const low = (D.sleep != null && D.sleep < 6) || (D.mood != null && D.mood <= 1);
    if (low && gs.length) banners.push(`<div class="banner">${esc(T('lowE'))}</div>`);
    const ms = missed();
    if (ms) banners.push(`<div class="banner miss"><div style="flex:1"><b>${esc(lang() === 'en' ? `You missed ${T('days')[ms.wd]}: ${ms.gs.map(gName).join(' + ')}` : `Ты пропустил ${T('days')[ms.wd].toLowerCase()}: ${ms.gs.map(gName).join(' + ')}`)}</b><div class="small">${esc(lang() === 'en' ? 'Do it today instead?' : 'Сделать эту тренировку сегодня?')}</div><div class="row" style="margin-top:10px"><button class="btn sm red" data-act="domissed" data-v="${ms.k}">${esc(lang() === 'en' ? 'Do it today' : 'Сделать сегодня')}</button><button class="btn sm ghost" data-act="nomissed" data-v="${ms.k}">${esc(lang() === 'en' ? 'No, skip it' : 'Нет, пропустить')}</button></div></div></div>`);
    const tg = groupsOn((ti + 1) % 7); if (!gs.length && tg.length) banners.push(`<div class="banner info">${esc(fill(T('tomorrow'), { g: tg.map(gName).join(' + ') }))}</div>`);
  }
  const doneToday = D.sets.length > 0;
  const mins = Math.round(items.reduce((a, x) => a + x.sets, 0) * (1.2 + num(st().rest, 90) / 60));
  const hero = `<section class="card hero"><div class="htxt"><div class="day">${esc(T('days')[i])}${isToday ? ' · ' + esc(T('today')) : ''}</div>
    <h1 class="groups${gs.length ? '' : ' rest'}">${gs.length ? gs.map(g => `<span>${esc(gName(g))}</span>`).join('') : esc(T('rest'))}</h1>
    ${gs.length ? `<div class="pills"><span class="pill"><b>${plan.length}</b> ${lang() === 'en' ? 'exercises' : 'упражнений'}</span><span class="pill"><b>${items.reduce((a, x) => a + x.sets, 0)}</b> ${esc(T('sets'))}</span><span class="pill">~<b>${mins}</b> ${esc(T('minutes'))}</span></div>` : `<p class="mute" style="margin:8px 0 0">${esc(nextTxt || T('restTip'))}</p>`}
    ${gs.length && isToday ? `<button class="btn red big wide" data-act="wostart">${ic('play')}${esc(doneToday ? T('continue') : T('start'))}</button>` : ''}
    ${isToday ? `<button class="btn ghost wide" style="margin-top:8px" data-act="chgday">${ic('swap')}${esc(lang() === 'en' ? 'Train something else today' : 'Сегодня другая тренировка')}</button>${D.sets.length ? `<button class="btn ghost wide" style="margin-top:8px" data-act="resetwo">${esc(lang() === 'en' ? 'Reset today\'s workout' : 'Сбросить сегодняшнюю тренировку')}</button>` : ''}${Array.isArray(D.override) ? `<p class="help" style="text-align:center;margin:6px 0 0">${esc(lang() === 'en' ? 'Changed for today only.' : 'Изменено только на сегодня.')} <a href="#" data-act="resetday">${esc(lang() === 'en' ? 'Back to plan' : 'Вернуть по плану')}</a></p>` : ''}` : ''}</div>
    <div class="map">${bodyMap(gs, false)}</div></section>`;
  const kEaten = D.food.reduce((a, f) => a + num(f.k), 0);
  const pEaten = D.food.reduce((a, f) => a + num(f.p), 0);
  const remsT = rems().filter(r => remToday(r)).sort((a, b) => a.time.localeCompare(b.time)); const hm = nowHM();
  const en = lang() === 'en';
  const tasks = isToday ? [
    { k: 't1', icon: 'play', done: gs.length ? D.sets.length > 0 : true, t: gs.length ? (en ? 'Workout' : 'Тренировка') : (en ? 'Rest day' : 'Отдых'), sub: gs.length ? (D.sets.length ? `${D.sets.length} ${T('sets')}` : (en ? 'Tap to start' : 'Нажми, чтобы начать')) : (en ? 'Recover and eat well' : 'Восстанавливайся и ешь'), act: gs.length ? 'wostart' : '' },
    { k: 't2', icon: 'drop', done: D.water >= n.water, t: T('water'), sub: `${D.water} / ${n.water} ${en ? 'glasses' : 'стаканов'}`, btn: `<button class="btn sm" data-act="water" data-v="1">+1</button>` },
    { k: 't4', icon: 'fork', done: pEaten >= n.prot * 0.95, t: T('protein'), sub: `${Math.round(pEaten)} / ${n.prot} ${T('g')}`, href: '#food' },
    { k: 't3', icon: 'moon', done: D.sleep != null && D.mood != null, t: en ? 'Sleep and mood' : 'Сон и самочувствие', sub: D.sleep != null ? `${String(D.sleep).replace('.', ',')} ${T('hours')}${D.mood != null ? ' · ' + T('moods')[D.mood] : ''}` : (en ? 'Mark how you feel' : 'Отметь, как ты'), act: 'goto', v: 'well' },
    ...remsT.map(r => ({ k: 't5', icon: 'bell', done: D.supps.includes(r.id), late: !D.supps.includes(r.id) && r.time <= hm, t: r.name, sub: `${r.time}${r.dose ? ' · ' + r.dose : ''}`, act: 'supp', v: r.id }))
  ] : [];
  const pct = tasks.length ? Math.round(tasks.filter(x => x.done).length / tasks.length * 100) : 0;
  const tiles = isToday ? `<section class="card"><div class="dayhead"><div class="pring" style="--p:${pct}"><span>${pct}%</span></div><div><h2 style="margin:0">${esc(en ? 'Your day' : 'Твой день')}</h2><p class="help" style="margin:2px 0 0">${esc(en ? 'Tick everything off and the day is a win.' : 'Закрой все пункты, и день засчитан.')}</p></div></div>
    <div class="tasks">${tasks.map(x => { const inner = `<span class="tic ${x.k}">${ic(x.done ? 'check' : x.icon)}</span><span class="tx"><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></span>`; return `<div class="task${x.done ? ' done' : ''}${x.late ? ' late' : ''}">${x.href ? `<a class="tmain" href="${x.href}">${inner}</a>` : x.act ? `<button class="tmain" data-act="${x.act}"${x.v ? ` data-v="${x.v}"` : ''}>${inner}</button>` : `<div class="tmain">${inner}</div>`}${x.btn || ''}</div>`; }).join('')}</div></section>` : '';
  const week = `<div class="week" aria-label="${esc(T('otherDay'))}">${wk}</div>`;
  const warm = gs.length ? `<details class="warmrow" id="warmup"><summary>${ic('flame')}<span><b>${esc(lang() === 'en' ? 'Warm up first' : 'Сначала разминка')}</b><small>7–10 ${esc(T('minutes'))}</small></span></summary><ol class="steps">${[...L(WARMUP._all).split('|'), ...gs.flatMap(g => L(WARMUP[g] || ['', '']).split('|').filter(Boolean))].map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>` : '';
  const list = gs.length ? `<section class="card"><div class="between"><h2 style="margin:0">${esc(lang() === 'en' ? 'Workout' : 'Тренировка')}</h2><span class="mute tiny">${esc(T('setsReps'))}</span></div><p class="help">${esc(lang() === 'en' ? 'Tap an exercise to see technique, a video and swaps. The grey line tells you what weight to take.' : 'Нажми на упражнение: там техника, видео и замена. Серая строка подсказывает, какой вес взять.')}</p>${aiBox(isToday, gs)}${warm}${gs.map(g => { const its = items.filter(x => x.e.g === g); return its.length ? `<h3 class="gh">${esc(gName(g))} <span class="mute tiny">${its.length} ${lang() === 'en' ? 'exercises' : 'упр.'}</span></h3>${its.map((x, j) => exRow(x.e, true, x, j + 1)).join('')}` : ''; }).join('')}</section>` : '';
  const sw = streakWeeks(), ws = trainedDays().filter(x => x >= dkey(weekStart)).length, planned = [0, 1, 2, 3, 4, 5, 6].filter(j => rawOn(j).length).length;
  const stats = `<section class="grid3"><div class="card stat"><div class="num">${sw}</div><div class="lb">${esc(T('streak'))}</div></div><div class="card stat"><div class="num">${ws}/${planned}</div><div class="lb">${esc(T('thisWeek'))}</div></div><div class="card stat"><div class="num">${trainedDays().length}</div><div class="lb">${esc(T('total'))}</div></div></section>`;
  const well = isToday ? `<section class="card" id="well"><div class="grid2"><div><h3>${esc(T('sleep'))}</h3><div class="stepper" style="margin-top:8px"><button data-act="sleep" data-v="-0.5" aria-label="-">−</button><input id="sleepIn" inputmode="decimal" value="${D.sleep ?? ''}" placeholder="7,5" aria-label="${esc(T('sleep'))}"><button data-act="sleep" data-v="0.5" aria-label="+">+</button></div><div class="tiny mute" style="margin-top:4px">${esc(T('hours'))}</div></div>
    <div><h3>${esc(T('feel'))}</h3><div class="mood" style="margin-top:8px">${T('moods').map((m, j) => `<button data-act="mood" data-v="${j}" class="${D.mood === j ? 'on' : ''}" aria-pressed="${D.mood === j}">${esc(m)}</button>`).join('')}</div></div></div></section>
    <section class="card"><div class="between"><h3>${esc(T('water'))}</h3><span class="num" style="font-size:22px">${D.water}/${n.water}</span></div><div class="water" style="margin:10px 0">${Array.from({ length: n.water }, (_, j) => `<i class="${j < D.water ? 'f' : ''}"></i>`).join('')}</div><div class="row"><button class="btn sm" data-act="water" data-v="1">+1 ${lang() === 'en' ? 'glass' : 'стакан'}</button><button class="btn sm ghost" data-act="water" data-v="-1">−1</button><span class="mute tiny">${esc(T('glasses'))}</span></div></section>
    ` : '';
  return hero + banners.join('') + list + tiles + week + stats + well;
}

function aiBox(isToday, gs) {
  if (!isToday) return '';
  const D = S.days[dkey(new Date())]; const has = D && D.ai && D.ai.key === gkey(gs);
  if (aiBusy) return `<div class="ai"><span class="pulse"></span>${lang() === 'en' ? 'AI is building your workout…' : 'ИИ подбирает тренировку…'}</div>`;
  return `<div class="ai">${ic('spark', 'aiic')}<div style="flex:1"><b>${has ? (lang() === 'en' ? 'Picked by AI for today' : 'Подобрано ИИ на сегодня') : (lang() === 'en' ? 'Standard plan' : 'Стандартный план')}</b>${has && D.ai.tip ? `<div class="small">${esc(D.ai.tip)}</div>` : ''}</div><button class="btn sm ghost" data-act="aiplan">${has ? (lang() === 'en' ? 'Pick again' : 'Подобрать заново') : (lang() === 'en' ? 'Ask AI' : 'Спросить ИИ')}</button></div>`;
}
function chgSheet() {
  const en = lang() === 'en', ti = dow(new Date()), D = day(); const cur = groupsOn(ti);
  const opts = [0, 1, 2, 3, 4, 5, 6].filter(j => rawOn(j).length).map(j => ({ j, gs: rawOn(j) }));
  openSheet(`<div class="between"><h2 style="margin:0">${esc(en ? 'What are you training today?' : 'Что качаешь сегодня?')}</h2><button class="x" data-act="close" aria-label="${esc(T('close'))}">×</button></div>
  <p class="help">${esc(en ? 'Pick a workout from your plan or choose muscles yourself. Your weekly plan stays the same.' : 'Выбери тренировку из своего плана или отметь мышцы сам. План на неделю не изменится.')}</p>
  <div class="list">${opts.map(o => `<div class="between"><span><b>${esc(o.gs.map(gName).join(' + '))}</b><br><small class="mute">${esc(en ? 'from ' + T('days')[o.j] : 'как в ' + T('dshort')[o.j].toLowerCase())}</small></span><button class="btn sm red" data-act="setday" data-v="${o.gs.join(',')}">${esc(en ? 'Today' : 'Сегодня')}</button></div>`).join('')}</div>
  <h3 style="margin-top:16px">${esc(en ? 'Or choose muscles' : 'Или выбери мышцы')}</h3>
  <div class="row" id="chgG" style="margin-top:8px">${Object.keys(GROUPS).map(g => `<button class="chip${cur.includes(g) ? ' on' : ''}" data-act="chgtoggle" data-v="${g}">${esc(gName(g))}</button>`).join('')}</div>
  <div class="grid2" style="margin-top:14px"><button class="btn red" data-act="chgsave">${esc(en ? 'Save for today' : 'Сохранить на сегодня')}</button><button class="btn ghost" data-act="setday" data-v="">${esc(en ? 'Rest today' : 'Сегодня отдых')}</button></div>`);
}
function setToday(gs) { const k = dkey(new Date()), D = day(k); D.override = gs; if (D.ai) delete D.ai; aiTried = ''; touchDay(k); closeSheet(); selDay = null; render(); window.scrollTo(0, 0); }
function vEx() {
  const g = exFilter;
  const chips = `<div class="gtiles">${Object.keys(GROUPS).map(x => `<button class="gt${x === g ? ' on' : ''}" data-act="exg" data-v="${x}" aria-pressed="${x === g}"><span class="gth">${ANAT.thumb(x)}</span><b>${esc(gName(x))}</b><small>${EX.filter(e => e.g === x).length}</small></button>`).join('')}</div>`;
  const body = Object.keys(GROUPS[g].zones).map(z => `<h3 class="zh">${esc(zName(g, z))}</h3>${EX.filter(e => e.g === g && e.z === z).map(e => exRow(e, false)).join('')}`).join('');
  return `<section class="card hero"><div><h1>${esc(T('exercises'))}</h1><p class="help">${esc(lang() === 'en' ? 'Pick a muscle group below or tap a muscle on the body. Each exercise shows which part it works.' : 'Выбери группу мышц ниже или нажми на мышцу на фигуре. У каждого упражнения видно, какую часть оно качает.')}</p></div><div class="map">${bodyMap([g], true)}</div></section>${chips}
  <section class="card"><h2>${esc(gName(g))}</h2>${body}<details style="margin-top:12px"><summary>${esc(T('warm'))}</summary><ol class="steps">${L(WARMUP[g]).split('|').map(s => `<li>${esc(s)}</li>`).join('')}</ol></details></section>`;
}
let exFilter = 'chest';

function exSheet(id) {
  const e = EXI[id]; if (!e) return;
  const alts = EX.filter(x => x.g === e.g && x.z === e.z && x.id !== e.id);
  const others = EX.filter(x => x.g === e.g && x.z !== e.z).slice(0, 3);
  const b = best(e.id); const sg = suggest(e);
  const hist = Object.keys(S.days).sort().reverse().map(k => ({ k, ss: S.days[k].sets.filter(s => s.ex === e.id) })).filter(h => h.ss.length).slice(0, 5);
  const inUse = true;
  openSheet(`<div class="between"><div><div class="mute small">${esc(gName(e.g))} · ${esc(zName(e.g, e.z))}</div><h2 style="margin:4px 0 0">${esc(exName(e))}</h2></div><button class="x" data-act="close" aria-label="${esc(T('close'))}">×</button></div>
  <div class="sheethero"><div class="bigthumb">${ANAT.thumb(e.g, e.z)}</div><div><div class="num" style="font-size:30px">${e.sets} × ${e.lo}–${e.hi}${e.unit === 's' ? T('seconds') : ''}</div><div class="mute small">${esc(T('setsReps'))}</div></div></div>
  ${demoHtml(e)}
  ${vidHtml(e)}
  <h3 style="margin-top:16px">${esc(T('tech'))}</h3><ol class="steps">${e.steps[lang()].map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <div class="banner"><div><b>${esc(T('mistake'))}:</b> ${esc(e.mist[lang()])}</div></div>
  ${b ? `<p><span class="tag">${esc(T('pr'))}</span> ${e.unit === 's' ? b.s.r + T('seconds') : fmtW(b.s.w) + ' × ' + b.s.r} <span class="mute tiny">${esc(b.k)}</span></p>` : ''}
  <h3 style="margin-top:16px">${esc(T('logSet'))}</h3>
  <div class="grid2" style="margin-top:8px"><label class="f">${esc(T('weight'))}<input id="qW" inputmode="decimal" value="${sg ? fmtW(sg.w) : ''}"></label><label class="f">${esc(e.unit === 's' ? T('secs') : T('reps'))}<input id="qR" inputmode="numeric" value="${sg ? sg.r : e.lo}"></label></div>
  <button class="btn wide" style="margin-top:10px" data-act="qlog" data-v="${e.id}">${esc(T('add'))}</button>
  <h3 style="margin-top:18px">${esc(T('note'))}</h3><textarea id="exNote" data-v="${e.id}" placeholder="${esc(T('notePh'))}">${esc(st().notes[e.id] || '')}</textarea>
  <h3 style="margin-top:18px">${esc(T('swap'))}</h3><p class="mute small" style="margin:4px 0">${esc(T('alt'))}</p>
  <div class="list">${alts.map(a => `<div class="between"><span class="row" style="flex-wrap:nowrap"><span class="thumb sm">${ANAT.thumb(a.g, a.z)}</span>${esc(exName(a))}</span><span class="row"><button class="btn sm ghost" data-act="exopen" data-v="${a.id}">${esc(T('tech'))}</button><button class="btn sm red" data-act="choose" data-from="${e.id}" data-v="${a.id}">${ic('swap')}${esc(T('swap'))}</button></span></div>`).join('') || `<div class="mute">${esc(T('noEx'))}</div>`}</div>
  ${!inUse ? `<button class="btn ghost wide" style="margin-top:8px" data-act="choose" data-v="${e.id}">${lang() === 'en' ? 'Use this one in my plan' : 'Поставить это в мой план'}</button>` : ''}
  ${others.length ? `<p class="mute small" style="margin:14px 0 4px">${esc(gName(e.g))}: ${others.map(o => esc(exName(o))).join(', ')}</p>` : ''}
  <h3 style="margin-top:18px">${esc(T('history'))}</h3>${hist.length ? `<div class="list">${hist.map(h => `<div class="between"><span class="mute small">${esc(h.k)}</span><span>${h.ss.map(s => e.unit === 's' ? s.r + T('seconds') : fmtW(s.w) + '×' + s.r).join(', ')}</span></div>`).join('')}</div>` : `<p class="mute">${esc(T('none'))}</p>`}`);
}

function vFood() {
  const p = st().profile, n = norms(), D = day();
  const tot = D.food.reduce((a, f) => ({ k: a.k + num(f.k), p: a.p + num(f.p), f: a.f + num(f.f), c: a.c + num(f.c) }), { k: 0, p: 0, f: 0, c: 0 });
  const bar = (v, t) => `<div class="bar${v > t * 1.05 ? '' : ' ok'}"><i style="width:${Math.min(100, t ? v / t * 100 : 0)}%"></i></div>`;
  const sel = (id, opts, cur) => `<select id="${id}" data-act="prof">${opts.map(([v, l]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const calc = `<section class="card"><h2>${esc(T('calc'))}</h2><p class="help">${esc(lang() === 'en' ? 'Enter your data and goal. The app calculates how much to eat per day.' : 'Впиши свои данные и цель. Приложение посчитает, сколько есть в день.')}</p><div class="grid2">
    <div style="display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))">
      <label class="f">${esc(T('sex'))}${sel('pSex', [['m', T('male')], ['f', T('female')]], p.sex)}</label>
      <label class="f">${esc(T('age'))}<input id="pAge" data-act="prof" inputmode="numeric" value="${esc(p.age)}"></label>
      <label class="f">${esc(T('height'))}<input id="pH" data-act="prof" inputmode="numeric" value="${esc(p.h)}"></label>
      <label class="f">${esc(T('bw'))}<input id="pW" data-act="prof" inputmode="decimal" value="${esc(p.w)}"></label>
      <label class="f" style="grid-column:1/-1">${esc(T('act'))}${sel('pAct', T('acts').map((a, j) => [j, a]), p.act)}</label>
    </div>
    <div><div class="row" role="group" aria-label="${esc(T('goal'))}">${Object.entries(T('goals')).map(([g, l]) => `<button class="chip${p.goal === g ? ' on' : ''}" data-act="goal" data-v="${g}" aria-pressed="${p.goal === g}">${esc(l)}</button>`).join('')}</div>
      <div class="stat" style="margin:14px 0 6px"><div class="num" style="font-size:clamp(40px,10vw,52px);color:var(--red);letter-spacing:-.03em">${n.kcal}</div><div class="lb">${esc(T('kcal'))} ${esc(T('perDay'))}</div></div>
      <div class="kv"><span>${esc(T('protein'))}</span><span><b>${n.prot} ${esc(T('g'))}</b></span><span>${esc(T('fat'))}</span><span>${n.fat} ${esc(T('g'))}</span><span>${esc(T('carbs'))}</span><span>${n.carbs} ${esc(T('g'))}</span><span class="mute">${esc(T('bmr'))}</span><span class="mute">${n.bmr}</span><span class="mute">${esc(T('tdee'))}</span><span class="mute">${n.tdee}</span></div>
    </div></div></section>`;
  const diary = `<section class="card"><div class="between"><h2 style="margin:0">${esc(T('eaten'))}</h2><span class="num" style="font-size:22px">${Math.round(tot.k)} / ${n.kcal}</span></div><p class="help">${esc(lang() === 'en' ? 'Add what you ate: by hand, from a photo, or from a recipe below.' : 'Добавляй, что съел: вручную, по фото или из рецептов ниже.')}</p>
    <div style="display:grid;gap:8px;margin:12px 0">
      <div><div class="between small"><span>${esc(T('kcal'))}</span><span>${esc(T('left'))}: ${Math.max(0, n.kcal - Math.round(tot.k))}</span></div>${bar(tot.k, n.kcal)}</div>
      <div><div class="between small"><span>${esc(T('protein'))}</span><span>${Math.round(tot.p)} / ${n.prot} ${esc(T('g'))}</span></div>${bar(tot.p, n.prot)}</div>
    </div>
    <div class="list">${D.food.map((f, j) => `<div class="between"><span>${esc(f.n)}<br><span class="mute tiny">${Math.round(num(f.k))} ${esc(T('kcal'))} · ${Math.round(num(f.p))} ${esc(T('g'))} ${lang() === 'en' ? 'protein' : 'белка'}</span></span><button class="btn sm ghost" data-act="fdel" data-v="${j}" aria-label="${esc(T('delete'))}">×</button></div>`).join('')}</div>
    <div class="grid2" style="margin-top:12px"><button class="btn" data-act="fadd">+ ${esc(T('addFood'))}</button><button class="btn ghost" data-act="fphoto" id="photoBtn" hidden>${esc(T('byPhoto'))}</button></div>
    <input type="file" id="photoIn" accept="image/*" capture="environment" hidden></section>`;
  const rf = foodFilter;
  const rs = RECIPES.filter(r => rf === 'all' || r.tags.includes(rf));
  const recipes = `<section class="card"><h2>${esc(T('recipes'))}</h2><div class="row">${[['all', T('all')], ['b', T('forBulk')], ['c', T('forCut')]].map(([v, l]) => `<button class="chip${rf === v ? ' on' : ''}" data-act="rf" data-v="${v}" aria-pressed="${rf === v}">${esc(l)}</button>`).join('')}</div>
    <div class="list" style="margin-top:8px">${rs.map(r => `<div class="between" data-act="ropen" data-v="${r.id}" role="button" tabindex="0" style="cursor:pointer"><span><b>${esc(L([r.ru, r.en]))}</b><br><span class="mute tiny">${r.min} ${esc(T('minutes'))} · ${r.p} ${esc(T('g'))} ${lang() === 'en' ? 'protein' : 'белка'}</span></span><span class="num" style="font-size:20px;white-space:nowrap">${r.kcal} <span class="tiny mute">${esc(T('kcal'))}</span></span></div>`).join('')}</div></section>`;
  const menu = `<section class="card"><div class="between"><h2 style="margin:0">${esc(T('menu'))}</h2><button class="btn sm ghost" data-act="menu">${esc(T('another'))}</button></div>${menuHtml(n)}</section>`;
  const supps = `<section class="card"><h2>${esc(T('supps'))}</h2><div class="list">${SUPPS.map(s => `<div><div class="between"><b>${esc(L(s)[0])}</b><span class="tag ${s.v === 'yes' ? 'ok' : s.v === 'ok' ? 'warn' : ''}">${esc(T('v' + s.v))}</span></div><p class="small" style="margin:4px 0">${esc(L(s)[1])}</p>${s.v !== 'no' && PRESETS.find(x => x.sid === s.id) ? `<button class="chip${rems().some(r => r.sid === s.id) ? ' on' : ''}" data-act="mysupp" data-v="${s.id}" aria-pressed="${rems().some(r => r.sid === s.id)}">${rems().some(r => r.sid === s.id) ? ic('bell') + ' ' : ''}${esc(T('iTake'))}</button>` : ''}</div>`).join('')}</div></section>`;
  return calc + diary + menu + recipes + supps;
}
let foodFilter = 'all', menuSeed = 0;
function menuHtml(n) {
  const g = st().profile.goal; const tag = g === 'bulk' ? 'b' : g === 'keep' ? '' : 'c';
  const pool = RECIPES.filter(r => !tag || r.tags.includes(tag));
  const rnd = (i) => { const x = Math.sin((menuSeed + 1) * 9301 + i * 49297) * 233280; return x - Math.floor(x); };
  const pick = [...pool].sort((a, b) => rnd(RECIPES.indexOf(a)) - rnd(RECIPES.indexOf(b))).slice(0, 4);
  const sum = pick.reduce((a, r) => a + r.kcal, 0) || 1;
  const k = Math.round(n.kcal / sum * 4) / 4;
  const prot = Math.round(pick.reduce((a, r) => a + r.p, 0) * k);
  return `<div class="list" style="margin-top:8px">${pick.map(r => `<div class="between" data-act="ropen" data-v="${r.id}" role="button" tabindex="0" style="cursor:pointer"><span>${esc(L([r.ru, r.en]))} <span class="mute tiny">× ${String(k).replace('.', ',')} ${esc(T('portion'))}</span></span><span style="white-space:nowrap">${Math.round(r.kcal * k)} ${esc(T('kcal'))}</span></div>`).join('')}</div><p class="small mute" style="margin:8px 0 0">${Math.round(sum * k)} ${esc(T('kcal'))} · ${prot} ${esc(T('g'))} ${lang() === 'en' ? 'protein' : 'белка'} (${lang() === 'en' ? 'target' : 'цель'} ${n.prot} ${esc(T('g'))})</p>`;
}
function recipeSheet(id) {
  const r = RECIPES.find(x => x.id === id); if (!r) return;
  openSheet(`<div class="between"><h2 style="margin:0">${esc(L([r.ru, r.en]))}</h2><button class="x" data-act="close" aria-label="${esc(T('close'))}">×</button></div>
  <div class="grid3" style="margin:12px 0"><div class="stat"><div class="num" style="font-size:30px">${r.kcal}</div><div class="lb">${esc(T('kcal'))}</div></div><div class="stat"><div class="num" style="font-size:30px">${r.p}</div><div class="lb">${esc(T('protein'))}, ${esc(T('g'))}</div></div><div class="stat"><div class="num" style="font-size:30px">${r.min}</div><div class="lb">${esc(T('minutes'))}</div></div></div>
  <p class="mute small">${esc(T('fat'))} ${r.f} ${esc(T('g'))} · ${esc(T('carbs'))} ${r.c} ${esc(T('g'))} · 1 ${esc(T('portion'))}</p>
  <h3>${esc(T('ingredients'))}</h3><ul>${L(r.ing).split('|').map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  <h3>${esc(T('how'))}</h3><ol class="steps">${L(r.how).split('|').map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <button class="btn red wide" data-act="reat" data-v="${r.id}">${esc(T('eatThis'))}</button>`);
}
function foodSheet(pre = {}) {
  openSheet(`<div class="between"><h2 style="margin:0">${esc(T('addFood'))}</h2><button class="x" data-act="close" aria-label="${esc(T('close'))}">×</button></div>
  ${pre.photo ? `<p class="mute small">${esc(T('photoTip'))}</p>` : ''}
  <div style="display:grid;gap:10px;margin-top:10px"><label class="f">${esc(T('name'))}<input id="fN" value="${esc(pre.n || '')}"></label>
  <div class="grid2"><label class="f">${esc(T('kcal'))}<input id="fK" inputmode="numeric" value="${esc(pre.k ?? '')}"></label><label class="f">${esc(T('protein'))}, ${esc(T('g'))}<input id="fP" inputmode="numeric" value="${esc(pre.p ?? '')}"></label>
  <label class="f">${esc(T('fat'))}, ${esc(T('g'))}<input id="fF" inputmode="numeric" value="${esc(pre.f ?? '')}"></label><label class="f">${esc(T('carbs'))}, ${esc(T('g'))}<input id="fC" inputmode="numeric" value="${esc(pre.c ?? '')}"></label></div>
  <button class="btn red wide" data-act="fsave">${esc(T('add'))}</button></div>`);
}

let chat = []; try { chat = JSON.parse(localStorage.getItem('gymapp.chat') || '[]'); } catch (e) {}
let coachOk = null, busy = false;
function vCoach() {
  return `<section class="card"><div class="between"><h1>${esc(T('coachT'))}</h1>${chat.length ? `<button class="btn sm ghost" data-act="cclear">${esc(T('clear'))}</button>` : ''}</div>
  ${coachOk === false ? `<div class="banner">${esc(T('coachOff'))}</div>` : ''}
  <div class="chat" id="chat" style="margin-top:12px"><div class="msg a">${esc(T('coachHi'))}</div>${chat.map(m => `<div class="msg ${m.role === 'user' ? 'u' : 'a'}">${esc(m.content)}</div>`).join('')}</div>
  ${!chat.length ? `<div class="row" style="margin-top:12px">${T('coachQ').map(q => `<button class="chip" data-act="cq" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
  <form id="cform" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:14px"><textarea id="cin" rows="2" style="min-height:52px" placeholder="${esc(T('coachPh'))}"></textarea><button class="btn red" ${busy ? 'disabled' : ''}>${esc(T('send'))}</button></form></section>`;
}
async function askCoach(q) {
  if (busy || !q.trim()) return;
  const sample = await window.claude?.use?.('sample').catch(() => null);
  if (!sample) { coachOk = false; render(); return; }
  busy = true; chat.push({ role: 'user', content: q.trim() }); render();
  const n = norms(), p = st().profile, ti = dow(new Date());
  const plan = [0, 1, 2, 3, 4, 5, 6].map(j => `${TX.en.dshort[j]}: ${groupsOn(j).map(g => GROUPS[g].en).join(', ') || 'rest'}`).join('; ');
  const recent = trainedDays().sort().slice(-4).map(k => `${k}: ` + S.days[k].sets.map(s => `${EXI[s.ex] ? EXI[s.ex].en : s.ex} ${s.w}x${s.r}`).join(', ')).join('\n');
  const ctx = `You are a friendly, knowledgeable gym coach inside a workout app. Answer in ${lang() === 'en' ? 'English' : 'Russian'}, short and practical (under 150 words), plain text without markdown. Be safe: suggest seeing a doctor for pain or injury.
User: ${p.sex === 'f' ? 'female' : 'male'}, ${p.age} y, ${p.h} cm, ${p.w} kg, goal ${p.goal}. Targets: ${n.kcal} kcal, protein ${n.prot} g, fat ${n.fat} g, carbs ${n.carbs} g.
Weekly split: ${plan}. Today is ${TX.en.days[ti]}.
Recent workouts:\n${recent || 'none logged'}`;
  const msgs = chat.slice(-12).map(m => ({ role: m.role, content: m.content }));
  msgs[0] = { role: 'user', content: ctx + '\n\nQuestion: ' + msgs[0].content };
  if (msgs.length > 1 && msgs[0].role !== 'user') msgs.shift();
  const ans = { role: 'assistant', content: T('thinking') }; chat.push(ans); render();
  try {
    const r = await sample(msgs, { cache: false, onText: ({ text }) => { ans.content = text; const c = $('#chat'); if (c && c.lastElementChild) c.lastElementChild.textContent = text; } });
    ans.content = r.text || ans.content; coachOk = true;
  } catch (e) { ans.content = e && e.code === 'not_granted' ? T('coachOff') : (lang() === 'en' ? 'Could not get an answer, try again.' : 'Не получилось ответить, попробуй ещё раз.'); }
  busy = false; try { localStorage.setItem('gymapp.chat', JSON.stringify(chat.slice(-40))); } catch (e) {}
  render(); const c = $('#chat'); if (c) c.lastElementChild.scrollIntoView({ block: 'nearest' });
}

function dayLbl(d) { const en = lang() === 'en'; return d === 'all' ? (en ? 'every day' : 'каждый день') : d === 'train' ? (en ? 'training days' : 'в дни тренировок') : (en ? 'rest days' : 'в дни отдыха'); }
function remCard() {
  const en = lang() === 'en', list = rems().slice().sort((a, b) => a.time.localeCompare(b.time));
  return `<section class="card" id="remcard"><h2>${ic('bell', 'aiic')} ${esc(en ? 'Reminders' : 'Напоминания')}</h2><p class="help">${esc(en ? 'Supplements and anything else on a schedule. They show up in Today. For phone notifications, add them to your calendar.' : 'Добавки и всё, что нужно по времени. Они появятся в «Сегодня». Чтобы телефон присылал уведомления, добавь их в календарь.')}</p>
  <div class="list">${list.map(r => `<div class="between"><span class="row" style="flex-wrap:nowrap"><span class="rtime">${esc(r.time)}</span><span><b>${esc(r.name)}</b><br><small class="mute">${esc(r.dose ? r.dose + ' · ' : '')}${esc(dayLbl(r.days))}</small></span></span><span class="row" style="flex-wrap:nowrap"><button class="btn sm ghost" data-act="remedit" data-v="${r.id}">${esc(en ? 'Edit' : 'Изм.')}</button></span></div>`).join('') || `<div class="mute">${esc(en ? 'No reminders yet.' : 'Пока нет напоминаний.')}</div>`}</div>
  <div class="row" style="margin-top:10px">${PRESETS.filter(p => !rems().some(r => r.sid === p.sid)).map(p => `<button class="chip" data-act="remadd" data-v="${p.sid}">+ ${esc(en ? p.en : p.ru)}</button>`).join('')}<button class="chip" data-act="remedit" data-v="">+ ${esc(en ? 'Custom' : 'Своё')}</button></div>
  <div class="grid2" style="margin-top:12px"><button class="btn red" data-act="ics" ${list.length ? '' : 'disabled'}>${ic('bell')}${esc(en ? 'Add to phone calendar' : 'В календарь телефона')}</button>${'Notification' in window ? `<button class="btn ghost" data-act="notif">${esc(en ? 'Browser notifications' : 'Уведомления в браузере')}</button>` : ''}</div>
  <p class="help" style="margin-top:8px">${esc(en ? 'The calendar file sets a repeating event with an alert for each reminder. Open it on your phone and tap Add.' : 'Файл календаря создаст повторяющееся событие с сигналом для каждого напоминания. Открой его на телефоне и нажми «Добавить».')}</p></section>`;
}
function remSheet(id) {
  const en = lang() === 'en'; const r = rems().find(x => x.id === id) || { id: '', name: '', dose: '', time: '09:00', days: 'all' };
  openSheet(`<div class="between"><h2 style="margin:0">${esc(r.id ? (en ? 'Edit reminder' : 'Изменить напоминание') : (en ? 'New reminder' : 'Новое напоминание'))}</h2><button class="x" data-act="close" aria-label="${esc(T('close'))}">×</button></div>
  <div style="display:grid;gap:12px;margin-top:12px"><label class="f">${esc(T('name'))}<input id="rN" value="${esc(r.name)}" placeholder="${esc(en ? 'e.g. Creatine' : 'Например: Креатин')}"></label>
  <label class="f">${esc(en ? 'Dose or note' : 'Доза или заметка')}<input id="rD" value="${esc(r.dose)}" placeholder="${esc(en ? 'e.g. 5 g' : 'Например: 5 г')}"></label>
  <label class="f">${esc(en ? 'Time' : 'Время')}<input id="rT" type="time" value="${esc(r.time)}"></label>
  <div class="row" id="rDays">${['all', 'train', 'rest'].map(d => `<button class="chip${r.days === d ? ' on' : ''}" data-act="rdays" data-v="${d}">${esc(dayLbl(d))}</button>`).join('')}</div>
  <button class="btn red wide" data-act="remsave" data-v="${esc(r.id)}" data-sid="${esc(r.sid || '')}">${esc(en ? 'Save' : 'Сохранить')}</button>
  ${r.id ? `<button class="btn ghost wide" data-act="remdel" data-v="${esc(r.id)}">${esc(T('delete'))}</button>` : ''}</div>`);
}
const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
function buildIcs() {
  const d = new Date(), ymd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`, stamp = d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const escI = t => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
  const ev = rems().map(r => {
    const days = [0, 1, 2, 3, 4, 5, 6].filter(i => remToday(r, i)).map(i => BYDAY[i]);
    if (!days.length) return '';
    const [h, m] = r.time.split(':');
    const rule = days.length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY;BYDAY=' + days.join(',');
    return ['BEGIN:VEVENT', `UID:${r.id}-gymapp@claude`, `DTSTAMP:${stamp}`, `DTSTART:${ymd}T${pad(h)}${pad(m)}00`, 'DURATION:PT5M', `RRULE:${rule}`, `SUMMARY:${escI(r.name)}`, `DESCRIPTION:${escI(r.dose || '')}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escI(r.name)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }).filter(Boolean);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gym App//RU', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
}
async function exportIcs() {
  const en = lang() === 'en';
  const dl = await window.claude?.use?.('downloads').catch(() => null);
  const txt = buildIcs();
  if (dl) { try { await dl.save({ filename: 'gym-reminders.ics', data: new Blob([txt], { type: 'text/calendar' }) }); toast(en ? 'Open the file to add to your calendar' : 'Открой файл, чтобы добавить в календарь'); return; } catch (e) { } }
  toast(en ? 'Download is not available here. Open the app on claude.ai.' : 'Скачивание здесь недоступно. Открой приложение на claude.ai.');
}
/* in-app alerts while the app is open */
const alerted = new Set();
function checkRems() {
  const D = S.days[dkey(new Date())]; const hm = nowHM();
  rems().filter(r => remToday(r) && r.time <= hm && !(D && D.supps.includes(r.id)) && !alerted.has(dkey(new Date()) + r.id)).forEach(r => {
    alerted.add(dkey(new Date()) + r.id);
    if (r.time < hm && hm.slice(0, 2) - r.time.slice(0, 2) > 1) return;
    toast((lang() === 'en' ? 'Time for: ' : 'Пора: ') + r.name + (r.dose ? ' · ' + r.dose : '')); beep();
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(r.name, { body: r.dose || '' }); } catch (e) { }
  });
}
setInterval(checkRems, 30000); setTimeout(checkRems, 3000);
function vMore() {
  const plan = [0, 1, 2, 3, 4, 5, 6].map(j => `<div class="plan-day"><b>${esc(T('days')[j])}</b><div class="row">${Object.keys(GROUPS).map(g => `<button class="chip${rawOn(j).includes(g) ? ' on' : ''}" data-act="plan" data-d="${j}" data-v="${g}" aria-pressed="${rawOn(j).includes(g)}">${esc(gName(g))}</button>`).join('')}</div></div>`).join('');
  const progs = PROGRAMS.map(p => `<div><div class="between"><b>${esc(L(p)[0])}</b><button class="btn sm" data-act="prog" data-v="${p.id}">${esc(T('apply'))}</button></div><p class="small mute" style="margin:4px 0 0">${esc(L(p)[1])}</p></div>`).join('');
  const days = trainedDays().sort().reverse().slice(0, 20);
  const log = days.length ? `<div class="list">${days.map(k => { const ss = S.days[k].sets; const ids = [...new Set(ss.map(s => s.ex))]; const ton = ss.reduce((a, s) => a + (EXI[s.ex] && EXI[s.ex].unit === 's' ? 0 : s.w * s.r), 0); return `<div><div class="between"><b>${esc(T('days')[dow(parseKey(k))])}, ${esc(k)}</b><span class="mute tiny">${ss.length} ${esc(T('sets'))} · ${Math.round(ton)} ${lang() === 'en' ? 'kg' : 'кг'}</span></div><div class="small mute">${ids.map(i => EXI[i] ? esc(exName(EXI[i])) : '').join(', ')}</div></div>`; }).join('')}</div>` : `<p class="mute">${esc(T('noLog'))}</p>`;
  const recIds = [...new Set(Object.values(S.days).flatMap(d => d.sets.map(s => s.ex)))].filter(i => EXI[i]);
  const recs = recIds.length ? `<div class="kv">${recIds.map(i => { const b = best(i); const e = EXI[i]; return `<span>${esc(exName(e))}</span><span><b>${e.unit === 's' ? b.s.r + T('seconds') : fmtW(b.s.w) + ' × ' + b.s.r}</b></span>`; }).join('')}</div>` : `<p class="mute">${esc(T('none'))}</p>`;
  const th = st().theme;
  return `<section class="card guide"><div class="between"><div><h2 style="margin:0">${esc(lang() === 'en' ? 'How to use' : 'Как пользоваться')}</h2><p class="help" style="margin:4px 0 0">${esc(lang() === 'en' ? 'A 1-minute tour of the app' : 'Короткий тур по приложению за минуту')}</p></div><button class="btn red sm" data-act="onb" data-v="0">${esc(lang() === 'en' ? 'Open' : 'Открыть')}</button></div></section>
  ${remCard()}
  <section class="card"><h2>${esc(T('myPlan'))}</h2><p class="help">${esc(T('planTip'))}</p>${plan}</section>
  <section class="card"><h2>${esc(T('programs'))}</h2><div class="list">${progs}</div></section>
  <section class="card"><h2>${esc(T('recs'))}</h2>${recs}</section>
  <section class="card"><h2>${esc(T('log'))}</h2>${log}</section>
  <section class="card"><h2>${esc(T('settings'))}</h2><div style="display:grid;gap:14px">
    <div><div class="mute small" style="margin-bottom:6px">${esc(T('theme'))}</div><div class="seg">${[['dark', T('tDark')], ['light', T('tLight')]].map(([v, l]) => `<button data-act="theme" data-v="${v}" class="${(th === 'light') === (v === 'light') ? 'on' : ''}" aria-pressed="${(th === 'light') === (v === 'light')}">${esc(l)}</button>`).join('')}</div></div>
    <div><div class="mute small" style="margin-bottom:6px">${esc(T('lang'))}</div><div class="seg"><button data-act="lang" data-v="ru" class="${lang() === 'ru' ? 'on' : ''}">Русский</button><button data-act="lang" data-v="en" class="${lang() === 'en' ? 'on' : ''}">English</button></div></div>
    <label class="f">${esc(T('restLen'))}<input id="restIn" inputmode="numeric" value="${st().rest}"></label></div></section>
  <section class="card"><h2>${esc(T('backup'))}</h2><p class="small mute">${esc(T('backupTip'))}</p><p class="small">${esc(dbRef ? T('synced') : T('local'))}</p>
    <div class="row"><button class="btn" data-act="bcopy">${esc(T('copy'))}</button><label class="btn ghost" style="cursor:pointer">${esc(T('file'))}<input type="file" id="bfile" accept=".json,.txt,application/json,text/plain" hidden></label></div>
    <textarea id="bpaste" style="margin-top:10px" placeholder="${esc(T('pasteHere'))}"></textarea><button class="btn ghost wide" style="margin-top:8px" data-act="brestore" id="brestore">${esc(T('restore'))}</button></section>`;
}

/* ---------- workout mode ---------- */
let W = null, timer = null, actx = null;
function woStart() {
  const ti = dow(new Date()); const plan = planItems(ti); if (!plan.length) return;
  const D = day(); const low = (D.sleep != null && D.sleep < 6) || (D.mood != null && D.mood <= 1);
  const q = plan.map(x => ({ e: x.e, lo: x.lo, hi: x.hi, n: Math.max(1, x.sets - (low ? 1 : 0)), done: D.sets.filter(s => s.ex === x.e.id).length }));
  let idx = q.findIndex(x => x.done < x.n); if (idx < 0) idx = 0;
  W = { q, idx, rest: 0, restEnd: 0, newPR: 0, low };
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  $('#wo').hidden = false; woRender();
}
function woVals() {
  const it = W.q[W.idx], e = it.e, D = day(); const today = D.sets.filter(s => s.ex === e.id);
  if (today.length) { const l = today[today.length - 1]; return { w: l.w, r: l.r }; }
  const sg = suggest(e); let w = sg ? sg.w : 0; if (sg && W.low) w = Math.round(w * 0.9 / 2.5) * 2.5;
  return { w, r: sg ? sg.r : it.lo };
}
function woRender() {
  const box = $('#woIn'); if (!W) return;
  const it = W.q[W.idx], e = it.e;
  const totalDone = W.q.reduce((a, x) => a + Math.min(x.done, x.n), 0), total = W.q.reduce((a, x) => a + x.n, 0);
  const allDone = W.q.every(x => x.done >= x.n);
  if (W.finished || (allDone && !W.rest)) { woSummary(); return; }
  const v = woVals();
  const dots = `<div class="dots">${W.q.map((x, j) => `<i class="${x.done >= x.n ? 'd' : j === W.idx ? 'c' : ''}"></i>`).join('')}</div>`;
  if (W.rest) {
    const left = Math.max(0, Math.ceil((W.restEnd - Date.now()) / 1000)), frac = left / W.rest;
    box.innerHTML = `<div class="between"><span class="mute">${totalDone}/${total}</span><button class="x" data-act="woclose" aria-label="${esc(T('close'))}">×</button></div>${dots}
    <div class="mute">${esc(T('restT'))}</div><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="rc" cx="50" cy="50" r="44" fill="none" stroke="var(--red)" stroke-width="8" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="${276.5 * (1 - frac)}"/></svg><div class="t"><span id="rt">${left}</span><small>${esc(T('seconds'))}</small></div></div>
    <div class="grid3"><button class="btn ghost" data-act="woadd" data-v="-15">−15</button><button class="btn red" data-act="woskip">${esc(T('skip'))}</button><button class="btn ghost" data-act="woadd" data-v="15">+15</button></div>
    <p class="mute small" style="text-align:center">${esc(T('next'))}: ${esc(exName(e))} · ${esc(T('set'))} ${Math.min(it.done + 1, it.n)}</p>`;
    return;
  }
  const sg = suggest(e);
  box.innerHTML = `<div class="between"><span class="mute">${totalDone}/${total}</span><button class="x" data-act="woclose" aria-label="${esc(T('close'))}">×</button></div>${dots}
  <div><div class="mute small">${esc(gName(e.g))} · ${esc(zName(e.g, e.z))}</div><div class="big">${esc(exName(e))}</div></div>
  <div class="num" style="font-size:22px">${esc(T('set'))} ${Math.min(it.done + 1, it.n)} ${esc(T('of'))} ${it.n} · ${it.lo}–${it.hi}${e.unit === 's' ? T('seconds') : ''}</div>
  ${sg ? `<div class="hint">${esc(T('last'))}: ${esc(sg.txt)}</div>` : ''}
  ${e.unit !== 's' ? `<label class="f">${esc(T('weight'))}<div class="stepper"><button data-act="wostep" data-f="w" data-v="-2.5" aria-label="-2.5">−</button><input id="woW" inputmode="decimal" value="${fmtW(v.w)}"><button data-act="wostep" data-f="w" data-v="2.5" aria-label="+2.5">+</button></div></label>` : ''}
  <label class="f">${esc(e.unit === 's' ? T('secs') : T('reps'))}<div class="stepper"><button data-act="wostep" data-f="r" data-v="-1" aria-label="-1">−</button><input id="woR" inputmode="numeric" value="${v.r}"><button data-act="wostep" data-f="r" data-v="1" aria-label="+1">+</button></div></label>
  <p class="help" style="margin:0">${esc(lang() === 'en' ? 'Do the set, adjust weight and reps if needed, then tap the button. Rest starts automatically.' : 'Сделай подход, поправь вес и повторы, если нужно, и нажми кнопку. Отдых начнётся сам.')}</p><button class="btn red wide" style="min-height:64px;font-size:20px" data-act="wodone">${ic('check')}${esc(T('done'))}</button>
  <div class="grid3"><button class="btn ghost sm" data-act="wonav" data-v="-1" ${W.idx === 0 ? 'disabled' : ''}>${esc(T('prev'))}</button><button class="btn ghost sm" data-act="wonav" data-v="1">${esc(T('skipEx'))}</button><button class="btn ghost sm" data-act="wofinish">${esc(T('finish'))}</button></div>
  <button class="btn ghost wide" style="margin-top:8px" data-act="woswap">${ic('swap')}${esc(lang() === 'en' ? 'Swap exercise' : 'Заменить упражнение')}</button>
  ${W.swapOpen ? woSwapList(e) : ''}
  <section class="wotech">${demoHtml(e)}${vidHtml(e, 1)}<h3 style="margin:14px 0 0">${esc(T('tech'))}</h3><ol class="steps">${e.steps[lang()].map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="banner" style="margin:0"><div><b>${esc(T('mistake'))}:</b> ${esc(e.mist[lang()])}</div></div>${st().notes[e.id] ? `<p class="small"><b>${esc(T('note'))}:</b> ${esc(st().notes[e.id])}</p>` : ''}</section>`;
  MOTION.mount($('#woIn'));
}

function woSwapList(e) {
  const en = lang() === 'en', inPlan = new Set(W.q.map(x => x.e.id));
  const all = Object.values(EXI).filter(x => x.g === e.g && x.id !== e.id && !inPlan.has(x.id));
  all.sort((a, b) => (b.z === e.z) - (a.z === e.z));
  if (!all.length) return `<p class="help">${esc(en ? 'No other exercises for this muscle.' : 'Других упражнений на эту мышцу нет.')}</p>`;
  return `<div class="card" style="margin-top:8px;padding:10px"><div class="mute small" style="margin-bottom:6px">${esc(en ? 'Pick a replacement (saved for next time too)' : 'Выбери замену (запомню и на следующие разы)')}</div>${all.map(x => `<button class="btn ghost wide" style="justify-content:space-between;margin-top:6px" data-act="wopick" data-v="${x.id}"><span>${esc(exName(x))}</span><small class="mute">${esc(zName(x.g, x.z))}</small></button>`).join('')}</div>`;
}

function addSet(id, w, r) {
  const k = dkey(new Date()), D = day(k); const e = EXI[id];
  const prev = best(id); const s = { ex: id, w: e.unit === 's' ? 0 : Math.max(0, w), r: Math.max(0, Math.round(r)), t: Date.now() };
  D.sets.push(s); touchDay(k);
  const isPR = prev && e1(s, e) > prev.v; if (isPR) toast(T('newPR') + ' ' + ' ' + exName(e)); return isPR;
}
function woDone() {
  const it = W.q[W.idx], e = it.e;
  const w = e.unit === 's' ? 0 : num($('#woW') && $('#woW').value), r = num($('#woR').value);
  if (addSet(e.id, w, r)) W.newPR++;
  it.done++;
  if (it.done >= it.n) { const nx = W.q.findIndex((x, j) => j > W.idx && x.done < x.n); const any = W.q.findIndex(x => x.done < x.n); if (nx >= 0) W.idx = nx; else if (any >= 0) W.idx = any; else { W.finished = true; woRender(); return; } }
  W.rest = Math.max(10, num(st().rest, 90)); W.restEnd = Date.now() + W.rest * 1000; tick(); woRender();
}
function tick() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (!W || !W.rest) { clearInterval(timer); return; }
    const left = Math.max(0, Math.ceil((W.restEnd - Date.now()) / 1000));
    const rt = $('#rt'), rc = $('#rc'); if (rt) rt.textContent = left; if (rc) rc.setAttribute('stroke-dashoffset', 276.5 * (1 - left / W.rest));
    if (left <= 0) { clearInterval(timer); beep(); W.rest = 0; woRender(); }
  }, 250);
}
function beep() {
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
  try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .6); o.start(); o.stop(actx.currentTime + .6); } catch (e) {}
}
function woSummary() {
  clearInterval(timer);
  const D = day(); const ton = D.sets.reduce((a, s) => a + (EXI[s.ex] && EXI[s.ex].unit !== 's' ? s.w * s.r : 0), 0);
  $('#woIn').innerHTML = `<div class="between"><span></span><button class="x" data-act="woclose" aria-label="${esc(T('close'))}">×</button></div><div class="big">${esc(T('woDone'))}</div>
  <div class="grid3"><div class="card stat"><div class="num">${D.sets.length}</div><div class="lb">${esc(T('setsDone'))}</div></div><div class="card stat"><div class="num">${Math.round(ton)}</div><div class="lb">${esc(T('tonnage'))}, ${lang() === 'en' ? 'kg' : 'кг'}</div></div><div class="card stat"><div class="num">${W.newPR}</div><div class="lb">${esc(T('prs'))}</div></div></div>
  <div class="card stat"><div class="num">${streakWeeks()}</div><div class="lb">${esc(T('streak'))}</div></div>
  <button class="btn red wide" data-act="woclose">${esc(T('close'))}</button>`;
}
function woClose() { clearInterval(timer); W = null; $('#wo').hidden = true; render(); }

/* ---------- photo food ---------- */
async function photoFood(file) {
  const sample = await window.claude?.use?.('sample').catch(() => null);
  if (!sample) { toast(T('photoFail')); foodSheet(); return; }
  openSheet(`<p class="num" style="font-size:22px">${esc(T('analyzing'))}</p>`);
  try {
    const r = await sample.json(`Look at this photo of food and estimate one serving as eaten. Reply ONLY with JSON: {"name": short dish name in ${lang() === 'en' ? 'English' : 'Russian'}, "kcal": number, "protein": grams, "fat": grams, "carbs": grams}.`, { images: [file] });
    const o = r || {};
    foodSheet({ photo: true, n: String(o.name || ''), k: Math.round(num(o.kcal)), p: Math.round(num(o.protein)), f: Math.round(num(o.fat)), c: Math.round(num(o.carbs)) });
  } catch (e) { toast(T('photoFail')); foodSheet(); }
}
async function checkPhoto() {
  const b = $('#photoBtn'); if (!b) return;
  try { const s = await window.claude?.use?.('sample'); const lim = s && s.limits ? await s.limits() : null; if (s && lim && lim.images) { const bb = $('#photoBtn'); if (bb) bb.hidden = false; } } catch (e) {}
}

/* ---------- onboarding ---------- */
let OB = 0;
function obOpen(step = 0) { OB = step; $('#onb').hidden = false; obRender(); }
function obClose() { st().onb = 1; touchSettings(); $('#onb').hidden = true; location.hash = 'today'; render(); }
function obRender() {
  const en = lang() === 'en', p = st().profile, box = $('#onbIn');
  const dots = `<div class="obdots">${[0, 1, 2, 3].map(i => `<i class="${i === OB ? 'on' : i < OB ? 'past' : ''}"></i>`).join('')}</div>`;
  const nav = (next, label) => `<div class="obnav">${OB ? `<button class="btn ghost" data-act="obgo" data-v="${OB - 1}">${esc(T('prev'))}</button>` : `<button class="btn ghost" data-act="obskip">${esc(en ? 'Skip' : 'Пропустить')}</button>`}<button class="btn red big" data-act="${next}" data-v="${OB + 1}">${esc(label)}</button></div>`;
  let body = '';
  if (OB === 0) {
    const f = en ? [['play', 'Tells you what to train today', 'Based on your own weekly split'], ['spark', 'AI picks 4–5 exercises', 'Covering every part of the muscle'], ['video', 'Technique and video', 'Steps, common mistakes and a video for each exercise'], ['check', 'Logs your sets and records', 'Rest timer and weight hints for next time'], ['fork', 'Counts calories and protein', 'For bulking, cutting or losing weight'], ['bell', 'Reminds you about supplements', 'Creatine, gainer, citrulline on time']]
      : [['play', 'Говорит, что качать сегодня', 'По твоему плану на неделю'], ['spark', 'ИИ подбирает 4–5 упражнений', 'Чтобы проработать все части мышцы'], ['video', 'Техника и видео', 'Шаги, частые ошибки и видео к каждому упражнению'], ['check', 'Записывает подходы и рекорды', 'Таймер отдыха и подсказка веса на следующий раз'], ['fork', 'Считает калории и белок', 'Под массу, сушку или похудение'], ['bell', 'Напоминает о добавках', 'Креатин, гейнер, цитруллин по времени']];
    body = `<div class="obhero">${ANAT.map({ lit: ['chest', 'back', 'shoulders'], labels: ['', ''] })}</div><h1>${esc(en ? 'Your coach in your pocket' : 'Твой тренер в телефоне')}</h1>
      <div class="feats">${f.map(([i, t, d]) => `<div class="feat"><span class="tic">${ic(i)}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></div>`).join('')}</div>${nav('obgo', en ? 'Set up' : 'Настроить')}`;
  } else if (OB === 1) {
    body = `<h1>${esc(en ? 'About you' : 'О тебе')}</h1><p class="help">${esc(en ? 'Needed to count your calories and protein.' : 'Нужно, чтобы посчитать калории и белок.')}</p>
      <div class="row">${[['m', T('male')], ['f', T('female')]].map(([v, l]) => `<button class="chip${p.sex === v ? ' on' : ''}" data-act="obsex" data-v="${v}">${esc(l)}</button>`).join('')}</div>
      <div class="grid3"><label class="f">${esc(T('age'))}<input id="obA" inputmode="numeric" value="${esc(p.age)}"></label><label class="f">${esc(T('height'))}<input id="obH" inputmode="numeric" value="${esc(p.h)}"></label><label class="f">${esc(T('bw'))}<input id="obW" inputmode="decimal" value="${esc(p.w)}"></label></div>
      <div class="mute small">${esc(T('goal'))}</div><div class="goals">${Object.entries(T('goals')).map(([g, l]) => `<button class="goalb${p.goal === g ? ' on' : ''}" data-act="obgoal" data-v="${g}">${esc(l)}</button>`).join('')}</div>${nav('obgo', T('next'))}`;
  } else if (OB === 2) {
    body = `<h1>${esc(en ? 'Your training days' : 'Твои дни тренировок')}</h1><p class="help">${esc(en ? 'Tap muscle groups for each day. Empty day means rest. You can change it later in More.' : 'Нажимай группы мышц на нужные дни. Пустой день значит отдых. Потом можно поменять во вкладке «Ещё».')}</p>
      <div class="obdays">${[0, 1, 2, 3, 4, 5, 6].map(j => `<div class="obday"><b>${esc(T('dshort')[j])}</b><div class="row">${Object.keys(GROUPS).map(g => `<button class="chip sm${rawOn(j).includes(g) ? ' on' : ''}" data-act="obplan" data-d="${j}" data-v="${g}">${esc(gName(g))}</button>`).join('')}</div></div>`).join('')}</div>
      <details><summary>${esc(en ? 'Or pick a ready-made program' : 'Или выбери готовую программу')}</summary><div class="list">${PROGRAMS.map(pr => `<div class="between"><span><b>${esc(L(pr)[0])}</b><br><small class="mute">${esc(L(pr)[1])}</small></span><button class="btn sm" data-act="obprog" data-v="${pr.id}">${esc(T('apply'))}</button></div>`).join('')}</div></details>${nav('obgo', T('next'))}`;
  } else {
    const st3 = en ? [['Open Today', 'Every day the app shows which muscles to train and the exercises for them.'], ['Tap Start workout', 'Do a set, tap Set done, rest by the timer. The app remembers the weight.'], ['Tap any exercise', 'Technique, a video, a swap if the machine is busy, and your notes.'], ['Nutrition and Coach', 'Log your food and ask the AI coach anything.']]
      : [['Открой «Сегодня»', 'Каждый день приложение показывает, какие мышцы качать, и упражнения для них.'], ['Нажми «Начать тренировку»', 'Сделал подход, нажал «Подход сделан», отдыхаешь по таймеру. Вес запоминается.'], ['Нажми на любое упражнение', 'Техника, видео, замена, если тренажёр занят, и твои заметки.'], ['Питание и Тренер', 'Записывай еду и спрашивай ИИ-тренера о чём угодно.']];
    body = `<h1>${esc(en ? 'How it works' : 'Как это работает')}</h1><div class="howto">${st3.map(([t, d], i) => `<div class="hstep"><span class="hn">${i + 1}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></div>`).join('')}</div>${nav('obdone', en ? "Let's go" : 'Поехали')}`;
  }
  box.innerHTML = dots + body;
  $('#onb').scrollTop = 0;
}
function obSaveProfile() { const p = st().profile; const a = $('#obA'); if (!a) return; p.age = num(a.value, p.age); p.h = num($('#obH').value, p.h); p.w = num($('#obW').value, p.w); touchSettings(); }

/* ---------- render & events ---------- */
function route() { const h = location.hash.slice(1); return ['today', 'ex', 'food', 'coach', 'more'].includes(h) ? h : 'today'; }
function render() {
  const r = route(); tabs(r); applyTheme();
  const v = $('#view');
  v.innerHTML = r === 'ex' ? vEx() : r === 'food' ? vFood() : r === 'coach' ? vCoach() : r === 'more' ? vMore() : vToday();
  MOTION.mount(v);
  if (r === 'food') checkPhoto();
  if (r === 'today' && selDay == null) setTimeout(() => aiPlan(false), 0);
}
window.addEventListener('hashchange', () => { selDay = null; render(); window.scrollTo(0, 0); });

function setProfile() {
  const p = st().profile; const g = id => $('#' + id);
  p.sex = g('pSex').value; p.age = num(g('pAge').value, p.age); p.h = num(g('pH').value, p.h); p.w = num(g('pW').value, p.w); p.act = num(g('pAct').value, 2);
  touchSettings();
}
let restoreArm = false;
async function doRestore(text) {
  let o; try { o = JSON.parse(text); } catch (e) { toast(T('badData')); return; }
  if (!o || !o.settings || typeof o.days !== 'object') { toast(T('badData')); return; }
  S = { settings: { ...DEF_SET(), ...o.settings, u: Date.now() }, days: o.days };
  for (const k in S.days) { S.days[k].u = Date.now(); }
  persist(); queue('settings'); Object.keys(S.days).forEach(k => queue('day:' + k)); toast(T('restored')); render();
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) { if (ev.target.id === 'sheet') closeSheet(); return; }
  const a = el.dataset.act, v = el.dataset.v;
  if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && a === 'prof')) return;
  const D = day(), k = dkey(new Date());
  switch (a) {
    case 'lang': st().lang = v; touchSettings(); render(); if (W) woRender(); break;
    case 'theme': st().theme = v; touchSettings(); render(); break;
    case 'selday': selDay = num(v) === dow(new Date()) ? null : num(v); render(); break;
    case 'wostart': woStart(); break;
    case 'exopen': exSheet(v); break;
    case 'close': closeSheet(); break;
    case 'choose': { const from = el.dataset.from; if (!from || from === v) break; st().swap = st().swap || {}; for (const kk in st().swap) if (st().swap[kk] === from) st().swap[kk] = v; if (!Object.values(st().swap).includes(v)) st().swap[from] = v; delete st().swap[v]; const D2 = S.days[dkey(new Date())]; if (D2 && D2.ai) { D2.ai.items.forEach(x => { if (x.id === from) x.id = v; }); touchDay(dkey(new Date())); } touchSettings(); closeSheet(); render(); toast(T('applied')); break; }
    case 'aiplan': aiPlan(true); break;
    case 'chgday': chgSheet(); break;
    case 'chgtoggle': el.classList.toggle('on'); break;
    case 'chgsave': setToday([...document.querySelectorAll('#chgG .chip.on')].map(c => c.dataset.v)); break;
    case 'setday': setToday(v ? v.split(',') : []); break;
    case 'resetday': { ev.preventDefault(); const D3 = day(); delete D3.override; if (D3.ai) delete D3.ai; aiTried = ''; touchDay(dkey(new Date())); render(); break; }
    case 'domissed': { const m = missed(); if (!m) break; const md = day(v); md.moved = 1; touchDay(v); setToday(m.gs); toast(lang() === 'en' ? 'Moved to today' : 'Перенесено на сегодня'); break; }
    case 'nomissed': { const md = day(v); md.moved = 'skip'; touchDay(v); render(); break; }
    case 'onb': obOpen(num(v)); break;
    case 'obgo': obSaveProfile(); OB = num(v); obRender(); break;
    case 'obskip': obClose(); break;
    case 'obdone': obClose(); break;
    case 'obsex': obSaveProfile(); st().profile.sex = v; touchSettings(); obRender(); break;
    case 'obgoal': obSaveProfile(); st().profile.goal = v; touchSettings(); obRender(); break;
    case 'obplan': { const d = el.dataset.d; const cur = rawOn(d); st().split[d] = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]; touchSettings(); obRender(); break; }
    case 'obprog': { const pr = PROGRAMS.find(x => x.id === v); st().split = JSON.parse(JSON.stringify(pr.split)); touchSettings(); toast(T('applied')); obRender(); break; }
    case 'goto': { const t = document.getElementById(v); if (t) { if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } break; }
    case 'qlog': { const e = EXI[v]; addSet(v, num($('#qW').value), num($('#qR').value, e.lo)); exSheet(v); toast('✓ ' + exName(e)); break; }
    case 'mapg': case 'exg': exFilter = v; if (route() !== 'ex') location.hash = 'ex'; else render(); break;
    case 'sleep': D.sleep = Math.max(0, Math.min(14, (D.sleep ?? 7) + num(v))); touchDay(k); render(); break;
    case 'mood': D.mood = num(v); touchDay(k); render(); break;
    case 'water': D.water = Math.max(0, D.water + num(v)); touchDay(k); render(); break;
    case 'supp': D.supps = D.supps.includes(v) ? D.supps.filter(x => x !== v) : [...D.supps, v]; touchDay(k); render(); break;
    case 'goal': st().profile.goal = v; touchSettings(); render(); break;
    case 'fadd': foodSheet(); break;
    case 'fphoto': $('#photoIn').click(); break;
    case 'fsave': { const n = $('#fN').value.trim(); if (!n && !num($('#fK').value)) return; D.food.push({ n: n || T('food'), k: num($('#fK').value), p: num($('#fP').value), f: num($('#fF').value), c: num($('#fC').value), t: Date.now() }); touchDay(k); closeSheet(); render(); break; }
    case 'fdel': D.food.splice(num(v), 1); touchDay(k); render(); break;
    case 'rf': foodFilter = v; render(); break;
    case 'ropen': recipeSheet(v); break;
    case 'reat': { const r = RECIPES.find(x => x.id === v); D.food.push({ n: L([r.ru, r.en]), k: r.kcal, p: r.p, f: r.f, c: r.c, t: Date.now() }); touchDay(k); closeSheet(); render(); toast('✓ ' + L([r.ru, r.en])); break; }
    case 'menu': menuSeed++; render(); break;
    case 'mysupp': { const ex = rems().find(r => r.sid === v); if (ex) st().rem = rems().filter(r => r.sid !== v); else { const p = PRESETS.find(x => x.sid === v); if (p) rems().push({ id: 'r' + v, sid: v, name: lang() === 'en' ? p.en : p.ru, dose: lang() === 'en' ? p.doseEn : p.dose, time: p.time, days: p.days }); } touchSettings(); render(); if (!ex) toast(lang() === 'en' ? 'Reminder added. Change the time in More.' : 'Напоминание добавлено. Время можно поменять в «Ещё».'); break; }
    case 'remadd': { const p = PRESETS.find(x => x.sid === v); if (p && !rems().some(r => r.sid === v)) rems().push({ id: 'r' + v, sid: v, name: lang() === 'en' ? p.en : p.ru, dose: lang() === 'en' ? p.doseEn : p.dose, time: p.time, days: p.days }); touchSettings(); render(); break; }
    case 'remedit': remSheet(v); break;
    case 'rdays': document.querySelectorAll('#rDays .chip').forEach(c => c.classList.toggle('on', c === el)); break;
    case 'remsave': { const name = $('#rN').value.trim(); if (!name) { $('#rN').focus(); return; } const days = (document.querySelector('#rDays .chip.on') || {}).dataset?.v || 'all'; const time = $('#rT').value || '09:00'; const ex = rems().find(r => r.id === v); if (ex) Object.assign(ex, { name, dose: $('#rD').value.trim(), time, days }); else rems().push({ id: 'r' + Date.now().toString(36), sid: '', name, dose: $('#rD').value.trim(), time, days }); touchSettings(); closeSheet(); render(); break; }
    case 'remdel': st().rem = rems().filter(r => r.id !== v); touchSettings(); closeSheet(); render(); break;
    case 'ics': exportIcs(); break;
    case 'notif': { try { Notification.requestPermission().then(p => toast(p === 'granted' ? (lang() === 'en' ? 'Notifications on while the app is open' : 'Уведомления включены, пока приложение открыто') : (lang() === 'en' ? 'The browser blocked notifications. Use the calendar.' : 'Браузер не разрешил уведомления. Используй календарь.'))).catch(() => toast(lang() === 'en' ? 'Not available here. Use the calendar.' : 'Здесь недоступно. Используй календарь.')); } catch (e) { toast(lang() === 'en' ? 'Not available here. Use the calendar.' : 'Здесь недоступно. Используй календарь.'); } break; }
    case 'cq': askCoach(v); break;
    case 'cclear': chat = []; try { localStorage.removeItem('gymapp.chat'); } catch (e) {} render(); break;
    case 'plan': { const d = el.dataset.d; const cur = rawOn(d); st().split[d] = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]; touchSettings(); render(); break; }
    case 'prog': { const p = PROGRAMS.find(x => x.id === v); st().split = JSON.parse(JSON.stringify(p.split)); touchSettings(); toast(T('applied')); render(); break; }
    case 'bcopy': { const txt = JSON.stringify({ app: 'gymapp', v: 1, settings: st(), days: S.days }); navigator.clipboard.writeText(txt).then(() => toast(T('copied'))).catch(() => { const t = $('#bpaste'); t.value = txt; t.select(); toast(lang() === 'en' ? 'Select and copy the text below' : 'Выдели и скопируй текст ниже'); }); break; }
    case 'brestore': { const t = $('#bpaste').value.trim(); if (!t) return; if (!restoreArm) { restoreArm = true; el.textContent = T('sure'); el.classList.add('red'); setTimeout(() => { restoreArm = false; const b = $('#brestore'); if (b) { b.textContent = T('restore'); b.classList.remove('red'); } }, 5000); return; } restoreArm = false; doRestore(t); break; }
    case 'woclose': woClose(); break;
    case 'wodone': woDone(); break;
    case 'resetwo': { if (!el.dataset.sure) { el.dataset.sure = 1; el.classList.add('red'); el.textContent = lang() === 'en' ? `Delete ${day().sets.length} sets from today? Tap again` : `Удалить ${day().sets.length} подх. за сегодня? Нажми ещё раз`; setTimeout(() => { if (el.isConnected) render(); }, 4000); break; } const k = dkey(new Date()), D3 = day(k); D3.sets = []; touchDay(k); W = null; render(); toast(lang() === 'en' ? 'Today\'s workout reset' : 'Тренировка за сегодня сброшена'); break; }
    case 'woswap': W.swapOpen = !W.swapOpen; woRender(); break;
    case 'wopick': { const it = W.q[W.idx], from = it.e.id; if (!EXI[v]) break; st().swap = st().swap || {}; for (const kk in st().swap) if (st().swap[kk] === from) st().swap[kk] = v; if (!Object.values(st().swap).includes(v)) st().swap[from] = v; delete st().swap[v]; const D2 = day(); if (D2.ai) D2.ai.items.forEach(x => { if (x.id === from) x.id = v; }); touchDay(dkey(new Date())); touchSettings(); it.e = EXI[v]; it.done = D2.sets.filter(x => x.ex === v).length; W.swapOpen = false; woRender(); toast(T('applied')); break; }
    case 'woskip': W.rest = 0; clearInterval(timer); woRender(); break;
    case 'woadd': W.restEnd += num(v) * 1000; W.rest = Math.max(W.rest, Math.ceil((W.restEnd - Date.now()) / 1000)); break;
    case 'wostep': { const inp = el.dataset.f === 'w' ? $('#woW') : $('#woR'); inp.value = fmtW(Math.max(0, num(inp.value) + num(v))); break; }
    case 'wonav': { const n = W.idx + num(v); if (n >= 0 && n < W.q.length) W.idx = n; else if (n >= W.q.length) W.finished = true; woRender(); break; }
    case 'wofinish': W.finished = true; woRender(); break;
  }
});
document.addEventListener('keydown', ev => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[role=button][data-act]')) { ev.preventDefault(); ev.target.click(); }
  if (ev.key === 'Escape') closeSheet();
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.act === 'prof') { setProfile(); render(); }
  if (t.id === 'exNote') { st().notes[t.dataset.v] = t.value.trim(); if (!st().notes[t.dataset.v]) delete st().notes[t.dataset.v]; touchSettings(); }
  if (t.id === 'restIn') { st().rest = Math.max(10, Math.min(600, num(t.value, 90))); touchSettings(); }
  if (t.id === 'sleepIn') { const D = day(); D.sleep = t.value.trim() === '' ? null : Math.max(0, Math.min(14, num(t.value))); touchDay(dkey(new Date())); render(); }
  if (t.id === 'photoIn' && t.files && t.files[0]) { photoFood(t.files[0]); t.value = ''; }
  if (t.id === 'bfile' && t.files && t.files[0]) { t.files[0].text().then(txt => { $('#bpaste').value = txt; toast(lang() === 'en' ? 'Loaded. Tap Restore.' : 'Загружено. Нажми «Восстановить».'); }); }
});
document.addEventListener('submit', ev => { if (ev.target.id === 'cform') { ev.preventDefault(); const i = $('#cin'); const q = i.value; i.value = ''; askCoach(q); } });
document.addEventListener('keydown', ev => { if (ev.target.id === 'cin' && ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); $('#cform').requestSubmit(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && W && W.rest) tick(); });

render();
if (!st().onb) obOpen(0);
initSync();
}
