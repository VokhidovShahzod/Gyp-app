/* Realistic 3D demo: a rigged human (CC0 model by Quaternius) posed from the exercise kinematics in motion.js.
   The working muscle glows red on the body. Loaded as an ES module; falls back to motion.js on any failure. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';

const R = Math.PI / 180;
const MODEL_URL = 'human.glb';
let gltfP = null;
const loadModel = () => gltfP || (gltfP = new GLTFLoader().loadAsync(MODEL_URL));

// 2D angle (deg, 0 = right, 90 = down; figure faces left) -> 3D direction. Body front is +Z, up is +Y.
const dir = (a, out = new THREE.Vector3()) => out.set(0, -Math.sin(a * R), -Math.cos(a * R));

/* ---------- muscle regions, in the bind (T) pose: x = side (abs), y = height, z = front(+)/back(-) ---------- */
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (v, lo, hi, f) => ss(lo - f, lo + f, v) * (1 - ss(hi - f, hi + f, v));
// each region: [xAbs lo, hi], [y lo, hi], [z lo, hi]; z is measured from the local limb centre where noted
const ARMZ = -0.068, LEGZ = -0.036;
const REG = {
  'chest.upper': [[0, .17], [1.39, 1.47], [.03, .3]],
  'chest.mid': [[0, .18], [1.31, 1.4], [.04, .3]],
  'chest.lower': [[0, .17], [1.25, 1.32], [.04, .3]],
  'back.width': [[.07, .22], [1.1, 1.38], [-.3, -.02]],
  'back.thick': [[0, .13], [1.24, 1.44], [-.3, -.06]],
  'back.lower': [[0, .1], [.98, 1.14], [-.3, -.04]],
  'shoulders.front': [[.18, .3], [1.38, 1.56], [-.02, .3], 'arm0'],
  'shoulders.side': [[.2, .32], [1.4, 1.58], [-.09, .01], 'arm0'],
  'shoulders.rear': [[.15, .3], [1.38, 1.56], [-.3, -.1], 'arm0'],
  'biceps.long': [[.28, .45], [1.38, 1.53], [ARMZ + .01, .3], 'arm'],
  'biceps.short': [[.28, .45], [1.38, 1.53], [ARMZ + .01, .3], 'arm'],
  'biceps.brach': [[.36, .48], [1.38, 1.53], [ARMZ - .01, .3], 'arm'],
  'triceps.long': [[.24, .45], [1.38, 1.53], [-.3, ARMZ - .01], 'arm'],
  'triceps.lat': [[.27, .45], [1.38, 1.53], [-.3, ARMZ], 'arm'],
  'legs.quads': [[.03, .25], [.58, .9], [LEGZ + .01, .3]],
  'legs.hams': [[.03, .25], [.58, .84], [-.3, LEGZ - .02]],
  'legs.glutes': [[.01, .2], [.85, 1.0], [-.3, -.07]],
  'legs.calves': [[.03, .2], [.2, .5], [-.3, LEGZ - .02]],
  'traps.upper': [[0, .2], [1.45, 1.6], [-.3, -.02]],
  'traps.mid': [[0, .14], [1.3, 1.47], [-.3, -.08]],
  'abs.upper': [[0, .1], [1.08, 1.24], [.03, .3]],
  'abs.lower': [[0, .1], [.97, 1.1], [.03, .3]],
  'abs.obl': [[.08, .18], [.98, 1.22], [.0, .3]],
  'abs.core': [[0, .14], [.97, 1.24], [.02, .3]],
  'forearms.flex': [[.48, .68], [1.38, 1.53], [ARMZ, .3], 'arm'],
  'forearms.grip': [[.48, .7], [1.38, 1.53], [-.3, .3], 'arm']
};
const SHORTS = [[0, .3], [.66, 1.03], [-.3, .3]];
function regionW(r, x, y, z) {
  const f = .022, ax = Math.abs(x);
  let w = band(ax, r[0][0], r[0][1], f) * band(y, r[1][0], r[1][1], f) * band(z, r[2][0], r[2][1], f);
  if (r[3] === 'arm' && ax < .24) w = 0;
  return w;
}

