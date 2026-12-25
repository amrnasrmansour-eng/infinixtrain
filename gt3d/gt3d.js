/* GT 50 Pro: 3D assembly for stage 1 of Play & Learn.
   mount(host, {t, placed, onPlace, onMiss, onMessage, onDone, base, snd}) -> {destroy, replay}
   t(key) returns text in the current language. The page owns score and texts; this file owns the scene. snd is the page's sound engine (sound.js). */
import * as T from './three.slim.min.js';
import { buildPhone } from './model.js';
import { studio, benchEnv } from './stage.js';

const gsap = globalThis.gsap;
export const ORDER = ['screen', 'chip', 'cool', 'batt', 'trig'];
export const ZONE_OF = { screen: 'front', chip: 'core', cool: 'core2', batt: 'power', trig: 'edge' };
const ZONES = { front: null, core: [1.35, 5.45, .3], core2: [.1, 2.7, .3], power: [0, -1.5, .3], edge: [-3.86, 0, .1] };
const FIT = { screen: [7.6, 16.1], chip: [1.5, 1.5], cool: [6.8, 14.2], batt: [6.2, 8.8], trig: [2.4, 4.2] };
const HOLD = { screen: .62, chip: 1.5, cool: .72, batt: .85, trig: 1.1 };
const HERO = { top: 136, bottom: 128 };                // room for the title and the spec chips at the end
const HOME = { x: -.14, y: .3, z: 0 };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function supported() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return true; } catch (e) { return false; }
}
const browserCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImage = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.needsUpdate = true; ok(t); }; i.onerror = () => no(new Error('image ' + u)); i.src = u; });

