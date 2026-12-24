// Renders the padlock photo with Three.js in the Chromium the tests already use. Slow: run by hand when the scene changes.
// Many frames from slightly different camera positions are averaged: that gives real depth of field and smooth edges.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { root } from '../lib/files.ts';
import { out } from './lib.ts';

const scene = /* js */ `
import * as THREE from '/three.module.js';
window.shoot = async (w, h, phone, frames) => {
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#03080B'); scene.fog = new THREE.Fog('#03080B', 9, 19);

  // What the metal reflects: soft panels, teal on one side and steel blue on the other
  const room = new THREE.Scene(); room.background = new THREE.Color('#020507');
  const panel = (c, k, x, y, z, a, b) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  panel('#3fc4c8', 7, -7, 3, 2, 3, 9); panel('#4d86b8', 7, 7, 3, 1, 3, 9); panel('#dfeff2', 3.2, 0, 8, 2, 7, 1.6); panel('#1d5a62', 2, -2, 1, 9, 9, 1.2); panel('#6fa6b0', 0.75, 3.5, 4, 9, 7, 5);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.02).texture;

  // The board: tracks drawn once as height and once as colour
  const N = 2048, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [cc, col] = mk(), [hc, hei] = mk(), [rc, rou] = mk();
  col.fillStyle = '#0a1d22'; col.fillRect(0, 0, N, N); hei.fillStyle = '#404040'; hei.fillRect(0, 0, N, N); rou.fillStyle = '#00a000'; rou.fillRect(0, 0, N, N);
  const G = 32;
  for (let i = 0; i < 330; i++) {
    let x = Math.floor(rnd() * N / G) * G, y = Math.floor(rnd() * N / G) * G; const pts = [[x, y]];
    let d = Math.floor(rnd() * 8);
    for (let k = 0; k < 3 + rnd() * 4; k++) { const L = (1 + Math.floor(rnd() * 7)) * G; const dx = [1, 1, 0, -1, -1, -1, 0, 1][d], dy = [0, 1, 1, 1, 0, -1, -1, -1][d]; x += dx * L; y += dy * L; pts.push([x, y]); d = (d + (rnd() < 0.5 ? 1 : 7)) % 8; }
    const wd = rnd() < 0.15 ? 11 : 6;
    for (const [g, c] of [[col, rnd() < 0.2 ? '#2f7f84' : '#1b4a52'], [hei, '#a0a0a0'], [rou, '#005a60']]) {
      g.strokeStyle = c; g.lineWidth = wd; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
      for (const p of [pts[0], pts.at(-1)]) { g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], wd * 1.5, 0, 7); g.fill(); }
    }
    for (const p of [pts[0], pts.at(-1)]) { hei.fillStyle = '#101010'; hei.beginPath(); hei.arc(p[0], p[1], wd * 0.6, 0, 7); hei.fill(); col.fillStyle = '#041014'; col.beginPath(); col.arc(p[0], p[1], wd * 0.6, 0, 7); col.fill(); }
  }
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(2.4, 2.4); return t; };
  const board = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tex(cc, true), bumpMap: tex(hc), bumpScale: 2.5, roughnessMap: tex(rc), metalnessMap: tex(rc), roughness: 0.85, metalness: 0.9 }));
  board.rotation.x = -Math.PI / 2; board.receiveShadow = true; scene.add(board);

  // A box with rounded edges
  const slab = (a, b, c, r, bevel) => { const q = new THREE.Shape(), x = a / 2 - bevel, y = b / 2 - bevel, k = Math.max(0.001, r - bevel);
    q.moveTo(-x + k, -y); q.lineTo(x - k, -y); q.absarc(x - k, -y + k, k, -Math.PI / 2, 0); q.lineTo(x, y - k); q.absarc(x - k, y - k, k, 0, Math.PI / 2); q.lineTo(-x + k, y); q.absarc(-x + k, y - k, k, Math.PI / 2, Math.PI); q.lineTo(-x, -y + k); q.absarc(-x + k, -y + k, k, Math.PI, Math.PI * 1.5);
    const g = new THREE.ExtrudeGeometry(q, { depth: c - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 24 }); g.translate(0, 0, -(c - 2 * bevel) / 2); return g; };
  const metal = (c, rough) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.3 });
  const add = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  // Chips around it
  const black = new THREE.MeshStandardMaterial({ color: '#0b1418', roughness: 0.5, metalness: 0.3 }), pin = metal('#7f9aa2', 0.3);
  const chip = (x, z, a, b) => { const g = new THREE.Group(); g.position.set(x, 0, z); add(g, slab(a, b, 0.22, 0.05, 0.03), black, 0, 0.17, 0).rotation.x = -Math.PI / 2;
    for (let i = 0; i < Math.floor(a / 0.16); i++) for (const e of [-1, 1]) add(g, new THREE.BoxGeometry(0.07, 0.05, 0.2), pin, -a / 2 + 0.12 + i * 0.16, 0.06, e * (b / 2 + 0.06)); scene.add(g); };
  chip(-3.4, -1.6, 1.6, 1.2); chip(3.5, -2.4, 1.3, 1.9); chip(-4.6, 1.4, 1.1, 0.9); chip(4.3, 0.9, 1.5, 0.9); chip(0.6, -4.6, 2.2, 1.2); chip(-2.6, -5, 1, 1.5);
  for (let i = 0; i < 34; i++) { const x = (rnd() - 0.5) * 13, z = (rnd() - 0.62) * 10; if (Math.hypot(x, z) < 2.4) continue; const r = rnd() < 0.5; add(scene, new THREE.BoxGeometry(r ? 0.34 : 0.16, 0.13, r ? 0.16 : 0.34), rnd() < 0.5 ? black : pin, x, 0.07, z); }

  // The padlock
  const lock = new THREE.Group();
  const steel = metal('#5d6d75', 0.32), bright = metal('#b9cbd1', 0.16), deep = metal('#2a363c', 0.4);
  add(lock, slab(2.3, 1.9, 0.86, 0.3, 0.09), steel, 0, 1.05, 0);
  add(lock, slab(1.96, 1.56, 0.06, 0.2, 0.025), deep, 0, 1.05, 0.44);
  add(lock, new THREE.CylinderGeometry(0.4, 0.4, 0.09, 64), bright, 0, 1.08, 0.48).rotation.x = Math.PI / 2;
  add(lock, new THREE.CylinderGeometry(0.31, 0.31, 0.1, 64), metal('#93a8af', 0.36), 0, 1.08, 0.49).rotation.x = Math.PI / 2;
  const hole = new THREE.MeshStandardMaterial({ color: '#010203', roughness: 1 });
  add(lock, new THREE.CylinderGeometry(0.1, 0.1, 0.11, 32), hole, 0, 1.15, 0.49).rotation.x = Math.PI / 2;
  add(lock, new THREE.BoxGeometry(0.085, 0.24, 0.11), hole, 0, 1.0, 0.49);
  for (const x of [-0.8, 0.8]) for (const y of [0.42, 1.68]) add(lock, new THREE.SphereGeometry(0.05, 24, 16), bright, x, y, 0.46);
  class Bow extends THREE.Curve { getPoint(t, p = new THREE.Vector3()) { const R = 0.72, leg = 0.62, arc = Math.PI * R, L = 2 * leg + arc, d = t * L; if (d < leg) return p.set(-R, d, 0); if (d > leg + arc) return p.set(R, L - d, 0); const a = (d - leg) / R; return p.set(-Math.cos(a) * R, leg + Math.sin(a) * R, 0); } }
  add(lock, new THREE.TubeGeometry(new Bow(), 200, 0.17, 40), bright, 0, 1.86, 0);
  for (const x of [-0.72, 0.72]) add(lock, new THREE.TorusGeometry(0.2, 0.045, 20, 48), deep, x, 2.0, 0).rotation.x = Math.PI / 2;
  lock.rotation.y = phone ? -0.36 : -0.42; scene.add(lock);

  const spot = (c, k, x, y, z) => { const l = new THREE.SpotLight(c, k, 40, 0.6, 0.8, 1.6); l.position.set(x, y, z); l.target.position.set(0, 0.8, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.bias = -0.0004; scene.add(l, l.target); };
  spot('#4fd0d6', 300, -6.5, 4.5, 3); spot('#5a93c9', 280, 6.5, 5, 0.5); spot('#e8f6f8', 70, 1, 9, 4);

  const cam = new THREE.PerspectiveCamera(phone ? 34 : 30, w / h, 0.1, 60);
  const eye = phone ? new THREE.Vector3(0.5, 3.1, 8.6) : new THREE.Vector3(0.7, 3.2, 9.2), aim = phone ? new THREE.Vector3(0, 1.45, 0) : new THREE.Vector3(0, 1.4, 0);
  const right = new THREE.Vector3().subVectors(aim, eye).cross(new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3(0, 1, 0);
  const sum = new Float32Array(w * h * 3), c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const g2 = c2.getContext('2d', { willReadFrequently: true });
  for (let f = 0; f < frames; f++) {
    const a = f * 2.399963, q = Math.sqrt((f + 0.5) / frames) * 0.16;
    cam.position.copy(eye).addScaledVector(right, Math.cos(a) * q).addScaledVector(up, Math.sin(a) * q); cam.lookAt(aim);
    cam.setViewOffset(w, h, rnd() - 0.5, rnd() - 0.5, w, h);
    renderer.render(scene, cam); g2.drawImage(renderer.domElement, 0, 0); const px = g2.getImageData(0, 0, w, h).data;
    for (let i = 0, j = 0; i < px.length; i += 4) { sum[j] += (px[i] / 255) ** 2.2; j++; sum[j] += (px[i + 1] / 255) ** 2.2; j++; sum[j] += (px[i + 2] / 255) ** 2.2; j++; }
  }
  const img = g2.createImageData(w, h);
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = 1 - 0.45 * Math.min(1, ((x / w - 0.5) ** 2 + (y / h - 0.5) ** 2) * 2.2); for (let k = 0; k < 3; k++) img.data[i + k] = 255 * (sum[j++] / frames * v) ** (1 / 2.2) + rnd() - 0.5; img.data[i + 3] = 255; }
  g2.putImageData(img, 0, 0); return c2.toDataURL('image/png');
};
window.ready = true;`;

