// Recompose les fonds texturés de la charte Figma « Identité Kagu ».
// Usage : node outils/fonds.mjs <volutes.png> <topographie.png>
//   fibres.webp : le papier des affiches, en transparence, raccordable ; se pose sur n'importe quelle couleur
//   indigo.webp : flyer recto, dégradé #1d4660 vers #0f2635 + lignes de niveau en incrustation à 60 %
import sharp from 'sharp'

const [, , volutes, topo] = process.argv

// ── Fibres : plus clair que la moyenne = blanc, plus sombre = noir, l'écart donne l'opacité
const T = 1000, M = 160, FORCE = 0.8, lisse = (t) => t * t * (3 - 2 * t)
const gris = (flou) => { const s = sharp(volutes).resize(T + M, T + M, { fit: 'cover' }).greyscale(); return (flou ? s.blur(flou) : s.blur(0.6)).raw().toBuffer({ resolveWithObject: true }) }
const [net, large] = await Promise.all([gris(0), gris(120)]), ch = net.info.channels, N = T + M
const ecart = (x, y) => (net.data[(y * N + x) * ch] - large.data[(y * N + x) * large.info.channels]) / 255
const fondu = (a, b, k) => (k < M ? a * Math.sqrt(lisse(k / M)) + b * Math.sqrt(1 - lisse(k / M)) : a) // les bords se fondent l'un dans l'autre
const px = Buffer.alloc(T * T * 4)
for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
  const ligne = (Y) => fondu(ecart(x, Y), x < M ? ecart(x + T, Y) : 0, x)
  const e = fondu(ligne(y), y < M ? ligne(y + T) : 0, y), i = (y * T + x) * 4
  px.fill(e > 0 ? 255 : 0, i, i + 3); px[i + 3] = Math.min(255, Math.abs(e) * FORCE * (e > 0 ? 0.42 : 1) * 255)
}
const dire = (nom) => (i) => console.log(nom, Math.round(i.size / 1024), 'Ko')
await sharp(px, { raw: { width: T, height: T, channels: 4 } }).webp({ quality: 40, alphaQuality: 30, effort: 6 }).toFile('public/assets/fibres.webp').then(dire('fibres'))

// ── Indigo
const L = 1920, H = 1280
const { data, info } = await sharp(topo).rotate(90).resize(L, H, { fit: 'cover' }).removeAlpha().ensureAlpha(0.6).raw().toBuffer({ resolveWithObject: true })
const degrade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d4660"/><stop offset="1" stop-color="#0f2635"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
await sharp(degrade).composite([{ input: data, raw: { width: info.width, height: info.height, channels: 4 }, blend: 'overlay' }]).removeAlpha().webp({ quality: 84 }).toFile('public/assets/indigo.webp').then(dire('indigo'))
