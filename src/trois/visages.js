// Visages tirés de expression.svg (une expression = un fichier dans assets/visages)
import { CanvasTexture, SRGBColorSpace, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'

const cache = new Map()
export function charger(nom) {
  if (cache.has(nom)) return cache.get(nom)
  const toile = document.createElement('canvas')
  toile.width = toile.height = 512
  const tex = new CanvasTexture(toile)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  tex.pret = new Promise((ok) => {
    const img = new Image()
    img.onload = () => { toile.getContext('2d').drawImage(img, 0, 0, 512, 512); tex.needsUpdate = true; ok(tex) }
    img.onerror = () => ok(tex)
    img.src = `./assets/visages/${nom}.svg`
  })
  cache.set(nom, tex)
  return tex
}

export class Visage extends Mesh {
  constructor(taille = 1, nom = 'endormi') {
    super(new PlaneGeometry(taille, taille), new MeshBasicMaterial({ map: charger(nom), transparent: true, depthWrite: false, toneMapped: false }))
    this.nom = nom
    this.prochain = 2 + Math.random() * 3
    this.renderOrder = 3
    charger('endormi')
  }
  set(nom) { this.nom = nom; this.material.map = charger(nom) }
  // Clignement : on ferme les yeux un dixième de seconde
  vivre(t) {
    if (this.nom === 'endormi') return
    if (t > this.prochain) { this.material.map = charger('endormi'); this.fin = t + 0.12; this.prochain = t + 2.4 + Math.random() * 4 }
    if (this.fin && t > this.fin) { this.material.map = charger(this.nom); this.fin = 0 }
  }
}
