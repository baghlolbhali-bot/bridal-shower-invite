// The opening: a real 3D envelope on linen, a wax seal, and a garden that blooms.
import * as T from './lib/three.module.min.js';

const W = 2.3, H = 3.2, FL = 1.92, CW = 2.12, CH = 3.0, PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3);
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

// ribbon that twists as it travels; used on the card
export function ribbonPath(Wd, Ht, mx, my, amp = 7, pow = .3) {
  const cx = Wd / 2, cy = Ht / 2, a = Wd / 2 - mx, b = Ht / 2 - my, P = []; let L = 0, l;
  for (let i = 0; i <= 1400; i++) { const t = -PI / 2 + PI * i / 1400, x = cx + a * Math.pow(Math.abs(Math.cos(t)), pow), y = cy + b * Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), pow); if (l) L += Math.hypot(x - l[0], y - l[1]); l = [x, y]; if (!P.length || L - P[P.length - 1][2] >= 3) P.push([x, y, L]) }
  P.unshift([cx, cy - b, 0]); P.push([cx, cy + b, L]);
  return P.map((p, i) => { const u = P[Math.max(0, i - 2)], v = P[Math.min(P.length - 1, i + 2)], n = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / n, ny = (v[0] - u[0]) / n, s = p[2], o = amp * Math.sin(s / 31) * Math.min(1, s / 50, (L - s) / 50), k = Math.cos(s / 40 + .4); return { x: p[0] + nx * o, y: p[1] + ny * o, nx, ny, w: 7.5 * Math.abs(k) + 1, s: k > 0 } });
}

export function cardArt(c, bow, paper) {
  const w = 1060, h = 1500, m = document.createElement('canvas'), r = document.createElement('canvas'); m.width = r.width = w; m.height = r.height = h;
  const x = m.getContext('2d'), y = r.getContext('2d');
  x.fillStyle = '#fffdfa'; x.fillRect(0, 0, w, h); x.globalAlpha = .4; x.globalCompositeOperation = 'multiply'; for (let i = 0; i < w; i += 512) for (let j = 0; j < h; j += 512) x.drawImage(paper, i, j); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  y.fillStyle = 'rgb(0,225,0)'; y.fillRect(0, 0, w, h);
  // blind-embossed border
  x.strokeStyle = '#e9cfc8'; x.lineWidth = 3; x.strokeRect(34, 34, w - 68, h - 68);
  const S = w / 360, E = ribbonPath(360, h / S, 31, 40);
  for (const f of [1, -1]) { x.save(); x.translate(f < 0 ? w : 0, 0); x.scale(S * f, S); let i = 0; while (i < E.length - 1) { let j = i; while (j < E.length - 1 && E[j].s === E[i].s) j++; const q = E.slice(i, j + 1); x.beginPath(); q.forEach((p, k) => x[k ? 'lineTo' : 'moveTo'](p.x + p.nx * p.w, p.y + p.ny * p.w)); [...q].reverse().forEach(p => x.lineTo(p.x - p.nx * p.w, p.y - p.ny * p.w)); x.closePath(); x.fillStyle = E[i].s ? '#f1a9b8' : '#c9607c'; x.fill(); x.strokeStyle = '#a83255'; x.lineWidth = .55; x.stroke(); x.beginPath(); q.forEach((p, k) => x[k ? 'lineTo' : 'moveTo'](p.x + p.nx * p.w * .35, p.y + p.ny * p.w * .35)); x.strokeStyle = E[i].s ? '#ffe1e6' : '#e58ea3'; x.lineWidth = 1.5; x.stroke(); i = j } x.restore() }
  const bw = 300; x.drawImage(bow, w / 2 - bw / 2, 22, bw, bw * bow.height / bow.width);
  const t = (s, py, font, col, foil) => { for (const [g, q] of foil ? [[x, 0], [y, 1]] : [[x, 0]]) { g.font = font; g.textAlign = 'center'; g.fillStyle = q ? 'rgb(0,88,255)' : col; g.fillText(s, w / 2, py) } };
  const fit = (s, size, fam, max) => { do { x.font = `${size}px ${fam}`; if (x.measureText(s).width <= max) break; size -= 4 } while (size > 40); return `${size}px ${fam}` };
  const ser = (n, wt = 500, st = '') => `${st} ${wt} ${n}px Cormo, serif`; let o = 0;
  if (c.guest) { t(`Dear ${c.guest},`, 372, ser(56, 500, 'italic'), '#a83255'); o = 20 }
  t('You are warmly invited to a', 436 + o, ser(56, 600), '#4b1529');
  t('Bridal', 640 + o, '236px Script, cursive', '#4b1529'); t('Shower', 846 + o, '236px Script, cursive', '#4b1529');
  t('for our bride-to-be', 962 + o, ser(56, 600), '#4b1529');
  t(c.bride, 1136 + o * .6, fit(c.bride, 190, 'Script, cursive', w * .7), '#b8455f', 1);
  const yy = 1262; t(c.hint || 'Scroll to find the date', yy, ser(54, 500, 'italic'), '#8a3d55');
  return [m, r];
}

