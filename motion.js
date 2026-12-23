/* Animated side-view demos of each exercise: a jointed figure eased between two poses. Facing left. */
window.MOTION = (() => {
  const LEN = { torso: 58, ua: 32, fa: 30, th: 44, sh: 42 };
  const R = Math.PI / 180;
  // pose: hip [x,y] or foot [x,y] (hip solved from legs), angles in degrees (0 = right, 90 = down)
  const P = {
    bench: { sup: 1, eq: 'bench', hot: ['torso', 'ua'], a: { hip: [128, 132], torso: 180, ua: -90, fa: -90, th: 40, sh: 95 }, b: { hip: [128, 132], torso: 180, ua: 25, fa: -100, th: 40, sh: 95 } },
    incline: { sup: 1, eq: 'incline', hot: ['torso', 'ua'], a: { hip: [124, 142], torso: -150, ua: -110, fa: -110, th: 20, sh: 95 }, b: { hip: [124, 142], torso: -150, ua: 0, fa: -120, th: 20, sh: 95 } },
    fly: { sup: 1, eq: 'bench', hot: ['torso'], a: { hip: [128, 132], torso: 180, ua: -90, fa: -90, th: 40, sh: 95 }, b: { hip: [128, 132], torso: 180, ua: 60, fa: 20, th: 40, sh: 95 } },
    pushup: { eq: 'floor', hot: ['torso', 'ua'], a: { hip: [118, 160], torso: -164, ua: 90, fa: 90, th: 30, sh: 30 }, b: { hip: [120, 178], torso: -172, ua: 45, fa: 150, th: 20, sh: 20 } },
    dip: { eq: 'dip', hot: ['torso', 'ua'], a: { hip: [100, 140], torso: -82, ua: 90, fa: 90, th: 95, sh: 130 }, b: { hip: [104, 168], torso: -75, ua: 150, fa: 55, th: 95, sh: 130 } },
    ohp: { eq: 'stand', hot: ['ua'], a: { foot: [100, 204], torso: -90, ua: -92, fa: -92, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -90, ua: 70, fa: -100, th: 90, sh: 90 } },
    pull: { eq: 'bar', hot: ['torso'], a: { hip: [100, 150], torso: -90, ua: -92, fa: -92, th: 98, sh: 140 }, b: { hip: [100, 118], torso: -95, ua: -160, fa: -30, th: 98, sh: 140 } },
    row: { eq: 'stand', hot: ['torso'], a: { foot: [104, 204], torso: -152, ua: 90, fa: 90, th: 75, sh: 100 }, b: { foot: [104, 204], torso: -152, ua: -25, fa: 100, th: 75, sh: 100 } },
    seatrow: { eq: 'seat', hot: ['torso'], a: { hip: [120, 168], torso: -100, ua: 180, fa: 180, th: 180, sh: 175 }, b: { hip: [120, 168], torso: -90, ua: 30, fa: 180, th: 180, sh: 175 } },
    hinge: { eq: 'stand', hot: ['torso', 'th'], a: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -168, ua: 90, fa: 90, th: 78, sh: 98 } },
    squat: { eq: 'stand', hot: ['th'], a: { foot: [100, 204], torso: -90, ua: 120, fa: -160, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -125, ua: 120, fa: -160, th: 172, sh: 70 } },
    press: { eq: 'seat', hot: ['th'], a: { hip: [140, 160], torso: -40, ua: 70, fa: 160, th: 195, sh: 195 }, b: { hip: [140, 160], torso: -40, ua: 70, fa: 160, th: -130, sh: 150 } },
    lunge: { eq: 'stand', hot: ['th'], a: { foot: [84, 204], torso: -90, ua: 90, fa: 90, th: 100, sh: 75 }, b: { foot: [84, 204], torso: -95, ua: 90, fa: 90, th: 172, sh: 75 } },
    curl: { eq: 'stand', hot: ['ua'], a: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -90, ua: 92, fa: -115, th: 90, sh: 90 } },
    pushdown: { eq: 'cable', hot: ['ua'], a: { foot: [100, 204], torso: -95, ua: 95, fa: -160, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -95, ua: 95, fa: 90, th: 90, sh: 90 } },
    overhead: { eq: 'stand', hot: ['ua'], a: { foot: [100, 204], torso: -90, ua: -100, fa: 80, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -90, ua: -100, fa: -100, th: 90, sh: 90 } },
    raise: { eq: 'stand', hot: ['ua'], a: { foot: [100, 204], torso: -90, ua: 92, fa: 92, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -90, ua: 180, fa: 180, th: 90, sh: 90 } },
    latraise: { lat: 1, eq: 'stand', hot: ['ua'], a: { foot: [100, 204], torso: -90, ua: 92, fa: 92, th: 90, sh: 90 }, b: { foot: [100, 204], torso: -90, ua: 178, fa: 178, th: 90, sh: 90 } },
    rear: { eq: 'stand', hot: ['ua', 'torso'], a: { foot: [104, 204], torso: -160, ua: 92, fa: 92, th: 75, sh: 100 }, b: { foot: [104, 204], torso: -160, ua: 5, fa: 5, th: 75, sh: 100 } },
    shrug: { eq: 'stand', hot: ['torso'], a: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 90, sh: 90, lift: 0 }, b: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 90, sh: 90, lift: 7 } },
    calf: { eq: 'step', hot: ['sh'], a: { foot: [100, 196], torso: -90, ua: 90, fa: 90, th: 90, sh: 90, toe: 0 }, b: { foot: [100, 186], torso: -90, ua: 90, fa: 90, th: 90, sh: 90, toe: 1 } },
    legext: { eq: 'seat', hot: ['th'], a: { hip: [118, 150], torso: -95, ua: 100, fa: 140, th: 180, sh: 95 }, b: { hip: [118, 150], torso: -95, ua: 100, fa: 140, th: 180, sh: 178 } },
    legcurl: { eq: 'bench', hot: ['th'], a: { hip: [96, 132], torso: 180, ua: 150, fa: 90, th: 2, sh: 2 }, b: { hip: [96, 132], torso: 180, ua: 150, fa: 90, th: 2, sh: -95 } },
    thrust: { sup: 1, eq: 'thrust', hot: ['th'], a: { hip: [100, 185], torso: -133, ua: 60, fa: 0, th: -30, sh: 74 }, b: { hip: [105, 150], torso: -171, ua: 60, fa: 0, th: -5, sh: 89 } },
    crunch: { sup: 1, eq: 'floor', hot: ['torso'], a: { hip: [110, 190], torso: 180, ua: 160, fa: -30, th: -50, sh: 55 }, b: { hip: [110, 190], torso: 215, ua: 160, fa: -30, th: -50, sh: 55 } },
    legraise: { eq: 'bar', hot: ['torso'], a: { hip: [100, 150], torso: -90, ua: -92, fa: -92, th: 92, sh: 92 }, b: { hip: [100, 150], torso: -84, ua: -92, fa: -92, th: 178, sh: 178 } },
    plank: { eq: 'floor', hot: ['torso'], a: { hip: [108, 176], torso: -175, ua: 90, fa: 180, th: 6, sh: 6 }, b: { hip: [108, 174], torso: -176, ua: 90, fa: 180, th: 6, sh: 6 } },
    walk: { eq: 'stand', hot: ['fa'], walk: true, a: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 75, sh: 100 }, b: { foot: [100, 204], torso: -90, ua: 90, fa: 90, th: 105, sh: 80 } }
  };
  const CON_B = ["latraise", "pull", "row", "seatrow", "curl", "pushdown", "overhead", "raise", "rear", "shrug", "calf", "legext", "legcurl", "thrust", "crunch", "legraise"];
  const MAP = { bench: 'bench', cgbp: 'bench', decline: 'bench', incline_bb: 'incline', incline_db: 'incline', fly: 'fly', low_cross: 'raise', crossover: 'raise', pushup: 'pushup', dips_chest: 'dip', dips_tri: 'dip',
    pullup: 'pull', latpd: 'pull', straight_pd: 'pushdown', bb_row: 'row', db_row: 'row', tbar: 'row', seated_row: 'seatrow', cs_row: 'row', deadlift: 'hinge', rdl: 'hinge', hyper: 'hinge',
    ohp: 'ohp', db_press: 'ohp', front_raise: 'raise', lat_raise: 'latraise', cable_lat: 'latraise', rear_fly: 'rear', face_pull: 'seatrow', reverse_pec: 'rear',
    bb_curl: 'curl', preacher: 'curl', conc: 'curl', incline_curl: 'curl', bayesian: 'curl', hammer: 'curl', wrist_curl: 'curl',
    french: 'overhead', overhead_ext: 'overhead', pushdown: 'pushdown',
    squat: 'squat', leg_press: 'press', leg_ext: 'legext', leg_curl: 'legcurl', hip_thrust: 'thrust', bulgarian: 'lunge', calf_stand: 'calf', calf_seat: 'calf',
    shrug_bb: 'shrug', shrug_db: 'shrug', upright: 'curl', crunch: 'crunch', cable_crunch: 'crunch', hang_raise: 'legraise', russian: 'crunch', plank: 'plank', farmer: 'walk',
    db_bench: 'bench', machine_press: 'bench', pec_deck: 'fly', incline_fly: 'fly', smith_incline: 'incline', cable_fly_mid: 'raise', decline_pushup: 'pushup', chinup: 'pull', close_pd: 'pull', machine_row: 'seatrow', one_arm_cable: 'seatrow', inverted_row: 'row', rack_pull: 'hinge', good_morning: 'hinge', db_pullover: 'overhead', arnold: 'ohp', machine_ohp: 'ohp', landmine: 'ohp', machine_lat: 'latraise', cable_rear: 'rear', ez_curl: 'curl', cable_curl: 'curl', db_curl: 'curl', spider: 'curl', reverse_curl: 'curl', rope_hammer: 'curl', rope_pushdown: 'pushdown', db_overhead: 'overhead', cable_overhead: 'overhead', kickback: 'pushdown', bench_dips: 'dip', close_pushup: 'pushup', one_arm_pd: 'pushdown', hack: 'squat', front_squat: 'squat', goblet: 'squat', smith_squat: 'squat', lunge: 'lunge', stepup: 'lunge', seated_curl: 'legcurl', sumo_dl: 'hinge', abductor: 'thrust', adductor: 'thrust', glute_kick: 'thrust', calf_press: 'press', smith_shrug: 'shrug', cable_shrug: 'shrug', prone_y: 'rear', ab_wheel: 'plank', leg_raise_lie: 'legraise', captain: 'legraise', bicycle: 'crunch', woodchop: 'crunch', side_plank: 'plank', dead_bug: 'legraise', rev_wrist: 'curl', dead_hang: 'pull', plate_pinch: 'walk', wrist_roller: 'curl' };
  const BAR = ['bench', 'cgbp', 'decline', 'incline_bb', 'bb_row', 'tbar', 'deadlift', 'rdl', 'ohp', 'bb_curl', 'squat', 'shrug_bb', 'upright', 'hip_thrust', 'french', 'wrist_curl', 'smith_incline', 'rack_pull', 'good_morning', 'landmine', 'ez_curl', 'reverse_curl', 'front_squat', 'smith_squat', 'sumo_dl', 'smith_shrug', 'rev_wrist'];
  const DB = ['incline_db', 'fly', 'db_row', 'cs_row', 'db_press', 'front_raise', 'lat_raise', 'rear_fly', 'preacher', 'conc', 'incline_curl', 'hammer', 'shrug_db', 'farmer', 'bulgarian', 'db_bench', 'incline_fly', 'db_pullover', 'arnold', 'db_curl', 'spider', 'db_overhead', 'kickback', 'goblet', 'lunge', 'stepup', 'prone_y'];
  const lerp = (a, b, t) => a + (b - a) * t;
  const pt = (o, ang, l) => [o[0] + Math.cos(ang * R) * l, o[1] + Math.sin(ang * R) * l];
  function solve(p) {
    let hip = p.hip;
    if (!hip) { const k = pt([0, 0], p.th, LEN.th), f = pt(k, p.sh, LEN.sh); hip = [p.foot[0] - f[0], p.foot[1] - f[1]]; }
    const knee = pt(hip, p.th, LEN.th), foot = pt(knee, p.sh, LEN.sh);
    const sh0 = pt(hip, p.torso, LEN.torso), sh = [sh0[0], sh0[1] - (p.lift || 0)];
    const head = pt(sh0, p.torso, 16);
    const elbow = pt(sh, p.ua, LEN.ua), hand = pt(elbow, p.fa, LEN.fa);
    return { hip, knee, foot, sh, head, elbow, hand, toe: p.toe || 0 };
  }
  function mix(a, b, t) { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)] : lerp(a[k], b[k] ?? a[k], t); return o; }
  const line = (a, b, c, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  function scene(eq) {
    const g = 'var(--mline)';
    const floor = `<line x1="10" y1="206" x2="190" y2="206" stroke="${g}" stroke-width="2"/>`;
    if (eq === 'bench') return floor + `<rect x="40" y="138" width="110" height="7" rx="3" fill="${g}"/><rect x="60" y="145" width="5" height="61" fill="${g}"/><rect x="125" y="145" width="5" height="61" fill="${g}"/>`;
    if (eq === 'incline') return floor + `<line x1="128" y1="150" x2="70" y2="116" stroke="${g}" stroke-width="7" stroke-linecap="round"/><rect x="118" y="150" width="5" height="56" fill="${g}"/>`;
    if (eq === 'thrust') return floor + `<rect x="30" y="140" width="40" height="66" rx="4" fill="${g}"/>`;
    if (eq === 'seat') return floor + `<rect x="110" y="${eqSeatY}" width="40" height="8" rx="3" fill="${g}"/>`;
    if (eq === 'bar') return `<line x1="40" y1="30" x2="160" y2="30" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`;
    if (eq === 'dip') return floor + `<rect x="70" y="148" width="80" height="5" rx="2" fill="${g}"/><rect x="76" y="153" width="4" height="53" fill="${g}"/><rect x="140" y="153" width="4" height="53" fill="${g}"/>`;
    if (eq === 'step') return floor + `<rect x="70" y="198" width="50" height="8" fill="${g}"/>`;
    if (eq === 'cable') return floor + `<rect x="40" y="10" width="6" height="196" fill="${g}"/><circle cx="52" cy="22" r="5" fill="${g}"/>`;
    return floor;
  }
  let eqSeatY = 170;
  function limb(a, b, w1, w2, c) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const p = [[a[0] + nx * w1 / 2, a[1] + ny * w1 / 2], [b[0] + nx * w2 / 2, b[1] + ny * w2 / 2], [b[0] - nx * w2 / 2, b[1] - ny * w2 / 2], [a[0] - nx * w1 / 2, a[1] - ny * w1 / 2]].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    return `<polygon points="${p}" fill="${c}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(w1 / 2).toFixed(1)}" fill="${c}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2).toFixed(1)}" fill="${c}"/>`;
  }
  const glow = (a, b, w, op) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="var(--red)" stroke-opacity="${(0.18 + 0.32 * op).toFixed(2)}" stroke-width="${(w + 10 + 8 * op).toFixed(1)}" stroke-linecap="round" filter="url(#mblur)"/>`;
  // timeline: concentric 0-.28, hold .28-.40, eccentric .40-.88, pause .88-1
  function phase(t) {
    const ez = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    if (t < .28) return { k: 'con', e: ez(t / .28), eff: 1 };
    if (t < .40) return { k: 'hold', e: 1, eff: 1 };
    if (t < .88) return { k: 'ecc', e: 1 - ez((t - .40) / .48), eff: .45 };
    return { k: 'rest', e: 0, eff: .2 };
  }
  function figure(J, m, eff, col, ghost) {
    const body = ghost ? 'var(--mfar)' : 'var(--mfig)', far = 'var(--mfar)';
    const hotc = k => !ghost && m.hot.includes(k) ? 'var(--red)' : body;
    let o = '';
    const off = (q) => [q[0] + 3, q[1] - 1];
    if (!ghost) {
      o += limb(off(J.hip), off(J.knee2 || J.knee), 12, 9, far) + limb(off(J.knee2 || J.knee), off(J.foot2 || J.foot), 9, 6, far);
      o += limb(off(J.sh), off(J.elbow), 9, 7, far) + limb(off(J.elbow), off(J.hand), 7, 5, far);
      const G = { torso: [J.hip, J.sh, 18], ua: [J.sh, J.elbow, 11], fa: [J.elbow, J.hand, 9], th: [J.hip, J.knee, 14], sh: [J.knee, J.foot, 11] };
      m.hot.forEach(k => { const g = G[k]; if (g) o += glow(g[0], g[1], g[2], eff); });
    }
    o += limb(J.hip, J.sh, 20, 16, hotc('torso'));
    o += `<circle cx="${J.head[0].toFixed(1)}" cy="${J.head[1].toFixed(1)}" r="10.5" fill="${body}"/>`;
    o += limb(J.hip, J.knee, 15, 10, hotc('th')) + limb(J.knee, J.foot, 10, 7, hotc('sh'));
    o += line(J.foot, [J.foot[0] - 12, J.foot[1] + (J.toe ? 5 : 0)], body, 6);
    o += limb(J.sh, J.elbow, 11, 8, hotc('ua')) + limb(J.elbow, J.hand, 8, 6, hotc('fa'));
    return ghost ? `<g opacity=".22">${o}</g>` : o;
  }
  function state(id, t) {
    const key = MAP[id] || 'curl', m = P[key], cb = CON_B.includes(key);
    const S = cb ? m.a : m.b, C = cb ? m.b : m.a;
    const ph = m.walk ? { k: 'con', e: 0.5 - Math.cos(t * Math.PI * 4) / 2, eff: 1 } : key === 'plank' ? { k: 'hold', e: 0.5 - Math.cos(t * Math.PI * 2) / 2, eff: 1 } : phase(t);
    const J = solve(mix(S, C, ph.e));
    if (m.walk) { const J2 = solve({ ...mix(m.b, m.a, ph.e), hip: J.hip }); J.knee2 = J2.knee; J.foot2 = J2.foot; }
    return { key, m, ph, J, S, C, bar: BAR.includes(id), db: DB.includes(id) };
  }
  function frame(id, t, mode) {
    const key = MAP[id] || 'curl', m = P[key];
    const cb = CON_B.includes(key);
    const S = cb ? m.a : m.b, C = cb ? m.b : m.a;
    const ph = m.walk ? { k: 'con', e: 0.5 - Math.cos(t * Math.PI * 4) / 2, eff: 1 } : key === 'plank' ? { k: 'hold', e: 0.5 - Math.cos(t * Math.PI * 2) / 2, eff: 1 } : phase(t);
    const p = mix(S, C, ph.e);
    const J = solve(p);
    eqSeatY = key === 'seatrow' ? 172 : key === 'press' ? 164 : 156;
    let out = `<defs><filter id="mblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>` + scene(m.eq);
    if (!m.walk && key !== 'plank') {
      // range of motion: ghost of the end pose and the hand path
      out += figure(solve(ph.e > .5 ? S : C), m, 0, null, true);
      const pts = []; for (let i = 0; i <= 14; i++) { const q = solve(mix(S, C, i / 14)); pts.push(q.hand[0].toFixed(1) + ',' + q.hand[1].toFixed(1)); }
      out += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--red)" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/>`;
    }
    if (m.walk) { const p2 = mix(m.b, m.a, ph.e); const J2 = solve({ ...p2, hip: J.hip }); J.knee2 = J2.knee; J.foot2 = J2.foot; }
    out += figure(J, m, ph.eff);
    if (m.eq === 'cable') out += `<line x1="52" y1="22" x2="${J.hand[0].toFixed(1)}" y2="${J.hand[1].toFixed(1)}" stroke="var(--mline)" stroke-width="2"/>`;
    if (BAR.includes(id)) out += `<circle cx="${J.hand[0].toFixed(1)}" cy="${J.hand[1].toFixed(1)}" r="13" fill="none" stroke="var(--mbar)" stroke-width="6"/><circle cx="${J.hand[0].toFixed(1)}" cy="${J.hand[1].toFixed(1)}" r="3" fill="var(--mbar)"/>`;
    else if (DB.includes(id)) out += `<rect x="${(J.hand[0] - 10).toFixed(1)}" y="${(J.hand[1] - 4.5).toFixed(1)}" width="20" height="9" rx="3" fill="var(--mbar)"/>`;
    return mode === 'ph' ? ph : out;
  }
  const live = new Set();
  let raf = 0, t0 = 0;
  const DUR = 3600;
  function loop(ts) {
    if (!t0) t0 = ts;
    const el0 = ts - t0, t = (el0 / DUR) % 1, rep = Math.floor(el0 / DUR);
    for (const w of live) {
      if (!w.isConnected) { live.delete(w); continue; }
      const id = w.dataset.ex; if (w._r3) w._r3(t); else w.querySelector('svg').innerHTML = frame(id, t);
      const ph = frame(id, t, 'ph'), cap = w._cap;
      if (cap) {
        const k = MAP[id] === 'plank' ? 'hold' : MAP[id] === 'walk' ? 'walk' : ph.k;
        if (w._k !== k) { w._k = k; cap.ph.textContent = cap.L[k] || ''; cap.ph.className = 'mph ' + k; }
        if (w._rep !== rep && cap.steps.length) { w._rep = rep; cap.st.textContent = cap.steps[rep % cap.steps.length]; cap.st.classList.remove('in'); void cap.st.offsetWidth; cap.st.classList.add('in'); cap.n.textContent = (rep % cap.steps.length + 1) + '/' + cap.steps.length; }
      }
    }
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(root = document) {
    root.querySelectorAll('.mwrap[data-ex]').forEach(w => {
      if (!w._cap) { let d = {}; try { d = JSON.parse(decodeURIComponent(w.dataset.cap || '')); } catch (e) {} w._cap = { L: d.L || {}, steps: d.steps || [], ph: w.querySelector('.mph'), st: w.querySelector('.mstep'), n: w.querySelector('.mn') }; }
      if (still) { w.querySelector('svg').innerHTML = frame(w.dataset.ex, 0.3); if (w._cap.steps.length) w._cap.st.textContent = w._cap.steps[0]; return; }
      live.add(w);
    });
    if (!still && live.size && !raf) { t0 = 0; raf = requestAnimationFrame(loop); }
  }
  function box(id) {
    const m = P[MAP[id] || 'curl']; const pts = [];
    [m.a, m.b, mix(m.a, m.b, .5)].forEach(p => { const J = solve(p); ['hip', 'knee', 'foot', 'sh', 'elbow', 'hand', 'head'].forEach(k => pts.push(J[k])); });
    let x0 = Math.min(...pts.map(q => q[0])) - 26, x1 = Math.max(...pts.map(q => q[0])) + 26, y0 = Math.min(...pts.map(q => q[1])) - 26, y1 = 212;
    if (m.eq === 'bar') y0 = Math.min(y0, 14); if (m.eq === 'cable') x0 = Math.min(x0, 30);
    let w = x1 - x0, h = y1 - y0; const r = 1.25;
    if (w / h < r) { const nw = h * r; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / r; y0 -= nh - h; h = nh; }
    return `${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`;
  }
  const svg = (id, cap) => `<div class="mwrap" data-ex="${id}" data-cap="${encodeURIComponent(JSON.stringify(cap || {}))}"><svg class="motion" viewBox="${box(id)}" role="img" aria-label="demo">${frame(id, 0.3)}</svg><div class="mcap"><b class="mph"></b><div class="mstepw"><span class="mn"></span><span class="mstep"></span></div></div></div>`;
  /* ---------- 3D ---------- */
  let threeP = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!threeP) threeP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js'; sc.onload = () => window.THREE ? res(window.THREE) : rej(); sc.onerror = rej; document.head.appendChild(sc); });
    return threeP;
  }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  // muscle blobs: [segment, t along, side (+1 = n side), size [len, thick, depth], z offset (mirrored), outward]
  // segment n = (-dy, dx): torso -> front; hanging limbs -> back
  const MUS = {
    'chest.upper': [['torso', .86, 1, [.28, .13, .2], .14]], 'chest.mid': [['torso', .76, 1, [.3, .14, .22], .14]], 'chest.lower': [['torso', .66, 1, [.24, .13, .22], .14]],
    'back.width': [['torso', .6, -.35, [.5, .12, .14], .27]], 'back.thick': [['torso', .78, -1, [.3, .12, .15], .1]], 'back.lower': [['torso', .25, -1, [.32, .1, .1], .07]],
    'shoulders.front': [['ua', .1, -.8, [.2, .13, .14], 0]], 'shoulders.side': [['ua', .1, 0, [.2, .14, .14], 0, .12]], 'shoulders.rear': [['ua', .1, .8, [.2, .13, .14], 0]],
    'biceps.long': [['ua', .52, -1, [.3, .1, .1], 0]], 'biceps.short': [['ua', .52, -1, [.3, .1, .1], 0]], 'biceps.brach': [['ua', .78, -.5, [.18, .09, .1], 0]],
    'triceps.long': [['ua', .45, 1, [.34, .1, .1], 0]], 'triceps.lat': [['ua', .5, .7, [.3, .09, .1], 0, .05]],
    'legs.quads': [['th', .5, -1, [.5, .13, .15], 0]], 'legs.hams': [['th', .5, 1, [.48, .12, .14], 0]], 'legs.glutes': [['th', .06, 1, [.26, .17, .17], 0]], 'legs.calves': [['sh', .32, 1, [.32, .1, .1], 0]],
    'traps.upper': [['torso', .98, -.5, [.18, .1, .16], .14]], 'traps.mid': [['torso', .85, -1, [.26, .1, .16], .09]],
    'abs.upper': [['torso', .5, 1, [.34, .1, .16], .06]], 'abs.lower': [['torso', .3, 1, [.24, .1, .15], .06]], 'abs.obl': [['torso', .4, .3, [.34, .1, .1], .24]], 'abs.core': [['torso', .42, 1, [.5, .1, .17], .06]],
    'forearms.flex': [['fa', .35, -1, [.28, .08, .08], 0]], 'forearms.grip': [['fa', .35, 1, [.28, .08, .08], 0]]
  };
  function build3d(w) {
    const T3 = window.THREE, id = w.dataset.ex;
    const cv = document.createElement('canvas'); cv.className = 'm3d';
    const R3 = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R3.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R3.shadowMap.enabled = true; R3.shadowMap.type = T3.PCFSoftShadowMap;
    if ('outputColorSpace' in R3) R3.outputColorSpace = T3.SRGBColorSpace;
    const sc = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1.25, 0.1, 50);
    sc.add(new T3.HemisphereLight(0xffffff, 0x303038, 1.1));
    const dl = new T3.DirectionalLight(0xffffff, 2.2); dl.position.set(2.5, 5, 3.5); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
    Object.assign(dl.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 15 }); dl.shadow.radius = 4; sc.add(dl);
    const rim = new T3.DirectionalLight(0xff6a3d, 1.2); rim.position.set(-3, 2, -3); sc.add(rim);
    const dark = document.documentElement.dataset.mode !== 'light';
    const floor = new T3.Mesh(new T3.CircleGeometry(3.2, 48), new T3.MeshStandardMaterial({ color: dark ? 0x1d1e22 : 0xe8e8ec, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const skin = new T3.MeshStandardMaterial({ color: dark ? 0xd7d8de : 0x3a3d44, roughness: .45, metalness: .05 });
    const skinFar = new T3.MeshStandardMaterial({ color: dark ? 0x9b9da5 : 0x6b6e76, roughness: .5 });
    const hot = new T3.MeshStandardMaterial({ color: 0xff3b2f, roughness: .35, emissive: 0xff2a1a, emissiveIntensity: .4 });
    const steel = new T3.MeshStandardMaterial({ color: 0x9aa0aa, roughness: .3, metalness: .8 });
    const plateM = new T3.MeshStandardMaterial({ color: 0x2b2d33, roughness: .6, metalness: .3 });
    const benchM = new T3.MeshStandardMaterial({ color: dark ? 0x3a3c44 : 0x9a9ca4, roughness: .7 });
    const UP = new T3.Vector3(0, 1, 0);
    function seg(r1, r2, mat) {
      const g = new T3.Group(); const cyl = new T3.Mesh(new T3.CylinderGeometry(r2, r1, 1, 20), mat); cyl.castShadow = true; g.add(cyl);
      const s1 = new T3.Mesh(new T3.SphereGeometry(r1, 18, 12), mat), s2 = new T3.Mesh(new T3.SphereGeometry(r2, 18, 12), mat); s1.castShadow = s2.castShadow = true; g.add(s1, s2);
      sc.add(g); const v = new T3.Vector3();
      return { set(a, b, m) { if (m) [cyl, s1, s2].forEach(x => x.material = m); v.subVectors(b, a); const L = v.length() || 1e-3; cyl.position.copy(a).addScaledVector(v, .5); cyl.scale.set(1, L, 1); cyl.quaternion.setFromUnitVectors(UP, v.clone().normalize()); s1.position.copy(a); s2.position.copy(b); } };
    }
    const P3 = (q, z) => new T3.Vector3((q[0] - 100) / 40, (206 - q[1]) / 40, z);
    // muscular limb: lathe profile [t, radius] from proximal to distal
    function lathe(prof, mat) {
      const pts = prof.map(([t, r]) => new T3.Vector2(r, t)); pts.unshift(new T3.Vector2(0.001, prof[0][0])); pts.push(new T3.Vector2(0.001, prof[prof.length - 1][0]));
      const geo = new T3.LatheGeometry(pts, 28); geo.computeVertexNormals();
      const mesh = new T3.Mesh(geo, mat); mesh.castShadow = true; sc.add(mesh);
      const j = new T3.Mesh(new T3.SphereGeometry(prof[prof.length - 1][1] * 1.02, 16, 12), mat); j.castShadow = true; sc.add(j);
      const v = new T3.Vector3();
      return { set(a, b, m) { if (m) { mesh.material = m; j.material = m; } v.subVectors(b, a); const L = v.length() || 1e-3; mesh.position.copy(a); mesh.scale.set(1, L, 1); mesh.quaternion.setFromUnitVectors(UP, v.clone().normalize()); j.position.copy(b); } };
    }
    const PROF = {
      ua: [[0, .12], [.12, .15], [.42, .16], [.7, .13], [.92, .1], [1, .095]],
      fa: [[0, .1], [.18, .125], [.4, .11], [.75, .075], [1, .06]],
      th: [[0, .2], [.15, .215], [.45, .195], [.75, .155], [.92, .12], [1, .115]],
      sh: [[0, .11], [.15, .13], [.32, .135], [.6, .095], [.88, .07], [1, .065]]
    };
    // torso: built in a local frame (x = front, y = hip to shoulder)
    function torsoBuild(mat) {
      const g = new T3.Group(); sc.add(g);
      const el = (rx, ry, rz, x, y, z) => { const m = new T3.Mesh(new T3.SphereGeometry(1, 28, 20), mat); m.scale.set(rx, ry, rz); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
      el(.2, .22, .3, 0, .1, 0);               // pelvis
      el(.2, .34, .28, .01, .48, 0);             // waist
      el(.24, .38, .38, 0, .95, 0);              // ribcage and lats
      el(.13, .14, .17, .12, 1.06, .15); el(.13, .14, .17, .12, 1.06, -.15); // pecs
      el(.13, .14, .13, -.12, .02, .13); el(.13, .14, .13, -.12, .02, -.13); // glutes
      el(.14, .1, .2, -.05, 1.3, 0);             // traps
      const nk = new T3.Mesh(new T3.CylinderGeometry(.085, .1, .3, 16), mat); nk.position.set(0, 1.42, 0); nk.castShadow = true; g.add(nk);
      const X = new T3.Vector3(), Y = new T3.Vector3(), Zz = new T3.Vector3(), M = new T3.Matrix4();
      return { g, set(a, b, front, m) { if (m) g.traverse(o => { if (o.isMesh) o.material = m; }); Y.subVectors(b, a); const L = Y.length() || 1; Y.normalize(); X.copy(front).normalize(); Zz.crossVectors(X, Y); M.makeBasis(X, Y, Zz); g.position.copy(a); g.quaternion.setFromRotationMatrix(M); g.scale.set(1, L / 1.45, 1); } };
    }
    function headBuild(mat) {
      const g = new T3.Group(); sc.add(g);
      const h = new T3.Mesh(new T3.SphereGeometry(1, 28, 20), mat); h.scale.set(.2, .25, .18); h.castShadow = true; g.add(h);
      const jaw = new T3.Mesh(new T3.SphereGeometry(1, 20, 14), mat); jaw.scale.set(.14, .12, .14); jaw.position.set(.05, -.12, 0); g.add(jaw);
      const nose = new T3.Mesh(new T3.SphereGeometry(.035, 10, 8), mat); nose.position.set(.2, -.02, 0); g.add(nose);
      const X = new T3.Vector3(), Y = new T3.Vector3(), Zz = new T3.Vector3(), M = new T3.Matrix4();
      return { set(p, up, front) { Y.copy(up).normalize(); X.copy(front).normalize(); Zz.crossVectors(X, Y); M.makeBasis(X, Y, Zz); g.position.copy(p); g.quaternion.setFromRotationMatrix(M); } };
    }
    function footBuild(mat) { const m = new T3.Mesh(new T3.SphereGeometry(1, 18, 12), mat); m.scale.set(.15, .06, .075); m.castShadow = true; sc.add(m); return { set(a, b) { m.position.copy(a).add(b).multiplyScalar(.5); m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); } }; }
    function handBuild(mat) { const m = new T3.Mesh(new T3.SphereGeometry(1, 16, 12), mat); m.scale.set(.07, .09, .05); m.castShadow = true; sc.add(m); return m; }
    const Z = .3, Zh = .17;
    const parts = { torso: torsoBuild(skin), head: headBuild(skin) };
    ['n', 'f'].forEach(sd => { const m = sd === 'n' ? skin : skinFar; parts['ua' + sd] = lathe(PROF.ua, m); parts['fa' + sd] = lathe(PROF.fa, m); parts['th' + sd] = lathe(PROF.th, m); parts['sh' + sd] = lathe(PROF.sh, m); parts['ft' + sd] = footBuild(m); parts['hd' + sd] = handBuild(m); parts['dl' + sd] = new T3.Mesh(new T3.SphereGeometry(.165, 20, 14), m); parts['dl' + sd].castShadow = true; sc.add(parts['dl' + sd]); });
    const musDef = MUS[(w.dataset.g || '') + '.' + (w.dataset.z || '')] || [];
    const musMeshes = [];
    musDef.forEach(d => [1, -1].forEach(side => { const me = new T3.Mesh(new T3.SphereGeometry(1, 24, 16), hot); me.castShadow = true; sc.add(me); musMeshes.push({ me, d, side }); }));
    // equipment
    const st0 = state(id, .3), eq = st0.m.eq;
    const box = (w_, h_, d_, x, y, z, m = benchM) => { const b = new T3.Mesh(new T3.BoxGeometry(w_, h_, d_), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; sc.add(b); return b; };
    if (eq === 'bench') { box(2.75, .14, .6, ((40 + 150) / 2 - 100) / 40, (206 - 141) / 40, 0); box(.1, 1.5, .4, (62 - 100) / 40, .75, 0); box(.1, 1.5, .4, (127 - 100) / 40, .75, 0); }
    if (eq === 'incline') { const b = box(1.7, .14, .6, (99 - 100) / 40, (206 - 133) / 40, 0); b.rotation.z = -0.53; box(.1, 1.4, .4, (120 - 100) / 40, .7, 0); }
    if (eq === 'thrust') box(1, 1.65, .9, (50 - 100) / 40, .82, 0);
    if (eq === 'seat') { const y = (206 - (key3(id) === 'seatrow' ? 172 : key3(id) === 'press' ? 164 : 156)) / 40; box(1, .16, .7, (130 - 100) / 40, y, 0); box(.12, y, .3, (130 - 100) / 40, y / 2, 0); }
    if (eq === 'bar') { const b = new T3.Mesh(new T3.CylinderGeometry(.04, .04, 2.4, 12), steel); b.rotation.x = Math.PI / 2; b.position.set(0, (206 - 30) / 40, 0); sc.add(b); }
    if (eq === 'dip') { [-.42, .42].forEach(z => { const b = new T3.Mesh(new T3.CylinderGeometry(.04, .04, 2, 12), steel); b.rotation.z = Math.PI / 2; b.position.set((110 - 100) / 40, (206 - 150) / 40, z); sc.add(b); box(.08, (206 - 150) / 40, .08, (78 - 100) / 40, (206 - 150) / 80, z, steel); box(.08, (206 - 150) / 40, .08, (142 - 100) / 40, (206 - 150) / 80, z, steel); }); }
    if (eq === 'step') box(1.2, .2, .9, -.1, .1, 0);
    if (eq === 'cable') { box(.16, 4.9, .3, (43 - 100) / 40, 2.45, 0); }
    let cable = null; if (eq === 'cable') { cable = seg(.012, .012, steel); }
    let barbell = null, dbs = null;
    if (st0.bar) { barbell = new T3.Group(); const sh = new T3.Mesh(new T3.CylinderGeometry(.035, .035, 2.6, 12), steel); sh.rotation.x = Math.PI / 2; barbell.add(sh); [-1, 1].forEach(s_ => { const p = new T3.Mesh(new T3.CylinderGeometry(.42, .42, .1, 32), plateM); p.rotation.x = Math.PI / 2; p.position.z = s_ * 1.05; p.castShadow = true; barbell.add(p); }); sc.add(barbell); }
    if (st0.db) { dbs = [-1, 1].map(() => { const g = new T3.Group(); const h = new T3.Mesh(new T3.CylinderGeometry(.03, .03, .4, 10), steel); h.rotation.x = Math.PI / 2; g.add(h); [-1, 1].forEach(s_ => { const p = new T3.Mesh(new T3.CylinderGeometry(.11, .11, .1, 20), plateM); p.rotation.x = Math.PI / 2; p.position.z = s_ * .17; p.castShadow = true; g.add(p); }); sc.add(g); return g; }); }
    // camera orbit
    let yaw = -0.62, pitch = 0.22, drag = null, auto = true;
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] - (e.clientX - drag[0]) * .01; pitch = Math.max(-.1, Math.min(1.1, drag[3] + (e.clientY - drag[1]) * .006)); });
    cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);
    const look = new T3.Vector3(0, 1.75, 0);
    let dist = 8;
    { const pts = []; [0, .2, .35, .6].forEach(tt => { const J = state(id, tt).J; ['hip', 'sh', 'hand', 'foot', 'knee', 'head', 'elbow'].forEach(k => pts.push(P3(J[k], 0))); });
      const xs = pts.map(q => q.x), ys = pts.map(q => q.y); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys) + .35;
      look.set((x0 + x1) / 2, (y0 + y1) / 2, 0); const span = Math.max((x1 - x0) / 1.25, y1 - y0) + .9; dist = span / (2 * Math.tan(16 * R)) * .82 + .6; }
    const svg = w.querySelector('svg'); svg.style.display = 'none'; w.insertBefore(cv, svg);
    let W0 = 0;
    w._r3 = t => {
      if (!cv.isConnected) { R3.dispose(); return; }
      const cw = cv.clientWidth; if (cw && cw !== W0) { W0 = cw; R3.setSize(cw, cw / 1.25, false); }
      const s_ = state(id, t), J = s_.J, m = s_.m, eff = s_.ph.eff;
      hot.emissiveIntensity = .15 + .85 * eff;
      const hp = J.hip;
      const hipN = P3(hp, Zh), hipF = P3(hp, -Zh), shN = P3(J.sh, Z), shF = P3(J.sh, -Z), mid = P3(hp, 0), sm = P3(J.sh, 0);
      const tv = sm.clone().sub(mid).normalize(); const front = new T3.Vector3(-tv.y, tv.x, 0); if (m.sup) front.multiplyScalar(-1);
      parts.torso.set(mid, sm, front, !musMeshes.length && m.hot.includes('torso') ? hot : skin);
      parts.head.set(P3(J.head, 0).addScaledVector(tv, .12), tv, front);
      parts.dln.position.copy(shN).addScaledVector(tv, -.02); parts.dlf.position.copy(shF).addScaledVector(tv, -.02);
      const mh = k => !musMeshes.length && m.hot.includes(k) ? hot : null;
      if (m.lat) {
        const ab = Math.max(0, Math.min(Math.PI / 2, (s_.ph.e * 86 + 2) * R)); const s0 = P3(J.sh, 0);
        const arm = (sgn) => { const e1 = new T3.Vector3(s0.x, s0.y - Math.cos(ab) * LEN.ua / 40, sgn * (Z + Math.sin(ab) * LEN.ua / 40)); const h1 = new T3.Vector3(s0.x, s0.y - Math.cos(ab) * (LEN.ua + LEN.fa) / 40, sgn * (Z + Math.sin(ab) * (LEN.ua + LEN.fa) / 40)); return [e1, h1]; };
        const [eN, hN] = arm(1), [eF, hF] = arm(-1);
        parts.uan.set(shN, eN, skin); parts.fan.set(eN, hN, skin); parts.uaf.set(shF, eF, skinFar); parts.faf.set(eF, hF, skinFar);
        J._hN = hN; J._hF = hF;
      } else {
      parts.uan.set(shN, P3(J.elbow, Z), mh('ua') || skin); parts.fan.set(P3(J.elbow, Z), P3(J.hand, Z), mh('fa') || skin);
      parts.uaf.set(shF, P3(J.elbow, -Z), mh('ua') || skinFar); parts.faf.set(P3(J.elbow, -Z), P3(J.hand, -Z), mh('fa') || skinFar);
      }
      const k2 = J.knee2 || J.knee, f2 = J.foot2 || J.foot;
      parts.thn.set(hipN, P3(J.knee, Zh), mh('th') || skin); parts.shn.set(P3(J.knee, Zh), P3(J.foot, Zh), mh('sh') || skin);
      parts.thf.set(hipF, P3(k2, -Zh), mh('th') || skinFar); parts.shf.set(P3(k2, -Zh), P3(f2, -Zh), mh('sh') || skinFar);
      parts.ftn.set(P3(J.foot, Zh), P3([J.foot[0] - 11, J.foot[1] + (J.toe ? 4 : 1)], Zh)); parts.ftf.set(P3(f2, -Zh), P3([f2[0] - 11, f2[1] + 1], -Zh));
      const SEG = { torso: [J.hip, J.sh, 0, .3], ua: [J.sh, J.elbow, Z, .12], fa: [J.elbow, J.hand, Z, .09], th: [J.hip, J.knee, Zh, .17], sh: [J.knee, J.foot, Zh, .11] };
      const pulse = 1 + .08 * eff;
      musMeshes.forEach(({ me, d, side }) => {
        const [sg, tt, sd, sz, zo, out] = d; const S2 = SEG[sg]; if (!S2) return;
        const zz = sg === 'torso' ? side * zo : side * (S2[2] + (out || 0));
        const a = P3(S2[0], zz), b = P3(S2[1], zz), v = b.clone().sub(a), L = v.length() || 1e-3; v.normalize();
        const n = new T3.Vector3(-v.y, v.x, 0); if (m.sup && sg === 'torso') n.multiplyScalar(-1);
        me.position.copy(a).addScaledVector(v, L * tt).addScaledVector(n, sd * S2[3] * .72);
        me.quaternion.setFromUnitVectors(UP, v);
        me.scale.set(sz[1] * 1.45 * pulse, sz[0] * .72, sz[2] * 1.45 * pulse);
      });
      if (barbell) barbell.position.copy(P3(J.hand, 0));
      parts.hdn.position.copy(J._hN || P3(J.hand, Z)); parts.hdf.position.copy(J._hF || P3(J.hand, -Z));
      if (dbs) { dbs[0].position.copy(J._hN || P3(J.hand, Z)); dbs[1].position.copy(J._hF || P3(J.hand, -Z)); }
      if (cable) cable.set(new T3.Vector3((50 - 100) / 40, (206 - 22) / 40, 0), P3(J.hand, 0));
      if (auto) yaw = -0.62 + Math.sin(performance.now() / 4000) * .25;
      const d = dist; cam.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * d, look.y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(look);
      R3.render(sc, cam);
    };
  }
  const key3 = id => MAP[id] || 'curl';
  function mount3d(root = document) {
    if (still) return mount(root);
    mount(root);
    const ws = [...root.querySelectorAll('.mwrap[data-ex]')].filter(w => !w._r3);
    if (!ws.length) return;
    loadThree().then(() => { ws.forEach(w => { try { if (w.isConnected && !w._r3) build3d(w); } catch (e) { } }); }).catch(() => { });
  }
  function pose(id, t) {
    const key = MAP[id] || 'curl', m = P[key], cb = CON_B.includes(key);
    const S = cb ? m.a : m.b, C = cb ? m.b : m.a;
    const ph = m.walk ? { k: 'con', e: 0.5 - Math.cos(t * Math.PI * 4) / 2, eff: 1 } : key === 'plank' ? { k: 'hold', e: 0.5 - Math.cos(t * Math.PI * 2) / 2, eff: 1 } : phase(t);
    const p = mix(S, C, ph.e), J = solve(p);
    const p2 = m.walk ? mix(m.b, m.a, ph.e) : null;
    return { key, m, ph, p, p2, J, bar: BAR.includes(id), db: DB.includes(id) };
  }
  function mountAny(root = document) {
    if (window.HUMAN3D && !still) { mount(root); window.HUMAN3D.mount(root, live); return; }
    if (window.H3_PENDING && !still) { mount(root); (window.H3_QUEUE = window.H3_QUEUE || []).push(root); return; }
    mount3d(root);
  }
  return { svg, mount: mountAny, mount3d, frame, pose, has: id => !!MAP[id], P, MAP };
})();
