/* GT 50 Pro, built in code. 1 unit = 10 mm, true outer size 162.4 x 77.2 x 8.15 mm.
   Back faces +z, screen faces -z, camera is top-left when you look at the back.
   Back and screen pictures are the official ones already used on the site.
   Layer order follows Infinix's own exploded picture; small inner parts are illustrative. */
import * as T from './three.slim.min.js';

export const SIZE = { w: 7.72, h: 16.24, d: 0.815 };
const GREEN = 0x2fe0a0, HOT = 0xff3b2f;
const PX = 55.05, CX = 216.2, CY = 449.9;             // back picture pixels -> units
const P = (px, py) => [(px - CX) / PX, (CY - py) / PX];
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- shapes ---------- */
function rr(w, h, r, Cls = T.Shape) {
  const s = new Cls(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function poly(pts, r, Cls = T.Shape) {                 // rounded polygon; r number or per-point list
  const s = new Cls(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const q = Math.min(Array.isArray(r) ? r[i] : r, la * .48, lc * .48);
    const p1 = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q];
    const p2 = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
    i ? s.lineTo(...p1) : s.moveTo(...p1);
    s.quadraticCurveTo(b[0], b[1], ...p2);
  }
  s.closePath(); return s;
}
function ext(shape, depth, bevel = 0, seg = 8, bseg = 2) {   // base sits on z=0, total height = depth
  const g = new T.ExtrudeGeometry(shape, { depth: Math.max(depth - bevel * 2, .001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: bseg, curveSegments: seg });
  g.translate(0, 0, bevel); return g;
}
function planar(g) {                                    // project the official back picture onto the shape
  const p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) * PX + CX) / 430, 1 - (CY - p.getY(i) * PX) / 900);
  return g;
}
function pipe(pts, r, rad = .09, flat = 1, closed = false) {  // tube through rounded corners, uv.x in length units
  const path = new T.CurvePath(), v = pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0));
  let cur = v[0].clone();
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1], b = v[i], c = v[i + 1], q = Math.min(r, a.distanceTo(b) * .48, b.distanceTo(c) * .48);
    const p1 = b.clone().add(a.clone().sub(b).setLength(q)), p2 = b.clone().add(c.clone().sub(b).setLength(q));
    path.add(new T.LineCurve3(cur, p1)); path.add(new T.QuadraticBezierCurve3(p1, b, p2)); cur = p2;
  }
  path.add(new T.LineCurve3(cur, v[v.length - 1]));
  const L = path.getLength(), g = new T.TubeGeometry(path, Math.max(8, Math.round(L * 7.5)), rad, 7, closed);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L * .17);
  g.scale(1, 1, flat); return g;
}
const box = (w, h, d, x, y, z, r = .03) => { const g = new T.RoundedBoxGeometry(w, h, d, 1, Math.min(r, d / 2.1)); g.translate(x, y, z + d / 2); return g; };
const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
const merge = a => T.mergeGeometries(a.map(plain));