/* ------------------------------------------------------------------ scene */
export class Scene3D {
  constructor(renderer, tex, makeCanvas) {
    this.r = renderer; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(28, 1, .5, 200);
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    this.studio = studio(renderer, this.scene, makeCanvas);
    Object.assign(this, buildPhone({ makeCanvas, tex, bench: benchEnv(renderer), aniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }));
    this.rig = new T.Group(); this.rig.add(this.phone); this.scene.add(this.rig);
    this.rot = { ...HOME }; this.view = { fx: 0, fy: 0, zoom: 1, shift: 1 }; this.shake = { v: 0 }; this.orbit = { x: 0, y: 0 };
    this.flow = { speed: 0, off: 0 }; this.spin = 0; this.pads = { top: 40, bottom: 120 }; this.fit = 40;
    this.hold = {}; this.keySpread = { v: 1 };
    for (const id of ORDER) { const g = new T.Group(); g.add(this.parts[id]); this.scene.add(g); this.hold[id] = { g, where: 'tray', pos: V(), quat: new T.Quaternion(), scale: 1, tp: V(), tq: new T.Quaternion(), ts: 1, k: 0, d: 2.6, press: 0 }; }
    this.fx(makeCanvas); this.setKeys(0); this.demo(true);
  }
  fx(makeCanvas) {
    const c = makeCanvas(64, 64), g = c.getContext('2d'), l = g.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, '#fff'); l.addColorStop(.35, 'rgba(255,255,255,.55)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64);
    const dot = new T.CanvasTexture(c), n = this.N = 150, geo = new T.BufferGeometry(); this.pp = new Float32Array(n * 3).fill(999); this.pc = new Float32Array(n * 3); this.pv = new Float32Array(n * 3); this.pl = new Float32Array(n);
    geo.setAttribute('position', new T.BufferAttribute(this.pp, 3)); geo.setAttribute('color', new T.BufferAttribute(this.pc, 3));
    this.points = new T.Points(geo, new T.PointsMaterial({ size: .6, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.points.frustumCulled = false; this.scene.add(this.points);
    this.rings = [0, 1].map(() => { const m = new T.Mesh(new T.RingGeometry(.955, 1, 96), new T.MeshBasicMaterial({ color: 0x8dffd6, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.visible = false; this.scene.add(m); return m; }); this.ri = 0;
    // speed lines behind the phone
    const R = 46, q = new T.PlaneGeometry(.035, 5), im = this.lines = new T.InstancedMesh(q, new T.MeshBasicMaterial({ color: 0x57ffc4, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), R); im.frustumCulled = false; im.visible = false; this.lineS = Array.from({ length: R }, (_, i) => ({ x: (Math.sin(i * 12.9) * 43758.5 % 1) * 13, y: (Math.sin(i * 78.2) * 12543.1 % 1) * 20, z: -2.4 + (i % 5) * .5, v: 22 + (i * 7 % 13) * 3, s: .5 + (i % 4) * .4 })); this.scene.add(im); this.mm = new T.Matrix4();
    // wide soft glow under the phone for the finale
    this.aura = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ map: dot, color: 0x0fae78, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); this.aura.position.z = -2.7; this.scene.add(this.aura);
  }
  demo(on) { this.U.on.value = on ? .75 : 0; this.U.mode.value = on ? 1 : 0; }   // the loose screen shows its lock screen, so nobody mistakes it for a black slab
  setKeys(k) { this.parts.trig.keys.forEach((o, i) => { const s = i ? -1 : 1; o.position.y = lerp(s * 1.12, s * 5.95, k); }); }
  resize(w, h, pads) {
    this.W = w; this.H = h; if (pads) this.pads = pads; const c = this.cam; c.aspect = w / h;
    this.place();
  }
  /* distance that fits a box of units into the free area */
  distFor(uw, uh, shift = this.view.shift) {
    const t = Math.tan(this.cam.fov * Math.PI / 360) * 2, free = this.H - (this.pads.top + this.pads.bottom) * shift;
    return Math.max(uh / t * this.H / free, uw / t / this.cam.aspect);
  }
  place() {
    const v = this.view, c = this.cam, d = lerp(this.distFor(9.4, 17, v.shift), this.distFor(18.4, 9, 0), v.land || 0) / v.zoom;
    const s = this.shake.v, t = this.time || 0, sx = s * Math.sin(t * 91) * .22, sy = s * Math.cos(t * 77) * .22;
    c.position.set(v.fx + sx, v.fy - d * .2 + sy, d); c.lookAt(v.fx + sx * .4, v.fy + sy * .4, 0);
    c.setViewOffset(this.W, this.H, 0, (this.pads.bottom - this.pads.top) / 2 * v.shift, this.W, this.H); c.updateMatrixWorld();
    this.rig.rotation.set(this.rot.x + this.orbit.x, this.rot.y + this.orbit.y + this.spin, this.rot.z, 'ZXY'); this.rig.updateMatrixWorld(true);
  }
  ray(px, py) { const n = V(px / this.W * 2 - 1, 1 - py / this.H * 2, .5).unproject(this.cam), o = this.cam.position; return [o.clone(), n.sub(o).normalize()]; }
  onZ(px, py, z) { const [o, d] = this.ray(px, py); return o.add(d.multiplyScalar((z - o.z) / d.z)); }
  toPhone(px, py) {                                     // screen point -> phone's own flat coordinates
    const [o, d] = this.ray(px, py), inv = this.phone.matrixWorld.clone().invert(); o.applyMatrix4(inv); d.transformDirection(inv); if (Math.abs(d.z) < 1e-3) return null; return o.add(d.multiplyScalar((.2 - o.z) / d.z));
  }
  toScreen(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.W, (1 - p.y) / 2 * this.H]; }
  isFront() { return Math.cos(this.rot.y + this.orbit.y) < 0; }
  trayPose(id, box, sel) {                              // box: centre and size in px
    const h = this.hold[id], z = 5, a = this.onZ(box.x, box.y, z), b = this.onZ(box.x + 10, box.y, z), upp = a.distanceTo(b) / 10, f = FIT[id];
    h.ts = Math.min(box.w * upp / f[0], box.h * upp / f[1]) * (sel ? 1.16 : 1); h.tp.copy(a); if (sel) h.tp.y += 8 * upp;
    const e = id === 'screen' ? [-.12, Math.PI + .42, .04] : id === 'trig' ? [-.1, .85, 0] : [-.2, .34, id === 'chip' ? .06 : -.05];
    h.tq.setFromEuler(new T.Object3D().rotation.set(e[0], e[1] + (sel ? .25 : 0), e[2], 'YXZ'));
  }
  dragPose(id, px, py) {
    const h = this.hold[id], a = this.onZ(px, py, 4.2); h.tp.copy(a); h.ts = HOLD[id]; h.tq.copy(this.rig.quaternion);
    if (id === 'screen' && !this.isFront()) h.tq.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI));
    if (id === 'trig') h.tq.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), .5));
  }
  /* outlines on the empty seats; the cooling one appears once chip and battery are in */
  marks(pulse) { const w = i => this.hold[i].where !== 'in', k = pulse ? .55 + .45 * Math.sin((this.time || 0) * 5) : .8; for (const i in this.seats) { const o = this.seats[i]; o.visible = this.hold[i].where !== 'fly' && w(i) && (i !== 'cool' || (!w('chip') && !w('batt'))); o.material.opacity = k; } }
  open(on) { for (const m of this.mats0) m.envMap = on ? this.bench : null; }
  seat(id) { const h = this.hold[id]; h.where = 'in'; this.slots[id].add(this.parts[id]); h.g.visible = false; if (id === 'trig') this.setKeys(1); }
  burst(at, n, col, pow = 9, up = 1) {
    const c = new T.Color(col); for (let i = 0; i < n; i++) { const k = this.pi = ((this.pi || 0) + 1) % this.N, a = Math.random() * 6.283, s = pow * (.35 + Math.random()); this.pp.set([at.x, at.y, at.z], k * 3); this.pv.set([Math.cos(a) * s, Math.sin(a) * s, (Math.random() * .9 + .1) * s * .6 * up], k * 3); const w = Math.random() * .6; this.pc.set([lerp(c.r, 1, w), lerp(c.g, 1, w), lerp(c.b, 1, w)], k * 3); this.pl[k] = .5 + Math.random() * .7; }
  }
  ring(at, size, col = 0x8dffd6, quat = this.rig.quaternion, dur = .8) {
    const m = this.rings[this.ri++ % 2]; m.visible = true; m.position.copy(at); m.quaternion.copy(quat); m.material.color.set(col);
    gsap.fromTo(m.scale, { x: .2, y: .2, z: 1 }, { x: size, y: size, duration: dur, ease: 'power3.out' }); gsap.fromTo(m.material, { opacity: .9 }, { opacity: 0, duration: dur, ease: 'power1.in', onComplete: () => m.visible = false });
  }
  update(dt) {
    this.time = (this.time || 0) + dt; this.U.time.value += dt;
    this.place();
    const e = 1 - Math.exp(-dt * 16);
    for (const id of ORDER) {
      const h = this.hold[id]; if (h.where === 'in') continue; const g = h.g;
      if (h.where === 'fly') {
        const s = this.slots[id], w = s.getWorldPosition(V()), q = s.getWorldQuaternion(new T.Quaternion()), a = V(...s.approach).multiplyScalar(h.d).applyQuaternion(q); w.add(a);
        g.position.lerpVectors(h.from.p, w, h.k); g.position.z += Math.sin(h.k * Math.PI) * 2.2; g.quaternion.slerpQuaternions(h.from.q, q, h.k); g.scale.setScalar(lerp(h.from.s, 1, h.k)); if (id === 'trig') this.setKeys(h.k);
      } else { g.position.lerp(h.tp, e); g.quaternion.slerp(h.tq, e); g.scale.setScalar(lerp(g.scale.x, h.ts, e)); }
    }
    this.marks(this.picking); if (this.flow.speed) this.mats.flowT.offset.x = (this.mats.flowT.offset.x - dt * this.flow.speed) % 1;
    let live = false; for (let i = 0; i < this.N; i++) if (this.pl[i] > 0) { live = true; this.pl[i] -= dt; const j = i * 3; for (let k = 0; k < 3; k++) { this.pp[j + k] += this.pv[j + k] * dt; this.pv[j + k] *= 1 - dt * 2.4; } const f = this.pl[i] < .3 ? 1 - dt * 6 : 1; this.pc[j] *= f; this.pc[j + 1] *= f; this.pc[j + 2] *= f; if (this.pl[i] <= 0) this.pp.fill(999, j, j + 3); }
    if (live || this.wasLive) { this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true; } this.wasLive = live; this.points.visible = live;
    if (this.lines.visible) { this.lineS.forEach((l, i) => { l.y -= l.v * dt; if (l.y < -16) l.y = 16; this.mm.makeScale(1, l.s, 1).setPosition(l.x, l.y, l.z); this.lines.setMatrixAt(i, this.mm); }); this.lines.instanceMatrix.needsUpdate = true; }
  }
  render() { this.r.render(this.scene, this.cam); }

