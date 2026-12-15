// La lanterne de Blender, chargée une seule fois et partagée par toutes les scènes.
// Le fichier public/assets/modeles/ancien.glb est préparé par outils/lanterne.mjs.
//   pieces  : nom → { centre, bois, papier }, pour l'assemblage au défilement
//   bois, papier : la lanterne entière en deux formes, pour la suspendre
//   matiere : le bois texturé de Blender
// Renvoie null si le fichier manque ou ne se lit pas : la lanterne de secours reste alors en place.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import fichiers from 'virtual:fichiers'

const CHEMIN = './assets/modeles/ancien.glb'
let promesse
export const modelePresent = fichiers.includes('modeles/ancien.glb')
export const modele = () => (promesse ??= modelePresent ? charger().catch((e) => { console.warn('ancien.glb illisible, lanterne de secours conservée.', e); return null }) : Promise.resolve(null))

async function ouvrir() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  try { return await new GLTFLoader().loadAsync(CHEMIN) } catch (e) {
    if (!/draco/i.test(e.message)) throw e // export compressé : on charge le décodeur seulement dans ce cas
    const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js')
    return new GLTFLoader().setDRACOLoader(new DRACOLoader()).loadAsync(CHEMIN)
  }
}
async function charger() {
  const { scene } = await ouvrir(); scene.updateMatrixWorld(true)
  const boite = new T.Box3().setFromObject(scene), t = boite.getSize(new T.Vector3()), c = boite.getCenter(new T.Vector3()), k = 1 / t.y
  const normer = new T.Matrix4().makeScale(k, k, k).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z))
  const pieces = new Map(), tout = { bois: [], papier: [] }; let matiere
  scene.traverse((o) => {
    if (!o.isMesh || /visage/i.test(o.name)) return
    const genre = /papier|washi/i.test(o.material.name) ? 'papier' : /ampoule|emission/i.test(o.material.name) ? null : 'bois'; if (!genre) return
    if (genre === 'bois' && !matiere) matiere = o.material
    let g = o.geometry.clone().applyMatrix4(normer.clone().multiply(o.matrixWorld)); if (g.index) g = g.toNonIndexed()
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a)
    tout[genre].push(g)
    const nom = (/^(anse|toit|cage|socle|ampoule|pied_\d|panneau_\d|grille_\w+_\d)/.exec(o.name) || /^(anse|toit|cage|socle|ampoule|pied_\d|panneau_\d|grille_\w+_\d)/.exec(o.parent?.name || ''))?.[1]
    if (nom) { if (!pieces.has(nom)) pieces.set(nom, {}); pieces.get(nom)[genre] = g.clone() }
  })
  // chaque pièce est ramenée à son propre centre, pour pouvoir tourner sur elle-même
  for (const p of pieces.values()) { const b = new T.Box3(); for (const g of [p.bois, p.papier]) if (g) { g.computeBoundingBox(); b.union(g.boundingBox) } p.centre = b.getCenter(new T.Vector3()); for (const g of [p.bois, p.papier]) g?.translate(-p.centre.x, -p.centre.y, -p.centre.z) }
  for (const m of [matiere.map, matiere.normalMap, matiere.roughnessMap]) if (m) m.anisotropy = 8
  matiere.side = T.FrontSide
  return { pieces, bois: mergeGeometries(tout.bois), papier: mergeGeometries(tout.papier), matiere }
}