/* ---------- builder ---------- */
export function buildPhone({ makeCanvas, tex, aniso = 4, bench = null }) {
  const ctex = (w, h, draw, srgb = true) => {
    const c = makeCanvas(w, h); draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
  };
  const M = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };

  /* --- textures --- */
  const back = tex.back, glow = tex.glow;
  for (const t of [back, glow, tex.screen]) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; }
  const traces = [];
  { const R = rng(77);
    for (let i = 0; i < 210; i++) {
      let x = R() * 1024, y = R() * 512, d = Math.floor(R() * 4) * Math.PI / 2; const t = [[x, y]];
      for (let k = 0; k < 3 + R() * 3; k++) { const l = 18 + R() * 80; x += Math.cos(d) * l; y += Math.sin(d) * l; t.push([x, y]); d += (R() < .5 ? 1 : -1) * Math.PI / 4; }
      traces.push(t);
    } }
  const drawTraces = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; for (const t of traces) { g.beginPath(); t.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } };
  const pcbT = ctex(1024, 512, (g, w, h) => {
    const R = rng(9); g.fillStyle = '#0b2a2c'; g.fillRect(0, 0, w, h); drawTraces(g, '#1d5a55', 2.2);
    for (let i = 0; i < 520; i++) { const x = R() * w, y = R() * h; g.fillStyle = R() < .5 ? '#c9a44c' : '#7b8d8c'; g.beginPath(); g.arc(x, y, 1.6 + R() * 1.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(220,235,235,.7)'; g.font = '11px monospace';
    for (let i = 0; i < 70; i++) g.fillText('RCUL'[Math.floor(R() * 4)] + Math.floor(R() * 900 + 100), R() * w, R() * h);
  });
  const pcbE = ctex(1024, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); drawTraces(g, '#2fe0a0', 2.6); });
  for (const t of [pcbT, pcbE]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 8, 1 / 4); t.offset.set(.5, 0); }
  const flowT = ctex(256, 16, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0);
    [[0, '#052a1f'], [.38, '#0b5a40'], [.5, '#12936a'], [.52, '#8fffd9'], [.6, '#b4ffe6'], [.62, '#12936a'], [.74, '#0b5a40'], [1, '#052a1f']].forEach(([o, c]) => l.addColorStop(o, c));
    g.fillStyle = l; g.fillRect(0, 0, w, h);
  }); flowT.wrapS = T.RepeatWrapping;
  const dust = ctex(256, 256, (g, w, h) => { const R = rng(5), d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + R() * 30; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false);
  dust.wrapS = dust.wrapT = T.RepeatWrapping;

  const hexT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = i * 32 + (j % 2) * 16, y = j * 32 + 16; for (const k of [0, 256]) { g.fillStyle = '#333'; g.beginPath(); g.arc(x + k, y, 9, 0, 7); g.fill(); g.fillStyle = '#5c5c5c'; g.beginPath(); g.arc(x + k, y, 6, 0, 7); g.fill(); } } }, false); hexT.wrapS = hexT.wrapT = T.RepeatWrapping; hexT.repeat.set(.42, .42);

  /* --- materials --- */
  const std = o => new T.MeshStandardMaterial(o);
  const frameM = std({ color: 0x3a4458, metalness: .92, roughness: .34 });
  const innerM = std({ color: 0x99a4b2, metalness: .9, roughness: .4, bumpMap: dust, bumpScale: .3 });
  const blackM = std({ color: 0x0b0d11, metalness: .2, roughness: .55 });
  const silver = std({ color: 0xc3c9d0, metalness: 1, roughness: .3 });
  const gold = std({ color: 0xd9a441, metalness: 1, roughness: .32 });
  const pcbM = std({ map: pcbT, emissiveMap: pcbE, emissive: 0xffffff, emissiveIntensity: 0, metalness: .25, roughness: .48 });
  const mats0 = [frameM, innerM, silver, gold, pcbM];          // these get the brighter bench reflections while the phone is open
  const flexM = std({ color: 0x2a1a0c, metalness: .1, roughness: .45 });
  const mk = (I = 1) => std({ color: 0x0c3a2c, emissive: 0xffffff, emissiveMap: flowT, emissiveIntensity: I, metalness: .1, roughness: .18 });
  const flowM = mk(.25), coverFlow = mk(.0);
  const glassM = new T.MeshPhysicalMaterial({ color: 0x05070a, metalness: 0, roughness: .06, specularIntensity: .3, ior: 1.7, envMapIntensity: 3.2 });

  const phone = new T.Group(), slots = {}, parts = {}, U = { on: { value: 0 }, mode: { value: 0 }, time: { value: 0 }, fire: { value: 0 }, wall: { value: tex.screen }, hud: { value: null } };

  /* ---------- frame ---------- */
  const outer = rr(SIZE.w, SIZE.h, 1.0); outer.holes.push(rr(7.2, 15.72, .74, T.Path));
  const fr = ext(outer, .72, .07, 14, 3); fr.translate(0, 0, -.34); phone.add(M(fr, frameM));
  const lip = rr(SIZE.w - .1, SIZE.h - .1, .95); lip.holes.push(rr(7.22, 15.74, .75, T.Path));
  { const g = ext(lip, .05, .02, 14, 1); g.translate(0, 0, .355); phone.add(M(g, std({ color: 0x141a26, metalness: .6, roughness: .5 }), false)); }
  // antenna breaks
  phone.add(M(merge([[-3.86, 7.0], [3.86, 7.0], [-3.86, -7.0], [3.86, -7.0]].map(([x, y]) => box(.02, .07, .6, x, y, -.28, .005))), std({ color: 0x8b95a5, roughness: .6 }), false));
  // mid plate with openings, seen from both sides
  const plate = rr(7.24, 15.76, .74);
  plate.holes.push(rr(2.1, 4.2, .4, T.Path)); const hp = plate.holes[0]; hp.curves.forEach(c => { for (const k of ['v1', 'v2']) if (c[k]) { c[k].x -= 2.17; c[k].y += 5.5; } if (c.aX !== undefined) { c.aX -= 2.17; c.aY += 5.5; } });
  { const g = ext(plate, .08, .01, 10, 1); g.translate(0, 0, -.26); phone.add(M(g, innerM)); }
  /* battery bay: machined tray, soft shade where walls meet the floor, stretch-release strips */
  { const bay = ctex(512, 656, (g, w, h) => {
      const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#6d7784'); l.addColorStop(.45, '#a3adba'); l.addColorStop(1, '#5d6672'); g.fillStyle = l; g.fillRect(0, 0, w, h);
      const R = rng(21); g.globalAlpha = .1; for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? '#fff' : '#000'; g.fillRect(R() * w, R() * h, 1, 20 + R() * 90); } g.globalAlpha = 1;
      const st = (x, y, a, b, r) => { g.lineWidth = 3; g.strokeStyle = 'rgba(20,25,32,.55)'; g.beginPath(); g.roundRect(x, y, a, b, r); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x + 2.5, y + 2.5, a, b, r); g.stroke(); };
      st(34, 34, w - 68, h - 68, 26); for (let i = 0; i < 3; i++) st(w / 2 - 26, 92 + i * 178, 52, 118, 22);
      for (const [x, y] of [[62, 62], [w - 62, 62], [62, h - 62], [w - 62, h - 62]]) { g.fillStyle = '#20262e'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); }
      const sh = (x0, y0, x1, y1, d, a) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(3,5,8,${a})`); q.addColorStop(.35, `rgba(3,5,8,${a * .38})`); q.addColorStop(1, 'rgba(3,5,8,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
      sh(0, 0, 74, 0, 0, .95); sh(0, 0, 0, 92, 0, .95); sh(w, 0, w - 40, 0, 0, .8); sh(0, h, 0, h - 44, 0, .8);
    });
    const m = std({ map: bay, metalness: .75, roughness: .38, envMapIntensity: 1 }), f = M(new T.PlaneGeometry(6.42, 8.24), m, false); f.position.z = -.168; phone.add(f); mats0.push(m);
    const tape = std({ color: 0x8d949c, roughness: .3, metalness: 0 }), tab = std({ color: 0x18c98a, roughness: .4 }); mats0.push(tape, tab);
    phone.add(M(merge([box(.62, 7.0, .014, -1.7, .05, -.166, .004), box(.62, 7.0, .014, 1.05, .05, -.166, .004)]), tape), M(merge([box(.62, .42, .02, -1.7, -3.55, -.166, .006), box(.62, .42, .02, 1.05, -3.55, -.166, .006)]), tab, false)); }
  phone.add(M(box(6.7, 2.1, .01, 0, -6.6, -.272, .003), std({ color: 0x1b1f24, metalness: .5, roughness: .6 }), false));
  phone.add(M(box(2.3, 4.4, .012, -2.17, 5.5, -.268, .003), std({ color: 0x14171b, metalness: .4, roughness: .7 }), false));
  // battery bay walls, screw posts, ribs
  { const a = [], y0 = 4.2, y1 = -4.22; a.push(box(6.6, .09, .34, .0, y0, -.18), box(6.6, .09, .34, 0, y1, -.18), box(.09, 8.4, .34, -3.28, 0, -.18), box(.09, 8.4, .34, 3.28, 0, -.18));
    for (let i = 0; i < 9; i++) a.push(box(.16, .05, .3, -3.45, 3.6 - i * .9, -.18), box(.16, .05, .3, 3.45, 3.6 - i * .9, -.18));
    phone.add(M(merge(a), innerM)); }
  { const post = [], head = []; for (const [x, y] of [[-3.3, 7.35], [3.3, 7.35], [-.55, 4.5], [3.3, 4.5], [-3.3, -4.6], [3.3, -4.6], [-3.3, -7.3], [3.3, -7.3], [-.75, 7.45]]) {
      const c = new T.CylinderGeometry(.17, .19, .42, 14); c.rotateX(Math.PI / 2); c.translate(x, y, -.04); post.push(c);
      const h = new T.CylinderGeometry(.13, .13, .05, 14); h.rotateX(Math.PI / 2); h.translate(x, y, .19); head.push(h);
      const k = new T.BoxGeometry(.15, .03, .02); k.translate(x, y, .215); head.push(k); const k2 = new T.BoxGeometry(.03, .15, .02); k2.translate(x, y, .215); head.push(k2); }
    phone.add(M(merge(post), innerM), M(merge(head), silver)); }
  // buttons (volume, power) on the camera side
  phone.add(M(merge([[8.12 - 5.375, 2.0], [8.12 - 7.5, 1.0]].map(([y, l]) => { const g = new T.CapsuleGeometry(.12, l - .24, 4, 10); g.scale(.42, 1, 1); g.translate(-3.86, y, .02); return g; })), frameM));

  /* ---------- main board ---------- */
  const board = new T.Group(); phone.add(board);
  const bs = poly([[-.85, 7.55], [3.35, 7.55], [3.35, 4.42], [-3.35, 4.42], [-3.35, 3.98 + .45], [-.85, 4.42 + .02]], .12);
  { const g = ext(bs, .1, .01, 4, 1); g.translate(0, 0, -.12); board.add(M(g, pcbM)); }
  { const sh = [], ic = [], gd = [], R = rng(31);
    sh.push(box(1.35, .95, .17, -.02, 6.9, -.02, .04), box(1.0, .8, .14, 2.75, 6.95, -.02, .04), box(.95, 1.25, .16, -.1, 5.45, -.02, .04), box(.7, 1.1, .15, 2.85, 5.35, -.02, .04));
    ic.push(box(.62, .42, .1, 1.35, 7.1, -.02), box(.4, .4, .08, 1.45, 6.55, -.02), box(.42, .3, .08, .85, 4.65, -.02), box(.5, .28, .09, 2.3, 4.62, -.02));
    for (let i = 0; i < 95; i++) { const x = -.7 + R() * 3.9, y = 4.5 + R() * 2.95; if (Math.abs(x - 1.35) < .95 && Math.abs(y - 5.45) < .95) continue; (R() < .6 ? ic : gd).push(box(.05 + R() * .07, .04 + R() * .05, .05, x, y, -.02, .008)); }
    for (let i = 0; i < 12; i++) gd.push(box(.05, .12, .03, 1.75 + i * .09, 4.5, -.02, .005));
    board.add(M(merge(sh), silver), M(merge(ic), blackM), M(merge(gd), gold)); }
  // painted contact shade around the parts on both boards
  { const shade = (w, h, cx, cy, z, L) => { const t = ctex(256, Math.round(256 * h / w), (g, W, H) => { g.clearRect(0, 0, W, H); const k = W / w; for (const [x, y, a, b] of L) for (let i = 7; i > 0; i--) { g.fillStyle = 'rgba(0,4,6,.13)'; const e = i * .028; g.beginPath(); g.roundRect((x - cx + w / 2 - a / 2 - e + .03) * k, (cy - y + h / 2 - b / 2 - e + .04) * k, (a + e * 2) * k, (b + e * 2) * k, (.05 + e) * k); g.fill(); } }); const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); o.position.set(cx, cy, z); phone.add(o); };
    shade(6.7, 3.13, 0, 5.985, -.017, [[-.02, 6.9, 1.35, .95], [2.75, 6.95, 1, .8], [-.1, 5.45, .95, 1.25], [2.85, 5.35, .7, 1.1], [1.35, 7.1, .62, .42], [1.45, 6.55, .4, .4], [.85, 4.65, .42, .3], [2.3, 4.62, .5, .28]]);
    shade(6.6, 3.1, 0, -5.95, -.037, [[0, -7.2, .95, .6], [-1.5, -5.2, .8, .8], [.6, -4.75, 1.1, .3], [2, -6.5, 2.2, 1.7], [-1.9, -7.1, 1.6, .5], [-.3, -5.6, .5, .5], [-2.5, -6.1, 1, 1]]); }
  // glowing outlines: where something is still missing
  const seats = {}; { const mk = () => new T.MeshBasicMaterial({ color: 0x14f59b, transparent: true, opacity: .85, depthWrite: false, toneMapped: false }), line = (w, h, r, t, x, y, z) => { const a = rr(w, h, r); a.holes.push(rr(w - t * 2, h - t * 2, Math.max(.02, r - t), T.Path)); const g = new T.ShapeGeometry(a, 6); g.translate(x, y, z); return g; };
    const add = (id, g) => { const o = new T.Mesh(g, mk()); o.renderOrder = 2; phone.add(o); seats[id] = o; };
    add('chip', merge([line(1.8, 1.8, .18, .1, 1.35, 5.45, .0), line(1.98, 1.98, .24, .03, 1.35, 5.45, .0)])); add('batt', merge([line(6.56, 8.38, .16, .13, 0, 0, .172)]));
    { const s2 = poly([[-.75, 7.5], [3.2, 7.5], [3.3, 4.6], [2.0, 3.6], [3.4, 3.4], [3.4, -2.1], [2.3, -4.3], [1.5, -6.7], [-1.5, -6.7], [-2.3, -4.3], [-3.4, -2.1], [-3.4, 3.1], [-1.15, 3.2], [-1.15, 4.1]], .3).getPoints(8), p = new T.CurvePath(); const v = s2.map(q => new T.Vector3(q.x, q.y, .3)); for (let i = 0; i < v.length - 1; i++) if (v[i].distanceTo(v[i + 1]) > .001) p.add(new T.LineCurve3(v[i], v[i + 1])); add('cool', new T.TubeGeometry(p, 220, .05, 5, false)); }
    { const g = []; for (const y of [5.95, -5.95]) { const l = line(.7, 2.3, .35, .08, 0, 0, 0); l.rotateY(-Math.PI / 2); l.translate(-3.885, y, .02); g.push(l); } add('trig', merge(g)); seats.trig.material.side = T.DoubleSide; } }
  // chip seat: ball grid
  { const g = [], n = 11, c = new T.SphereGeometry(.028, 6, 4); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i > 3 && i < 7 && j > 3 && j < 7) continue; const q = c.clone(); q.scale(1, 1, .5); q.translate(1.35 + (i - 5) * .115, 5.45 + (j - 5) * .115, -.018); g.push(q); } board.add(M(merge(g), gold, false)); }
  // cameras that sit on the board side
  { const a = [], b = []; for (const y of [6.45, 4.65 + .32]) { a.push(box(1.5, 1.5, .42, -2.17, y, -.2, .1)); const l = new T.CylinderGeometry(.52, .52, .12, 28); l.rotateX(Math.PI / 2); l.translate(-2.17, y, .26); b.push(l); }
    board.add(M(merge(a), std({ color: 0x5b636e, metalness: .9, roughness: .4 })), M(merge(b), glassM)); { const r = [], e = []; for (const y of [6.45, 4.97]) { const o = new T.TorusGeometry(.5, .045, 8, 32); o.translate(-2.17, y, .32); r.push(o); const n = new T.TorusGeometry(.26, .02, 8, 28); n.translate(-2.17, y, .325); r.push(n); const q = new T.SphereGeometry(.2, 18, 8, 0, 7, 0, Math.PI / 2); q.rotateX(Math.PI / 2); q.scale(1, 1, .3); q.translate(-2.17, y, .315); e.push(q); } board.add(M(merge(r), silver, false), M(merge(e), std({ color: 0x14306a, metalness: .6, roughness: .05 }), false)); } const f = box(.62, .62, .3, -.02 + 0, 7.45 - .02, -.2, .08); board.add(M(f, blackM)); }
  /* ---------- lower board: USB-C, speaker, motor ---------- */
  { const g = ext(poly([[-3.3, -4.4], [3.3, -4.4], [3.3, -7.5], [-3.3, -7.5]], .3), .1, .01, 4, 1); g.translate(0, 0, -.14); phone.add(M(g, pcbM));
    phone.add(M(merge([box(.95, .75, .32, 0, -7.4, -.12, .12), box(.8, .8, .2, -1.5, -5.2, -.04, .06), box(1.1, .3, .08, .6, -4.75, -.04)]), silver));
    phone.add(M(merge([box(2.2, 1.7, .25, 2.0, -6.5, -.04, .1), box(1.6, .5, .1, -1.9, -7.1, -.04), box(.5, .5, .1, -.3, -5.6, -.04)]), blackM));
    const m = new T.CylinderGeometry(.5, .5, .24, 28); m.rotateX(Math.PI / 2); m.translate(-2.5, -6.1, .08); phone.add(M(m, silver));
    const mesh = []; for (let i = 0; i < 8; i++) { const s = new T.CylinderGeometry(.035, .035, .05, 8); s.translate(1.2 + i * .24, -8.1, 0); mesh.push(s); }
    const usb = new T.CapsuleGeometry(.13, .62, 4, 10); usb.rotateZ(Math.PI / 2); usb.scale(1, .3, 1); usb.translate(0, -8.11, 0); mesh.push(usb); phone.add(M(merge(mesh), blackM, false)); }
  // flex cable + coax along the battery
  phone.add(M(merge([box(.34, 9.0, .03, 2.0, 0, -.17, .01)]), flexM), M(merge([pipe([[-3.12, 4.7, .05], [-3.12, -4.8, .05]], .1, .035), pipe([[-3.02, 4.7, .05], [-3.02, -4.8, .05]], .1, .035)]), blackM));

  /* ---------- vapor chamber, on the screen side (77 cm2 like the official figure) ---------- */
  { const v = poly([[-3.2, 6.3], [-1.0, 6.3], [-1.0, 6.9], [3.2, 6.9], [3.2, -5.5], [-3.2, -5.5]], .35), g = ext(v, .05, .012, 6, 1); g.translate(0, 0, -.32);
    const cu = std({ color: 0xc98a63, metalness: 1, roughness: .32, bumpMap: hexT, bumpScale: 1.6 });
    phone.add(M(g, cu)); const d = [], c = new T.CylinderGeometry(.09, .09, .02, 10); c.rotateX(Math.PI / 2); for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) { const q = c.clone(); q.translate(-2.6 + i * .65, 6 - j * .68, -.322); d.push(q); } phone.add(M(merge(d), cu, false)); }

  /* ---------- parts ---------- */
  const part = (id, group, slot) => { const s = new T.Object3D(); s.position.set(...slot.pos); if (slot.rot) s.rotation.set(...slot.rot); phone.add(s); slots[id] = Object.assign(s, { approach: slot.approach }); parts[id] = group; };

  // chip
  { const g = new T.Group(), t = ctex(512, 512, (c, w, h) => { c.fillStyle = '#15181d'; c.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(255,255,255,${R() * .05})`; c.fillRect(R() * w, R() * h, 2, 2); }
      c.fillStyle = '#e8edf2'; c.textAlign = 'center'; c.font = '600 44px Arial, sans-serif'; c.fillText('MEDIATEK', w / 2, 150); c.font = '700 66px Arial, sans-serif'; c.fillText('DIMENSITY', w / 2, 250); c.font = '800 104px Arial, sans-serif'; c.fillText('8400', w / 2, 356); c.font = '600 42px Arial, sans-serif'; c.fillText('ULTIMATE', w / 2, 420); c.beginPath(); c.arc(52, 460, 13, 0, 7); c.fill(); });
    const sub = M(box(1.44, 1.44, .05, 0, 0, 0, .01), std({ color: 0x14463a, roughness: .5 })), body = M(box(1.36, 1.36, .13, 0, 0, .05, .03), std({ color: 0x15181d, metalness: .35, roughness: .38 }));
    const top = M(new T.PlaneGeometry(1.3, 1.3), new T.MeshPhysicalMaterial({ map: t, metalness: .3, roughness: .36, clearcoat: .4 }), false); top.position.z = .1815;
    const halo = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: ctex(128, 128, (c, w) => { const l = c.createRadialGradient(64, 64, 10, 64, 64, 64); l.addColorStop(0, '#2fe0a0'); l.addColorStop(.45, '#0d5c42'); l.addColorStop(1, '#000'); c.fillStyle = l; c.fillRect(0, 0, w, w); }), blending: T.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false })); halo.position.z = .19; halo.name = 'halo';
    g.add(sub, body, top, halo); g.halo = halo; part('chip', g, { pos: [1.35, 5.45, -.012], approach: [0, 0, 1] }); }

  // battery
  { const g = new T.Group(), t = ctex(768, 1024, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#23272e'); l.addColorStop(.5, '#14171c'); l.addColorStop(1, '#1d2127'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      c.fillStyle = '#0d0f13'; c.fillRect(0, 0, w, 86); c.fillStyle = '#2fe0a0'; c.fillRect(56, 150, 10, 250);
      c.fillStyle = '#f2f5f8'; c.font = '800 190px Arial, sans-serif'; c.fillText('6500', 96, 306); c.font = '700 74px Arial, sans-serif'; c.fillText('mAh', 100, 396);
      c.font = '700 40px Arial, sans-serif'; c.fillStyle = '#c4ccd6'; c.fillText('GT 50 Pro', 56, 560); c.font = '500 32px Arial, sans-serif'; c.fillText('45W wired   ·   30W wireless', 56, 616);
      c.strokeStyle = '#3a424d'; c.lineWidth = 3; c.strokeRect(56, 690, w - 112, 250); c.fillStyle = '#8d97a3'; c.font = '500 27px Arial, sans-serif'; ['Rechargeable battery', 'Do not puncture, bend or heat', 'Service by trained staff only'].forEach((s, i) => c.fillText(s, 86, 752 + i * 58)); });
    const body = M(box(6.2, 8.1, .4, 0, 0, 0, .12), std({ color: 0x272c34, metalness: .55, roughness: .42 })), lab = M(new T.PlaneGeometry(5.9, 7.8), new T.MeshPhysicalMaterial({ map: t, roughness: .42, metalness: .15, clearcoat: .35 }), false); lab.position.z = .403;
    const cell = M(box(6.0, .34, .3, 0, 4.1, .03, .05), std({ color: 0xc9a44c, metalness: .7, roughness: .4 })), tab = M(merge([box(.9, .7, .03, 2.0, 4.45, .2, .01), box(.7, .28, .12, 2.0, 4.72, .16, .03)]), flexM);
    // charge bars that light when it is in
    const bars = new T.Group(); for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.PlaneGeometry(.62, .2), new T.MeshBasicMaterial({ color: 0x20262e })); b.position.set(-2.2 + i * .72, 0, .41); bars.add(b); } bars.position.y = .28;
    g.add(body, lab, cell, tab, bars); g.bars = bars; part('batt', g, { pos: [0, -.02, -.17], approach: [0, 0, 1] }); }

  // liquid cooling: channel sheet that covers chip and battery, layout after the official picture
  { const g = new T.Group();
    const s = poly([[-.75, 7.5], [3.2, 7.5], [3.3, 4.6], [2.0, 3.6], [3.4, 3.4], [3.4, -2.1], [2.3, -4.3], [1.5, -6.7], [-1.5, -6.7], [-2.3, -4.3], [-3.4, -2.1], [-3.4, 3.1], [-1.15, 3.2], [-1.15, 4.1]], .3);
    const base = M(ext(s, .045, .012, 5, 1), new T.MeshPhysicalMaterial({ color: 0x10161d, metalness: .55, roughness: .32, clearcoat: .7, transparent: true, opacity: .9 })); g.add(base);
    const z = .075, r = .26, Z = a => a.map(p => [p[0], p[1], 0]);
    const lines = [
      [[-.16, -5.4], [-.16, 6.85], [.2, 6.85], [.2, -5.4]], [[-.5, -1.2], [-.5, 7.2], [.54, 7.2], [.54, -1.2]],
      [[-.85, -5.6], [-.85, 3.1], [-1.35, 2.75], [-3.1, 2.75], [-3.1, 1.75], [-1.95, 1.75], [-1.95, 1.3], [-3.1, 1.3], [-3.1, -1.9], [-2.1, -4.6], [-1.2, -6.1]],
      [[-2.75, 2.4], [-1.55, 2.4], [-1.55, .85], [-2.75, .85], [-2.75, .4], [-1.55, .4], [-1.55, -.05], [-2.75, -.05], [-2.75, -.55], [-1.55, -.55], [-1.55, -1.0], [-2.75, -1.0], [-2.75, -1.8], [-1.75, -4.4]],
      [[-1.2, 2.3], [-1.2, -4.9]],
      [[.88, -5.6], [.88, 7.2], [2.95, 7.2], [2.95, 5.3], [2.4, 4.75], [1.75, 4.75], [1.3, 5.15], [1.3, 6.85], [2.6, 6.85], [2.6, 5.45], [2.25, 5.1], [1.9, 5.1], [1.65, 5.35], [1.65, 6.5], [2.25, 6.5], [2.25, 5.55]],
      [[1.22, 4.4], [1.22, 2.65], [2.35, 2.65], [2.35, 3.05], [3.1, 3.05], [3.1, 1.75], [1.95, 1.75], [1.95, 1.3], [3.1, 1.3], [3.1, -1.9], [2.1, -4.6], [1.2, -6.1]],
      [[2.75, 2.55], [2.75, 2.15], [1.55, 2.15], [1.55, .85], [2.75, .85], [2.75, .4], [1.55, .4], [1.55, -.05], [2.75, -.05], [2.75, -.55], [1.55, -.55], [1.55, -1.0], [2.75, -1.0], [2.75, -1.8], [1.75, -4.4]],
      [[1.2, 2.3], [1.2, -4.9]]];
    const tubes = M(merge(lines.map(l => { const q = pipe(Z(l), r, .118, .5); q.translate(0, 0, z); return q; })), flowM, false); g.add(tubes);
    const pump = M(merge([(() => { const c = new T.CylinderGeometry(.48, .52, .09, 32); c.rotateX(Math.PI / 2); c.translate(0, -3.2, .11); return c; })()]), silver), pr = M((() => { const c = new T.TorusGeometry(.36, .03, 8, 36); c.translate(0, -3.2, .16); return c; })(), flowM, false); g.add(pump, pr);
    part('cool', g, { pos: [0, 0, .245], approach: [0, 0, 1] }); }

  // GT shoulder triggers: two keys, one near each end of the camera-side edge
  { const g = new T.Group(), keys = []; const slit = std({ color: 0x0a1c18, emissive: GREEN, emissiveIntensity: .35, roughness: .3 });
    const sock = std({ color: 0x050608, roughness: .8 }), rim = std({ color: 0x8b95a5, metalness: 1, roughness: .3 });
    for (const y of [5.95, -5.95]) {
      const k = new T.Group(), a = new T.CapsuleGeometry(.2, 1.6, 6, 14); a.scale(.5, 1, 1);
      const pl = new T.CapsuleGeometry(.035, 1.15, 4, 8); pl.translate(-.095, 0, 0);
      const leg = box(.16, 1.2, .1, .14, 0, -.05, .02);
      k.add(M(merge([a, leg]), std({ color: 0x9aa6ba, metalness: .95, roughness: .28 })), M(pl, slit, false)); k.position.y = y; g.add(k); keys.push(k);
      const hole = new T.CapsuleGeometry(.215, 1.6, 6, 14); hole.scale(.12, 1, 1); hole.translate(-3.855, y, .02); phone.add(M(hole, sock, false));
      const ring = new T.TorusGeometry(.235, .018, 6, 40); ring.scale(1, 1, 1); const rp = ring.attributes.position; for (let i = 0; i < rp.count; i++) rp.setY(i, rp.getY(i) + Math.sign(rp.getY(i)) * .8); ring.rotateY(Math.PI / 2); ring.translate(-3.868, y, .02); phone.add(M(ring, rim, false));
    }
    g.keys = keys; g.slit = slit; part('trig', g, { pos: [-3.87, 0, .02], approach: [-1, 0, 0] }); }

  // screen, faces -z
  { const g = new T.Group(), gl = ext(rr(7.56, 16.08, .92), .09, .03, 14, 2); gl.translate(0, 0, -.045); g.add(M(gl, glassM));
    const bk = M(new T.ShapeGeometry(rr(7.1, 15.6, .7)), std({ color: 0x20242b, metalness: .7, roughness: .45 }), false); bk.position.z = .047; g.add(bk);
    const fx = M(merge([box(1.2, .9, .03, .9, -6.2, .05, .01), box(.9, .3, .06, .9, -5.7, .05, .02)]), flexM); g.add(fx);
    const dg = new T.ShapeGeometry(rr(7.16, 15.67, .72), 10), p = dg.attributes.position, u = dg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 7.16 + .5, p.getY(i) / 15.67 + .5);
    const hudT = ctex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 150px Arial, sans-serif'; c.fillText('144', 10, 150); c.fillStyle = '#2fe0a0'; c.font = '800 62px Arial, sans-serif'; c.fillText('FPS', 286, 150); c.fillStyle = '#fff'; c.font = '800 54px Arial, sans-serif'; c.fillText('GT 50 Pro', 12, 226); }); U.hud.value = hudT;
    const disp = new T.Mesh(dg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=vec2(1.-uv.x,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SCREEN })); disp.rotation.y = Math.PI; disp.position.z = -.047; disp.name = 'display';
    // rotation.y flips x, so undo it in the uv (vertex shader)
    disp.material.vertexShader = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    const ph = new T.CircleGeometry(.17, 24), hole = new T.Mesh(ph, new T.MeshBasicMaterial({ color: 0x000000 })); hole.rotation.y = Math.PI; hole.position.set(0, 7.36, -.0485); const lens = new T.Mesh(new T.CircleGeometry(.07, 20), std({ color: 0x1a2c4a, metalness: .6, roughness: .1 })); lens.rotation.y = Math.PI; lens.position.set(0, 7.36, -.049);
    g.add(disp, hole, lens); part('screen', g, { pos: [0, 0, -.37], approach: [0, 0, -1] }); }

  /* ---------- back cover (closes by itself at the end) ---------- */
  const cover = new T.Group();
  { const paint = new T.MeshPhysicalMaterial({ map: back, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: .0, color: 0xffffff, metalness: .35, roughness: .42, clearcoat: .5, clearcoatRoughness: .2, envMapIntensity: .6 });
    const body = rr(7.2, 15.7, .74), win = [[650, 95], [1212, 650], [1212, 1180], [1120, 1262], [180, 1262], [93, 1180], [93, 650]].map(p => P(p[0] / 3, 450 + p[1] / 3));
    body.holes.push(poly(win, [.25, .3, .5, .5, .5, .5, .3], T.Path));
    const add = (sh, d, z, b = .02, mat = paint) => { const g = planar(ext(sh, d, b, 8, 2)); g.translate(0, 0, z); const m = M(g, mat); cover.add(m); return m; };
    add(body, .09, 0, .025);
    add(poly(win, [.25, .3, .5, .5, .5, .5, .3]), .02, -.045, 0);                          // window floor
    const B = a => a.map(p => P(p[0] / 3, 450 + p[1] / 3));
    add(poly(B([[590, 185], [590, 292], [195, 728], [365, 1105], [430, 1155], [870, 1155], [935, 1105], [1110, 728], [715, 292], [715, 185], [650, 118]]), .1), .045, -.025, .012);   // plate
    add(poly(B([[540, 372], [765, 372], [805, 372], [755, 1040], [710, 1092], [590, 1092], [548, 1040], [500, 372]]), .1), .03, .018, .01);                                   // centre tongue
    add(poly(B([[592, 172], [592, 290], [545, 345], [125, 790], [104, 800], [100, 655]]), .06), .085, -.02, .02);                                                                 // V bars
    add(poly(B([[712, 172], [712, 290], [760, 345], [1180, 790], [1198, 800], [1204, 655]]), .06), .085, -.02, .02);
    const tz = .075, tp = (a, r) => { const q = pipe(B(a).map(p => [...p, 0]), r, .088, .8); q.translate(0, 0, tz); return q; };
    cover.add(M(merge([tp([[650, 182], [650, 745]], .1), tp([[520, 395], [578, 942], [722, 942], [783, 395]], .22), tp([[383, 545], [440, 965], [527, 1005]], .25), tp([[918, 545], [862, 965], [778, 1005]], .25)]), coverFlow, false));
    { const s = []; for (const p of B([[650, 152], [218, 722], [1083, 722], [415, 1094], [886, 1094]])) { const c = new T.CylinderGeometry(.075, .075, .05, 16); c.rotateX(Math.PI / 2); c.translate(p[0], p[1], .04); s.push(c); } for (const [x, y, a] of [[520, 372, -.1], [783, 372, .1], [385, 522, -.12], [918, 522, .12], [535, 1003, 1.2], [770, 1003, -1.2]]) { const c = new T.CapsuleGeometry(.11, .12, 4, 10); c.rotateZ(a); const q = B([[x, y]])[0]; c.translate(q[0], q[1], .07); s.push(c); } cover.add(M(merge(s), std({ color: 0x767f8e, metalness: 1, roughness: .3 }))); }
    // camera island
    const C = a => a.map(p => P(p[0] / 3, p[1] / 3));
    add(poly(C([[118, 105], [420, 105], [548, 215], [548, 640], [420, 765], [118, 765]]), [.85, .5, .3, .3, .5, .85]), .15, .07, .05);
    add(poly(C([[132, 115], [462, 115], [462, 750], [132, 750]]), .95), .07, .2, .03);
    for (const cy of [285, 583]) { const f = C([[162, cy - 131], [424, cy - 131], [424, cy + 131], [162, cy + 131]]); add(poly(f, .62), .09, .25, .035);
      const lensM = new T.MeshPhysicalMaterial({ map: back, metalness: 0, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.4 }); const k = C([[182, cy - 108], [406, cy - 108], [406, cy + 108], [182, cy + 108]]); add(poly(k, .55), .02, .335, .006, lensM);
      const c = C([[293, cy]])[0], ring = new T.TorusGeometry(.24, .02, 8, 36), eye = new T.SphereGeometry(.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); ring.translate(c[0], c[1], .352); eye.rotateX(Math.PI / 2); eye.scale(1, 1, .25); eye.translate(c[0], c[1], .352);
      cover.add(M(ring, blackM, false), M(eye, new T.MeshPhysicalMaterial({ color: 0x0a1630, roughness: .02, metalness: .4, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }), false)); }
    const f = C([[493, 285]])[0], fl = new T.Mesh((() => { const c = new T.CapsuleGeometry(.105, .38, 4, 12); c.scale(1, 1, .3); c.translate(f[0], f[1], .215); return c; })(), std({ color: 0xf6f0dc, emissive: 0xfff3d0, emissiveIntensity: .15, roughness: .35 })); cover.add(fl);
    cover.paint = paint; cover.flash = fl; }
  const coverSlot = new T.Object3D(); coverSlot.position.set(0, 0, .305); phone.add(coverSlot);

  for (const m of mats0) m.envMap = bench;
  return { phone, seats, bench, mats0, parts, slots, cover, coverSlot, U, mats: { frameM, pcbM, flowM, coverFlow, flowT, glassM }, GREEN, HOT };
}