const frames = Number(process.env['FRAMES'] ?? 72);
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.route('**/*', (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<script type="module" src="/scene.js"></script>' });
  if (path === '/scene.js') return route.fulfill({ contentType: 'text/javascript', body: scene });
  if (/^\/three\.[a-z]+\.js$/.test(path)) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(root, 'node_modules/three/build', path)) });
  return route.abort();
});
page.on('pageerror', (e) => { throw e; });
await page.goto('http://brand.invalid/');
await page.waitForFunction('window.ready');

for (const { name, w, h, sizes, limit } of [
  { name: 'feature-padlock', w: 1600, h: 1000, sizes: [480, 800, 1200, 1600], limit: 180 },
  { name: 'feature-padlock-mobile', w: 800, h: 1000, sizes: [480, 800], limit: 80 },
]) {
  const url = await page.evaluate<string>(`window.shoot(${w}, ${h}, ${w < 1000}, ${frames})`);
  const png = Buffer.from(url.split(',')[1] ?? '', 'base64');
  for (const size of sizes) {
    const small = sharp(png).resize({ width: size });
    for (const [type, data] of [['avif', await small.clone().avif({ quality: 68, effort: 6 }).toBuffer()], ['webp', await small.clone().webp({ quality: 86, effort: 6 }).toBuffer()]] as const) {
      if (data.length > limit * 1024) throw new Error(`${name}-${size}.${type}: ${Math.round(data.length / 1024)} KB, limit ${limit}`);
      writeFileSync(join(out, `${name}-${size}.${type}`), data);
      console.log(`${name}-${size}.${type}: ${Math.round(data.length / 1024)} KB`);
    }
  }
}
await browser.close();

// The darker crop that shows behind the photo: only the board, closer.
const board = sharp(join(out, 'feature-padlock-1600.webp')).extract({ left: 0, top: 700, width: 480, height: 300 }).resize(640, 400);
writeFileSync(join(out, 'feature-padlock-behind.avif'), await board.clone().avif({ quality: 55, effort: 6 }).toBuffer());
writeFileSync(join(out, 'feature-padlock-behind.webp'), await board.clone().webp({ quality: 74, effort: 6 }).toBuffer());
