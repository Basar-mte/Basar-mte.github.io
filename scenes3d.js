/* 3D scenes for the project cards, the opening tiles, the robot loop and the hospital floor.
   One hidden WebGL renderer draws every scene, and each result is copied into that card's canvas.
   The motion comes from the simulations in app.js. If WebGL is missing, the flat drawings are used. */
window.Scenes3D = function (W, H2) {
const T = window.THREE; if (!T) return null;
const RW = 1600, RH = 1000;
let R;
try {
  R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { return null; }
R.setPixelRatio(1); R.setSize(RW, RH, false); R.setClearColor(0, 0); R.autoClear = false; R.setScissorTest(true);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .82;

const TAU = Math.PI * 2, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const V3 = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- studio light used for reflections ---------- */
const env = (() => {
  const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1);
  const add = (x, y, z, a, b, c, col, k) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.scale.set(a, b, c); s.add(m); };
  add(0, 0, 0, 20, 12, 20, '#8a8480', .22); add(0, 5.6, 0, 7, .1, 7, '#ffffff', 3.4); add(-9, 2, 2, .1, 5, 8, '#ffffff', 2); add(9, 1, -3, .1, 6, 4, '#ffe3dd', 1.5); add(0, 2, 9, 9, 3, .1, '#ffffff', .8);
  const p = new T.PMREMGenerator(R), t = p.fromScene(s, .03).texture; p.dispose(); return t;
})();

/* ---------- materials ---------- */
const mats = {};
const M = (color, rough = .5, metal = 0, x = {}) => { const k = color + rough + metal + JSON.stringify(x); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: .9, ...x })); };
const C = { white: () => M('#eceae6', .38), black: () => M('#18181a', .42), carbon: () => M('#1d1d20', .34, .25), red: () => M('#a3182f', .36), alu: () => M('#c2c4c7', .3, .9), steel: () => M('#8f9296', .26, .95), rubber: () => M('#101011', .85), glass: () => M('#a9c4cf', .08, .1, { transparent: true, opacity: .35 }) };
const tex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 8; return t; };
const speckle = (g, w, h, n, a, dark) => { const r = rng(9); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${r() * a})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } };
const tileTex = (base, line, rx, ry) => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, .05, true); speckle(g, w, h, 1400, .08); g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, rx, ry);

/* ---------- small geometry helpers ---------- */
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; return o; };
const geo = {}, G = (k, f) => geo[k] || (geo[k] = f());
const box = (a, b, c, m, x, y, z) => mesh(G(`b${a},${b},${c}`, () => new T.BoxGeometry(a, b, c)), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z, n = 28) => mesh(G(`c${r1},${r2},${h},${n}`, () => new T.CylinderGeometry(r1, r2, h, n)), m, x, y, z);
const ball = (r, m, x, y, z) => mesh(G('s' + r, () => new T.SphereGeometry(r, 28, 20)), m, x, y, z);
const caps = (r, l, m, x, y, z) => mesh(G(`k${r},${l}`, () => new T.CapsuleGeometry(r, l, 6, 16)), m, x, y, z);
const rbox = (a, b, c, r, m, x, y, z) => mesh(G(`r${a},${b},${c},${r}`, () => { const s = new T.Shape(), w = a / 2 - r, d = c / 2 - r; s.absarc(w, d, r, 0, PI / 2); s.absarc(-w, d, r, PI / 2, PI); s.absarc(-w, -d, r, PI, PI * 1.5); s.absarc(w, -d, r, PI * 1.5, TAU); const e = Math.min(r * .4, .03, b * .2), g = new T.ExtrudeGeometry(s, { depth: b - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, e - b / 2); g.rotateX(-PI / 2); return g; }), m, x, y, z);
const grp = (...k) => { const g = new T.Group(); k.forEach(o => o && g.add(o)); return g; };
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
/* stretch a unit cylinder between two points */
const rod = (r, m) => { const o = cyl(r, r, 1, m); o.userData.set = (a, b) => { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = d.length() || 1e-4; o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return o; }; return o; };

const stage = (o = {}) => {
  const s = new T.Scene(); s.environment = env;
  if (o.bg !== null) { s.background = new T.Color(o.bg || '#161417'); s.fog = new T.Fog(o.bg || '#161417', o.fog || 26, (o.fog || 26) * 2.4); }
  const k = new T.DirectionalLight(o.sun || '#fff3ea', o.key || 2.1), e = o.ext || 8; k.position.set(...(o.from || [5, 9, 6])); k.castShadow = true; k.shadow.mapSize.set(o.map || 1024, o.map || 1024);
  Object.assign(k.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: .5, far: 60 }); k.shadow.bias = -.0004; k.shadow.normalBias = .03; k.shadow.radius = 4; s.add(k, k.target);
  const f = new T.DirectionalLight('#f1d9d6', .3); f.position.set(-6, 3, -7); s.add(f);
  s.add(new T.HemisphereLight('#fdf4ef', '#3a2c2e', o.hemi || .38));
  return s;
};
const floor = (s, sz, m, y = 0) => { const o = mesh(new T.PlaneGeometry(sz, sz), m, 0, y, 0, false); o.rotation.x = -PI / 2; s.add(o); return o; };
const labFloor = (s, sz = 60) => floor(s, sz, new T.MeshStandardMaterial({ map: tileTex('#3a363a', '#29262a', sz / 2, sz / 2), roughness: .78, metalness: 0 }));

/* ---------- people ---------- */
const SKIN = ['#8d5a3c', '#a06a48', '#7a4b32', '#b27a56'];
const person = (o = {}) => {
  const g = new T.Group(), top = M(o.top || '#5c6f86', .85), leg = M(o.leg || '#2c2f38', .85), sk = M(SKIN[(o.i || 0) % 4], .6), hair = M('#17120f', .8), shoe = C.black();
  const hips = grp(); hips.position.y = .93; g.add(hips);
  const torso = caps(.155, .34, top, 0, .3, 0); torso.scale.set(.82, 1, 1.2); hips.add(torso);
  const pel = caps(.13, .06, leg, 0, .02, 0); pel.scale.set(.85, 1, 1.15); hips.add(pel);
  if (o.coat) { const c = cyl(.17, .24, .62, top, 0, .02, 0); c.scale.x = .85; hips.add(c); }
  hips.add(cyl(.05, .06, .1, sk, 0, .58, 0));
  const head = grp(ball(.112, sk, .01, 0, 0)); head.children[0].scale.set(1, 1.22, .92); const hr = ball(.118, hair, -.015, .035, 0); hr.scale.set(1, 1.1, .96); head.add(hr); if (o.scarf) { const sc = ball(.135, M(o.scarf, .9), -.03, -.01, 0); sc.scale.set(.95, 1.25, 1); head.add(sc); } head.add(ball(.016, sk, .118, -.01, 0)); head.position.y = .74; hips.add(head);
  const L = [];
  for (const sd of [1, -1]) {
    const th = grp(caps(.073, .3, leg, 0, -.21, 0)); th.position.set(0, 0, sd * .092); const kn = grp(caps(.055, .3, leg, 0, -.21, 0)); kn.position.y = -.43; const ft = rbox(.25, .08, .095, .035, shoe, .055, -.44, 0); kn.add(ft); th.add(kn); hips.add(th);
    const ua = grp(caps(.045, .2, top, 0, -.14, 0)); ua.position.set(0, .47, sd * .225); const fa = grp(caps(.036, .18, o.coat ? top : sk, 0, -.12, 0), ball(.045, sk, 0, -.27, 0)); fa.position.y = -.28; ua.add(fa); hips.add(ua);
    L.push({ th, kn, ua, fa });
  }
  g.userData.walk = (p, k = 1) => { L.forEach((l, i) => { const q = p + i * PI, s = Math.sin(q); l.th.rotation.z = .46 * s * k; l.kn.rotation.z = -(.12 + .85 * Math.max(0, Math.cos(q))) * k; l.ua.rotation.z = -.42 * s * k; l.fa.rotation.z = .35 * k + .1; }); hips.position.y = .93 - .025 * k * Math.abs(Math.sin(p)); };
  g.userData.kneel = () => { L.forEach(l => { l.th.rotation.z = 1.35; l.kn.rotation.z = -2.7; l.ua.rotation.z = .5; l.fa.rotation.z = .6; }); hips.position.y = .32; };
  g.userData.sit = () => { L.forEach(l => { l.th.rotation.z = 1.5; l.kn.rotation.z = -1.4; l.ua.rotation.z = .4; l.fa.rotation.z = .9; }); hips.position.y = .56; };
  g.userData.L = L; g.userData.head = head; g.userData.hips = hips;
  g.userData.walk(0, 0); return g;
};
const wheelchair = i => {
  const g = grp(), w = C.steel(); const p = person({ i, top: '#7c8a8f', leg: '#5c666b' }); p.userData.sit(); g.add(p);
  g.add(box(.44, .06, .44, C.black(), .06, .46, 0), box(.05, .5, .44, C.black(), -.2, .72, 0));
  for (const s of [1, -1]) { const t = mesh(G('whl', () => new T.TorusGeometry(.29, .022, 8, 30)), C.rubber(), -.03, .3, s * .27); g.add(t); for (let k = 0; k < 4; k++) { const r = box(.56, .012, .012, w, -.03, .3, s * .27); r.rotation.z = k * PI / 4; g.add(r); } const f = mesh(G('whs', () => new T.TorusGeometry(.07, .02, 8, 16)), C.rubber(), .4, .08, s * .2); g.add(f); g.add(box(.5, .03, .03, w, .1, .62, s * .25)); }
  g.userData.walk = () => {}; return g;
};

