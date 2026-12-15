// Prépare la lanterne exportée de Blender pour le site.
// Usage : node outils/lanterne.mjs "<chemin du .glb>"
//   1. sépare l'objet en pièces (anse, toit, cage, panneaux, grilles, socle, pieds) pour l'animation d'assemblage
//   2. la recentre et la ramène à une hauteur de 1
//   3. réduit les textures 4K à 1024 px
// Le fichier d'origine n'est jamais modifié. Résultat : public/assets/modeles/ancien.glb
import fs from 'node:fs'
import sharp from 'sharp'

const source = process.argv[2], sortie = 'public/assets/modeles/ancien.glb', TAILLE = 1024
const b = fs.readFileSync(source), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(20 + n + 8)
const lire = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], k = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType], o = (v.byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * k * T.BYTES_PER_ELEMENT)) }

// ── 1. Îlots de triangles reliés entre eux
const iles = []
for (const p of j.meshes.flatMap((m) => m.primitives)) {
  const P = lire(p.attributes.POSITION), N = lire(p.attributes.NORMAL), U = lire(p.attributes.TEXCOORD_0), I = lire(p.indices), pere = [...Array(P.length / 3).keys()], vus = new Map(), groupes = new Map()
  const r = (x) => { while (pere[x] !== x) x = pere[x] = pere[pere[x]]; return x }
  for (let i = 0; i < pere.length; i++) { const k = [0, 1, 2].map((c) => Math.round(P[i * 3 + c] * 5000)).join(); if (vus.has(k)) pere[r(i)] = r(vus.get(k)); else vus.set(k, i) }
  for (let t = 0; t < I.length; t += 3) { pere[r(I[t])] = r(I[t + 1]); pere[r(I[t + 1])] = r(I[t + 2]) }
  for (let t = 0; t < I.length; t += 3) { const k = r(I[t]); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(I[t], I[t + 1], I[t + 2]) }
  const nom = j.materials[p.material].name, genre = /washi|papier/i.test(nom) ? 'papier' : /ampoule|emission/i.test(nom) ? 'ampoule' : 'bois'
  for (const ix of groupes.values()) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]
    for (const i of ix) for (let c = 0; c < 3; c++) { min[c] = Math.min(min[c], P[i * 3 + c]); max[c] = Math.max(max[c], P[i * 3 + c]) }
    iles.push({ genre, ix, P, N, U, min, max, c: min.map((v, k) => (v + max[k]) / 2), t: max.map((v, k) => v - min[k]) })
  }
}
const bas = Math.min(...iles.map((i) => i.min[1])), haut = Math.max(...iles.map((i) => i.max[1])), H = haut - bas
const cage = iles.filter((i) => i.genre === 'bois').sort((x, y) => y.t[1] - x.t[1])[0] // la pièce la plus haute
const O = [cage.c[0], (bas + haut) / 2, cage.c[2]], k = 1 / H
const norme = (v) => v.map((x, c) => (x - O[c]) * k)

// ── 2. Chaque îlot reçoit le nom de sa pièce
const cote = (c) => (Math.abs(c[0]) > Math.abs(c[2]) ? (c[0] > 0 ? 1 : 3) : c[2] > 0 ? 0 : 2) // 0 devant, 1 droite, 2 derrière, 3 gauche
function nommer(i) {
  const c = norme(i.c), t = i.t.map((x) => x * k), yc = norme(cage.c)[1]
  if (i.genre === 'ampoule') return 'ampoule'
  if (i === cage) return 'cage'
  if (i.genre === 'papier' || t[1] > 0.4) return `panneau_${cote(c)}`
  if (t[0] > 0.4 && t[2] > 0.4) return c[1] > yc ? 'toit' : 'socle'
  if (c[1] > 0.38) return 'anse'
  if (c[1] < -0.36) return `pied_${(c[0] > 0 ? 1 : 0) + (c[2] > 0 ? 2 : 0)}`
  return `grille_${c[1] > yc ? 'haut' : 'bas'}_${cote(c)}`
}
const pieces = new Map()
for (const i of iles) { const nom = nommer(i); if (!pieces.has(nom)) pieces.set(nom, []); pieces.get(nom).push(i) }

