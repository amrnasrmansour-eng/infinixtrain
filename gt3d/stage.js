/* Studio: soft-box reflections, key light with shadow, dark work mat. */
import * as T from './three.slim.min.js';

/* brighter reflections for the open phone: big soft panels in front of the bench */
export function benchEnv(renderer) {
  const env = new T.Scene(), add = (w, h, x, y, z, i, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i * .5), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.background = new T.Color(0x161b22); add(12, 5, 0, 10, 7, 7); add(3, 12, -9, 2, 7, 5, 0xe6eeff); add(2.5, 12, 9, -1, 7, 3, 0xdffcf0); add(5, 5, -3, 4, 13, 2.2); add(10, 4, 2, -9, 9, 1.4, 0xbcd4ff);
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(env, .03); pm.dispose(); return rt.texture;
}
export function studio(renderer, scene, makeCanvas) {
  const env = new T.Scene(), add = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.background = new T.Color(0x07090c);
  add(9, 2.4, 0, 11, 4.5, 0xffffff, 5); add(1.6, 9, -10, 1, 3, 0xdfeaff, 6); add(1.2, 9, 10, 2, 1.2, 0xe6fff6, 3); add(6, 1, 3, -8, 6, 0x7fb0ff, 2.2); add(9, 9, 0, 2, 13, 0x8fa6c4, .13); add(3, 8, 5, 3, -9, 0xd8fff0, 1); add(3, 8, -5, 3, -9, 0xffffff, 2.5); add(.7, 9, -6.2, 3, 9.5, 0xffffff, 2.6); add(.8, 12, 7.2, -1, 9.5, 0xe8f1ff, 1.6);
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(env, .02); scene.environment = rt.texture; pm.dispose();
  scene.environmentIntensity = 1.1;

  const key = new T.DirectionalLight(0xfff4e6, 3.3); key.position.set(-9, 14, 20); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -15, near: 5, far: 50 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4;
  const rim = new T.DirectionalLight(0x9fe8d0, .8); rim.position.set(12, 9, -5);
  const cool = new T.DirectionalLight(0x5b93ff, .7); cool.position.set(-12, -12, 7);
  const fill = new T.DirectionalLight(0xe8f0ff, .8); fill.position.set(5, -3, 20);      // lights the open phone, fades out for the finale
  scene.add(key, rim, cool, fill);

  const c = makeCanvas(1024, 1024), g = c.getContext('2d'); g.fillStyle = '#12161c'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(150,175,205,.09)'; g.lineWidth = 2; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 1024); g.moveTo(0, i * 64); g.lineTo(1024, i * 64); g.stroke(); }
  g.strokeStyle = 'rgba(150,175,205,.2)'; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5); t.anisotropy = 4;
  const mat = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ map: t, roughness: .82, metalness: .1, envMapIntensity: .3, color: 0xb4bac4 })); mat.receiveShadow = true; mat.position.z = -3; scene.add(mat);
  // vignette pool of light
  const v = makeCanvas(256, 256), q = v.getContext('2d'), l = q.createRadialGradient(128, 128, 20, 128, 128, 128); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.55, 'rgba(4,6,9,.45)'); l.addColorStop(1, 'rgba(4,6,9,1)'); q.fillStyle = l; q.fillRect(0, 0, 256, 256);
  const vt = new T.CanvasTexture(v); const vig = new T.Mesh(new T.PlaneGeometry(46, 46), new T.MeshBasicMaterial({ map: vt, transparent: true, depthWrite: false })); vig.position.z = -2.98; scene.add(vig);
  const far = new T.Color(0x040609); scene.background = far;
  return { fill, key, rim, cool, mat, vig };
}