/* ---------- robots and machines ---------- */
const serviceRobot = () => {
  const g = grp(), wh = [], blk = C.black();
  g.add(rbox(1.16, .2, .66, .1, C.carbon(), 0, .27, 0), rbox(.98, .62, .6, .1, C.white(), -.06, .69, 0), rbox(1, .1, .62, .1, C.red(), -.06, .5, 0));
  for (const y of [.62, .84]) { g.add(box(.012, .16, .44, M('#cfcac4', .4), .432, y, 0), box(.02, .02, .14, C.steel(), .445, y + .04, 0)); }
  g.add(rbox(.9, .05, .54, .08, blk, -.06, 1.03, 0));
  const tray = grp(cyl(.07, .07, .16, M('#e8ddd0', .5), -.25, 1.14, .1), cyl(.05, .05, .2, C.glass(), -.05, 1.16, -.08), box(.24, .1, .18, M('#f4f2ee', .6), -.32, 1.11, -.12)); g.add(tray);
  const lid = grp(cyl(.1, .11, .06, blk, 0, 0, 0), cyl(.085, .085, .07, C.glass(), 0, .06, 0), cyl(.09, .09, .03, blk, 0, .11, 0)); lid.position.set(.28, 1.08, 0); g.add(lid);
  g.add(box(.02, .07, .36, M('#ffffff', .4, 0, { emissive: '#ffffff', emissiveIntensity: 1.6 }), .585, .3, 0));
  for (const [x, z] of [[.36, .34], [.36, -.34], [-.38, .34], [-.38, -.34]]) { const s = grp(); s.position.set(x, .17, z); const w = grp(); const t = cyl(.17, .17, .1, C.rubber()); t.rotation.x = PI / 2; const hub = cyl(.09, .09, .11, C.alu()); hub.rotation.x = PI / 2; w.add(t, hub); for (let k = 0; k < 3; k++) { const b = box(.2, .03, .115, C.black()); b.rotation.z = k * PI / 3; w.add(b); } s.add(w); g.add(s); wh.push({ s, w, f: x > 0 }); }
  g.userData = { roll: d => wh.forEach(q => q.w.rotation.z -= d / .17), steer: a => wh.forEach(q => { if (q.f) q.s.rotation.y = -a; }), lid };
  return g;
};
const blade = (r, m) => G('bl' + r, () => { const s = new T.Shape(); s.moveTo(0, -.02 * r); s.quadraticCurveTo(r * .4, -.13 * r, r, -.035 * r); s.quadraticCurveTo(r * 1.02, 0, r, .03 * r); s.quadraticCurveTo(r * .5, .06 * r, 0, .03 * r); const g = new T.ExtrudeGeometry(s, { depth: .012 * r, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-PI / 2 + .12); return g; });
const prop = (r, m, dir, blur) => { const g = grp(mesh(blade(r), m), mesh(blade(r), m)); g.children[1].rotation.y = PI; g.add(cyl(r * .07, r * .07, r * .06, C.black())); const d = mesh(G('dsk' + r, () => new T.CircleGeometry(r, 40)), new T.MeshBasicMaterial({ color: blur || '#ffffff', transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false }), 0, .01, 0, false); d.rotation.x = -PI / 2; g.add(d); g.userData.dir = dir; return g; };
const nanoQuad = (col) => {
  const g = grp(), ps = []; g.add(rbox(.34, .03, .34, .05, M('#20352c', .5), 0, 0, 0), rbox(.3, .09, .2, .02, M('#c9ccd0', .35, .3), 0, .075, 0), box(.12, .02, .2, C.red(), .03, .125, 0), rbox(.1, .04, .1, .02, C.black(), 0, -.04, 0), box(.06, .02, .06, C.steel(), .1, .025, .1));
  for (const [i, [a, b]] of [[1, 1], [1, -1], [-1, 1], [-1, -1]].entries()) { const x = a * .42, z = b * .42, ar = box(.46, .035, .05, i < 2 ? C.red() : C.carbon(), x * .62, 0, z * .62); ar.rotation.y = -Math.atan2(b, a); g.add(ar, cyl(.042, .042, .15, C.alu(), x, .02, z), cyl(.05, .035, .05, C.black(), x, -.06, z)); const p = prop(.29, M('#e9e6e2', .35, 0, { transparent: true, opacity: .85 }), i % 3 ? 1 : -1); p.position.set(x, .11, z); g.add(p); ps.push(p); }
  g.userData.spin = t => ps.forEach(p => p.rotation.y = p.userData.dir * t * 31); return g;
};
const agriDrone = () => {
  const g = grp(), ps = [], blk = C.carbon();
  for (const y of [0, .1]) g.add(rbox(.42, .02, .42, .08, blk, 0, y, 0));
  g.add(rbox(.2, .07, .13, .02, M('#26262a', .4), 0, .15, 0), rbox(.32, .09, .12, .02, M('#3a2a20', .6), 0, .05, 0), box(.16, .06, .1, M('#c49a3a', .5), .16, -.09, 0));
  g.add(cyl(.012, .012, .42, C.black(), -.12, .33, .06), cyl(.085, .1, .045, C.black(), -.12, .55, .06), cyl(.008, .008, .3, C.black(), .12, .26, -.1));
  const tk = cyl(.12, .12, .34, M('#7fc4c0', .12, 0, { transparent: true, opacity: .6 }), 0, -.24, 0); g.add(tk, cyl(.115, .115, .2, M('#4fa09b', .2, 0, { transparent: true, opacity: .75 }), 0, -.31, 0), cyl(.05, .05, .05, C.white(), 0, -.05, .0));
  for (const [i, [a, b]] of [[1, 1], [1, -1], [-1, 1], [-1, -1]].entries()) { const x = a * .56, z = b * .56, ar = box(.66, .045, .06, i < 2 ? C.red() : blk, x * .58, .05, z * .58); ar.rotation.y = -Math.atan2(b, a); g.add(ar, cyl(.07, .07, .09, C.alu(), x, .12, z), cyl(.072, .072, .02, C.black(), x, .17, z)); const p = prop(.36, C.white(), i % 3 ? 1 : -1); p.position.set(x, .2, z); g.add(p); ps.push(p); }
  for (const s of [1, -1]) { for (const x of [.13, -.13]) { const l = cyl(.018, .018, .5, blk, x, -.24, s * .27); l.rotation.x = -s * .28; g.add(l); } const k = cyl(.022, .022, .72, C.black(), 0, -.47, s * .34); k.rotation.z = PI / 2; g.add(k); }
  const cam = grp(box(.08, .07, .08, C.black()), cyl(.025, .025, .03, C.glass(), 0, -.045, 0)); cam.position.set(.24, -.15, 0); g.add(cam);
  g.userData.spin = t => ps.forEach(p => p.rotation.y = p.userData.dir * t * 27); return g;
};
/* six-axis collaborative arm; set(x, y, z) points the gripper straight down at a world point */
const cobot = (L1 = 1.15, L2 = 1.05) => {
  const g = grp(), W1 = C.white(), J = M('#a4a7ab', .35, .5), K = C.red();
  const joint = (r, h) => { const o = grp(cyl(r, r, h, J), cyl(r * .92, r * .92, h + .03, K)); o.rotation.x = PI / 2; return o; };
  g.add(cyl(.22, .26, .08, C.black(), 0, .04, 0), cyl(.17, .19, .2, W1, 0, .18, 0)); const b = grp(); b.position.y = .28; g.add(b); b.add(cyl(.165, .165, .22, W1, 0, .05, 0), joint(.15, .36));
  b.children[1].position.set(0, .14, 0); const sh = grp(); sh.position.y = .14; b.add(sh); const u = caps(.098, L1 - .16, W1, 0, L1 / 2, .16); sh.add(u); const el = grp(); el.position.y = L1; sh.add(el); const ej = joint(.115, .34); ej.position.z = .05; el.add(ej); el.add(caps(.078, L2 - .14, W1, 0, L2 / 2, -.05));
  const wr = grp(); wr.position.y = L2; el.add(wr); const wj = joint(.082, .22); wr.add(wj); const tool = grp(cyl(.07, .07, .16, W1, 0, -.1, 0), cyl(.075, .075, .03, K, 0, -.2, 0), box(.13, .1, .24, C.black(), 0, -.27, 0)); wr.add(tool);
  const f1 = box(.05, .17, .03, C.alu(), 0, -.4, .06), f2 = box(.05, .17, .03, C.alu(), 0, -.4, -.06); tool.add(f1, f2);
  const cur = { x: .9, y: .8, z: 0 }, TL = .48;
  g.userData = { tl: TL, tool, set(x, y, z, grip, k = 1) {
    cur.x = lerp(cur.x, x, k); cur.y = lerp(cur.y, y, k); cur.z = lerp(cur.z, z, k);
    const r = Math.hypot(cur.x, cur.z), h = cur.y + TL - .42, d = clamp(Math.hypot(r, h), .2, L1 + L2 - .01), a = Math.atan2(h, r), c = Math.acos(clamp((d * d + L1 * L1 - L2 * L2) / (2 * d * L1), -1, 1)), e = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    b.rotation.y = -Math.atan2(cur.z, cur.x); const s1 = a + c; sh.rotation.z = s1 - PI / 2; el.rotation.z = -(PI - e); wr.rotation.z = -(sh.rotation.z + el.rotation.z); f1.position.z = .025 + grip * .08; f2.position.z = -f1.position.z; } };
  return g;
};
/* CapLeg from its CAD parts (models/capleg.js). Bodies and joint axes follow the MuJoCo model. */
const legMat = { accent_red: () => M('#c3212c', .34), graphite: () => M('#2a2a2d', .5, .1), smoke_clear: () => new T.MeshPhysicalMaterial({ color: '#b9bec6', roughness: .12, transparent: true, opacity: .38, side: T.DoubleSide, depthWrite: false }), aluminium: () => M('#c5c8cc', .3, .85), steel: () => M('#9a9da1', .25, .95), actuator_black: () => M('#141416', .38, .3), tpu_black: () => M('#121212', .9), cable_white: () => M('#ecebe4', .7), pcb_green: () => M('#1a4a30', .5) };
let legGeo = null;
const legParts = () => {
  if (legGeo) return legGeo; const D = window.CAPLEG; if (!D) return null;
  const un = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  return legGeo = D.map(q => { const p = new Uint16Array(un(q.p)), n = new Int8Array(un(q.n)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = q.lo[i % 3] + p[i] * q.s; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(un(q.i)), 1)); return { b: q.b, m: q.m, g }; });
};
const capleg = () => {
  const parts = legParts(); if (!parts) return null;
  const root = grp(), hip = grp(), knee = at(grp(), 0, 0, -.43), ank = at(grp(), 0, 0, -.303), tal = at(grp(), 0, 0, -.117), foot = at(grp(), 0, 0, -.044), toe = at(grp(), .12, 0, -.0345);
  const map = { capleg_thigh: hip, capleg_shank_knee: knee, capleg_shank_pylon: knee, capleg_ankle_module: ank, capleg_talus: tal, capleg_foot: foot, capleg_toe: toe };
  parts.forEach(p => { const m = mesh(p.g, legMat[p.m] ? (mats['L' + p.m] || (mats['L' + p.m] = legMat[p.m]())) : C.alu()); if (p.m === 'smoke_clear') m.castShadow = false; map[p.b].add(m); });
  foot.add(toe); tal.add(foot); ank.add(tal); knee.add(ank); hip.add(knee); const zup = grp(hip); zup.rotation.x = -PI / 2; root.add(zup);
  const d = PI / 180, pts = [[foot, V3(-.06, 0, -.052)], [foot, V3(.12, 0, -.052)], [toe, V3(.06, 0, -.018)]];
  root.userData = { set(th, kn, an, to) { hip.rotation.y = -th * d; knee.rotation.y = Math.max(kn, 0) * d; tal.rotation.y = -an * d; toe.rotation.y = -(to || 0) * d; }, low() { root.updateMatrixWorld(true); let m = 9; for (const [o, p] of pts) m = Math.min(m, p.clone().applyMatrix4(o.matrixWorld).y); return m - root.getWorldPosition(V3()).y; } };
  root.userData.j = { hip, knee, foot };
  return root;
};