// ── 3. Nouveau fichier
const morceaux = [], vues = [], acces = [], maillages = [], noeuds = []
let pos = 0
const vue = (buf, cible) => { const o = pos; morceaux.push(buf); pos += buf.length; const r = (4 - (pos % 4)) % 4; if (r) { morceaux.push(Buffer.alloc(r)); pos += r } vues.push({ buffer: 0, byteOffset: o, byteLength: buf.length, ...(cible && { target: cible }) }); return vues.length - 1 }
const acc = (arr, type, cible) => { const nb = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type], a = { bufferView: vue(Buffer.from(arr.buffer), cible), componentType: arr instanceof Float32Array ? 5126 : 5123, count: arr.length / nb, type }; if (type === 'VEC3') { a.min = [0, 1, 2].map((c) => Math.min(...arr.filter((_, i) => i % 3 === c))); a.max = [0, 1, 2].map((c) => Math.max(...arr.filter((_, i) => i % 3 === c))) } acces.push(a); return acces.length - 1 }
for (const [nom, groupe] of pieces) {
  const min = [0, 1, 2].map((c) => Math.min(...groupe.map((g) => g.min[c]))), max = [0, 1, 2].map((c) => Math.max(...groupe.map((g) => g.max[c]))), centre = norme(min.map((v, c) => (v + max[c]) / 2))
  const primitives = ['bois', 'papier', 'ampoule'].flatMap((genre, mat) => {
    const l = groupe.filter((g) => g.genre === genre); if (!l.length) return []
    const p = [], no = [], uv = [], idx = [], deja = new Map()
    for (const [q, g] of l.entries()) for (const i of g.ix) {
      const cle = q + '_' + i
      if (!deja.has(cle)) {
        deja.set(cle, p.length / 3); const v = norme([0, 1, 2].map((c) => g.P[i * 3 + c])); p.push(...v.map((x, c) => x - centre[c])); no.push(g.N[i * 3], g.N[i * 3 + 1], g.N[i * 3 + 2])
        // le papier reçoit des coordonnées simples, de 0 à 1 sur chaque feuille : la lumière s'y dessine
        if (genre === 'papier') { const large = g.t[0] > g.t[2] ? 0 : 2; uv.push((g.P[i * 3 + large] - g.min[large]) / g.t[large], 1 - (g.P[i * 3 + 1] - g.min[1]) / g.t[1]) } else uv.push(g.U[i * 2], g.U[i * 2 + 1])
      }
      idx.push(deja.get(cle))
    }
    return [{ attributes: { POSITION: acc(new Float32Array(p), 'VEC3', 34962), NORMAL: acc(new Float32Array(no), 'VEC3', 34962), TEXCOORD_0: acc(new Float32Array(uv), 'VEC2', 34962) }, indices: acc(new Uint16Array(idx), 'SCALAR', 34963), material: mat }]
  })
  maillages.push({ name: nom, primitives }); noeuds.push({ name: nom, mesh: maillages.length - 1, translation: centre })
}
const bois = j.materials.find((m) => m.pbrMetallicRoughness?.baseColorTexture), images = [], textures = []
const image = async (t, q) => { if (!t) return; const v = j.bufferViews[j.images[j.textures[t.index].source].bufferView], o = v.byteOffset || 0; const buf = await sharp(bin.subarray(o, o + v.byteLength)).resize(TAILLE, TAILLE, { fit: 'inside' }).jpeg({ quality: q, mozjpeg: true }).toBuffer(); images.push({ mimeType: 'image/jpeg', bufferView: vue(buf) }); textures.push({ source: images.length - 1, sampler: 0 }); return { index: textures.length - 1 } }
const pbr = bois.pbrMetallicRoughness, matBois = { name: 'bois', pbrMetallicRoughness: { metallicFactor: 0, baseColorTexture: await image(pbr.baseColorTexture, 82), metallicRoughnessTexture: await image(pbr.metallicRoughnessTexture, 70) }, normalTexture: await image(bois.normalTexture, 78) }
const json = { asset: { version: '2.0', generator: 'Kagu outils/lanterne.mjs' }, scene: 0, scenes: [{ nodes: noeuds.map((_, i) => i) }], nodes: noeuds, meshes: maillages, accessors: acces, bufferViews: vues, buffers: [{ byteLength: pos }], images, textures, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
  materials: [matBois, { name: 'papier', doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [0.93, 0.88, 0.76, 1], metallicFactor: 0, roughnessFactor: 0.9 } }, { name: 'ampoule', emissiveFactor: [1, 0.72, 0.42], pbrMetallicRoughness: { baseColorFactor: [1, 0.8, 0.5, 1], metallicFactor: 0 } }] }
let texte = Buffer.from(JSON.stringify(json)); texte = Buffer.concat([texte, Buffer.alloc((4 - (texte.length % 4)) % 4, 32)])
const corps = Buffer.concat(morceaux), tete = (l, t) => { const h = Buffer.alloc(8); h.writeUInt32LE(l, 0); h.writeUInt32LE(t, 4); return h }, en = Buffer.alloc(12); en.write('glTF', 0); en.writeUInt32LE(2, 4); en.writeUInt32LE(12 + 8 + texte.length + 8 + corps.length, 8)
fs.mkdirSync('public/assets/modeles', { recursive: true }); fs.writeFileSync(sortie, Buffer.concat([en, tete(texte.length, 0x4e4f534a), texte, tete(corps.length, 0x004e4942), corps]))
console.log(`${sortie} : ${(fs.statSync(sortie).size / 1024).toFixed(0)} Ko au lieu de ${(b.length / 1e6).toFixed(1)} Mo`)
for (const x of noeuds) console.log(' ', x.name.padEnd(16), x.translation.map((v) => v.toFixed(3)).join(' '))
