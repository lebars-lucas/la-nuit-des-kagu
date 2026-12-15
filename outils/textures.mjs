// Génère les textures des 5 matériaux et le fond rouge de la nuit.
// Usage : node outils/textures.mjs
import sharp from 'sharp'
const W = 900, H = 1200
const h2 = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295 }
const lisse = (t) => t * t * (3 - 2 * t)
const bruit = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = lisse(x - i), v = lisse(y - j); const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v }
const fbm = (x, y, s = 0, o = 4) => { let r = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { r += a * bruit(x, y, s + i); t += a; x *= 2.03; y *= 2.03; a /= 2 } return r / t }
const mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)))
const mul = (a, k) => a.map((v) => v * k)
const pas = (a, b, x) => lisse(Math.max(0, Math.min(1, (x - a) / (b - a))))

const matieres = {
  // Trois lames sur dosse : la coupe d'un tronc légèrement incliné dessine les « cathédrales » du fil
  hinoki(x, y) {
    const joints = [0, 340, 640, 900], p = x < 340 ? 0 : x < 640 ? 1 : 2, X = x - joints[p], l = joints[p + 1] - joints[p]
    const cx = [0.46, 1.5, 0.3][p] * l, pente = [0.085, 0.02, -0.06][p], fond = [40, 60, 120][p]
    const onde = 26 * fbm(x * 0.006, y * 0.0016, 7 + p * 9) + 5 * fbm(x * 0.03, y * 0.004, 20 + p)
    const r = Math.hypot(X - cx + onde, fond + pente * y + 14 * fbm(3, y * 0.002, 31 + p))
    const an = (r / 13.5) % 1, cerne = pas(0.2, 0.9, an) * (1 - pas(0.9, 1, an))
    let col = mel([226, 190, 140], [190, 140, 88], cerne * 0.62 + 0.3 * fbm(x * 0.008, y * 0.0015, 3 + p) - 0.08 + p * 0.05)
    col = mul(col, 0.95 + 0.1 * bruit(x * 0.8, y * 0.012, 12))
    const bord = Math.min(X, l - X)
    return mul(col, (1 - 0.6 * Math.exp(-((bord / 1.8) ** 2)) * (p || X > 99 ? 1 : 0)) * (1 - 0.1 * Math.exp(-bord / 9)))
  },
  // Tressage « kagome », celui du panier du jeu
  bambou(x, y) {
    const T = 118, l = 19
    let best = null
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI / 3, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a)
      const i = Math.round(v / T), d = v - i * T
      if (Math.abs(d) < l) {
        const z = Math.sin((u / T) * Math.PI * 1.1547 + i * Math.PI + k * 2.094)
        if (!best || z > best.z) best = { z, d, u, i, k }
      }
    }
    if (!best) return mul([46, 30, 18], 0.8 + 0.5 * fbm(x * 0.02, y * 0.02))
    const { z, d, u, i, k } = best, r = d / l
    let col = mel([214, 178, 112], [178, 134, 70], fbm(u * 0.006, d * 0.35 + i * 9, k * 5))
    col = mul(col, (1.06 - 0.5 * r * r * r * r) * (0.86 + 0.16 * z))
    return mul(col, 0.95 + 0.08 * bruit(u * 0.02, d * 1.3, 2))
  },
  // Urushi : laque profonde, reflet doux, presque aucune matière
  urushi(x, y) {
    const r = Math.exp(-Math.pow((x * 0.94 - y * 0.34 - 250 + 60 * fbm(x * 0.002, y * 0.002, 5)) / 92, 2))
    const r2 = Math.exp(-Math.pow((x * 0.94 - y * 0.34 - 470) / 22, 2))
    let col = mel([104, 14, 12], [40, 5, 6], pas(0, 1250, y * 0.8 + x * 0.35))
    col = col.map((v, i) => v + r * [120, 62, 50][i] + r2 * [42, 22, 18][i])
    return mul(col, 0.99 + 0.02 * h2(x, y, 3))
  },
  // Émail gris-bleu, traces de tournage, coulure et terre nue en bas
  ceramique(x, y) {
    const tour = 0.5 + 0.5 * Math.sin((y + 5 * fbm(x * 0.005, y * 0.01, 2)) * 0.105)
    let col = mel([196, 198, 187], [160, 168, 162], fbm(x * 0.004, y * 0.009, 8) * 0.8 + tour * 0.22)
    const bord = 905 + 80 * fbm(x * 0.0075, 1, 21) + 14 * bruit(x * 0.05, 3, 4)
    const terre = mel([150, 98, 62], [118, 74, 46], fbm(x * 0.02, y * 0.02, 5) + tour * 0.15)
    col = mel(col, [226, 224, 212], Math.exp(-Math.pow((y - bord + 16) / 15, 2)) * 0.8)
    col = mel(col, terre, pas(bord - 3, bord + 3, y))
    const gx = Math.floor(x / 17), gy = Math.floor(y / 17)
    if (h2(gx, gy, 9) > 0.8) { const cx = (gx + 0.2 + 0.6 * h2(gx, gy, 1)) * 17, cy = (gy + 0.2 + 0.6 * h2(gx, gy, 2)) * 17, R = 0.8 + 2.4 * h2(gx, gy, 3) ** 3; col = mel(col, [84, 66, 50], 0.75 * (1 - pas(R - 0.7, R + 0.7, Math.hypot(x - cx, y - cy)))) }
    return mul(col, 0.93 + 0.14 * (1 - Math.abs(x / W - 0.36)))
  },
}
const sortie = (buf, w, h, nom, q = 80) => sharp(buf, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: q }).toFile(nom)
for (const [nom, f] of Object.entries(matieres)) {
  const b = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = f(x, y); for (let k = 0; k < 3; k++) b[(y * W + x) * 3 + k] = Math.max(0, Math.min(255, c[k])) }
  await sortie(b, W, H, `public/assets/matieres/${nom}.webp`)
}
// Washi : longues fibres de kozo dans un papier éclairé par derrière
{
  let g = 7; const al = () => (g = (g * 16807) % 2147483647) / 2147483647
  let f = ''
  for (let i = 0; i < 420; i++) { const x = al() * W, y = al() * H, a = al() * 6.28, L = 40 + al() * 190, c = (al() - 0.5) * 90; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; f += `<path d="M${x} ${y}Q${(x + x2) / 2 - Math.sin(a) * c} ${(y + y2) / 2 + Math.cos(a) * c} ${x2} ${y2}" stroke="${al() > 0.35 ? '#fffdf6' : '#b99b68'}" stroke-opacity="${(0.15 + al() * 0.45).toFixed(2)}" stroke-width="${(0.5 + al() * 1.7).toFixed(1)}" fill="none" stroke-linecap="round"/>` }
  const b = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = fbm(x * 0.009, y * 0.009, 30, 5), l = Math.exp(-(((x - 450) / 560) ** 2 + ((y - 520) / 720) ** 2)); const c = mul(mel([222, 202, 164], [252, 240, 212], l * 0.85 + (n - 0.5) * 0.75), 0.985 + 0.03 * h2(x, y, 6)); for (let k = 0; k < 3; k++) b[(y * W + x) * 3 + k] = Math.min(255, c[k]) }
  await sharp(b, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${f}</svg>`) }]).webp({ quality: 80 }).toFile('public/assets/matieres/washi.webp')
}
// Fond rouge : le visuel de Lucas, dont on comble la zone de texte
{
  const { data: d, info } = await sharp('public/assets/logo-nuit-des-kagu.png').removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const w = info.width, h = info.height, x0 = 222, x1 = 620, y0 = 224, y1 = 394
  const bas = Float32Array.from(d)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let k = 0; k < 3; k++) { const t = (y - y0) / (y1 - y0), s = (x - x0) / (x1 - x0); const p = (X, Y) => { let r = 0, n = 0; for (let j = -6; j <= 6; j += 3) for (let i = -6; i <= 6; i += 3) { r += d[((Y + j) * w + X + i) * 3 + k]; n++ } return r / n }; bas[(y * w + x) * 3 + k] = ((p(x, y0 - 8) * (1 - t) + p(x, y1 + 8) * t) + (p(x0 - 8, y) * (1 - s) + p(x1 + 8, y) * s)) / 2 }
  const flou = await sharp(Buffer.from(d), { raw: { width: w, height: h, channels: 3 } }).blur(14).raw().toBuffer()
  const o = Buffer.from(d)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let k = 0; k < 3; k++) { const q = ((y - y0 + 404) * w + x) * 3 + k; o[(y * w + x) * 3 + k] = Math.max(0, Math.min(255, bas[(y * w + x) * 3 + k] + (d[q] - flou[q]))) }
  const L = 1920, HT = Math.round(L * h / w)
  const g = Buffer.alloc(L * HT * 3); const up = await sharp(o, { raw: { width: w, height: h, channels: 3 } }).resize(L, HT, { kernel: 'lanczos3' }).raw().toBuffer()
  for (let i = 0; i < L * HT; i++) { const n = (h2(i % L, Math.floor(i / L), 2) - 0.5) * 7; for (let k = 0; k < 3; k++) g[i * 3 + k] = Math.max(0, Math.min(255, up[i * 3 + k] + n)) }
  await sortie(g, L, HT, 'public/assets/fond-nuit.webp', 62)
}