/* ---------- hospital floor built from a simulation grid ---------- */
const bed = i => { const g = grp(), fr = C.steel(), ms = M('#e9ebe9', .8), bl = M(['#6f8fa0', '#8a3a48', '#6d8b78'][i % 3], .9); g.add(rbox(1.7, .14, .78, .06, ms, 0, .52, 0), rbox(1.02, .06, .82, .06, bl, .28, .61, 0), rbox(.34, .11, .56, .05, M('#ffffff', .8), -.62, .63, 0), box(1.74, .05, .8, fr, 0, .42, 0), box(.05, .5, .8, M('#d9d4cc', .5), -.88, .68, 0), box(.05, .34, .8, M('#d9d4cc', .5), .88, .56, 0)); for (const x of [-.75, .75]) for (const z of [-.32, .32]) g.add(cyl(.02, .02, .36, fr, x, .24, z), ball(.05, C.rubber(), x, .05, z)); if (i % 2) { const h = ball(.1, M(SKIN[i % 4], .6), -.58, .72, 0); g.add(h, rbox(.95, .16, .36, .08, bl, .1, .68, 0)); } return g; };
const rug = tex(128, 192, (g, w, h) => { g.fillStyle = '#7d1220'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b27a'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); g.beginPath(); g.moveTo(34, h - 32); g.lineTo(34, 80); g.quadraticCurveTo(w / 2, 14, w - 34, 80); g.lineTo(w - 34, h - 32); g.closePath(); g.stroke(); g.fillStyle = '#5a0a16'; g.fill(); });
const hospital = (s, gw, gh, wall, zone, wards) => {
  const X = v => v - gw / 2, Z = v => v - gh / 2, inWard = (x, y) => wards.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
  floor(s, 90, M('#0b0a0b', 1), -.06); const fl = mesh(new T.BoxGeometry(gw, .1, gh), new T.MeshStandardMaterial({ map: tileTex('#a9a59d', '#827d75', gw / 1.5, gh / 1.5), roughness: .28, metalness: 0 }), 0, -.05, 0, false); s.add(fl);
  const wm = M('#d8d3ca', .7), sk = M('#7a1226', .55), hh = 1.05;
  const seg = (x0, z0, x1, z1) => { const w = Math.max(.14, Math.abs(x1 - x0)), d = Math.max(.14, Math.abs(z1 - z0)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; s.add(mesh(new T.BoxGeometry(w, hh, d), wm, cx, hh / 2, cz), mesh(new T.BoxGeometry(w + .03, .13, d + .03), sk, cx, .065, cz, false), mesh(new T.BoxGeometry(w + .04, .05, d + .04), M('#cfc9c0', .5), cx, hh, cz, false)); };
  let k = 0;
  wards.forEach(([a, b, c, d]) => { const x0 = X(a), x1 = X(c + 1), z0 = Z(b), z1 = Z(d + 1), up = z0 + z1 < 0, cx = (x0 + x1) / 2; const w = mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), new T.MeshStandardMaterial({ map: tileTex('#8fa0a3', '#71827f', (x1 - x0) / 1.5, (z1 - z0) / 1.5), roughness: .35 }), cx, .012, (z0 + z1) / 2, false); w.rotation.x = -PI / 2; s.add(w);
    seg(x0, z0, x0, z1); seg(x1, z0, x1, z1); const f = up ? z1 : z0; seg(x0, f, cx - .7, f); seg(cx + .7, f, x1, f);
    const n = Math.floor((x1 - x0 - .4) / 1.35), rows = z1 - z0 > 4.6 ? 2 : 1; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const q = bed(k++); q.rotation.y = (up ? -1 : 1) * PI / 2 * (r ? -1 : 1); q.scale.setScalar(.92); q.position.set(x0 + .85 + i * (x1 - x0 - 1.7) / Math.max(1, n - 1), 0, rows === 1 ? (z0 + z1) / 2 + (up ? -.3 : .3) : r ? z0 + 1.15 : z1 - 1.25); if (rows === 2 && r === (up ? 0 : 1) && Math.abs(q.position.x - cx) < .9) continue; s.add(q); } });
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; if (!wall[i] || inWard(x, y)) continue; const L = x && wall[i - 1] && !inWard(x - 1, y), U = y && wall[i - gw] && !inWard(x, y - 1), cx = X(x + .5), cz = Z(y + .5), Rr = x < gw - 1 && wall[i + 1] && !inWard(x + 1, y), Dn = y < gh - 1 && wall[i + gw] && !inWard(x, y + 1); if (Rr) seg(cx, cz, cx + 1, cz); if (Dn) seg(cx, cz, cx, cz + 1); if (!L && !U && !Rr && !Dn) seg(cx - .4, cz, cx + .4, cz); }
  let a = 99, b = 99, c = -1, d = -1; for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (zone[y * gw + x] && !wall[y * gw + x]) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
  /* doors of the prayer room are zone cells on its wall line */
  const ix0 = X(a + 1), ix1 = X(c), carpet = mesh(new T.PlaneGeometry(ix1 - ix0 + .8, d - b + 1.8), new T.MeshStandardMaterial({ color: '#94805f', roughness: .95 }), (ix0 + ix1) / 2, .014, Z((b + d + 1) / 2), false); carpet.rotation.x = -PI / 2; s.add(carpet);
  const rm = new T.MeshStandardMaterial({ map: rug, roughness: .95 }), rgm = new T.PlaneGeometry(.78, 1.22), nx = Math.floor((ix1 - ix0) / 1.05), nz = Math.floor((d - b + 1) / 1.6); const im = new T.InstancedMesh(rgm, rm, nx * nz), mt = new T.Matrix4(), ry = new T.Matrix4().makeRotationX(-PI / 2); let n = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { mt.makeTranslation(ix0 + (i + .5) * (ix1 - ix0) / nx, .024, Z(b) + (j + .5) * (d - b + 1) / nz).multiply(ry); im.setMatrixAt(n++, mt); } im.receiveShadow = true; s.add(im);
  /* moving parts */
  const rob = serviceRobot(); s.add(rob); rob.scale.setScalar(1.15);
  const sw = mesh(new T.RingGeometry(.2, 2, 28, 1, -.45, .9), new T.MeshBasicMaterial({ color: '#d4213d', transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false }), 0, .05, 0, false); sw.rotation.x = -PI / 2; const swg = grp(sw); s.add(swg);
  const dots = new T.InstancedMesh(new T.CylinderGeometry(.09, .09, .02, 12), new T.MeshStandardMaterial({ color: '#b3203a', roughness: .4, emissive: '#b3203a', emissiveIntensity: .5 }), 160); dots.frustumCulled = false; s.add(dots);
  let ox = null, oy = 0, oh = 0;
  return { X, Z, rob, swg, sw, setRoute(path, i, x, y) { let n = 0, px = x, py = y, ac = .9; const m = new T.Matrix4(); for (let j = Math.max(0, i); j < path.length && n < 160; j++) { const dx = path[j][0] - px, dy = path[j][1] - py, L = Math.hypot(dx, dy); while (ac < L && n < 160) { m.makeTranslation(X(px + dx * ac / L), .035, Z(py + dy * ac / L)); dots.setMatrixAt(n++, m); ac += .55; } ac -= L; px = path[j][0]; py = path[j][1]; } dots.count = n; dots.instanceMatrix.needsUpdate = true; },
    move(x, y, h, block) { const d = ox == null ? 0 : Math.hypot(x - ox, y - oy), dh = Math.atan2(Math.sin(h - oh), Math.cos(h - oh)); if (d < 1) rob.userData.roll(d); rob.userData.steer(d > 1e-4 ? clamp(Math.atan(dh / d * .8), -.6, .6) : 0); ox = x; oy = y; oh = h; rob.position.set(X(x), 0, Z(y)); rob.rotation.y = -h; swg.position.copy(rob.position); swg.rotation.y = -h; sw.material.opacity = block ? .6 : .22; rob.userData.lid.rotation.y += .4; } };
};

