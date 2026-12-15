// ─────────────────────────────────────────────────────────────
// LA LANTERNE SUSPENDUE : l'Ancien, et son Sosie en plastique qui a exactement la même forme.
// Le modèle vient de Blender (voir modele.js et outils/lanterne.mjs). S'il manque, une lanterne
// de secours dessinée ici prend sa place. REGLAGE_VISAGE place le visage devant le papier.
// ─────────────────────────────────────────────────────────────
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Visage } from './visages.js'
import { modele, modelePresent } from './modele.js'

const REGLAGE_VISAGE = { x: 0, y: -0.065, z: 0.262, taille: 0.4 } // pour une lanterne de hauteur 1

const VISAGE_BLENDER = { x: 0, y: 0.024, z: 0.214, taille: 0.33 }

const boite = (l, h, p, x = 0, y = 0, z = 0) => new T.BoxGeometry(l, h, p).translate(x, y, z)

function bois() {
  const g = []
  const L = 0.5, d = L / 2 - 0.016, e = 0.03
  for (const x of [-d, d]) for (const z of [-d, d]) g.push(boite(e, 0.74, e, x, -0.06, z), boite(0.036, 0.06, 0.036, x * 1.02, -0.455, z * 1.02))
  const traverse = (y, h = 0.03, dep = 0) => { for (const s of [-d, d]) g.push(boite(L + dep, h, e * 0.9, 0, y, s), boite(e * 0.9, h, L + dep, s, y, 0)) }
  traverse(-0.415, 0.032, 0.03); traverse(-0.275, 0.02); traverse(0.15, 0.02); traverse(0.29, 0.03, 0.02)
  // Grilles kumiko, en haut et en bas, sur les quatre faces
  for (const [y0, y1] of [[-0.39, -0.29], [0.165, 0.268]]) {
    const ym = (y0 + y1) / 2, h = y1 - y0
    for (let f = 0; f < 4; f++) {
      const face = []
      for (let i = 1; i < 8; i++) face.push(boite(0.007, h, 0.01, -d + (i * 2 * d) / 8, ym, d))
      for (const k of [0.33, 0.67]) face.push(boite(2 * d, 0.006, 0.01, 0, y0 + h * k, d))
      face.forEach((b) => g.push(b.rotateY((f * Math.PI) / 2)))
    }
  }
  // Toit évasé à quatre pans, chapeau et poignée
  const profil = [[0.385, 0.302], [0.385, 0.318], [0.3, 0.338], [0.215, 0.368], [0.15, 0.4], [0.13, 0.404], [0.13, 0.428], [0.0001, 0.428]]
  const toit = new T.LatheGeometry(profil.map(([x, y]) => new T.Vector2(x, y)), 4).rotateY(Math.PI / 4).toNonIndexed()
  toit.computeVertexNormals()
  const anse = new T.TorusGeometry(0.062, 0.008, 8, 28, Math.PI).translate(0, 0.425, 0)
  const sous = boite(0.52, 0.012, 0.52, 0, 0.3, 0)
  return mergeGeometries([...g, sous, toit, anse].map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y }))
}