  /* --- one part goes in --- */
  install(id, snd, done) {
    const h = this.hold[id], s = this.slots[id], g = h.g, v = this.view, tl = gsap.timeline();
    h.from = { p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.x }; h.where = 'fly'; h.k = 0; h.d = id === 'chip' ? 1.8 : id === 'trig' ? 1.6 : 3;
    const pose = { screen: { x: -.12, y: Math.PI - .26 }, trig: { x: -.1, y: .92 }, chip: { x: -.3, y: .26 }, batt: { x: -.3, y: .34 }, cool: { x: -.3, y: .3 } }[id];
    const look = { screen: [0, 0, 1], trig: [-1.2, 1.6, 1.12], chip: [1.1, 4.4, 2.1], batt: [0, 0, 1.18], cool: [0, .8, 1.12] }[id];
    const turn = Math.round((this.rot.y - pose.y) / (Math.PI * 2)) * Math.PI * 2;
    tl.to(this.orbit, { x: 0, y: 0, duration: .5, ease: 'power2.out' }, 0)
      .to(this.rot, { x: pose.x, y: pose.y + turn, duration: id === 'screen' && !this.isFront() ? .85 : .6, ease: 'power2.inOut' }, 0)
      .to(v, { fx: look[0], fy: look[1], zoom: look[2], duration: .75, ease: 'power2.inOut' }, 0)
      .to(h, { k: 1, duration: .75, ease: 'power2.inOut' }, 0)
      .add(() => { snd('whoosh'); if (id === 'screen') gsap.to(this.U.on, { value: 0, duration: .5 }); }, .1)
      .to(h, { d: 0, duration: id === 'cool' || id === 'screen' ? .34 : .24, ease: 'power3.in' }, '>-.02')
      .add(() => {
        this.seat(id); const p = s.getWorldPosition(V()), heavy = id === 'batt' ? 1 : id === 'screen' ? .8 : id === 'cool' ? .6 : .45;
        if (id === 'trig') { this.parts.trig.keys.forEach(k => this.burst(k.getWorldPosition(V()), 14, 0x8dffd6, 6)); } else this.burst(p, id === 'chip' ? 26 : 34, id === 'chip' ? 0x2fe0a0 : 0xdfeaff, id === 'chip' ? 6 : 12);
        this.ring(p, { chip: 2.4, batt: 7, cool: 9, trig: 4, screen: 10 }[id]); snd('snap', heavy); this.buzz(heavy);
        gsap.fromTo(this.shake, { v: heavy }, { v: 0, duration: .45, ease: 'power2.out' });
      })
      .add(this.effect(id, snd), '<')
      .to(v, { fx: 0, fy: 0, zoom: 1, duration: .8, ease: 'power2.inOut' }, '>-.25')
      .to(this.rot, { ...HOME, y: HOME.y + turn, duration: .9, ease: 'power2.inOut' }, '<')
      .add(done, '>-.35');
    return this.tl = tl;
  }
  effect(id, snd) {
    const tl = gsap.timeline(), m = this.mats, p = this.parts;
    if (id === 'chip') tl.to(p.chip.halo.material, { opacity: .85, duration: .25 }).to(m.pcbM, { emissiveIntensity: 2.2, duration: .4 }, 0).add(() => snd('charge'), 0).to(p.chip.halo.material, { opacity: .16, duration: .9 }, .5).to(m.pcbM, { emissiveIntensity: .35, duration: .9 }, .6);
    if (id === 'batt') p.batt.bars.children.forEach((b, i) => tl.add(() => { b.material.color.set(0x2fe0a0).multiplyScalar(1.6); snd('tick', i); }, .16 + i * .15)), tl.to({}, { duration: .5 });
    if (id === 'cool') tl.to(m.flowM, { emissiveIntensity: 1.35, duration: .7 }, 0).to(this.flow, { speed: .9, duration: .5 }, 0).add(() => snd('flow'), 0).to(this.flow, { speed: .28, duration: .9 }, .9).to(m.flowM, { emissiveIntensity: .95, duration: .6 }, 1);
    if (id === 'trig') { const hit = t => tl.add(() => { this.press(); snd('click'); }, t); hit(.25); hit(.55); hit(.75); tl.to({}, { duration: .3 }); }
    if (id === 'screen') tl.set(this.U.mode, { value: 0 }).fromTo(this.U.on, { value: 0 }, { value: 1, duration: .12 }).add(() => snd('charge'), 0).to(this.U.mode, { value: .35, duration: .45 }, .1).to(this.U.on, { value: 0, duration: .5 }, .8);
    return tl;
  }
  press() { const t = this.parts.trig; t.slit.emissive.set(0xff4a38); t.slit.emissiveIntensity = 3; t.keys.forEach(k => gsap.fromTo(k.position, { x: .06 }, { x: 0, duration: .22 })); gsap.to(t.slit, { emissiveIntensity: .7, duration: .3, onComplete: () => t.slit.emissive.set(this.GREEN) }); }
  buzz(p) { try { if (globalThis.navigator && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(Math.round(12 + p * 26)); } catch (e) { } }

  /* --- everything already in (resume) --- */
  settle(ids) { for (const id of ids) { this.seat(id); if (id === 'screen') this.demo(false); if (id === 'cool') { this.flow.speed = .28; this.mats.flowM.emissiveIntensity = .95; } if (id === 'chip') { this.mats.pcbM.emissiveIntensity = .35; this.parts.chip.halo.material.opacity = .16; } if (id === 'batt') this.parts.batt.bars.children.forEach(b => b.material.color.set(0x2fe0a0)); } }

  /* --- finale: cover closes, power on, game, hero --- */
  finale(snd, say, done) {
    const v = this.view, r = this.rot, m = this.mats, U = this.U, cv = this.cover, tl = gsap.timeline(), PI = Math.PI;
    this.finaleReset(); r.y = r.y % (PI * 2); const c = { z: 15, rx: -.5, ry: .5 }; this.coverSlot.add(cv); cv.visible = false;
    const setC = () => { cv.visible = true; cv.position.z = c.z; cv.rotation.set(c.rx, c.ry, 0); };
    const shake = (p, d = .6) => gsap.fromTo(this.shake, { v: p }, { v: 0, duration: d, ease: 'power2.out' });
    const shot = t => tl.add(() => { this.press(); snd('shot'); gsap.fromTo(U.fire, { value: 1 }, { value: 0, duration: .28 }); shake(.35, .25); }, t);
    // energy
    tl.to(this.orbit, { x: 0, y: 0, duration: .5 }, 0).to(r, { x: -.24, y: 0, z: 0, duration: .8, ease: 'power2.inOut' }, 0).to(v, { shift: 0, fx: 0, fy: 0, zoom: .95, duration: .9, ease: 'power2.inOut' }, 0)
      .add(() => { snd('riser', 2); say('power'); }, .25).to(m.pcbM, { emissiveIntensity: 3, duration: 1.1, ease: 'power2.in' }, .3).to(this.parts.chip.halo.material, { opacity: 1, duration: 1.1, ease: 'power2.in' }, .3).to(m.flowM, { emissiveIntensity: 2.4, duration: 1.1 }, .3).to(this.flow, { speed: 2.2, duration: 1.1 }, .3).to(v, { zoom: 1.12, duration: 1.5, ease: 'power1.in' }, .6)
      .to(this.studio.key, { intensity: 2, duration: .9 }, 1).to(this.studio.fill, { intensity: 0, duration: .9 }, 1).to(this.studio.key, { intensity: 1.1, duration: .6 }, 3).to(this.studio.key, { intensity: 2.6, duration: .9 }, 10)
      // cover slams shut
      .to(c, { z: 1.2, rx: -.06, ry: .04, duration: .75, ease: 'power2.out', onUpdate: setC }, 1.05).to(c, { z: 0, rx: 0, ry: 0, duration: .2, ease: 'power4.in', onUpdate: setC }, 1.9)
      
      .add(() => { this.open(false); this.parts.cool.visible = false; const p = this.rig.getWorldPosition(V()); this.ring(p, 17, 0x8dffd6, undefined, 1.1); this.ring(p, 11, 0xffffff, undefined, .7); this.burst(V(0, 0, 1), 90, 0x2fe0a0, 24); snd('boom'); this.buzz(1.6); shake(1.6, .8); }, 2.1)
      .fromTo(m.coverFlow, { emissiveIntensity: 0 }, { emissiveIntensity: 2.8, duration: .18 }, 2.14).to(m.coverFlow, { emissiveIntensity: 1.5, duration: .7 }, 2.4).fromTo(cv.paint, { emissiveIntensity: 0 }, { emissiveIntensity: 3, duration: .18 }, 2.14).to(cv.paint, { emissiveIntensity: 1.4, duration: .8 }, 2.4).fromTo(cv.flash.material, { emissiveIntensity: 6 }, { emissiveIntensity: .2, duration: .9 }, 2.14)
      .fromTo(this.aura.material, { opacity: 0 }, { opacity: .5, duration: .25 }, 2.12).to(this.aura.material, { opacity: .2, duration: .9 }, 2.4).to(v, { zoom: 1, duration: .5, ease: 'power3.out' }, 2.12)
      // spin to the front and wake up
      .add(() => { this.lines.visible = true; snd('whoosh', 1); }, 2.95).to(this.lines.material, { opacity: .55, duration: .4 }, 2.95).to(r, { x: -.1, y: PI * 3 - .22, duration: 1.7, ease: 'power3.inOut' }, 2.9).to(v, { zoom: .86, duration: .8, ease: 'power2.out' }, 2.9).to(v, { zoom: 1.06, duration: .9, ease: 'power2.inOut' }, 3.7)
      .set(U.mode, { value: 0 }, 4.3).to(U.on, { value: 1, duration: .1 }, 4.35).add(() => snd('power'), 4.35).to(U.mode, { value: 1, duration: 1.0, ease: 'power2.inOut' }, 4.5).to(this.lines.material, { opacity: .12, duration: .8 }, 4.4)
      // landscape, game on
      .to(r, { x: -.12, y: PI * 3 + .1, z: PI / 2, duration: .9, ease: 'power3.inOut' }, 5.7).to(v, { land: 1, zoom: 1, duration: .9, ease: 'power3.inOut' }, 5.7).add(() => { snd('riser', 1.1); say('fps'); }, 6.0).to(U.mode, { value: 2, duration: .35 }, 6.25).to(this.lines.material, { opacity: .6, duration: .4 }, 6.3)
      .to(v, { zoom: 1.5, duration: 1.7, ease: 'power2.inOut' }, 6.7).to(v, { zoom: 1.02, duration: .7, ease: 'power3.inOut' }, 8.75);
    [7.0, 7.22, 7.44, 7.95, 8.1, 8.25, 8.4, 9.2, 9.36].forEach(shot);
    // hero
    tl.add(() => { say('hero'); snd('whoosh', 1); }, 9.95).to(this.pads, { top: HERO.top, bottom: HERO.bottom, duration: .1 }, 9.5).to(r, { x: -.2, y: PI * 4 + .55, z: 0, duration: 1.3, ease: 'power3.inOut' }, 9.9).to(v, { land: 0, shift: 1, zoom: 1, duration: 1.3, ease: 'power3.inOut' }, 9.9).to(U.mode, { value: 1, duration: .5 }, 10.1).to(this.lines.material, { opacity: 0, duration: .8 }, 10.2).add(() => { this.lines.visible = false; }, 11.05)
      .add(() => { this.ring(V(0, 0, .5), 14, 0x8dffd6, undefined, 1); snd('chord'); }, 11.05).fromTo(m.coverFlow, { emissiveIntensity: 3 }, { emissiveIntensity: 1.5, duration: 1.1 }, 11.05).to(this.flow, { speed: .45, duration: 1 }, 11)
      .add(() => done(), 11.6);
    return this.tl = tl;
  }
  finaleReset() { this.studio.key.intensity = 3.3; this.studio.fill.intensity = .8; this.open(true); this.U.on.value = 0; this.U.mode.value = 0; this.parts.cool.visible = true; this.spin = 0; this.view.land = 0; this.lines.material.opacity = 0; this.lines.visible = false; this.mats.coverFlow.emissiveIntensity = 0; this.cover.paint.emissiveIntensity = 0; }
  heroNow() { this.studio.key.intensity = 2.6; this.studio.fill.intensity = 0; this.open(false); this.settle(ORDER.filter(i => this.hold[i].where !== 'in')); this.coverSlot.add(this.cover); this.cover.visible = true; this.cover.position.z = 0; this.cover.rotation.set(0, 0, 0); this.parts.cool.visible = false; this.mats.coverFlow.emissiveIntensity = 1.5; this.cover.paint.emissiveIntensity = 1.4; this.aura.material.opacity = .2; this.flow.speed = .45; this.U.on.value = 1; this.U.mode.value = 1; Object.assign(this.rot, { x: -.2, y: .55, z: 0 }); Object.assign(this.view, { land: 0, shift: 1, zoom: 1, fx: 0, fy: 0 }); Object.assign(this.pads, HERO); this.shake.v = 0; this.lines.visible = false; }
  dispose() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } }); }
}