/* ---------- renderer ---------- */
let quality = 1;
const views = new Set();
const paint = (c, w, h, v, s, dt) => {
  const cam = v.cam || (v.cam = new T.PerspectiveCamera(v.fov || 32, 1, .05, 200)), d = devicePixelRatio || 1, k = Math.min(Math.min(d, 1.75) * quality, RW / w, RH / h), pw = Math.max(2, Math.round(w * k)), ph = Math.max(2, Math.round(h * k));
  s.dy = s.dy || 0; s.dp = s.dp || 0; if (!s.held) { s.sway = (s.sway || 0) + dt; }
  const yaw = v.yaw + s.dy + (v.swing ?? .22) * Math.sin((s.sway || 0) * .25), pit = clamp(v.pit + s.dp, v.minPit ?? .06, 1.5), asp = w / h, dist = v.dist * Math.max(1, (v.asp || 1.6) / asp);
  cam.aspect = asp; cam.position.set(v.at.x + dist * Math.cos(pit) * Math.sin(yaw), v.at.y + dist * Math.sin(pit), v.at.z + dist * Math.cos(pit) * Math.cos(yaw)); cam.lookAt(v.at); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.setViewport(0, 0, pw, ph); R.setScissor(0, 0, pw, ph); R.clear(); R.render(v.scene, cam);
  c.drawImage(R.domElement, 0, RH - ph, pw, ph, v.dx || 0, v.dyy || 0, w, h);
  v.proj = p => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h, q.z]; };
};
const pill = (c, s, x, y, col, al) => { c.font = '600 12px Archivo,sans-serif'; const w = c.measureText(s).width + 14; const x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; c.fillStyle = 'rgba(11,11,12,.82)'; c.fillRect(x0, y, w, 21); if (col) { c.fillStyle = col; c.fillRect(x0, y, 3, 21); } c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(s, x0 + 8, y + 14.5); };
const RED = '#e8485f', WHT = '#ffffff', GRY = '#9b9599';
const inset = (c, x, y, w, h, title) => { c.fillStyle = 'rgba(11,11,12,.84)'; c.fillRect(x, y, w, h); c.fillStyle = '#fff'; c.font = '600 11px Archivo,sans-serif'; c.textAlign = 'left'; c.fillText(title, x + 8, y + 15); };
const curve = (c, pts, col, wd, dash) => { c.strokeStyle = col; c.lineWidth = wd; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]); };

/* ---------- scenes, one per project ---------- */
const B = {};
const gridScene = (s, big) => { const sc = stage({ ext: 17, from: [9, 17, 9], map: 2048, fog: 50, hemi: .32 }), h = hospital(sc, s.G, s.H, s.wall, s.zone, [[4, 0, 9, 2], [20, 0, 25, 2], [4, 12, 9, 14], [20, 12, 25, 14]]); sc.add(at(rbox(1.5, .9, .6, .1, M('#7a1226', .5)), h.X(1.4), .45, h.Z(4.8)), at(rbox(1.5, .9, .6, .1, C.white()), h.X(28.6), .45, h.Z(4.8))); return { sc, h }; };
const kneelers = (sc, h, L) => L.forEach(([x, y], i) => { const p = person({ i, top: ['#e9e6df', '#6d7f74', '#52607a'][i % 3], leg: '#d8d3c8' }); p.userData.kneel(); p.position.set(h.X(x), .03, h.Z(y)); p.rotation.y = PI / 2; sc.add(p); });
B.hospital = s => { const { sc, h } = gridScene(s); kneelers(sc, h, [[13.2, 6.3], [14.8, 6.3], [16.4, 8.4]]); const p = person({ i: 1, top: '#f1efe9', coat: 1 }); sc.add(p); const q = person({ i: 2, top: '#6d7f74', scarf: '#8a3a48' }); sc.add(at(q, h.X(2.2), 0, h.Z(10.2))); let ph = 0;
  return { scene: sc, at: V3(0, 0, .3), yaw: .35, pit: .82, dist: 26, fov: 36, asp: 2, up(t, dt) { h.move(s.x, s.y, s.h, s.blocked); h.setRoute(s.path, s.i, s.x, s.y); const v = Math.hypot(s.p.vx, s.p.vy); ph += v * dt * 4.2; p.position.set(h.X(s.p.x), 0, h.Z(s.p.y)); if (v > .05) p.rotation.y = -Math.atan2(s.p.vy, s.p.vx); p.userData.walk(ph, Math.min(1, v)); }, over(c, w) { pill(c, s.blocked ? 'Filter veto: robot waits' : 'Priced route', 10, 10, s.blocked ? RED : WHT); } }; };
B.attack = s => { const { sc, h } = gridScene(s); kneelers(sc, h, [[13.2, 6.3], [14.8, 6.3], [16.4, 8.4], [13.4, 8.6]]);
  const att = grp(rbox(.7, .5, .7, .08, C.black(), 0, .25, 0), cyl(.02, .02, 1.5, C.steel(), .2, 1.1, 0), ball(.09, M('#ff2f4d', .4, 0, { emissive: '#ff2f4d', emissiveIntensity: 2 }), .2, 1.9, 0)); sc.add(at(att, h.X(17.5), 0, h.Z(2)));
  const rings = [0, 1, 2].map(() => { const r = mesh(new T.TorusGeometry(1, .035, 8, 40), new T.MeshBasicMaterial({ color: '#ff3b55', transparent: true }), 0, 0, 0, false); sc.add(r); return r; });
  const shield = mesh(new T.SphereGeometry(1.35, 32, 20), new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .25, roughness: .1, depthWrite: false }), 0, .6, 0, false); sc.add(shield);
  return { scene: sc, at: V3(0, 0, .3), yaw: -.4, pit: .8, dist: 26, fov: 36, asp: 2, up(t) { h.move(s.x, s.y, s.h, s.mode === 1); h.setRoute(s.path, s.i, s.x, s.y); const a = V3(h.X(17.7), 1.9, h.Z(2)), b = V3(h.X(s.x), 1, h.Z(s.y)); rings.forEach((r, i) => { r.visible = s.mode === 1; const k = (t * .7 + i / 3) % 1; r.position.lerpVectors(a, b, k); r.lookAt(b); r.scale.setScalar(.2 + k * .7); r.material.opacity = 1 - k * .6; }); shield.visible = s.flag > 0; shield.position.set(b.x, .6, b.z); shield.scale.setScalar(1 + (1.2 - s.flag) * .3); }, over(c) { pill(c, ['Normal: culture-aware route', 'Attack: corrupted input', 'Mitigation: route restored'][s.mode], 10, 10, s.mode === 1 ? RED : WHT); } }; };