// Papier washi : lumineux au centre, plus sourd sur les bords, quelques fibres
function texturePapier() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createRadialGradient(128, 138, 10, 128, 138, 175)
  g.addColorStop(0, '#ffe9b4'); g.addColorStop(0.4, '#ffc670'); g.addColorStop(1, '#b8601c')
  x.fillStyle = g; x.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${i % 2 ? '255,250,230' : '150,90,40'},.13)`; x.beginPath(); const a = (i * 97) % 256, b = (i * 61) % 256; x.moveTo(a, b); x.quadraticCurveTo(a + 20, b + ((i * 13) % 40) - 20, a + ((i * 29) % 80) - 40, b + ((i * 37) % 80) - 40); x.stroke() }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace
  return t
}

function halo() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,190,100,.55)'); g.addColorStop(0.35, 'rgba(255,160,70,.2)'); g.addColorStop(1, 'rgba(255,140,60,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }))
  s.scale.setScalar(2.3); s.position.set(0, -0.06, -0.4); s.renderOrder = -1
  return s
}

export const ANSE = 0.49 // hauteur de la poignée : le cordon s'y accroche
const BOIS_JOUR = new T.Color('#4a2c19'), BOIS_NUIT = new T.Color('#2c130a')
const TECK_JOUR = new T.Color('#ffffff'), TECK_NUIT = new T.Color('#777a80') // teinte posée sur la texture de Blender ; grise la nuit, car la flamme ambre réchauffe déjà le bois
let geoBois, texPapier
export class Lanterne extends T.Group {
  constructor({ sosie = false } = {}) {
    super()
    this.sosie = sosie
    this.corps = new T.Group()
    this.add(this.corps)
    this.glitch = { value: 0 }; this.temps = { value: 0 }
    geoBois ??= bois(); texPapier ??= texturePapier()
    const mBois = sosie
      ? new T.MeshPhysicalMaterial({ color: '#1d2422', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 })
      : new T.MeshStandardMaterial({ color: '#69401f', roughness: 0.72 })
    this.papierMat = new T.MeshStandardMaterial({ color: sosie ? '#3f4c45' : '#c99a5e', roughness: sosie ? 0.3 : 0.95, emissive: '#ffffff', emissiveMap: texPapier, emissiveIntensity: 0.4 })
    if (sosie) { this.papierMat.emissive.set('#8fb39a'); this.papierMat.emissiveIntensity = 0.3 }
    const papier = new T.Mesh(new T.BoxGeometry(0.445, 0.68, 0.445).translate(0, -0.06, 0), this.papierMat)
    this.boisMat = mBois
    this.provisoire = new T.Group()
    this.provisoire.add(new T.Mesh(geoBois, mBois), papier)
    this.corps.add(this.provisoire)
    this.visage = new Visage(REGLAGE_VISAGE.taille, 'endormi')
    this.visage.position.set(REGLAGE_VISAGE.x, REGLAGE_VISAGE.y, REGLAGE_VISAGE.z)
    this.visage.material.opacity = 0
    this.corps.add(this.visage)
    if (sosie) this.casser([mBois, this.papierMat, this.visage.material])
    else { this.halo = halo(); this.add(this.halo) }
    this.fil = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0), new T.MeshStandardMaterial({ color: sosie ? '#7d8f84' : '#c8301f', emissive: sosie ? '#2c3a33' : '#7a1208', emissiveIntensity: 0.6, roughness: 0.8 }))
    this.add(this.fil)
    this.teintes = [BOIS_JOUR, BOIS_NUIT]
    if (modelePresent) { this.corps.visible = false; modele().then((m) => { if (m) this.habiller(m); this.corps.visible = true }) }
  }

  // Effet glitch : des tranches horizontales se décalent
  casser(materiaux) {
    for (const m of materiaux) m.onBeforeCompile = (s) => {
      s.uniforms.uG = this.glitch; s.uniforms.uT = this.temps
      s.vertexShader = 'uniform float uG,uT;float hg(float n){return fract(sin(n*91.7)*43758.5);}\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        float tr=floor((modelMatrix*vec4(position,1.)).y*3.2+floor(uT*11.));
        float ds=(hg(tr+floor(uT*17.))-.5)*step(.45,hg(tr*1.7+floor(uT*9.)));
        mvPosition.x+=uG*ds*1.5; gl_Position=projectionMatrix*mvPosition;`)
    }
  }

  // Suspend la lanterne : (x, y) son centre, h sa hauteur, haut le point d'attache, angle le balancement
  suspendre(x, y, h, haut, angle, long = 1) {
    const L = Math.max(0.01, haut - (y + ANSE * h))
    this.scale.setScalar(Math.max(0.001, h))
    this.position.set(x + Math.sin(angle) * L, haut - Math.cos(angle) * L - ANSE * h, 0)
    this.corps.position.set(ANSE * Math.sin(angle), ANSE * (1 - Math.cos(angle)), 0); this.corps.rotation.z = angle * 1.4
    this.fil.position.set(0, ANSE - 0.005, 0); this.fil.rotation.z = angle
    this.fil.scale.set(0.011 / h, (L / h) * long, 0.011 / h); this.fil.visible = long > 0.01
  }

  // Remplace la lanterne de secours par celle de Blender
  habiller({ bois, papier, matiere }) {
    const [mb, mp] = this.provisoire.children
    mb.geometry = bois; mp.geometry = papier
    if (!this.sosie) { this.boisMat = mb.material = matiere.clone(); this.teintes = [TECK_JOUR, TECK_NUIT] } else mb.material.side = T.FrontSide
    this.papierMat.side = T.DoubleSide
    this.visage.position.set(VISAGE_BLENDER.x, VISAGE_BLENDER.y, VISAGE_BLENDER.z); this.visage.scale.setScalar(VISAGE_BLENDER.taille / REGLAGE_VISAGE.taille)
  }

  // force : 0 = éteinte, 1 = pleine lumière. yeux : 0 à 1
  eclairer(force, yeux, t, nuit = 1) {
    if (!this.sosie) this.boisMat.color.copy(this.teintes[0]).lerp(this.teintes[1], nuit)
    const v = this.sosie ? 0.75 + 0.25 * Math.sign(Math.sin(t * 23) + 0.6) : 1 + 0.035 * Math.sin(t * 7.1) + 0.025 * Math.sin(t * 13.7)
    this.papierMat.emissiveIntensity = force * v * (this.sosie ? 0.45 : 1)
    this.visage.material.opacity = yeux
    this.visage.visible = yeux > 0.01
    if (this.halo) { this.halo.material.opacity = Math.max(0, force - 0.64) * 2.2 * v }
    this.visage.vivre(t)
    this.temps.value = t
    return v
  }
}