/* ------------------------------------------------------------------ page side */
export async function mount(host, o) {
  const t = o.t, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (c, tag = 'div', x = {}) => { const e = document.createElement(tag); e.className = c; Object.assign(e, x); return e; };
  host.classList.add('g3'); host.textContent = '';
  const cv = el('g3-cv', 'canvas'), load = el('g3-load', 'div', { textContent: t('loading') }), top = el('g3-top'), zones = el('g3-zones'), tray = el('g3-tray'), big = el('g3-big'), hint = el('g3-hint'), stats = el('g3-stats');
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', t('canvas')); big.setAttribute('aria-hidden', 'true');
  const btn = (cls, key, icon) => { const b = el(cls, 'button', { type: 'button' }); b.innerHTML = icon; const s = el('', 'span', { textContent: t(key) }); b.append(s); return b; };
  const I = { flip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>', off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6"/></svg>', on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>' };
  const bFlip = btn('g3-b', 'flip', I.flip), bSnd = btn('g3-b', 'soundOff', I.off), snd = o.snd || (() => { }), bSkip = btn('g3-b g3-skip', 'skip', ''); bSkip.hidden = true; top.append(bFlip, bSnd, bSkip);
  const drawSnd = () => { const on = snd.on(); bSnd.setAttribute('aria-pressed', String(on)); bSnd.innerHTML = on ? I.on : I.off; bSnd.append(el('', 'span', { textContent: t(on ? 'soundOn' : 'soundOff') })); };
  if (o.snd) drawSnd(); else bSnd.hidden = true;
  host.append(cv, zones, hint, stats, big, tray, top, load);

  const [back, glow, screen] = await Promise.all(['back.webp', 'back-glow.webp', 'screen.webp'].map(f => loadImage(o.base + f)));
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  const s = new Scene3D(r, { back, glow, screen }, browserCanvas);
  let fin = null, dpr = Math.min(devicePixelRatio || 1, 2), alive = true, seen = true, until = 0, last = 0, busy = false, sel = null, drag = null, finished = false, boxes = {}, slow = 0, raf = 0, odd = 0;
  const kick = (sec = .6) => { until = Math.max(until, performance.now() + sec * 1000); };
  const placed = { ...o.placed }, left = () => ORDER.filter(i => !placed[i]);

  /* tray + place labels */
  const pb = {}, zb = {};
  for (const id of ORDER) { const b = el('g3-part', 'button', { type: 'button' }); b.dataset.id = id; b.append(el('g3-slot'), el('', 'span', { textContent: t('n_' + id) })); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', t('full_' + id)); tray.append(b); pb[id] = b; }
  for (const z of Object.keys(ZONES)) { const b = el('g3-zone', 'button', { type: 'button' }); b.dataset.z = z; b.append(el('', 'b', { textContent: t('z_' + z) }), el('', 'small', { textContent: t('h_' + z) })); zones.append(b); zb[z] = b; }

  const measure = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setPixelRatio(dpr); r.setSize(w, h, false);
    s.resize(w, h, finished || fin ? null : { top: top.offsetHeight + 14, bottom: tray.offsetHeight + 8 });
    const R = host.getBoundingClientRect(); for (const id of ORDER) { const q = pb[id].querySelector('.g3-slot').getBoundingClientRect(); boxes[id] = { x: q.left - R.left + q.width / 2, y: q.top - R.top + q.height / 2, w: q.width, h: q.height }; }
    poseTray(); kick();
  };
  const poseTray = () => { for (const id of ORDER) if (s.hold[id].where === 'tray' && !(drag && drag.id === id && drag.moved)) s.trayPose(id, boxes[id], sel === id); };
  const showZones = () => {
    const on = !!sel && !busy; s.picking = on; host.classList.toggle('picking', on); if (!on) return; const W = s.W, front = s.isFront();
    for (const z in ZONES) { const b = zb[z], id = ORDER.find(i => ZONE_OF[i] === z), hide = placed[id] || (front && z !== 'front' && z !== 'edge'); b.hidden = hide; if (hide) continue;
      let x, y; if (z === 'front') { [x, y] = s.toScreen(front ? s.phone.localToWorld(V(0, 0, -.4)) : s.phone.localToWorld(V(0, -6.6, .3))); } else [x, y] = s.toScreen(s.phone.localToWorld(V(...ZONES[z])));
      const bw = b.offsetWidth / 2 + 6; b.style.transform = `translate(${clamp(x, bw, W - bw)}px,${y}px) translate(-50%,-50%)`; }
  };
  const select = id => { sel = id; for (const k of ORDER) pb[k].setAttribute('aria-pressed', String(k === id)); poseTray(); showZones(); say(id ? t('tapPlace').replace('{0}', t('full_' + id)) : ''); kick(1); };
  const say = m => { hint.textContent = m; hint.classList.toggle('on', !!m); };

  const back2tray = id => { s.hold[id].where = 'tray'; poseTray(); kick(1); };
  const attempt = (id, z) => {
    if (busy || !id || placed[id]) return;
    if (ZONE_OF[id] !== z) { snd('wrong'); s.buzz(.2); o.onMiss(id); const h = s.hold[id].g.position; gsap.fromTo(h, { x: h.x - .5 }, { x: h.x + .5, duration: .07, repeat: 3, yoyo: true, onComplete: () => back2tray(id) }); pb[id].classList.remove('no'); void pb[id].offsetWidth; pb[id].classList.add('no'); kick(1.4); return; }
    if (id === 'cool' && !(placed.chip && placed.batt)) { snd('tick', 0); o.onMessage(t('order')); back2tray(id); return; }
    placed[id] = 1; busy = true; sel = null; showZones(); say(''); pb[id].disabled = true; pb[id].setAttribute('aria-pressed', 'false'); bFlip.disabled = true; o.onPlace(id);
    const tl = s.install(id, snd, () => { busy = false; bFlip.disabled = false; if (!left().length) finale(); }); if (reduce) tl.timeScale(1.8); kick(tl.duration() + .6);
  };
  /* which place is under this point? */
  const zoneAt = (id, x, y) => {
    for (const z in zb) { const b = zb[z]; if (b.hidden) continue; const q = b.getBoundingClientRect(), R = host.getBoundingClientRect(); if (Math.abs(x - (q.left - R.left + q.width / 2)) < q.width / 2 + 6 && Math.abs(y - (q.top - R.top + q.height / 2)) < q.height / 2 + 6) return z; }
    const p = s.toPhone(x, y); if (!p || Math.abs(p.x) > 5.4 || Math.abs(p.y) > 8.8) return null; if (id === 'screen') return 'front';       // the phone turns over by itself
    if (s.isFront()) return id === 'trig' && p.x < -2.8 ? 'edge' : 'front';
    const right = ZONE_OF[id]; if (id === 'trig') return p.x < -2.2 ? 'edge' : p.y > 4.2 ? 'core' : 'power'; if (p.x < -4.1) return 'edge';
    if (id === 'cool') return 'core2'; if (id === 'chip' && Math.hypot(p.x - 1.35, p.y - 5.45) < 2.1) return 'core'; if (id === 'batt' && p.y < 4.6) return 'power';
    return p.y > 4.2 ? 'core' : p.y > -4.4 ? 'power' : right === 'power' ? 'power' : 'front';
  };
  const at = e => { const R = host.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  tray.addEventListener('pointerdown', e => { const b = e.target.closest('.g3-part'); if (!b || b.disabled || busy || finished) return; const id = b.dataset.id; drag = { id, x: e.clientX, y: e.clientY, moved: false, lift: e.pointerType === 'touch' ? 46 : 8, was: sel === id }; try { b.setPointerCapture(e.pointerId); } catch (x) { } snd('pick'); select(id); });
  tray.addEventListener('pointermove', e => { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.moved = true; host.classList.add('dragging'); const [x, y] = at(e); drag.px = x; drag.py = y - drag.lift; s.dragPose(drag.id, x, drag.py); const z = zoneAt(drag.id, x, drag.py); for (const k in zb) zb[k].classList.toggle('near', k === z); kick(.8); });
  const drop = e => { if (!drag) return; const d = drag; drag = null; host.classList.remove('dragging'); for (const k in zb) zb[k].classList.remove('near'); if (!d.moved || e.type === 'pointercancel') { if (d.moved) back2tray(d.id); return; } const z = zoneAt(d.id, d.px, d.py); d.done = true; swallow = performance.now(); if (z) attempt(d.id, z); if (!placed[d.id]) { if (!z) back2tray(d.id); select(d.id); } };
  let swallow = 0; tray.addEventListener('pointerup', drop); tray.addEventListener('pointercancel', drop);
  tray.addEventListener('click', e => { const b = e.target.closest('.g3-part'); if (!b || b.disabled || busy || finished || performance.now() - swallow < 350) return; if (e.detail === 0) { snd('pick'); select(b.dataset.id); } });
  zones.addEventListener('click', e => { const b = e.target.closest('.g3-zone'); if (b && sel) attempt(sel, b.dataset.z); });
  /* turn the phone with a sideways drag; tap on the phone places the picked part */
  let orb = null;
  cv.addEventListener('pointerdown', e => { if (busy && !finished) return; orb = { x: e.clientX, y: e.clientY, ox: s.orbit.x, oy: s.orbit.y, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
  cv.addEventListener('pointermove', e => { if (!orb) return; const dx = e.clientX - orb.x, dy = e.clientY - orb.y; orb.m = Math.max(orb.m, Math.hypot(dx, dy)); if (orb.m < 6) return; s.orbit.y = orb.oy + dx * .009; s.orbit.x = clamp(orb.ox + dy * .005, -.5, .5); kick(.6); });
  const up = e => { if (!orb) return; const m = orb.m; orb = null; if (m < 6 && sel && !busy && e.type === 'pointerup') { const [x, y] = at(e), z = zoneAt(sel, x, y); if (z) attempt(sel, z); } showZones(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  bFlip.addEventListener('click', () => { if (busy && !finished) return; snd('whoosh'); gsap.to(s.rot, { y: s.rot.y + Math.PI, duration: .8, ease: 'power2.inOut', onUpdate: showZones }); gsap.to(s.orbit, { x: 0, y: 0, duration: .5 }); kick(1); });
  bSnd.addEventListener('click', () => { if (snd.toggle()) snd('charge'); drawSnd(); });

  /* finale */
  const sayBig = k => {
    big.className = 'g3-big ' + k; big.textContent = '';
    if (k === 'power') big.append(el('', 'b', { textContent: t('powerOn') }));
    if (k === 'fps') { const n = el('g3-num', 'b', { textContent: '60' }), c = { v: 60 }; big.append(n, el('', 'span', { textContent: t('fps') })); n.dir = 'ltr'; gsap.to(c, { v: 144, duration: 1.5, delay: .25, ease: 'power2.out', onUpdate: () => { n.textContent = Math.round(c.v); } }); }
    if (k === 'hero') { big.append(el('', 'b', { textContent: 'GT 50 Pro', dir: 'ltr' }), el('', 'span', { textContent: t('win') })); stats.textContent = ''; t('stats').forEach((x, i) => { const d = el('g3-stat', 'div', { textContent: x }); d.style.animationDelay = .25 + i * .16 + 's'; stats.append(d); }); }
  };
  const end = () => { finished = true; busy = false; bSkip.hidden = true; bFlip.hidden = false; bFlip.disabled = false; host.classList.add('done'); host.classList.remove('film'); if (!reduce) s.auto = true; o.onDone(); };
  const finale = () => {
    const P = { top: top.offsetHeight + 14, bottom: tray.offsetHeight + 8 }; Object.assign(s.pads, P); busy = true; finished = false; s.auto = false; s.spin = 0; stats.textContent = ''; host.classList.add('film'); host.classList.remove('done'); say(''); bFlip.hidden = true; bSkip.hidden = false;
    if (reduce) { s.heroNow(); sayBig('hero'); end(); kick(1); return; }
    fin = s.finale(snd, sayBig, end); kick(fin.duration() + 1);
  };
  bSkip.addEventListener('click', () => { if (fin) { fin.kill(); fin = null; } gsap.killTweensOf([s.rot, s.view, s.orbit, s.shake, s.U.mode, s.U.on, s.flow, s.pads, s.studio.key, s.studio.fill, s.mats.coverFlow]); s.finaleReset(); s.heroNow(); sayBig('hero'); end(); });

  /* loop */
  const frame = now => {
    if (!alive) return; raf = requestAnimationFrame(frame); if (!seen || document.hidden) { last = now; return; }
    const idle = now > until && !busy && !drag && !orb, moving = s.flow.speed > 0 || s.auto; if (idle && !moving) { last = now; return; }
    if (idle && !s.auto && (odd ^= 1)) return;                       // liquid only: half rate
    const raw = now - last, dt = Math.min(raw / 1000, .05); last = now; if (s.auto && !orb) s.spin += dt * .32;
    if (!busy && !finished) poseTray();                                // the camera moves in at the start: keep the loose parts on their boxes
    if (drag && drag.moved) s.dragPose(drag.id, drag.px, drag.py); s.update(dt); if (sel || drag) showZones(); s.render();
    if (!idle && raw < 250) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - .5); if (slow > 22) { slow = 0; if (dpr > 1) { dpr = Math.max(1, dpr - .5); r.setPixelRatio(dpr); r.setSize(s.W, s.H, false); } else if (r.shadowMap.enabled) { r.shadowMap.enabled = false; s.studio.key.castShadow = false; s.scene.traverse(x => { if (x.material) x.material.needsUpdate = true; }); } else if (dpr > .75) { dpr = .75; r.setPixelRatio(dpr); r.setSize(s.W, s.H, false); } } }
  };
  gsap.ticker.lagSmoothing(500, 33);
  for (const id of ORDER) if (placed[id]) pb[id].disabled = true; s.settle(ORDER.filter(i => placed[i]));
  measure(); for (const id of ORDER) { const h = s.hold[id]; h.g.position.copy(h.tp); h.g.quaternion.copy(h.tq); h.g.scale.setScalar(h.ts); }
  if (!left().length) { s.heroNow(); sayBig('hero'); end(); }
  s.update(.001); s.render();                                          // compiles shaders before the cover comes off
  if (left().length) { s.coverSlot.add(s.cover); r.compile(s.scene, s.cam); s.coverSlot.remove(s.cover); }
  s.update(.001); s.render(); load.remove(); host.classList.add('ready');
  if (left().length && !reduce) { gsap.from(s.rot, { y: HOME.y - 1.5, x: -.7, duration: 1.3, ease: 'power3.out' }); gsap.from(s.view, { zoom: .72, duration: 1.3, ease: 'power3.out' }); }
  const ro = new ResizeObserver(measure); ro.observe(host); const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(.4); }); io.observe(host);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (alive) { api.destroy(); o.onFail && o.onFail(); } });
  kick(2); raf = requestAnimationFrame(n => { last = n; frame(n); });
  const api = { scene: s, attempt, replay: () => { if (!busy) finale(); }, destroy() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); if (fin) fin.kill(); if (s.tl) s.tl.kill(); s.dispose(); r.dispose(); const x = r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  return api;
}