/* ---------- per-pattern staging ---------- */
// anchor: which joint is fixed in space. foot = standing, hand = hanging, hip = seated / lying
const STAGE = {
  bench: { anchor: 'foot', eq: 'bench' }, incline: { anchor: 'foot', eq: 'incline' }, fly: { anchor: 'foot', eq: 'bench', fly: 1 },
  pushup: { anchor: 'foot', eq: 'mat', hands: 'floor' }, plank: { anchor: 'foot', eq: 'mat', hands: 'floor' },
  dip: { anchor: 'hand', eq: 'dip' }, pull: { anchor: 'hand', eq: 'bar' }, legraise: { anchor: 'hand', eq: 'bar' },
  seatrow: { anchor: 'hip', eq: 'seatrow' }, press: { anchor: 'hip', eq: 'press' }, legext: { anchor: 'hip', eq: 'seat' }, legcurl: { anchor: 'hip', eq: 'prone' },
  thrust: { anchor: 'foot', eq: 'thrust' }, crunch: { anchor: 'hip', eq: 'mat' }, calf: { anchor: 'ball', eq: 'step' },
  pushdown: { anchor: 'foot', eq: 'cableHi' }
};
const FINGERS = ['index', 'middle', 'ring', 'pinky'];

function setup(gltf) {
  const root = SU.clone(gltf.scene);
  const bone = n => root.getObjectByName(n);
  const B = {};
  ['root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'].forEach(n => B[n] = bone(n));
  ['l', 'r'].forEach(s => ['clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball'].forEach(n => B[n + '_' + s] = bone(n + '_' + s)));
  const all = []; root.traverse(o => { if (o.isBone) all.push(o); });
  const rest = new Map(all.map(b => [b, b.quaternion.clone()]));
  const restPos = new Map(all.map(b => [b, b.position.clone()]));
  root.updateMatrixWorld(true);
  // curled fingers for gripping: each segment turns about the world axis that rolls the tip towards the palm (palm faces down in the T pose)
  const grip = new Map();
  ['l', 'r'].forEach(s => {
    const ax = new THREE.Vector3(0, 0, s === 'l' ? -1 : 1);
    FINGERS.forEach(f => [1, 2, 3].forEach(i => {
      const b = bone(`${f}_0${i}_${s}`); if (!b) return;
      const W = b.getWorldQuaternion(new THREE.Quaternion()), P = b.parent.getWorldQuaternion(new THREE.Quaternion());
      const q = new THREE.Quaternion().setFromAxisAngle(ax, (i === 1 ? 55 : 70) * R);
      grip.set(b, P.clone().invert().multiply(q).multiply(W));
    }));
  });
  const meshes = []; root.traverse(o => { if (o.isSkinnedMesh) { o.frustumCulled = false; o.castShadow = true; meshes.push(o); } });
  return { root, B, all, rest, restPos, grip, meshes, rootQ0: root.quaternion.clone() };
}