B.probe = s => { const sc = stage({ ext: 5, from: [3, 8, 4], fog: 14 }); floor(sc, 40, M('#242024', .9), -.02);
  const wood = tex(512, 512, (g, w, h) => { const r = rng(4); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const y = i * 64, x = ((i % 2) * 90 + j * 190) % 512; g.fillStyle = `hsl(${24 + r() * 8},${30 + r() * 12}%,${30 + r() * 12}%)`; g.fillRect(x, y, 512, 64); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(30,15,8,${r() * .3})`; g.beginPath(); const q = y + r() * 64; g.moveTo(x, q); g.bezierCurveTo(x + 60, q + r() * 6 - 3, x + 120, q + r() * 6 - 3, x + 190, q); g.stroke(); } g.strokeStyle = 'rgba(15,8,5,.7)'; g.strokeRect(x, y, 190, 64); } }, 2, 2);
  const fl = mesh(new T.BoxGeometry(6.4, .04, 3.8), new T.MeshStandardMaterial({ map: wood, roughness: .45 }), 0, -.02, 0); const bare = mesh(new T.BoxGeometry(1.75, .02, 3.8), M('#a9a5a0', .14), 0, .008, 0, false); sc.add(fl, bare);
  sc.add(at(rbox(.7, .7, .7, .05, M('#8a5a38', .8)), 2.6, .35, -1.45), at(rbox(.5, .45, .5, .05, M('#7a1226', .7)), -2.6, .22, -1.45));
  const q = nanoQuad(); q.scale.setScalar(1.15); sc.add(q); const cone = mesh(new T.ConeGeometry(.34, 1.15, 28, 1, true), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, false); sc.add(cone);
  const mk = (col, r) => { const o = mesh(new T.TorusGeometry(r, .022, 10, 40), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .8 }), 0, .04, 0, false); o.rotation.x = PI / 2; sc.add(o); return o; }, a = mk('#e2b07c', .15), b = mk('#ff3b55', .15);
  return { scene: sc, at: V3(0, .55, 0), yaw: .45, pit: .5, dist: 6.6, fov: 36, asp: 1.7, up(t) { const x = 2 * Math.sin(s.tt * .32), K = 1.24, lost = Math.abs(x) < .7; s.lost = lost; q.position.set(x * K, 1.2 + .03 * Math.sin(t * 2), 0); q.rotation.set(.03 * Math.sin(t * 3), -s.psi, -.05 * Math.cos(s.tt * .32)); q.userData.spin(t); cone.position.set(x * K, .6, 0); cone.material.color.set(lost ? '#ff3b55' : '#ffffff'); a.position.set(s.est.held[0] * K, .04, s.est.held[1] * K); b.position.set(s.est.car[0] * K, .04, s.est.car[1] * K); }, over(c, w, h) { pill(c, s.lost ? 'Optic flow lost: IMU only' : 'Optic flow tracking', 10, 10, s.lost ? RED : WHT); pill(c, `Held heading: ${(s.err.held * 100).toFixed(0)} cm drift`, 10, 35, '#e2b07c'); pill(c, `Turning: ${(s.err.car * 100).toFixed(0)} cm drift`, 10, 60, RED); } }; };

B.selfcal = s => { const sc = stage({ ext: 4, from: [3, 8, 4], fog: 13 }); labFloor(sc); const q = agriDroneLite(), gh = agriDroneLite(true); sc.add(q, gh); const load = grp(rbox(.34, .28, .34, .03, M('#8a5a38', .8), 0, -.72, 0), cyl(.006, .006, .4, C.white(), 0, -.4, 0)); q.add(load);
  const ring = mesh(new T.TorusGeometry(.95, .015, 10, 70), new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .7 }), 0, 1.75, 0, false); ring.rotation.x = PI / 2; sc.add(ring);
  const fan = grp(cyl(.03, .05, 1.4, C.steel(), 0, .7, 0), cyl(.25, .28, .05, C.black(), 0, .02, 0)); const hd = grp(mesh(new T.TorusGeometry(.42, .025, 8, 40), C.steel())); const fp = prop(.38, C.red(), 1); fp.rotation.x = PI / 2; hd.add(fp); hd.position.y = 1.7; hd.rotation.y = PI / 2; fan.add(hd); sc.add(at(fan, -2.3, 0, 0));
  return { scene: sc, at: V3(.35, 1.35, 0), yaw: .5, pit: .24, dist: 6.4, fov: 34, asp: 1.7, up(t) { const cl = v => clamp(v, -.6, .5); q.position.set(clamp(s.x, -1, 1) * 1.6, 1.75 + cl(s.z) * 3.2, 0); q.rotation.z = clamp(-s.vx * .3, -.4, .4); gh.position.set(0, 1.75 + clamp(s.b.z, -.44, .4) * 3.2, 0); gh.visible = s.t > 3; load.visible = s.t >= 2.5; q.userData.spin(t); gh.userData.spin(t); const wind = s.t > 6 && s.t < 7.6; fp.rotation.z = t * (wind ? 30 : 1.5); s.wind = wind; }, over(c, w, h) { const m = s.t < 2.5 ? 'Hovering on the goal ring' : s.t < 3.6 ? 'Payload picked up' : s.wind ? 'Gust' : 'Recovered'; pill(c, s.t - s.det < 1 ? 'Change detected: re-learning' : m, 10, 10, s.t - s.det < 1 || s.t > 2.5 && s.t < 3.6 ? RED : WHT); const iw = Math.min(210, w * .4), ih = 84, x = w - iw - 10, y = 10; inset(c, x, y, iw, ih, 'Altitude error'); const Y = v => y + 26 + clamp(-v, -.08, .52) / .6 * (ih - 34) + 4, X = q => x + 6 + q / 10 * (iw - 12); curve(c, s.hist.map(q => [X(q[0]), Y(q[5])]), GRY, 1.4, [3, 3]); curve(c, s.hist.map(q => [X(q[0]), Y(q[1])]), RED, 2); c.fillStyle = '#c8c3c5'; c.font = '10.5px Archivo,sans-serif'; c.textAlign = 'right'; w > 420 && c.fillText('dashed: no detector', x + iw - 8, y + 15); } }; };
const agriDroneLite = ghost => { const g = grp(), ps = [], gm = ghost && new T.MeshBasicMaterial({ color: '#cfc9cc', transparent: true, opacity: .16, depthWrite: false }); const q = nanoQuad(); q.scale.setScalar(1.7); g.add(q); if (ghost) q.traverse(o => { if (o.isMesh) { o.material = gm; o.castShadow = false; } }); g.userData.spin = q.userData.spin; return g; };

B.leg = s => { const sc = stage({ ext: 1.6, from: [1.6, 3, 2.2], fog: 7, key: 2.4 }); labFloor(sc, 30); const L = capleg(); if (!L) return null; const hy = 1.12, hip = grp(L); sc.add(hip);
  /* treadmill and gantry of the hip simulator */
  const beltT = tex(64, 256, (g, w, h) => { g.fillStyle = '#1b1b1d'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, .12); g.fillStyle = '#8f1c31'; g.fillRect(0, 0, w, 6); }, 1, 4), bm = new T.MeshStandardMaterial({ map: beltT, roughness: .8 }), belt = mesh(new T.PlaneGeometry(.44, 1.9), bm, .05, .151, 0, false); belt.rotation.set(-PI / 2, 0, PI / 2); sc.add(belt, at(rbox(2.1, .1, .5, .05, C.black()), .05, .1, 0));
  for (const z of [.28, -.28]) sc.add(at(rbox(2.1, .13, .07, .03, C.alu()), .05, .12, z)); for (const x of [-.95, 1.05]) { const r = cyl(.055, .055, .46, C.steel(), x, .1, 0); r.rotation.x = PI / 2; sc.add(r); }
  for (const x of [-.6, .6]) sc.add(at(rbox(.06, 1.3, .06, .015, C.alu()), x, .75, -.4)); sc.add(at(rbox(1.34, .07, .07, .015, C.alu()), 0, 1.38, -.4)); const car = grp(rbox(.14, .07, .44, .03, C.red(), 0, 0, -.18), cyl(.03, .03, .1, C.steel(), 0, -.05, 0), cyl(.052, .06, .03, C.alu(), 0, -.105, 0), rbox(.1, .16, .1, .02, C.black(), 0, .02, -.36)); sc.add(car);
  s.leg = L; let base = null; const D = window.LegCycle;
  return { scene: sc, at: V3(.02, .62, 0), yaw: .5, pit: .14, dist: 2.75, fov: 34, asp: 1.7, up(t) {
    if (base == null) { base = 9; for (let i = 0; i < 60; i++) { const p = i / 60; L.userData.set(D.th(p), D.kn(p), D.an(p), 0); base = Math.min(base, L.userData.low()); } L.userData.set(0, 0, 0); L.position.y = 0; L.updateMatrixWorld(true); s.top = new T.Box3().setFromObject(L).max.y - L.getWorldPosition(V3()).y; }
    const th = D.th(s.p), to = s.ph > .42 && s.ph < .66 ? 24 * Math.sin((s.ph - .42) / .24 * PI) : 0; L.userData.set(th, s.q[0], s.q[1], to); const y = .151 - (s.ph < .6 ? L.userData.low() : lerp(L.userData.low(), base, .5)); s.hy = s.hy == null ? y : lerp(s.hy, Math.max(y, .151 - L.userData.low()), .35); hip.position.y = s.hy; car.position.y = s.hy + (s.top ?? 0) + .1; beltT.offset.y = -s.belt / 40; },
    over(c, w, h) { pill(c, s.ph < .6 ? 'Stance' : 'Swing', 10, 10, s.ph < .6 ? WHT : RED); pill(c, `Knee ${s.q[0].toFixed(0)}°  Ankle ${s.q[1].toFixed(0)}°`, 10, 35); if (w < 300) return; const iw = 112, x = w - iw - 10, y = 10; inset(c, x, y, iw, 104, 'Thigh phase'); const X = v => x + iw / 2 + v / 32 * 44, Y = v => y + 62 - v / 130 * 30; curve(c, s.ref.concat([s.ref[0]]).map(q => [X(q[0]), Y(q[1])]), GRY, 1.4); const r = s.ref[Math.round(s.ph * 200) % 200]; c.fillStyle = RED; c.beginPath(); c.arc(X(r[0]), Y(r[1]), 4.5, 0, TAU); c.fill(); } }; };

/* the same CapLeg, with its three IMUs dropping out and coming back */
B.reentry = s => { const v = B.leg(s); if (!v) return null; const j = s.leg.userData.j, up = v.up, imu = [[j.hip, .03, -.09, -.24], [j.knee, .05, -.075, -.2], [j.foot, .06, -.055, .02]].map(([g, x, y, z]) => { const m = M('#ffffff', .4, 0, { emissive: '#ffffff', emissiveIntensity: 1 }), b = at(rbox(.05, .026, .036, .006, m), x, y, z), r = mesh(new T.TorusGeometry(.05, .004, 8, 40), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true }), x, y - .02, z, false); b.rotation.x = PI / 2; r.rotation.x = PI / 2; g.add(b, r); return [m, r]; });
  return { ...v, at: V3(.27, .62, 0), up(t, dt) { up(t, dt); for (const [m, r] of imu) { const c = s.lost ? '#d5173a' : '#ffffff', k = (t * 1.1) % 1; m.color.set(s.lost ? '#5b0d1c' : '#ffffff'); m.emissive.set(c); m.emissiveIntensity = s.lost ? .4 : 1; r.material.color.set(c); r.scale.setScalar(s.lost ? .9 : .6 + k * .9); r.material.opacity = s.lost ? .9 : 1 - k; } },
    over(c, w, h) { pill(c, s.lost ? 'IMU signals lost' : s.back < 1.6 ? 'IMU signals return' : 'IMU signals available', 10, 10, s.lost ? RED : WHT); if (w < 300) return; const iw = Math.min(230, w * .42), ih = 104, x = w - iw - 10, y = 10; inset(c, x, y, iw, ih, 'Gait-phase error'); s.chart(c, x + 8, y + 24, iw - 16, ih - 46, WHT, RED); c.font = '10.5px Archivo,sans-serif'; c.textAlign = 'left'; c.fillStyle = RED; c.fillText('plain re-entry', x + 8, y + ih - 8); c.fillStyle = WHT; c.textAlign = 'right'; c.fillText('conditioned', x + iw - 8, y + ih - 8); } }; };

B.gait = s => { const sc = stage({ ext: 4, from: [3, 7, 5], fog: 13 }); const path = tex(256, 256, (g, w, h) => { g.fillStyle = '#6b6568'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, .18, true); speckle(g, w, h, 2500, .16); g.strokeStyle = 'rgba(30,26,28,.6)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, 14, 14), fm = new T.MeshStandardMaterial({ map: path, roughness: .85 }); floor(sc, 40, fm);
  const near = person({ i: 0, top: '#7a1226', leg: '#23252c' }), far = person({ i: 1, top: '#c9c4bb', leg: '#3d4654' }); near.scale.setScalar(1.06); sc.add(near, far); near.position.z = .55; far.position.z = -.6;
  const names = ['head', 'neck', 'hip', 'kL', 'aL', 'kR', 'aR', 'eL', 'wL', 'eR', 'wR'], bones = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [1, 7], [7, 8], [1, 9], [9, 10]], par = [-1, 0, 1, 2, 3, 2, 5, 1, 7, 1, 9];
  const J = p => { p.updateMatrixWorld(true); const u = p.userData, w = (o, x, y, z) => o.localToWorld(V3(x, y, z)); return [w(u.head, 0, 0, 0), w(u.hips, 0, .54, 0), w(u.hips, 0, 0, 0), w(u.L[0].kn, 0, 0, 0), w(u.L[0].kn, 0, -.42, 0), w(u.L[1].kn, 0, 0, 0), w(u.L[1].kn, 0, -.42, 0), w(u.L[0].fa, 0, 0, 0), w(u.L[0].fa, 0, -.27, 0), w(u.L[1].fa, 0, 0, 0), w(u.L[1].fa, 0, -.27, 0)]; };
  let est = null, vel = [], len = [], hid = [];
  return { scene: sc, at: V3(0, .88, 0), yaw: .1, pit: .12, dist: 5, fov: 32, asp: 1.7, swing: .1, up(t, dt) { near.userData.walk(t * 4.6); far.userData.walk(t * 4.6 + 1.3); far.position.x = .95 * Math.sin(t * .35); path.offset.x = t * .35; },
    over(c, w, h) { const v = this, f = J(far), n = J(near), fp = f.map(v.proj), np = n.map(v.proj), xs = np.map(p => p[0]), a = Math.min(...xs) - 10, b = Math.max(...xs) + 10, dt = s.dt || .016; if (!est) { est = f.map(p => p.clone()); vel = f.map(() => V3(0, 0, 0)); len = f.map((p, i) => par[i] < 0 ? 0 : p.distanceTo(f[par[i]])); } hid = fp.map(p => p[0] > a && p[0] < b);
      f.forEach((p, i) => { if (!hid[i]) { if (dt > 0) vel[i].copy(p).sub(est[i]).divideScalar(Math.max(dt, .004)).clampLength(0, 4); est[i].copy(p); } else { vel[i].multiplyScalar(Math.exp(-dt * 2)); est[i].addScaledVector(vel[i], dt); if (par[i] >= 0) { const o = est[par[i]], d = est[i].clone().sub(o); est[i].copy(o).addScaledVector(d.normalize(), len[i]); } } });
      const e = est.map(v.proj); bones.forEach(([i, j]) => curve(c, [e[i], e[j]], hid[i] || hid[j] ? RED : WHT, 2.2, hid[i] || hid[j] ? [5, 4] : [])); e.forEach((p, i) => { c.fillStyle = hid[i] ? RED : WHT; c.beginPath(); c.arc(p[0], p[1], 3.8, 0, TAU); c.fill(); }); pill(c, 'Visible joints', 10, 10, WHT); pill(c, `Hidden, predicted: ${hid.filter(Boolean).length}`, 10, 35, RED); } }; };

const leafTex = () => tex(128, 128, (g, w, h) => { const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(${88 + r() * 30},${38 + r() * 22}%,${17 + r() * 24}%)`; g.save(); g.translate(r() * w, r() * h); g.rotate(r() * TAU); g.beginPath(); g.ellipse(0, 0, 9, 3, 0, 0, TAU); g.fill(); g.restore(); } }, 3, 3);
B.agri = s => { const sc = stage({ bg: '#b9c9d3', sun: '#fff0d2', key: 2.7, ext: 11, from: [7, 12, 5], map: 2048, fog: 24, hemi: .6 });
  const gr = tex(256, 256, (g, w, h) => { g.fillStyle = '#46532a'; g.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 5200; i++) { g.strokeStyle = `hsl(${64 + r() * 36},${28 + r() * 24}%,${14 + r() * 18}%)`; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y - 3 - r() * 7); g.stroke(); } }, 26, 26); floor(sc, 120, new T.MeshStandardMaterial({ map: gr, roughness: 1 }));
  const lt = leafTex(), blob = G('leafblob', () => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + .13 * Math.sin(v.x * 7 + v.y * 5) * Math.sin(v.z * 8 - v.y * 4) + .06 * Math.sin(v.x * 19 + v.z * 23) * Math.sin(v.y * 21); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
  const wx = i => (640 * (.12 + i * .152) - 320) / 44, wz = j => (360 * (.16 + j * .22) - 180) / 44, bark = M('#4d3726', .95), T0 = [];
  const plant = () => { T0.forEach(o => sc.remove(o.g)); T0.length = 0; const r = rng(5); s.trees.forEach(tr => { const m = new T.MeshStandardMaterial({ map: lt, color: tr.sick ? '#c98f3c' : '#d5dccb', roughness: .9 }), g = grp(cyl(.06, .09, .7, bark, 0, .35, 0)); for (const [x, y, z, q] of [[0, 1, 0, .52], [.28, .84, .12, .34], [-.24, .88, -.18, .36], [.02, .84, .3, .32], [-.05, 1.3, 0, .34]]) { const b = mesh(blob, m, x, y, z); b.scale.setScalar(q * (.92 + r() * .2)); b.rotation.y = r() * 6; g.add(b); } g.position.set(wx(tr.i) + r() * .16, 0, wz(tr.j) + r() * .16); const pin = grp(mesh(G('pinc', () => new T.ConeGeometry(.11, .3, 20)), C.red(), 0, 0, 0), ball(.13, C.red(), 0, .2, 0)); pin.children[0].rotation.x = PI; pin.position.y = 2; pin.visible = false; g.add(pin); sc.add(g); T0.push({ g, m, tr, pin }); }); }; plant(); let ref = s.trees;
  const d = agriDrone(); d.scale.setScalar(1.15); sc.add(d); const N = 220, pg = new T.BufferGeometry(), pp = new Float32Array(N * 3), sd = [...Array(N)].map((_, i) => { const r = rng(i + 31); return [r(), r() * TAU, Math.sqrt(r())]; }); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const mist = new T.Points(pg, new T.PointsMaterial({ color: '#f4fbff', size: .055, transparent: true, opacity: .8, depthWrite: false })); mist.frustumCulled = false; sc.add(mist);
  const fr = mesh(new T.RingGeometry(.86, .9, 4, 1, PI / 4), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, side: T.DoubleSide }), 0, .05, 0, false); fr.rotation.x = -PI / 2; sc.add(fr); let px = null, pz = 0, yw = 0;
  return { scene: sc, at: V3(.1, .9, .1), yaw: .55, pit: .42, dist: 13, fov: 33, asp: 1.7, up(t, dt) { if (s.trees !== ref) { ref = s.trees; plant(); }
    const w = 640, h = 360, gx = i => w * (.12 + i * .152), gy = j => h * (.16 + j * .22), Lr = gx(5) - gx(0) + w * .1, gap = gy(1) - gy(0); let e = s.d, x = gx(0) - w * .05, y = gy(0); for (let j = 0; j < 4; j++) { const r = j % 2 ? -1 : 1, x0 = r > 0 ? gx(0) - w * .05 : gx(5) + w * .05; if (e <= Lr) { x = x0 + r * e; y = gy(j); break; } e -= Lr; if (j < 3 && e <= gap) { x = x0 + r * Lr; y = gy(j) + e; break; } e -= gap; x = x0 + r * Lr; y = gy(3); }
    const X = (x - 320) / 44, Z = (y - 180) / 44; if (px == null) { px = X; pz = Z; } const vx = X - px, vz = Z - pz; px = X; pz = Z; if (Math.hypot(vx, vz) > .002) { const a = -Math.atan2(vz, vx); yw += Math.atan2(Math.sin(a - yw), Math.cos(a - yw)) * .08; } d.position.set(X, 2.75 + .04 * Math.sin(t * 2), Z); d.rotation.set(0, yw, Math.hypot(vx, vz) > .002 ? -.09 : 0); d.userData.spin(t); fr.position.set(X, .05, Z); mist.visible = s.spray > 0; if (mist.visible) { sd.forEach(([a, b, c], i) => { const k = (a + t * 1.4) % 1; pp[i * 3] = X + Math.cos(b) * c * .75 * k; pp[i * 3 + 1] = 2.3 - k * 1.3; pp[i * 3 + 2] = Z + Math.sin(b) * c * .75 * k; }); pg.attributes.position.needsUpdate = true; }
    T0.forEach(o => { if (o.tr.done) { o.m.color.lerp(new T.Color('#d5dccb'), .02); o.pin.visible = true; o.pin.rotation.y = t; } }); }, over(c, w) { const k = s.win.reduce((a, b) => a + b, 0); pill(c, s.spray > 0 ? 'Confirmed: spraying' : `Disease in ${k} of last 5 frames`, 10, 10, s.spray > 0 || k ? RED : WHT); } }; };