/* ---------- what the display shows: 0 boot, 1 lock screen, 2 game (landscape) ---------- */
const SCREEN = `
precision highp float;
varying vec2 vUv; uniform float on,mode,time,fire; uniform sampler2D wall,hud;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ln(float d,float w){return smoothstep(w,0.,abs(d));}
vec3 game(vec2 uv){
  vec2 p=vec2(1.-uv.y,uv.x); float asp=2.19; vec2 q=vec2((p.x-.5)*asp,p.y-.56);
  q.x+=sin(time*.7)*.05; vec3 c;
  float sun=length(q-vec2(0.,.06));
  c=mix(vec3(.01,.05,.09),vec3(.0,.012,.04),smoothstep(0.,.45,q.y));
  c+=vec3(.1,.95,.62)*exp(-sun*5.5)*.55+vec3(.9,1.,.95)*smoothstep(.115,.105,sun)*step(.0,q.y)*(.55+.45*step(.35,fract(q.y*28.)));
  float m=.05+.07*abs(fract(q.x*1.7+.2)-.5)+.05*abs(fract(q.x*4.3)-.5)+.12*smoothstep(.25,1.,abs(q.x));
  if(q.y<m&&q.y>0.) c=mix(vec3(.0,.03,.045),vec3(.02,.35,.27),smoothstep(.012,.0,m-q.y));
  if(q.y<0.){
    float z=.16/(-q.y+.012); float x=q.x*z*3.2; float s=z+time*7.;
    c=vec3(.004,.012,.02);
    float road=smoothstep(1.25,1.2,abs(x));
    c+=vec3(.05,.9,.6)*(ln(fract(x*.7+.5)-.5,.03*z+.012)+ln(fract(s*.5)-.5,.05))*.22*(1.-road)*exp(-z*.16);
    c=mix(c,vec3(.012,.02,.03),road);
    c+=vec3(.15,1.,.7)*ln(abs(x)-1.22,.05)*1.6*exp(-z*.07);
    c+=vec3(1.)*ln(x,.035)*step(.5,fract(s*.35))*.8*exp(-z*.1);
    c+=vec3(.9,.2,.12)*ln(abs(x)-1.42,.045)*step(.5,fract(s*.5))*1.1*exp(-z*.07);
  }
  float a=atan(q.y,q.x),r=length(q); float k=h(vec2(floor(a*42.),1.)); float st=fract(k*7.-time*(1.2+k*1.6));
  c+=vec3(.5,1.,.85)*smoothstep(.08,.0,abs(st*1.5-r))*step(.72,k)*smoothstep(.22,.7,r)*.55;
  // rival ship + crosshair
  vec2 e=q-vec2(sin(time*1.3)*.22,.1+sin(time*2.1)*.03); float sh=abs(e.x)*.55+abs(e.y)*1.9-.055;
  c=mix(c,vec3(.02,.03,.05),smoothstep(.006,.0,sh)); c+=vec3(1.,.25,.15)*(smoothstep(.02,.0,length(e-vec2(.05,-.005)))+smoothstep(.02,.0,length(e+vec2(.05,.005))));
  float cr=ln(length(e)-.085,.005)+(ln(e.x,.004)+ln(e.y,.004))*step(.06,length(e))*step(length(e),.115); c+=vec3(.8,1.,.9)*cr*.8;
  c+=(vec3(1.,.75,.35)*exp(-length(e)*16.)*2.)*fire;
  // thumbs' trigger marks and HUD
  c+=vec3(1.,.28,.2)*(ln(length(q-vec2(-.98,.33))-.05,.006)+ln(length(q-vec2(.98,.33))-.05,.006))*(.5+fire*2.);
  vec2 hu=(p-vec2(.075,.70))/vec2(.21,.23); if(hu.x>0.&&hu.x<1.&&hu.y>0.&&hu.y<1.){vec4 t=texture2D(hud,hu); c=mix(c,t.rgb,t.a);}
  vec2 b=(p-vec2(.40,.07))/vec2(.2,.022); if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.) c=mix(c,b.x<.86?vec3(.18,.9,.62):vec3(.1),.9);
  return c;
}
void main(){
  vec3 w=texture2D(wall,vUv).rgb*1.35, c=vec3(0.);
  float y=abs(vUv.y-.5), b=clamp(mode,0.,1.), g=clamp(mode-1.,0.,1.);
  vec3 boot=vec3(.6,1.,.86)*(exp(-y*mix(220.,2.2,b))*(1.-b)*2.);
  c=boot+w*smoothstep(0.,.02,b*.62-y)*b;
  if(g>.001) c=mix(c,pow(clamp(game(vUv),0.,1.),vec3(2.2)),g);
  gl_FragColor=vec4(c*on,1.);
  #include <colorspace_fragment>
}`;