// vertex positions in the rest (T) pose, world space; cached per geometry
const BP = new WeakMap();
function bindPos(m) {
  const key = m.geometry.attributes.position; if (BP.has(key)) return BP.get(key);
  m.updateMatrixWorld(true); m.skeleton.update();
  const n = key.count, out = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; }
  BP.set(key, out); return out;
}
// paint the body: skin, dark shorts, and a red mask for the trained zone
function paint(body, key, dark) {
  const skin = new THREE.Color(0xc89a7c), shorts = new THREE.Color(dark ? 0x23252b : 0x2c2f36), red = new THREE.Color(0xff2d1f);
  const out = [];
  body.meshes.forEach(m => {
    const bp0 = bindPos(m);
    m.geometry = m.geometry.clone(); BP.set(m.geometry.attributes.position, bp0);
    const g = m.geometry, pos = g.attributes.position, n = pos.count;
    const base = new Float32Array(n * 3), mask = new Float32Array(n);
    const isBody = n > 2000;
    const eyes = /Eye/.test(m.name);
    const r = REG[key];
    const bp = bindPos(m);
    for (let i = 0; i < n; i++) {
      const x = bp[i * 3], y = bp[i * 3 + 1], z = bp[i * 3 + 2];
      let c = eyes ? new THREE.Color(/brow/i.test(m.name) ? 0x2a1d16 : 0x1b1b1f) : skin.clone();
      if (isBody) { const sw = regionW(SHORTS, x, y, z); c.lerp(shorts, sw); if (r) mask[i] = regionW(r, x, y, z); }
      base[i * 3] = c.r; base[i * 3 + 1] = c.g; base[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(base.slice(), 3));
    m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
    out.push({ g, base, mask, red });
  });
  return eff => out.forEach(({ g, base, mask, red }) => {
    const c = g.attributes.color.array, k = .55 + .45 * eff;
    for (let i = 0; i < mask.length; i++) { const w = mask[i] * k; const j = i * 3; c[j] = base[j] + (red.r - base[j]) * w; c[j + 1] = base[j + 1] + (red.g - base[j + 1]) * w; c[j + 2] = base[j + 2] + (red.b - base[j + 2]) * w; }
    g.attributes.color.needsUpdate = true;
  });
}

/* ---------- posing ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion();
function aim(b, child, target) {
  b.updateMatrixWorld(true);
  b.getWorldPosition(_a); child.getWorldPosition(_b);
  const cur = _b.sub(_a).normalize();
  _q.setFromUnitVectors(cur, target);
  b.getWorldQuaternion(_q2); _q2.premultiply(_q);
  b.parent.getWorldQuaternion(_pq);
  b.quaternion.copy(_pq.invert().multiply(_q2));
  b.updateMatrixWorld(true);
}
const wp = (o, out = new THREE.Vector3()) => o.getWorldPosition(out);
function barOnBack(B, q) { const a = wp(B.upperarm_l).add(wp(B.upperarm_r)).multiplyScalar(.5); return a.add(new THREE.Vector3(0, .06, -.09).applyQuaternion(q)); }
function ik(B, s, T, pole) {
  const up = B['upperarm_' + s], lo = B['lowerarm_' + s], ha = B['hand_' + s];
  const S = wp(up), E = wp(lo), H = wp(ha), L1 = S.distanceTo(E), L2 = E.distanceTo(H);
  const d = Math.min(L1 + L2 - 1e-3, Math.max(1e-3, S.distanceTo(T))), u = T.clone().sub(S).normalize();
  const a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const pn = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
  const el = S.clone().addScaledVector(u, Math.cos(a) * L1).addScaledVector(pn, Math.sin(a) * L1);
  aim(up, lo, el.clone().sub(S).normalize());
  aim(lo, ha, T.clone().sub(wp(lo)).normalize());
}
const DOWN = new THREE.Vector3(0, -1, 0), UPV = new THREE.Vector3(0, 1, 0);
function pose3(body, st, stage) {
  const { B, all, rest, restPos } = body, p = st.p, m = st.m;
  all.forEach(b => { b.quaternion.copy(rest.get(b)); b.position.copy(restPos.get(b)); });
  if (stage.grip !== false) body.grip.forEach((q, b) => b.quaternion.copy(q));
  body.root.position.set(0, 0, 0); body.root.quaternion.copy(body.rootQ0); body.root.updateMatrixWorld(true);
  // torso: rotate about the side axis; lying face-up adds a half turn about the spine
  const td = dir(p.torso, new THREE.Vector3());
  const qT = new THREE.Quaternion().setFromUnitVectors(UPV, td);
  if (m.sup) qT.multiply(new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI));
  const qTorso = qT.clone(); body.qT = qTorso;
  { const W = B.pelvis.getWorldQuaternion(new THREE.Quaternion()).premultiply(qT), Pq = B.pelvis.parent.getWorldQuaternion(new THREE.Quaternion());
    B.pelvis.quaternion.copy(Pq.invert().multiply(W)); }
  B.pelvis.updateMatrixWorld(true);
  // shrug: lift the collar bones
  if (p.lift) ['l', 'r'].forEach(s => { const c = B['clavicle_' + s]; c.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), (s === 'l' ? 1 : -1) * p.lift * 2.2 * R); });
  const v = new THREE.Vector3();
  ['l', 'r'].forEach(s => {
    const sg = s === 'l' ? 1 : -1;
    aim(B['upperarm_' + s], B['lowerarm_' + s], DOWN);
    if (m.lat) {
      const ab = Math.max(0, Math.min(88, st.ph.e * 86 + 4)) * R;
      v.set(sg * Math.sin(ab), -Math.cos(ab), .08).normalize();
      aim(B['upperarm_' + s], B['lowerarm_' + s], v);
      aim(B['lowerarm_' + s], B['hand_' + s], v.set(sg * Math.sin(ab), -Math.cos(ab) + .12, .12).normalize());
    } else if (stage.fly) {
      // dumbbell fly: arms open in the frontal plane of a lying body
      const e = st.ph.e, ab = (1 - e) * 80 * R;
      v.set(sg * Math.sin(ab), Math.cos(ab), 0).normalize();
      aim(B['upperarm_' + s], B['lowerarm_' + s], v);
      aim(B['lowerarm_' + s], B['hand_' + s], v.set(sg * Math.sin(ab * .8), Math.cos(ab * .8), 0).normalize());
    } else if (st.key === 'squat') {
      aim(B['upperarm_' + s], B['lowerarm_' + s], DOWN);
      const bar = body.barPos = barOnBack(B, qTorso);
      ik(B, s, bar.clone().add(v.set(sg * .4, 0, 0)), new THREE.Vector3(sg * .3, -1, -.4));
    } else {
      const wide = stage.eq === 'bar' || st.key === 'pull' ? .18 : st.key === 'bench' || st.key === 'incline' ? .3 : st.key === 'pushup' ? .12 : .04;
      aim(B['upperarm_' + s], B['lowerarm_' + s], dir(p.ua, v).add(_a.set(sg * wide, 0, 0)).normalize());
      aim(B['lowerarm_' + s], B['hand_' + s], dir(p.fa, v).add(_a.set(sg * wide * .3, 0, 0)).normalize());
    }
    const walk2 = st.p2 && s === 'r';
    const th = walk2 ? st.p2.th : p.th, sh = walk2 ? st.p2.sh : p.sh;
    aim(B['thigh_' + s], B['calf_' + s], dir(th, v).add(_a.set(sg * .03, 0, 0)).normalize());
    aim(B['calf_' + s], B['foot_' + s], dir(sh, v));
    if (p.toe) B['foot_' + s].rotateX(-p.toe * 32 * R);
  });
  body.root.updateMatrixWorld(true);
}

function joints(body) {
  const B = body.B, mid = (a, b) => wp(a).add(wp(b)).multiplyScalar(.5);
  return {
    hip: wp(B.pelvis), foot: mid(B.foot_l, B.foot_r), ball: mid(B.ball_l, B.ball_r), hand: mid(B.hand_l, B.hand_r),
    handL: wp(B.hand_l), handR: wp(B.hand_r), sh: mid(B.upperarm_l, B.upperarm_r), head: wp(B.Head), knee: mid(B.calf_l, B.calf_r)
  };
}
// world point for a 2D motion.js point; ankle sits ~7 cm above the floor line
const S2 = 0.5 / 58;
const map2 = (q, lift = 0) => new THREE.Vector3(0, (206 - q[1]) * S2 + lift, -(q[0] - 100) * S2);

function place(body, st, stage) {
  pose3(body, st, stage);
  const J = joints(body), a = stage.anchor || 'foot';
  let target;
  if (a === 'foot') target = map2(st.J.foot, .085);
  else if (a === 'ball') target = map2(st.J.foot, .02);
  else if (a === 'hand') target = map2(st.J.hand);
  else target = map2(st.J.hip);
  const from = a === 'hip' ? J.hip : a === 'hand' ? J.hand : a === 'ball' ? J.ball : J.foot;
  body.root.position.copy(target.sub(from));
  body.root.updateMatrixWorld(true);
  if (stage.hands === 'floor') {
    const J2 = joints(body), piv = J2.ball, h = st.key === 'plank' ? wp(body.B.lowerarm_l).add(wp(body.B.lowerarm_r)).multiplyScalar(.5) : J2.hand;
    const ty = st.key === 'plank' ? .06 : .04, dY = h.y - piv.y, dZ = h.z - piv.z, r = Math.hypot(dY, dZ);
    const want = Math.asin(Math.max(-1, Math.min(1, (ty - piv.y) / r))), cur = Math.atan2(dY, Math.abs(dZ));
    const ang = (want - cur) * (dZ > 0 ? -1 : 1);
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), ang);
    body.root.quaternion.premultiply(q);
    body.root.position.sub(piv).applyQuaternion(q).add(piv);
    body.root.updateMatrixWorld(true);
  }
}

/* ---------- scene ---------- */
function build(w, gltf, P, live) {
  const id = w.dataset.ex, key = (window.MOTION.MAP[id] || 'curl'), stage = STAGE[key] || { anchor: 'foot' };
  const dark = document.documentElement.dataset.mode !== 'light';
  const cv = document.createElement('canvas'); cv.className = 'm3d';
  const R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R3.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
  R3.outputColorSpace = THREE.SRGBColorSpace; R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.25, 0.05, 50);
  sc.add(new THREE.HemisphereLight(0xe8eeff, dark ? 0x2a2420 : 0x8a8070, 1.25));
  const dl = new THREE.DirectionalLight(0xfff6ee, 2.4); dl.position.set(2.5, 5, 3); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
  Object.assign(dl.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -1.5, near: .5, far: 15 }); dl.shadow.bias = -0.0005; sc.add(dl);
  const rim = new THREE.DirectionalLight(0xff8a5c, 1.1); rim.position.set(-3, .8, -3); sc.add(rim);
  const fill = new THREE.DirectionalLight(0x9fb4ff, .6); fill.position.set(-2, 1, 3); sc.add(fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.MeshStandardMaterial({ color: dark ? 0x202226 : 0xe6e6ea, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);

  const body = setup(gltf); sc.add(body.root);
  const tint = paint(body, (w.dataset.g || '') + '.' + (w.dataset.z || ''), dark);
  let dy = 0;
  const pose = t => { const st = window.MOTION.pose(id, t); place(body, st, stage); if (dy) { body.root.position.y += dy; body.root.updateMatrixWorld(true); } return st; };
  { // keep feet above the floor; hanging moves get clearance under the feet
    let lo = 9; for (let i = 0; i < 12; i++) { pose(i / 12); const J = joints(body); lo = Math.min(lo, J.foot.y - .085, J.ball.y - .02); }
    if (stage.anchor === 'hand') dy = .38 - lo; else if (lo < 0) dy = -lo; }

  // sample the cycle: framing and equipment are derived from where the body actually goes
  const samp = [0, .14, .28, .5, .7, .9].map(t => { const st = pose(t); return { t, st, J: joints(body) }; });
  const S0 = samp[0].J, Sc = samp[2].J;
  const benchM = new THREE.MeshStandardMaterial({ color: dark ? 0x3b3e47 : 0x8d9099, roughness: .7 });
  const padM = new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: .95 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xa6acb6, roughness: .28, metalness: .85 });
  const plateM = new THREE.MeshStandardMaterial({ color: 0x24262c, roughness: .55, metalness: .3 });
  const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; sc.add(o); return o; };
  const boxM = (sx, sy, sz, x, y, z, mat = benchM) => add(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z);
  const legs = (x, z, top) => boxM(.06, top, .06, x, top / 2, z, steel);
  const eq = stage.eq; let sled = null;
  if (eq === 'bench' || eq === 'prone') {
    const top = S0.hip.y - .12, zc = (S0.hip.z + S0.sh.z) / 2; boxM(.34, .09, 1.25, 0, top - .045, zc, padM);
    legs(0, zc - .45, top - .09); legs(0, zc + .45, top - .09);
  }
  if (eq === 'incline') {
    const a = S0.hip, b = S0.sh, v = b.clone().sub(a), L = v.length(); v.normalize();
    const n = new THREE.Vector3(0, -v.z, v.y); if (n.y > 0) n.negate();
    const back = boxM(.34, .09, L + .5, 0, 0, 0, padM); back.position.copy(a).addScaledVector(v, L / 2 + .08).addScaledVector(n, .13); back.lookAt(back.position.clone().add(v));
    boxM(.34, .09, .42, 0, a.y - .15, a.z - .12, padM); legs(0, a.z - .1, a.y - .19); legs(0, back.position.z + v.z * .3, back.position.y + v.y * .3 - .05);
  }
  if (eq === 'seat' || eq === 'press' || eq === 'seatrow') {
    const top = S0.hip.y - .11; boxM(.4, .08, .45, 0, top - .04, S0.hip.z + .02, padM); legs(0, S0.hip.z, top - .08);
    if (eq === 'press') { const bk = boxM(.42, .08, .75, 0, 0, 0, padM); const a = S0.hip, b = S0.sh, v = b.clone().sub(a).normalize(); bk.position.copy(a).addScaledVector(v, .35).add(new THREE.Vector3(0, -.06, -.1)); bk.lookAt(bk.position.clone().add(v)); }
    if (eq === 'press') { sled = boxM(.62, .5, .04, 0, 0, 0, steel); }
    if (eq === 'seatrow') boxM(.5, .3, .06, 0, S0.foot.y, S0.foot.z + .12, steel);
  }
  if (eq === 'thrust') { const top = S0.sh.y - .11; boxM(.9, top, .4, 0, top / 2, S0.sh.z + .2, padM); }
  if (eq === 'step') boxM(.7, .12, .4, 0, .06, S0.ball.z - .12, benchM);
  if (eq === 'mat') boxM(.7, .015, 2, 0, .008, (S0.foot.z + S0.head.z) / 2, new THREE.MeshStandardMaterial({ color: 0x2f5b4a, roughness: .9 }));
  if (eq === 'bar') { const y = Math.max(...samp.map(s => s.J.hand.y)) + .03; const b = add(new THREE.CylinderGeometry(.018, .018, 1.6, 12), steel, 0, y, S0.hand.z); b.rotation.z = Math.PI / 2; [-.75, .75].forEach(x => boxM(.06, y + .05, .06, x, (y + .05) / 2, S0.hand.z, steel)); }
  if (eq === 'dip') { const y = S0.hand.y - .02; [S0.handL.x, S0.handR.x].forEach(x => { const b = add(new THREE.CylinderGeometry(.02, .02, 1, 12), steel, x + Math.sign(x) * .02, y, S0.hand.z); b.rotation.x = Math.PI / 2; legs(x, S0.hand.z - .4, y); legs(x, S0.hand.z + .4, y); }); }
  let cable = null, pulley = null;
  if (eq === 'cableHi') { pulley = new THREE.Vector3(0, Math.max(S0.head.y, 1.9) + .25, S0.sh.z + .45); boxM(.12, pulley.y + .1, .12, 0, (pulley.y + .1) / 2, pulley.z + .08, benchM); cable = add(new THREE.CylinderGeometry(.006, .006, 1, 6), steel, 0, 0, 0); }
  let barbell = null, dbs = null;
  if (P.bar) { barbell = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, 2, 12), steel); sh.rotation.z = Math.PI / 2; barbell.add(sh); [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .05, 36), plateM); p.rotation.z = Math.PI / 2; p.position.x = s * .78; p.castShadow = true; barbell.add(p); }); sc.add(barbell); }
  if (P.db) { dbs = [0, 1].map(() => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .2, 10), steel); h.rotation.z = Math.PI / 2; g.add(h); [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .05, 20), plateM); p.rotation.z = Math.PI / 2; p.position.x = s * .1; p.castShadow = true; g.add(p); }); sc.add(g); return g; }); }

  // framing
  const pts = []; samp.forEach(s => ['hip', 'foot', 'hand', 'sh', 'head', 'knee'].forEach(k => pts.push(s.J[k])));
  const bb = new THREE.Box3().setFromPoints(pts); bb.max.y += .18; bb.min.y = Math.min(bb.min.y, 0);
  const look = bb.getCenter(new THREE.Vector3()); const size = bb.getSize(new THREE.Vector3());
  const span = Math.max(size.y, size.z / 1.25, .9) + .35, dist = span / (2 * Math.tan(15 * R)) * .95;
  let yaw = .75, pitch = .16, drag = null, auto = true;
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .01; pitch = Math.max(-.05, Math.min(1.1, drag[3] + (e.clientY - drag[1]) * .006)); });
  cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);

  const svg = w.querySelector('svg'); if (svg) svg.style.display = 'none'; w.insertBefore(cv, svg || w.firstChild);
  let W0 = 0;
  const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const render = t => {
    if (!cv.isConnected) { R3.dispose(); return; }
    const cw = cv.clientWidth; if (cw && cw !== W0) { W0 = cw; R3.setSize(cw, cw / 1.25, false); }
    const st = pose(t), J = joints(body);
    tint(st.ph.eff);
    if (barbell) { barbell.position.copy(J.hand); if (key === 'squat') barbell.position.copy(barOnBack(body.B, body.qT)); if (key === 'thrust') barbell.position.copy(J.hip).add(new THREE.Vector3(0, .16, .06)); }
    if (sled) { sled.position.copy(J.ball).add(tmp.subVectors(J.ball, J.hip).normalize().multiplyScalar(.04)); sled.lookAt(J.hip); }
    if (dbs) { dbs[0].position.copy(J.handL); dbs[1].position.copy(J.handR); }
    if (cable) { const v = tmp.subVectors(J.hand, pulley), L = v.length(); cable.position.copy(pulley).addScaledVector(v, .5); cable.scale.set(1, L, 1); cable.quaternion.setFromUnitVectors(up, v.normalize()); }
    if (auto) yaw = .75 + Math.sin(performance.now() / 4200) * .35;
    cam.position.set(look.x + Math.cos(yaw) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.sin(yaw) * Math.cos(pitch) * dist); cam.lookAt(look);
    R3.render(sc, cam);
  };
  w._r3 = t => { try { render(t); } catch (e) { console.error(e); delete w._r3; cv.remove(); if (svg) svg.style.display = ''; } }; w._r3(.3);
  return render;
}