const table = (s, w, d, y, x = 0, z = 0) => { s.add(at(rbox(w, .08, d, .04, M('#b8b2aa', .4)), x, y - .04, z)); for (const a of [1, -1]) for (const b of [1, -1]) s.add(at(rbox(.09, y - .08, .09, .015, C.alu()), x + a * (w / 2 - .12), (y - .08) / 2, z + b * (d / 2 - .12))); };
B.teleop = s => { const sc = stage({ ext: 4, from: [3, 7, 5], fog: 13 }); labFloor(sc); table(sc, 3.4, 1.9, .8, .55); const arm = cobot(); arm.position.set(-.5, .8, 0); sc.add(arm); const cup = grp(cyl(.09, .075, .2, C.red())); cup.position.set(1.1, .9, .45); sc.add(cup, at(rbox(.22, .16, .22, .02, M('#e2b07c', .6)), 1.5, .88, -.45), at(rbox(.16, .16, .16, .02, C.white()), .9, .88, -.6));
  const ghost = mesh(new T.SphereGeometry(.05, 20, 14), new T.MeshBasicMaterial({ color: '#fff' }), 0, 0, 0, false); sc.add(ghost); const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; s.ctx = cv.getContext('2d');
  return { scene: sc, at: V3(.45, 1.45, 0), yaw: .55, pit: .28, dist: 6.2, fov: 34, asp: 1.7, up(t, dt) { const nx = Math.sin(t * .9), ny = Math.sin(t * 1.8), g = .5 + .5 * Math.sin(t * 1.3); const x = 1.35 + .2 * ny * .4, y = .55 - ny * .32, z = nx * .62; ghost.position.set(x - .5, y + .8, z); arm.userData.set(x, y, z, 1 - g, 1 - Math.exp(-dt * 6)); }, over(c, w, h) { const iw = Math.min(170, w * .34), ih = iw * 292 / 256; c.drawImage(cv, 55, 84, 180, 207, 10, 10, iw, ih * .97); c.strokeStyle = '#fff'; c.lineWidth = 1; c.setLineDash([]); c.strokeRect(10, 10, iw, ih * .97); pill(c, 'Operator hand', 10, 10); pill(c, '6-DOF cobot follows', w - 10, 10, RED, 'right'); } }; };
