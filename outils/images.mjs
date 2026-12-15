// Prépare les images du site à partir des fichiers d'origine de Lucas.
// Usage : node outils/images.mjs "<dossier du projet SAÉ>"
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
const src = process.argv[2]
const pieces = { 'Plan-escape-game': 'accueil', 'Living-room': 'living-room', Pillow: 'pillow', Bedroom: 'bedroom', Workspace: 'workspace', Tableware: 'tableware' }
for (const [de, vers] of Object.entries(pieces)) {
  const f = path.join(src, 'Visuel escape game', de + '.png')
  await sharp(f).resize({ width: vers === 'accueil' ? 2336 : 1920 }).jpeg({ quality: 76, mozjpeg: true }).toFile(`public/assets/pieces/${vers}.jpg`)
  await sharp(f).resize({ width: 960 }).jpeg({ quality: 72, mozjpeg: true }).toFile(`public/assets/pieces/${vers}-960.jpg`)
}
// Visages : expression.svg est une planche de 12 cases, une case = un fichier
const noms = ['ruse', 'calme', 'surpris', 'fache', 'joyeux', 'triste', 'clin', 'endormi', 'blase', 'rire', 'perplexe', 'emu']
const s = fs.readFileSync(path.join(src, 'expression.svg'), 'utf8')
const chemins = [...s.matchAll(/<path d="([^"]+)"[^>]*?fill="([^"]+)"[^>]*?\/>/g)].map((m) => ({ d: m[1], fill: m[2] }))
const xs = [60, 580, 1099], ys = [60, 540, 1020, 1500]
noms.forEach((nom, i) => {
  const x = xs[i % 3], y = ys[Math.floor(i / 3)]
  const corps = chemins.filter((c) => {
    if (c.fill === '#F0EBDF') return false
    const [, px, py] = c.d.match(/^M\s*([\d.]+)[ ,]([\d.]+)/).map(Number)
    return px >= x && px <= x + 413 && py >= y && py <= y + 411
  }).map((c) => `<path d="${c.d}" fill="${c.fill}" fill-rule="evenodd"/>`).join('')
  fs.writeFileSync(`public/assets/visages/${nom}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} 412 411" width="824" height="822">${corps}</svg>`)
})