export async function makeScene(canvas, cfg, progress = () => { }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.1;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80); S.background = new T.Color('#f6dcd6');
  const names = ['p-coral', 'p-blush', 'p-lilac', 'p-peach', 'p-wine', 'p-ivory', 'l-sage', 'l-blue', 'l-olive', 'paper', 'linen', 'liner']; let done = 0;
  const L = new T.TextureLoader(), tx = {}, img = s => new Promise((a, b) => { const i = new Image; i.onload = () => a(i); i.onerror = b; i.src = s }), step = p => p.then(v => { progress(++done / (names.length + 3)); return v });
  const [bow] = await Promise.all([step(img('img/bow.webp')), step(document.fonts.load('80px Script')), step(Promise.all([document.fonts.load('500 40px Cormo'), document.fonts.load('600 40px Cormo'), document.fonts.load('italic 500 40px Cormo')])), ...names.map(n => step(L.loadAsync(`tex/${n}.webp`)).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tx[n] = t }))]);
  const rep = (t, a, b) => { const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(a, b); c.needsUpdate = true; return c };

  // light: a window up and to the left
  const env = new T.Scene(); { const g = document.createElement('canvas'); g.width = 8; g.height = 256; const q = g.getContext('2d'), k = q.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, '#fff6f0'); k.addColorStop(.5, '#efe0dc'); k.addColorStop(1, '#a88088'); q.fillStyle = k; q.fillRect(0, 0, 8, 256); const t = new T.CanvasTexture(g); t.colorSpace = T.SRGBColorSpace; env.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide }))); for (const [a, b, c, w, h, i] of [[-9, 11, -7, 7, 9, 7], [9, 10, 4, 4, 9, 3.2], [0, 14, 8, 10, 2, 3]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(1, .95, .9).multiplyScalar(i), side: T.DoubleSide })); m.position.set(a, b, c); m.lookAt(0, 0, 0); env.add(m) } }
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(env, .02).texture; S.environmentIntensity = .5;
  const sun = new T.DirectionalLight('#fff5ea', 3.0); sun.position.set(-6.6, 7.0, -4.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 24 }); sun.shadow.radius = 5; sun.shadow.blurSamples = 14; sun.shadow.bias = -.0004; sun.shadow.normalBias = .018; S.add(sun, new T.HemisphereLight('#fdf6f4', '#d9bdbb', .42));

  const table = new T.Mesh(new T.PlaneGeometry(44, 44), new T.MeshStandardMaterial({ map: rep(tx.linen, 22, 22), color: '#efe5e1', roughness: .96 })); table.rotation.x = -PI / 2; table.receiveShadow = true; S.add(table);

  // ---- envelope
  const E = new T.Group; S.add(E);
  const paperM = (c, o = {}) => new T.MeshStandardMaterial({ map: rep(tx.paper, .5, .5), bumpMap: rep(tx.paper, .5, .5), bumpScale: .6, color: c, roughness: .82, ...o });
  const sheet = (pts, col, y, d = .012) => { const s = new T.Shape(); pts.forEach((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], r = p[2] || .03, n = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / l, p[1] + (q[1] - p[1]) * r / l] }, A = n(a), B = n(b); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B) }); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-PI / 2); const m = new T.Mesh(g, paperM(col)); m.position.y = y; m.castShadow = m.receiveShadow = true; E.add(m); return m };
  const w = W / 2, h = H / 2;
  sheet([[-w, -h, .07], [w, -h, .07], [w, h, .05], [-w, h, .05]], '#8f5a68', .004);
  const lin = new T.Mesh(new T.PlaneGeometry(W - .07, H - .07), new T.MeshStandardMaterial({ map: tx.liner, roughness: .9 })); lin.rotation.x = -PI / 2; lin.position.y = .024; lin.receiveShadow = true; E.add(lin);
  sheet([[-w, h - .01, .05], [.12, -.28, .16], [-w, -h, .07]], '#ae7a86', .05); sheet([[w, h - .01, .05], [w, -h, .07], [-.12, -.28, .16]], '#ae7a86', .07);
  sheet([[-w, -h, .07], [w, -h, .07], [.0, -.1, .26]], '#b98892', .092);

  // top flap: a sheet that curls open from its tip
  const NS = 22, NT = 30, fg = [0, 1].map(() => { const g = new T.PlaneGeometry(1, 1, NS, NT); return g }), halfAt = t => { const k = 1 - t; return w * Math.min(k / 1 + .0, 1) * 1 + (t > .86 ? .0 : 0) };
  const tipR = .2, hw = t => { const s = w * (1 - t), e = clamp((t - (1 - tipR)) / tipR); return e > 0 ? w * tipR * Math.sqrt(Math.max(0, 1 - e * e)) * (1 - .0 * e) : s };
  const flapC = new Float32Array((NT + 1) * 3); let phi = [];
  const flapPose = o => { let y = .136, z = -h + .004; const d = FL / NT; for (let j = 0; j <= NT; j++) { const t = j / NT, lead = .34, k = clamp(o * (1 + lead) - lead * (1 - t)), a = ease(k) * PI * 1.012; phi[j] = a; flapC[j * 3] = y; flapC[j * 3 + 1] = z; y += Math.sin(a) * d; z += Math.cos(a) * d; if (y < .034 && t > .16) y = .034 } };
  const at = (s, t, lift, v = new T.Vector3) => { const q = clamp(t) * NT, j = Math.min(NT - 1, Math.floor(q)), f = q - j, a = lerp(phi[j], phi[j + 1], f); return v.set(s, lerp(flapC[j * 3], flapC[j * 3 + 3], f) + Math.cos(a) * lift, lerp(flapC[j * 3 + 1], flapC[j * 3 + 4], f) - Math.sin(a) * lift) };
  for (const g of fg) { const uv = g.attributes.uv; for (let j = 0; j <= NT; j++)for (let i = 0; i <= NS; i++) { const n = j * (NS + 1) + i, t = j / NT; uv.setXY(n, .5 + (i / NS * 2 - 1) * hw(t) / W, 1 - t * .8) } }
  const flapOut = new T.Mesh(fg[0], paperM('#c0929a', { side: T.DoubleSide })), flapIn = new T.Mesh(fg[1], new T.MeshStandardMaterial({ map: tx.liner, roughness: .9, side: T.DoubleSide })); flapOut.castShadow = flapOut.receiveShadow = flapIn.receiveShadow = true; flapOut.frustumCulled = flapIn.frustumCulled = false; E.add(flapOut, flapIn);
  const tmpV = new T.Vector3, setFlap = o => { flapPose(o); fg.forEach((g, k) => { const p = g.attributes.position; for (let j = 0; j <= NT; j++) { const t = j / NT, b = hw(t) * (k ? .955 : 1); for (let i = 0; i <= NS; i++) { at((i / NS * 2 - 1) * b, k ? t * .972 : t, k ? -.006 : 0, tmpV); p.setXYZ(j * (NS + 1) + i, tmpV.x, tmpV.y, tmpV.z) } } p.needsUpdate = true; g.computeVertexNormals() }) };

  // pearls: along the flap, and scattered on the pocket
  const pearlM = new T.MeshPhysicalMaterial({ color: '#ecd9d2', roughness: .14, clearcoat: 1, clearcoatRoughness: .08, iridescence: .7, iridescenceIOR: 1.4, envMapIntensity: 1.7 }), pg = new T.SphereGeometry(1, 18, 14), M = new T.Matrix4, Q = new T.Quaternion, V = new T.Vector3, U = new T.Vector3, rnd = rng(9);
  const fp = []; for (let i = 1; i < 21; i++) { const t = i / 21 * .8; for (const s of [-1, 1]) fp.push([s * (hw(t) - .085), t, .036]) } 
  const fPearl = new T.InstancedMesh(pg, pearlM, fp.length); fPearl.castShadow = true; fPearl.frustumCulled = false; E.add(fPearl);
  const pp = []; for (let j = 0; j < 8; j++)for (let i = 0; i < 8; i++) { const x = -w + .2 + i * .3 + (j % 2 ? .15 : 0) + (rnd() - .5) * .05, y = -h + .2 + j * .34 + (rnd() - .5) * .05; if (x > w - .1) continue; const f = h - (1 - Math.abs(x) / w) * FL; if (y < f - .13 && !(cfg.guest && Math.abs(x) < .92 && y < -.72 && y > -1.36)) pp.push([x, -y, .024 + rnd() * .02]) }
  const pPearl = new T.InstancedMesh(pg, pearlM, pp.length); pPearl.castShadow = true; pp.forEach(([x, z, r], i) => { const on = Math.abs(x) < (z + .1) / (h + .1) * w; pPearl.setMatrixAt(i, M.compose(V.set(x, (on ? .11 : .09) + r * .6, z), Q.identity(), U.setScalar(r))) }); E.add(pPearl);

  // the guest's name, written on the front
  if (cfg.guest) { const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d'); x.textAlign = 'center'; x.fillStyle = '#fff6ee'; let n = 150; do { x.font = `${n}px Script, cursive`; n -= 6 } while (x.measureText(`For ${cfg.guest}`).width > 720); x.fillText(`For ${cfg.guest}`, 384, 165); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(1.74, .58), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .7 })); m.rotation.x = -PI / 2; m.position.set(0, .1135, 1.02); m.receiveShadow = true; E.add(m) }

  // wax seal with a monogram
  const seal = new T.Group; E.add(seal); { const n = 64, m = 16, g = new T.CylinderGeometry(1, 1, 1, n, m), q = new T.BufferGeometry, p = [], uv = [], id = [], a = rnd() * 9; for (let j = 0; j <= m; j++)for (let i = 0; i <= n; i++) { const r = j / m, t = i / n * TAU, e = .335 * (1 + .045 * Math.sin(3 * t + a) + .03 * Math.sin(5 * t + 2 * a) + .018 * Math.sin(9 * t)), R0 = r < .74 ? r * .27 / .74 : lerp(.27, e, (r - .74) / .26), y = r < .7 ? .05 : r < .74 ? lerp(.05, .078, (r - .7) / .04) : .078 * Math.sqrt(Math.max(0, 1 - Math.pow((r - .74) / .26, 2.4))); p.push(Math.cos(t) * R0, y, Math.sin(t) * R0); uv.push(.5 + Math.cos(t) * R0 / .56, .5 - Math.sin(t) * R0 / .56); if (j < m && i < n) { const k = j * (n + 1) + i; id.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1) } } q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(id); q.computeVertexNormals(); g.dispose();
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '330px Script, cursive'; for (const [b, al] of [[10, .5], [5, .6], [1.5, 1]]) { x.filter = `blur(${b}px)`; x.globalAlpha = al; x.fillText(cfg.bride[0], 250, 262) } x.filter = 'blur(2px)'; x.globalAlpha = 1; for (let i = 0; i < 44; i++) { const t = i / 44 * TAU; x.beginPath(); x.arc(256 + Math.cos(t) * 222, 256 + Math.sin(t) * 222, 8, 0, TAU); x.fill() } const b = new T.CanvasTexture(c); b.anisotropy = 4;
    const s = new T.Mesh(q, new T.MeshPhysicalMaterial({ color: '#7d1a39', roughness: .3, clearcoat: .55, clearcoatRoughness: .25, bumpMap: b, bumpScale: 9, side: T.DoubleSide, envMapIntensity: 1.1 })); s.castShadow = s.receiveShadow = true; seal.add(s) }

  // ---- card
  const [mA, mR] = cardArt(cfg, bow, tx.paper.image), cT = new T.CanvasTexture(mA), cR = new T.CanvasTexture(mR); cT.colorSpace = T.SRGBColorSpace; cT.anisotropy = cR.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  const card = new T.Group; S.add(card); { const g = new T.BoxGeometry(CW, .016, CH), side = paperM('#f7e6de'), top = new T.MeshStandardMaterial({ map: cT, metalnessMap: cR, roughnessMap: cR, metalness: 1, roughness: 1, emissive: '#ffffff', emissiveMap: cT, emissiveIntensity: .19 }); const m = new T.Mesh(g, [side, side, top, side, side, side]); m.castShadow = m.receiveShadow = true; card.add(m) }

  // ---- garden
  const petalG = (wd, cup, curl, q = 1.35, e = .62, nu = 8, nv = 9) => { const g = new T.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv; for (let j = 0; j <= nv; j++)for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = 1 - j / nv, b = .5 * wd * Math.pow(Math.max(0, Math.sin(PI * Math.pow(lerp(.02, .955, v), q))), e), n = j * (nu + 1) + i; p.setXYZ(n, v * (1 - .05 * u * u * v) + .014 * Math.sin(u * 6) * v * v, cup * u * u * wd * .5 * Math.sin(v * PI * .8) + curl * v * v - curl * .75 * Math.pow(v, 5) + .02 * Math.sin(u * 5 + 1) * v * v, u * b); uv.setXY(n, u * .5 + .5, v) } g.computeVertexNormals(); return g };
  const round = petalG(1.02, .34, .26), leafG = petalG(.44, .3, .16, .85, 1.05, 4, 8), kinds = { coral: 0, blush: 0, lilac: 0, peach: 0, wine: 0, ivory: 0 }, pet = {}, lv = { sage: [], blue: [], olive: [] }, dots = [], bud = []; for (const k in kinds) pet[k] = [];
  const PE = [[9, 1, 8], [8, .92, 20], [8, .8, 34], [7, .66, 48], [6, .5, 60], [5, .35, 70], [4, .22, 78]], AN = [[7, 1, 7], [6, .88, 19]];
  const flowers = [], stems = []; let ext = [1, 1];
  const plant = () => {
    for (const k in pet) pet[k].length = 0; for (const k in lv) lv[k].length = 0; dots.length = bud.length = flowers.length = stems.length = 0; const r = rng(21), [hx, hz] = ext, port = hx < hz;
    // x and z run from -1 to 1 across the visible table; r is the radius; o is how open it starts
    const list = port ? [
      ['peony', 'blush', 'coral', -.66, -.79, .74, 0.71], ['anemone', 'lilac', 0, .12, -.90, .5, 0.55], ['anemone', 'coral', 0, -1.0, -.52, .48, 0.52], ['peony', 'ivory', 'peach', .74, -.86, .5, 0.48], ['anemone', 'peach', 0, -.16, -.66, .33, 0.45], ['anemone', 'blush', 0, .98, -.62, .34, 0.45],
      ['peony', 'coral', 'wine', .66, .80, .7, 0.67], ['anemone', 'lilac', 0, 1.02, .5, .46, 0.52], ['peony', 'blush', 'coral', -.08, .92, .52, 0.52], ['anemone', 'peach', 0, .16, .68, .33, 0.45], ['anemone', 'coral', 0, -.78, .88, .44, 0.48], ['anemone', 'ivory', 0, -1.02, .62, .34, 0.45]
    ] : [
      ['peony', 'blush', 'coral', -.80, -.58, .8, 0.71], ['anemone', 'lilac', 0, -.52, -.84, .52, 0.55], ['anemone', 'coral', 0, -.97, -.02, .5, 0.52], ['anemone', 'peach', 0, -.55, -.32, .34, 0.45], ['peony', 'ivory', 'peach', -.86, .5, .54, 0.48], ['anemone', 'blush', 0, -.6, .8, .42, 0.45],
      ['peony', 'coral', 'wine', .80, .52, .78, 0.67], ['anemone', 'lilac', 0, .97, -.08, .5, 0.52], ['peony', 'blush', 'coral', .54, .86, .54, 0.52], ['anemone', 'peach', 0, .55, .26, .34, 0.45], ['anemone', 'coral', 0, .88, -.64, .5, 0.48], ['anemone', 'ivory', 0, .57, -.84, .38, 0.45]];
    list.forEach(([kind, k, k2, nx, nz, R0, o], fi) => { const x = nx * hx, z = nz * hz, f = { o, d: Math.hypot(nx * .8, nz) * .0 + fi % 6 * .13 + (fi > 5 ? .16 : 0) }; flowers.push(f);
      (kind === 'peony' ? PE : AN).forEach(([n, s, b], ri) => { const a = r() * TAU; for (let i = 0; i < n; i++)pet[k2 && ri > 2 ? k2 : k].push({ f, x, z, y: .05 + ri * .022 * R0, a: a + i / n * TAU + (r() - .5) * .16, b: (b + (r() - .5) * 9) * PI / 180, s: R0 * s * (.94 + r() * .12), c: .5 + ri * .06 }) });
      if (kind === 'anemone') { dots.push({ f, x, z, y: .13 * R0 + .05, s: R0 * .15, flat: .72, c: '#3a1328' }); for (let i = 0; i < 34; i++) { const a = r() * TAU, q = R0 * (.2 + r() * .15); dots.push({ f, x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, y: .05 + R0 * (.12 + r() * .1), s: R0 * (.018 + r() * .012), flat: 1, c: r() > .25 ? '#4a1a33' : '#d8a04a' }) } }
      const nl = R0 > .6 ? 9 : 5; for (let i = 0; i < nl; i++) { const a = i / nl * TAU + r() * .7; lv[['sage', 'blue', 'olive'][r() * 3 | 0]].push({ f, x: x + Math.cos(a) * R0 * .42, z: z + Math.sin(a) * R0 * .42, y: .02 + r() * .03, a, b: (4 + r() * 16) * PI / 180, s: R0 * (.85 + r() * .4), g: .0 }) } });
    // sprigs reach in from the clusters
    const sp = port ? [[-.35, -.82, .55, 1.9, .5, 'blue'], [-.82, -.6, 1.75, 1.9, -.4, 'sage'], [.35, -.86, 1.15, 1.5, .5, 'olive', 1], [.36, .84, 3.7, 1.9, .5, 'blue'], [.86, .62, 4.8, 1.8, -.45, 'sage'], [-.3, .88, 4.25, 1.5, .55, 'olive', 1], [.95, -.72, 1.75, 1.4, .3, 'sage', 1], [-.95, .74, 4.9, 1.4, .3, 'blue', 1]] : [[-.62, -.62, .2, 1.7, .6, 'blue'], [-.84, -.2, 1.0, 1.7, -.5, 'sage'], [-.5, -.7, .75, 1.6, .5, 'olive', 1], [.62, .6, 3.3, 1.7, .6, 'blue'], [.84, .2, 4.1, 1.7, -.5, 'sage'], [.5, .74, 3.9, 1.6, .5, 'olive', 1], [.78, -.5, 2.6, 1.5, .4, 'sage', 1], [-.78, .44, 5.7, 1.5, .4, 'blue', 1]];
    sp.forEach(([nx, nz, a0, len, cv, k, b], si) => { let x = nx * hx, z = nz * hz, a = a0; const f = { o: .62, d: .05 + si * .08 }, n = 11, line = [new T.Vector3(x, .03, z)]; flowers.push(f); for (let i = 1; i <= n; i++) { x += Math.cos(a) * len / n; z += Math.sin(a) * len / n; a += cv / n; const g = i / n; line.push(new T.Vector3(x, .05 + g * .05, z)); for (const s of i === n ? [0] : [-1, 1]) { const q = a + s * (.75 + r() * .3), l = .34 * (1.15 - g * .5); if (b && i % 2) bud.push({ f, x: x + Math.cos(q) * l, z: z + Math.sin(q) * l, y: .09 + r() * .05, s: .034 + r() * .02, g, c: k === 'olive' ? '#b894d4' : '#e2849a' }); else lv[k].push({ f, x, z, y: .05 + g * .05, a: q, b: (6 + r() * 14) * PI / 180, s: l, g }) } } stems.push({ f, g: new T.TubeGeometry(new T.CatmullRomCurve3(line), 26, .011, 5) }) });
  };
  const flM = t => new T.MeshStandardMaterial({ map: t, roughness: .8, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .1, envMapIntensity: .7 }), meshes = []; let dotM, budM;
  const build = () => { meshes.forEach(m => { S.remove(m); m.dispose() }); stems.forEach(q => { S.remove(q.m); q.g.dispose() }); meshes.length = 0; plant(); const stM = build.st ??= new T.MeshStandardMaterial({ color: '#5f7757', roughness: .8 }); stems.forEach(q => { q.m = new T.Mesh(q.g, stM); q.m.castShadow = true; S.add(q.m) }); const add = (g, m, a) => { const q = new T.InstancedMesh(g, m, a.length); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.userData.a = a; S.add(q); meshes.push(q); return q };
    for (const k in pet) if (pet[k].length) add(round, build['p' + k] ??= flM(tx['p-' + k]), pet[k]); for (const k in lv) if (lv[k].length) add(leafG, build['l' + k] ??= flM(tx['l-' + k]), lv[k]);
    const sm = build.sm ??= new T.MeshStandardMaterial({ roughness: .55 }); for (const a of [dots, bud]) { const q = add(pg, sm, a), c = new T.Color; a.forEach((d, i) => q.setColorAt(i, c.set(d.c))) } };
  const X = new T.Vector3(0, 0, 1), Y = new T.Vector3(0, 1, 0), q2 = new T.Quaternion;
  const setBloom = b => { for (const f of flowers) f.v = lerp(f.o, 1, out(clamp((b * 2.1 - f.d) / 1.05))); stems.forEach(q => q.g.setDrawRange(0, Math.round(26 * clamp((q.f.v * 1.7 - .35) / 1.1)) * 30)); for (const m of meshes) { const a = m.userData.a, leaf = m.geometry === leafG, ball = m.geometry === pg; for (let i = 0; i < a.length; i++) { const p = a[i], v = p.f.v; if (ball) { const s = p.s * (p.g === undefined ? clamp(v * 2.6 - 1.7, .001, 1) : clamp(v * 1.5 - .45 - p.g * .35, .001, 1)), k = p.g === undefined ? clamp(v) : 1; M.compose(V.set(p.x, p.y * k, p.z), Q.identity(), U.set(s, s * (p.flat || 1), s)) } else { const g = leaf ? clamp((v * 1.7 - .35 - p.g * .55) / .8) : 1, s = p.s * (leaf ? out(g) : lerp(.5, 1, v)) + 1e-4, beta = leaf ? lerp(1.1, p.b, out(g)) : lerp(1.38 - p.c * .1, p.b, v); Q.setFromAxisAngle(Y, -p.a).multiply(q2.setFromAxisAngle(X, beta)); M.compose(V.set(p.x, p.y, p.z), Q, U.setScalar(s)) } m.setMatrixAt(i, M) } m.instanceMatrix.needsUpdate = true } };

  // drifting petals
  const NF = 34, fall = ['blush', 'coral', 'lilac'].map((k, n) => { const m = new T.InstancedMesh(round, flM(tx['p-' + k]), NF); m.frustumCulled = false; m.visible = false; m.userData.a = Array.from({ length: NF }, () => ({ x: rnd() * 2 - 1, z: rnd() * 2 - 1, t: rnd() * 3.2, s: .09 + rnd() * .11, r: rnd() * 9, v: .7 + rnd() * .6 })); S.add(m); return m });

  // ---- pose everything from five numbers
  const P = { press: 0, flap: 0, slide: 0, lift: 0, bloom: 0, fall: -1, tx: 0, ty: 0, time: 0 }, look = new T.Vector3(0, 0, .12), A0 = new T.Vector3, A1 = new T.Vector3, qa = new T.Quaternion, qb = new T.Quaternion, el = 66 * PI / 180; let D = 12, tanV, tanH, last = {};
  const size = () => { const b = canvas.parentElement.getBoundingClientRect(), a = b.width / b.height; R.setSize(b.width, b.height, false); cam.aspect = a; tanV = Math.tan(15 * PI / 180); tanH = tanV * a; D = Math.max(W / .64 / 2 / tanH, H * .95 / .62 / 2 / tanV); cam.updateProjectionMatrix(); ext = [D * tanH, D * tanV / Math.sin(el)]; build(); last = {} };
  const place = () => {
    cam.position.set(look.x + P.tx * .5, look.y + Math.sin(el) * D, look.z + Math.cos(el) * D + P.ty * .5); cam.lookAt(look);
    if (last.f !== P.flap) { last.f = P.flap; setFlap(P.flap); fp.forEach(([x, t, r], i) => fPearl.setMatrixAt(i, M.compose(at(x, t, r * .75, V), Q.identity(), U.setScalar(r)))); fPearl.instanceMatrix.needsUpdate = true }
    if (last.b !== P.bloom) { last.b = P.bloom; setBloom(P.bloom) }
    seal.position.set(0, .14 - .03 * clamp(P.flap * 8), -h + FL * .9); seal.scale.set(1 + P.press * .05, 1 - P.press * .4, 1 + P.press * .05);
    const s = P.slide, l = P.lift; A0.set(0, .034 + .2 * clamp(s * 2.2 - .2) + .016, lerp(.06, -2.55, s)); qa.identity();
    const dc = Math.max(CW / .84 / 2 / tanH, CH / .80 / 2 / tanV), up = clamp((innerHeight / innerWidth - 1) * .05, 0, .05); A1.set(0, up * dc * tanV, -dc).applyMatrix4(cam.matrixWorld);
    cam.updateMatrixWorld(); A1.set(0, up * dc * tanV, -dc).applyMatrix4(cam.matrixWorld); qb.copy(cam.quaternion).multiply(q2.setFromAxisAngle(U.set(1, 0, 0), PI / 2 + Math.sin(l * PI) * .35 + P.ty * .10 + Math.sin(P.time * .8) * .012 * l)).multiply(q2.setFromAxisAngle(U.set(0, 0, 1), -P.tx * .13 + Math.sin(l * PI) * .16 + Math.cos(P.time * .63) * .014 * l));
    card.position.lerpVectors(A0, A1, l); card.position.y += Math.sin(l * PI) * .5; card.quaternion.slerpQuaternions(qa, qb, l);
    E.position.z = -l * .3;
    fall.forEach(m => { m.visible = P.fall >= 0 && P.fall < 9; if (!m.visible) return; m.userData.a.forEach((p, i) => { const t = (P.fall - p.t) * p.v, y = 7.2 - t * 1.75; Q.setFromEuler(new T.Euler(t * 1.7 + p.r, p.r + t, t * 1.3)); M.compose(V.set(p.x * ext[0] * .95 + Math.sin(t * 1.4 + p.r) * .4, y, p.z * ext[1] * .8 + y * .42), Q, U.setScalar(t < 0 || y < .02 ? 0 : p.s)); m.setMatrixAt(i, M) }); m.instanceMatrix.needsUpdate = true });
  };
  size(); const draw = () => { place(); R.render(S, cam) };
  return { P, draw, size, R };
}