B.cell = s => { const sc = stage({ ext: 5.5, from: [4, 9, 5], fog: 17 }); labFloor(sc);
  const bt = tex(128, 64, (g, w, h) => { g.fillStyle = '#242326'; g.fillRect(0, 0, w, h); g.fillStyle = '#38353a'; g.fillRect(0, 0, 6, h); }, 9, 1), belt = mesh(new T.BoxGeometry(4.4, .08, .72), new T.MeshStandardMaterial({ map: bt, roughness: .8 }), -2.3, .78, 0); sc.add(belt); for (const z of [.4, -.4]) sc.add(at(rbox(4.4, .18, .07, .02, C.alu()), -2.3, .76, z)); for (const x of [-4.2, -2.4, -.4]) for (const z of [.36, -.36]) sc.add(at(rbox(.08, .7, .08, .015, C.alu()), x, .35, z));
  sc.add(at(rbox(.6, .72, .6, .05, C.black()), .55, .36, -.75)); const arm = cobot(1.3, 1.2); arm.position.set(.55, .72, -.75); sc.add(arm);
  const cam = grp(rbox(.09, 2.5, .09, .015, C.alu(), 0, 1.25, -.62), rbox(.09, .09, .75, .015, C.alu(), 0, 2.45, -.28), rbox(.2, .16, .16, .03, C.red(), 0, 2.33, 0), cyl(.05, .06, .09, C.black(), 0, 2.22, 0)); cam.position.x = -.9; sc.add(cam); const cone = mesh(new T.ConeGeometry(.42, 1.36, 4, 1, true), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false }), -.9, 1.5, 0, false); cone.rotation.y = PI / 4; sc.add(cone);
  const wood = M('#a87f52', .85); for (let i = 0; i < 5; i++) sc.add(at(rbox(.2, .04, 1.1, .01, wood), 1.75 + i * .25, .16, .35)); for (const z of [-.12, .35, .82]) sc.add(at(box(1.2, .1, .1, wood), 2.25, .08, z));
  const card = tex(128, 128, (g, w, h) => { g.fillStyle = '#c49a68'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, .1, true); g.fillStyle = '#e4d3b4'; g.fillRect(54, 0, 20, h); g.fillStyle = '#7a1226'; g.fillRect(14, 86, 26, 20); }), cm = new T.MeshStandardMaterial({ map: card, roughness: .85 }), bx = () => { const o = mesh(G('ctn', () => new T.BoxGeometry(.36, .3, .36)), cm); sc.add(o); return o; }, part = bx(), next = bx(), pile = [...Array(6)].map(bx);
  const posts = [1.6, -1.6].map(z => { const p = grp(rbox(.12, 1.8, .12, .02, M('#d9b22c', .5), 0, .9, 0), rbox(.03, 1.6, .06, .01, C.black(), 0, .95, -Math.sign(z) * .06)); p.position.set(3.35, 0, z); sc.add(p); return p; }); const bm = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5 }), beams = [...Array(11)].map((_, i) => { const o = mesh(G('beam', () => new T.CylinderGeometry(.008, .008, 3.1, 6)), bm, 3.35, .25 + i * .14, 0, false); o.rotation.x = PI / 2; sc.add(o); return o; });
  for (const z of [1.7, -1.7]) for (let x = -3.4; x < 3.4; x += 1.7) sc.add(at(grp(rbox(.06, 1.5, .06, .01, C.black(), 0, .75, 0), mesh(G('pnl', () => new T.BoxGeometry(1.6, 1.1, .02)), M('#c8ccd0', .1, .2, { transparent: true, opacity: .13, depthWrite: false }), .85, .85, 0, false)), x, 0, z)).visible = z < 0;
  const man = person({ i: 2, top: '#d9692c', leg: '#2b3340' }); man.add(at(mesh(new T.SphereGeometry(.15, 24, 12, 0, TAU, 0, PI / 2), M('#f0ede7', .35)), .01, 1.72, 0)); sc.add(man); const lamp = grp(cyl(.05, .05, .1, C.black(), 0, 0, 0), cyl(.05, .05, .13, M('#ffffff', .4, 0, { emissive: '#fff', emissiveIntensity: .2 }), 0, .12, 0)); const lm = lamp.children[1].material = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff' }); sc.add(at(lamp, 3.35, 1.85, -1.6));
  const es = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  return { scene: sc, at: V3(.35, 1, 0), yaw: .5, pit: .38, dist: 10.4, fov: 34, asp: 1.7, up(t, dt) { const pc = s.wall % 14, stop = pc > 9.6 && pc < 11, q = s.ct % 4; s.stop = stop; bt.offset.x = -(s.ct * .55) % 1;
    const P = [-.9, .97, 0], n = s.stack, col = n % 2, lay = n >> 1, Q = [2.05 + col * .42, .33 + lay * .3, .35], U = 1.65; let g, hold = false; const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), up = a => [a[0], U, a[2]]; part.visible = true;
    if (q < 1) { g = mix(up(Q), up(P), es(q)); part.position.set(lerp(-4.3, P[0], q), .97, 0); } else if (q < 1.5) { const k = Math.sin((q - 1) / .5 * PI); hold = q > 1.25; g = mix(up(P), P, k); if (!hold) part.position.set(...P); } else if (q < 3) { const k = es((q - 1.5) / 1.5); g = mix(up(P), up(Q), k); hold = true; } else if (q < 3.4) { const k = Math.sin((q - 3) / .4 * PI); hold = q < 3.2; g = mix(up(Q), Q, k); if (!hold) part.position.set(...Q); } else { g = up(Q); part.position.set(...Q); }
    if (hold) part.position.set(...g); next.visible = q > 1.5; next.position.set(lerp(-6.2, -4.3, (q - 1.5) / 2.5), .97, 0); next.visible = next.visible && next.position.x > -4.5; pile.forEach((b, i) => { b.visible = i < n; b.position.set(2.05 + (i % 2) * .42, .33 + (i >> 1) * .3, .35); }); arm.userData.set(g[0] - .55, g[1] - .72 + .12, g[2] + .75, hold ? .9 : 1.5, 1);
    const inn = pc > 9 && pc < 11.6, k = pc < 9.6 ? (pc - 9) / .6 : pc > 11 ? 1 - (pc - 11) / .6 : 1; man.position.set(inn ? lerp(4.7, 3.3, k) : 4.7, 0, .9); man.rotation.y = pc > 11 && pc < 11.6 ? 0 : PI; man.userData.walk(t * 6, inn && k < 1 ? 1 : 0); if (inn && k === 1) man.userData.L[0].ua.rotation.z = 1.2; bm.color.set(stop ? '#ff2f4d' : '#ffffff'); lm.color.set(stop ? '#ff2f4d' : '#ffffff'); lm.emissive.copy(lm.color); lm.emissiveIntensity = stop ? 1.5 + Math.sin(t * 12) : .4; }, over(c) { pill(c, s.stop ? 'Light curtain broken: protective stop' : 'Light curtain clear', 10, 10, s.stop ? RED : WHT); } }; };

