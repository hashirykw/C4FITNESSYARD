/* The Yard — a turf lane like the one at C4 North Chapter, rebuilt in Three.js.
   Scroll pushes the sled down the lane; each painted yard marker is one of C4's four Cs. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const WORDS = ['CORE', 'COURAGE', 'CONSISTENCY', 'COMMITMENT'];
const LEN = 130, START = 8, MARK = [-18, -44, -70, -96];

function turfTexture(maxAniso, maxTex) {
  const W = 1024, H = 1024 * 9, c = document.createElement('canvas');
  const sc = Math.min(1, Math.min(maxTex, 8192) / H);
  c.width = Math.round(W * sc); c.height = Math.round(H * sc);
  const g = c.getContext('2d');
  g.scale(sc, sc);
  const yPx = z => (START - z) / LEN * H;                       // world z → canvas y (top = far end)
  const toCanvasY = z => H - yPx(z);
  // mowing stripes every 5 world units
  for (let z = START, i = 0; z > START - LEN; z -= 5, i++) {
    g.fillStyle = i % 2 ? '#1c6a2c' : '#18602a';
    g.fillRect(0, toCanvasY(z - 5), W, yPx(z - 5) - yPx(z) + 1);
  }
  // grain
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 26; d[i] += n * .5; d[i + 1] += n; d[i + 2] += n * .4; }
  g.putImageData(img, 0, 0);
  // side lines
  g.fillStyle = 'rgba(240,248,240,.9)';
  g.fillRect(70, 0, 16, H); g.fillRect(W - 86, 0, 16, H);
  // yard lines + numbers every 10 units
  g.font = 'italic 800 96px Saira, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let z = START - 4, n = 0; z > START - LEN + 4; z -= 6.5, n++) {
    const y = toCanvasY(z);
    g.fillStyle = 'rgba(240,248,240,.75)';
    g.fillRect(86, y - 4, W - 172, 8);
    if (n % 2 === 0) {
      g.fillStyle = 'rgba(240,248,240,.6)';
      g.save(); g.translate(170, y - 70); g.fillText(String(n * 5 + 5), 0, 0); g.restore();
      g.save(); g.translate(W - 170, y - 70); g.fillText(String(n * 5 + 5), 0, 0); g.restore();
    }
  }
  // the four Cs, painted big across the lane
  MARK.forEach((z, i) => {
    const y = toCanvasY(z);
    g.save(); g.translate(W / 2, y);
    const w = WORDS[i]; let size = 230; g.font = `italic 800 ${size}px Saira, Arial Black, sans-serif`;
    while (g.measureText(w).width > W - 220 && size > 60) { size -= 8; g.font = `italic 800 ${size}px Saira, Arial Black, sans-serif`; }
    g.fillStyle = 'rgba(180,240,60,.82)'; g.fillText(w, 0, 0);
    g.font = '500 54px "DM Mono", monospace'; g.fillStyle = 'rgba(240,248,240,.7)';
    g.fillText('C' + (i + 1) + ' /4', 0, -size * .82);
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export function mount(host) {
  let renderer;
  const small = innerWidth < 760 || matchMedia('(hover: none)').matches;
  try { renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: small ? 'low-power' : 'high-performance' }); }
  catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(small ? Math.min(devicePixelRatio, 1) * .75 : Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070908');
  scene.fog = new THREE.Fog('#070908', 14, 52);
  const cam = new THREE.PerspectiveCamera(small ? 62 : 48, 1, .1, 120);

  scene.add(new THREE.HemisphereLight('#cfe9d4', '#050605', .55));
  const key = new THREE.SpotLight('#ffffff', 260, 40, .55, .6, 1.4);
  key.position.set(0, 9, 4); scene.add(key); scene.add(key.target);
  const rim = new THREE.PointLight('#b4f03c', 18, 16, 1.6); scene.add(rim);

  // floor + turf
  const rubber = new THREE.Mesh(new THREE.PlaneGeometry(60, LEN + 40), new THREE.MeshStandardMaterial({ color: '#0d100e', roughness: .95 }));
  rubber.rotation.x = -Math.PI / 2; rubber.position.set(0, -.01, START - LEN / 2); scene.add(rubber);
  const turfW = 7.2;
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(turfW, LEN), new THREE.MeshStandardMaterial({ map: turfTexture(renderer.capabilities.getMaxAnisotropy(), renderer.capabilities.maxTextureSize), roughness: 1 }));
  turf.rotation.x = -Math.PI / 2; turf.position.set(0, 0, START - LEN / 2); scene.add(turf);

  // track lights overhead, two rows, like the yard ceiling
  const lampG = new THREE.BoxGeometry(.18, .06, .5), lampM = new THREE.MeshBasicMaterial({ color: '#f4fff2' });
  const lamps = new THREE.InstancedMesh(lampG, lampM, 2 * 26);
  const m4 = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < 26; i++) for (const x of [-2.6, 2.6]) { m4.makeTranslation(x, 6.4, START - i * 5); lamps.setMatrixAt(k++, m4); }
  scene.add(lamps);
  const railM = new THREE.MeshStandardMaterial({ color: '#161a17', roughness: .6, metalness: .6 });
  for (const x of [-2.6, 2.6]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, LEN), railM); r.position.set(x, 6.5, START - LEN / 2); scene.add(r); }

  // side kit: racks and plate trees in silhouette with lime plates
  const steel = new THREE.MeshStandardMaterial({ color: '#1c211e', roughness: .45, metalness: .75 });
  const lime = new THREE.MeshStandardMaterial({ color: '#9bdc2c', roughness: .55, emissive: '#2b4a06', emissiveIntensity: .35 });
  const green = new THREE.MeshStandardMaterial({ color: '#2fa84a', roughness: .5 });
  const plateG = new THREE.CylinderGeometry(.46, .46, .09, 40);
  function rack(x, z) {
    const g = new THREE.Group();
    const up = new THREE.BoxGeometry(.09, 2.6, .09);
    for (const [ux, uz] of [[-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]]) { const u = new THREE.Mesh(up, steel); u.position.set(ux, 1.3, uz); g.add(u); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.1, 12), steel); bar.rotation.z = Math.PI / 2; bar.position.y = 1.5; g.add(bar);
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const p = new THREE.Mesh(plateG, j ? green : lime); p.rotation.z = Math.PI / 2; p.position.set(s * (.82 + j * .1), 1.5, 0); g.add(p); }
    g.position.set(x, 0, z); g.rotation.y = x > 0 ? -.25 : .25; scene.add(g);
  }
  function tree(x, z) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.6, .1), steel); post.position.y = .8; g.add(post);
    for (let j = 0; j < 4; j++) { const p = new THREE.Mesh(plateG, j % 2 ? lime : green); p.rotation.x = Math.PI / 2; p.position.set(0, .6 + j * .12, 0); p.scale.setScalar(1 - j * .08); g.add(p); }
    g.position.set(x, 0, z); scene.add(g);
  }
  for (let z = START - 6, i = 0; z > START - LEN + 8; z -= small ? 16 : 11, i++) { rack(i % 2 ? 5.6 : -5.6, z); if (!small) tree(i % 2 ? -5 : 5, z - 4.5); }

  // the sled
  const sled = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, .22, 1.1, 3, .06), steel); base.position.y = .14; sled.add(base);
  for (const s of [-1, 1]) {
    const runner = new THREE.Mesh(new RoundedBoxGeometry(.14, .08, 1.5, 2, .03), steel); runner.position.set(s * .62, .04, 0); sled.add(runner);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.5, 14), steel); handle.position.set(s * .45, .85, .55); handle.rotation.x = -.35; sled.add(handle);
  }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .7, 14), steel); post.position.set(0, .55, -.1); sled.add(post);
  const sledPlates = [];
  for (let j = 0; j < 3; j++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.42 - j * .06, .42 - j * .06, .09, 40), j === 1 ? green : lime); p.position.set(0, .3 + j * .1, -.1); sled.add(p); sledPlates.push(p); }
  sled.position.set(0, 0, START - 6); scene.add(sled);

  // dust in the light
  const N = small ? 0 : 600, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 12; pos[i * 3 + 1] = Math.random() * 6; pos[i * 3 + 2] = START - Math.random() * LEN; }
  const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: '#dff7c8', size: .035, transparent: true, opacity: .55, depthWrite: false }));
  if (N) scene.add(dust);

  // size
  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  size(); addEventListener('resize', () => { size(); target += 1e-3; });

  // motion
  let target = 0, cur = -.01, visible = true, raf = 0;
  const clock = new THREE.Clock();
  const sledStart = START - 6, sledEnd = MARK[3] + 4;
  let idle = 0, skip = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const d = target - cur;
    // phones: render only while the sled is still moving; desktop keeps a slow idle drift
    if (Math.abs(d) < .0004) { if (small || ++idle % 2) return; } else { idle = 0; if (small && (++skip & 1)) return; }
    const t = clock.getElapsedTime();
    cur += d * (small ? .14 : .075);
    const z = sledStart + (sledEnd - sledStart) * cur;
    sled.position.z = z;
    sled.position.x = Math.sin(cur * 9) * .12;
    if (!small) sledPlates.forEach((p, i) => { p.rotation.y = t * .2 + i; });
    const camX = Math.sin(cur * Math.PI * 2) * (small ? .9 : 1.3) + (small ? 0 : -1.5);
    cam.position.set(camX, small ? 3.3 : 2.5, z + (small ? 8.5 : 7));
    cam.lookAt(sled.position.x * .5 + (small ? 0 : -.6), .6, z - 9);
    key.position.set(0, 8, z + 3); key.target.position.set(0, 0, z - 4);
    rim.position.set(-2.2, 1.4, z - 1.5);
    if (N) { dust.rotation.y = Math.sin(t * .05) * .02; dust.position.y = Math.sin(t * .3) * .05; }
    renderer.render(scene, cam);
  }
  const vis = new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf) frame(); else if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  vis.observe(host);
  document.fonts && document.fonts.load('italic 800 40px Saira').then(() => { turf.material.map.dispose(); turf.material.map = turfTexture(renderer.capabilities.getMaxAnisotropy(), renderer.capabilities.maxTextureSize); turf.material.needsUpdate = true; target += 1e-3; });

  return { progress(p) { target = p; } };
}