const H3 = window.HUMAN3D = {
  _dbgPose(id, t) { return loadModel().then(g => { const body = setup(g); const st = window.MOTION.pose(id, t); place(body, st, STAGE[st.key] || {}); const J = joints(body); return { root: body.root.position.toArray(), J: Object.fromEntries(Object.entries(J).map(([k, v]) => [k, v.toArray().map(x => +x.toFixed(2))])), rootQ: body.root.quaternion.toArray(), rootRest: [...body.rest].find(([b]) => b.name === 'root')[1].toArray() }; }); },
  mount(root = document, live) {
    const ws = [...root.querySelectorAll('.mwrap[data-ex]')].filter(w => !w._r3 && !w._h3);
    if (!ws.length) return;
    ws.forEach(w => w._h3 = 1);
    const fallback = w => { try { delete w._r3; const c = w.querySelector('canvas.m3d'); if (c) c.remove(); const s = w.querySelector('svg'); if (s) s.style.display = ''; } catch (e) { } };
    loadModel().then(g => ws.forEach(w => { try { if (w.isConnected) build(w, g, window.MOTION.pose(w.dataset.ex, 0), live); } catch (e) { console.error(e); fallback(w); } }))
      .catch(e => { console.error('model', e); ws.forEach(fallback); if (window.MOTION.mount3d) window.MOTION.mount3d(root); });
  },
  _build: build, _load: loadModel, _dbg: { regionW, REG, bindPos }
};

window.H3_PENDING = false;
(window.H3_QUEUE || []).forEach(r => H3.mount(r)); window.H3_QUEUE = [];