B.dqn = s => { const sc = stage({ ext: 14, from: [8, 14, 7], map: 2048, fog: 42 }); floor(sc, 90, M('#1b181b', .9), -.08); sc.add(mesh(new T.BoxGeometry(26, .1, 15), new T.MeshStandardMaterial({ map: tileTex('#6d676a', '#514c4f', 13, 7.5), roughness: .4 }), 0, -.05, 0, false)); const wm = M('#cdc8c0', .6), hold = grp(); sc.add(hold); for (const [w, d, x, z] of [[26.3, .15, 0, 7.55], [26.3, .15, 0, -7.55], [.15, 15.2, 13.1, 0], [.15, 15.2, -13.1, 0]]) sc.add(at(box(w, .5, d, C.red()), x, .25, z));
  const ag = nanoQuad(); ag.scale.setScalar(1.25); sc.add(ag); const goal = grp(cyl(.55, .55, .06, M('#fff', .4, 0, { emissive: '#fff', emissiveIntensity: .9 }), 0, .04, 0), mesh(new T.CylinderGeometry(.5, .5, 3, 30, 1, true), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false }), 0, 1.5, 0, false)); sc.add(goal);
  const rg = new T.BufferGeometry(), rp = new Float32Array(96); rg.setAttribute('position', new T.BufferAttribute(rp, 3)); const rays = new T.LineSegments(rg, new T.LineBasicMaterial({ color: '#ff3b55', transparent: true, opacity: .9 })); rays.frustumCulled = false; sc.add(rays); const hits = [...Array(16)].map(() => { const b = ball(.1, M('#ff2f4d', .4, 0, { emissive: '#ff2f4d', emissiveIntensity: 1.2 })); sc.add(b); return b; }); let map = null;
  const build = () => { map = s.map; hold.clear(); const sn = new Uint8Array(s.map.length); for (let y = 0; y < s.Hh; y++) for (let x = 0; x < s.G; x++) { const i = y * s.G + x; if (!map[i] || sn[i]) continue; let w = 1, h = 1; while (x + w < s.G && map[i + w] && !sn[i + w]) w++; for (; y + h < s.Hh; h++) { let ok = 1; for (let k = 0; k < w; k++) if (!map[i + h * s.G + k] || sn[i + h * s.G + k]) ok = 0; if (!ok) break; } for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) sn[i + a * s.G + b] = 1; hold.add(mesh(new T.BoxGeometry(w - .04, 1.5, h - .04), wm, x + w / 2 - 13, .75, y + h / 2 - 7.5)); } };
  return { scene: sc, at: V3(0, .2, 0), yaw: -.4, pit: .8, dist: 25, fov: 34, asp: 1.75, up(t) { if (map !== s.map) build(); const Ls = [0]; for (let i = 1; i < s.path.length; i++) Ls.push(Ls[i - 1] + Math.hypot(s.path[i][0] - s.path[i - 1][0], s.path[i][1] - s.path[i - 1][1])); let i = 1; while (i < Ls.length - 1 && Ls[i] < s.d) i++; const k = clamp((s.d - Ls[i - 1]) / (Ls[i] - Ls[i - 1] || 1), 0, 1), x = lerp(s.path[i - 1][0], s.path[i][0], k), y = lerp(s.path[i - 1][1], s.path[i][1], k), solid = (a, b) => a < 0 || b < 0 || a >= s.G || b >= s.Hh || map[(b | 0) * s.G + (a | 0)];
    ag.position.set(x - 13, .8, y - 7.5); ag.userData.spin(t); goal.position.set(s.goal[0] - 12.5, 0, s.goal[1] - 7); for (let r = 0; r < 16; r++) { const a = r / 16 * TAU; let d = 0; while (d < 8 && !solid(x + Math.cos(a) * d, y + Math.sin(a) * d)) d += .08; const q = [x + Math.cos(a) * d - 13, .8, y + Math.sin(a) * d - 7.5]; rp.set([x - 13, .8, y - 7.5, ...q], r * 6); hits[r].position.set(...q); hits[r].visible = d < 8; } rg.attributes.position.needsUpdate = true; }, over(c) { pill(c, s.pause > 0 ? 'Goal reached' : '16 range rays, one goal bearing', 10, 10, s.pause > 0 ? WHT : RED); } }; };

/* ---------- plug the scenes into the simulations ---------- */
const nul = new Proxy({}, { get: (o, k) => k === 'measureText' ? () => ({ width: 10 }) : () => {}, set: () => true });
for (const k in B) {
  const def = W[k], flat = def.draw;
  def.draw = (c, w, h, t, dt, s) => {
    if (s.v === undefined) { try { s.v = B[k](s); } catch (e) { console.warn('3D scene', k, e); s.v = null; } }
    if (!s.v) return flat.call(def, c, w, h, t, dt, s);
    s.dt = dt; flat.call(def, s.ctx || nul, 640, 360, t, dt, s); s.v.up(t, dt); paint(c, w, h, s.v, s, dt); s.v.over(c, w, h);
  };
}

/* ---------- the robots inside the loop ---------- */
const plat = {};
const platform = (c, kind, cx, cy, r, t, dt) => {
  let p = plat[kind];
  if (p === undefined) { const s = stage({ bg: null, ext: 2.4, from: [2, 5, 4], hemi: .9 }); const disc = mesh(new T.CylinderGeometry(1.05, 1.1, .06, 60), M('#2a262a', .75, .1), 0, -.03, 0); s.add(disc); let up, v = { at: V3(0, .62, 0), yaw: .7, pit: .24, dist: 5, fov: 30, asp: 1, swing: .7 };
    if (kind === 'service') { const q = serviceRobot(); q.scale.setScalar(1.15); s.add(q); up = (t, dt) => { q.userData.roll(dt * .6); q.userData.lid.rotation.y = t * 6; }; }
    else if (kind === 'quadrotor') { const q = nanoQuad(); q.scale.setScalar(1.75); s.add(q); up = t => { q.position.y = .85 + .06 * Math.sin(t * 1.8); q.rotation.y = .5 * Math.sin(t * .9); q.rotation.z = .06 * Math.sin(t * 2.3); q.userData.spin(t); }; }
    else if (kind === 'leg') { const L = capleg(); if (!L) { plat[kind] = null; return false; } const D = window.LegCycle; L.scale.setScalar(1.45); s.add(L); up = t => { const f = t / 1.5 % 1; L.userData.set(D.th(f) * .8, D.kn(f), D.an(f)); L.position.y = 1.52; }; v.at.y = .82; v.dist = 5.3; }
    else { const a = cobot(.85, .8); s.add(a); up = (t, dt) => a.userData.set(.75 + .15 * Math.sin(t * .8), .45 + .3 * Math.sin(t * 1.3), .5 * Math.sin(t * .9), .5 + .5 * Math.sin(t * 1.4), .2); v.at.y = .72; v.dist = 5; }
    p = plat[kind] = { v: { ...v, scene: s }, s: {}, up }; }
  if (!p) return false; p.up(t, dt); const z = r * 2.7; p.v.dx = cx - z / 2; p.v.dyy = cy - z / 2; paint(c, z, z, p.v, p.s, dt); return true;
};

/* ---------- the playable hospital floor ---------- */
const bigFloor = (gw, gh, wall, zone, A, Bp) => {
  const sc = stage({ ext: 24, from: [12, 24, 13], map: 2048, fog: 70 }), h = hospital(sc, gw, gh, wall, zone, [[5, 1, 12, 6], [5, 17, 12, 22], [27, 1, 34, 6], [27, 17, 34, 22]]), v = { scene: sc, at: V3(0, 0, .5), yaw: 0, pit: .98, dist: 38, fov: 36, asp: 1.67, swing: .1 }, pool = {}, s = {};
  const pads = [[A, '#b3203a'], [Bp, '#ffffff']].map(([p, c]) => { const o = cyl(.5, .5, .04, M(c, .4, 0, { emissive: c, emissiveIntensity: .5 }), h.X(p[0] + .5), .03, h.Z(p[1] + .5)); sc.add(o); return o; }); sc.add(at(rbox(1.6, 1, .7, .1, M('#7a1226', .5)), h.X(2.6), .5, h.Z(9.2)), at(rbox(1.6, 1, .7, .1, C.white()), h.X(37), .5, h.Z(9.2)));
  const make = (k, i) => k === 'wheel' ? wheelchair(i) : k === 'staff' ? person({ i, top: '#f3f1ec', leg: '#3b4a5c', coat: 1 }) : k === 'patient' ? person({ i, top: '#9db4b6', leg: '#9db4b6' }) : k === 'still' ? (() => { const p = person({ i, top: '#e9e6df', leg: '#d8d3c8' }); p.userData.kneel(); return p; })() : grp(person({ i, top: '#c08a4e', leg: '#4a3b30' }), at(person({ i: i + 1, top: '#8a3a48', leg: '#33272c', scarf: '#8a3a48' }), -.1, 0, .72));
  return { s, draw(c, w, hh, S, robot, peds, path, veto, t, dt) {
    const n = {}; peds.forEach(p => { const i = n[p.kind] = (n[p.kind] ?? -1) + 1, L = pool[p.kind] || (pool[p.kind] = []); if (!L[i]) { L[i] = make(p.kind, i); sc.add(L[i]); } const o = L[i]; o.visible = true; o.position.set(h.X(p.x), 0, h.Z(p.y)); o.rotation.y = p.kind === 'still' ? PI / 2 : -p.a; const ph = t * p.v * 6 + i; (o.userData.walk ? [o] : p.kind === 'still' ? [] : o.children).forEach((q, j) => p.v && q.userData.walk && S.run && q.userData.walk(ph + j)); });
    for (const k in pool) pool[k].forEach((o, i) => { if (i > (n[k] ?? -1)) o.visible = false; }); h.move(robot.x, robot.y, robot.h, veto); h.setRoute(path, robot.i, robot.x, robot.y); paint(c, w, hh, v, s, dt);
    const L = (tt, x, y, col) => { const p = v.proj(V3(h.X(x), 1.3, h.Z(y))); pill(c, tt, p[0], p[1] - 10, col, 'center'); }; L(S.pray ? 'Prayer room, prayer time' : 'Prayer room', 19.8, 7.2, S.pray ? RED : WHT); if (w > 560) { L('Male ward', 9, 1.4); L('Male ward', 31, 1.4); L('Female ward', 9, 22.6); L('Female ward', 31, 22.6); L('Nurse station', 3.4, 9); L('Emergency', 36.6, 9); } if (veto) L('Veto: stop', robot.x, robot.y - .6, RED); } };
};
return { platform, bigFloor, setQuality: q => quality = q, get quality() { return quality; } };
};
