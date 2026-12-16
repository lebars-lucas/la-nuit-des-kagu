// LA MAQUETTE : le showroom vu par un architecte. Cinq plateaux de bois rangés dans un cadre
// de bois brûlé, comme les compartiments d'une boîte laquée. Le plateau choisi se soulève et s'allume.
// Les pièces suivent le vrai plan de Kagu. Le mobilier reste à l'état de volumes simples.
//   ouvert : les plateaux tombent à leur place ; c : -1 vue d'ensemble, 0 à 4 plateau actif
import * as T from 'three'
import { couleurs, trois as R } from '../reglages.js'
import { clamp, lerp, doux, BRUIT, VOBJ, bois, pave, fusion } from './outils3d.js'

const MUR = 1.35, EP = 0.09
// x et z en mètres de maquette, origine au coin arrière gauche. tour : angle qui met la pièce en valeur
const PLAN = {
  salon: { x: [0, 7], z: [4.7, 8.1], tour: 0.12, sol: 'x' },
  coussins: { x: [3.65, 7], z: [2.3, 4.7], tour: -0.2, sol: 'x' },
  chambre: { x: [0, 3.65], z: [0, 4.7], tour: 0.5, sol: 'tatami' },
  bureau: { x: [3.65, 7], z: [0, 2.3], tour: -0.12, sol: 'brule' },
  table: { x: [7, 10], z: [0, 5.9], tour: -0.62, sol: 'z' },
}
const ORDRE = ['salon', 'coussins', 'chambre', 'bureau', 'table'], CX = 5, CZ = 4.05

const cyl = (r, h, x, y, z, seg = 40) => new T.CylinderGeometry(r, r * 0.97, h, seg).translate(x, y, z)
const bol = (r, x, y, z) => new T.LatheGeometry([[0, 0], [0.45, 0], [0.8, 0.28], [1, 0.62], [0.93, 0.6], [0.7, 0.28], [0, 0.12]].map(([a, b]) => new T.Vector2(a * r, b * r)), 28).translate(x, y, z)

// Étagère : montants et tablettes
const etagere = (l, h, p, n, x, y, z) => { const g = [pave(0.05, h, p, x - l / 2, y + h / 2, z, 0.008), pave(0.05, h, p, x + l / 2, y + h / 2, z, 0.008)]; for (let i = 0; i < n; i++) g.push(pave(l, 0.045, p, x, y + 0.08 + (i * (h - 0.1)) / (n - 1), z, 0.008)); return g }
const tableBasse = (l, p, h, x, z) => [pave(l, 0.07, p, x, h, z, 0.015), ...[-1, 1].map((s) => pave(0.07, h, p * 0.82, x + s * (l / 2 - 0.14), h / 2, z, 0.01))]

// Ce que contient chaque plateau, trié par matière : b bois, f bois foncé, p papier, t tissu, e émail, n encre, a ambre
function contenu(nom, l, p) {
  const G = { b: [], f: [], p: [], t: [], e: [], n: [], a: [] }
  if (nom === 'salon') {
    G.p.push(pave(3.2, 0.03, 2.1, 1.95, 0.02, 1.75, 0.01)); G.b.push(...tableBasse(1.5, 0.72, 0.3, 1.95, 1.65))
    for (const [x, z] of [[1.35, 2.5], [2.55, 2.55], [3.05, 1.35]]) G.t.push(cyl(0.3, 0.15, x, 0.11, z))
    G.b.push(pave(1.9, 0.1, 0.62, 5.35, 0.16, 0.62, 0.03)); G.t.push(pave(0.92, 0.2, 0.58, 4.88, 0.3, 0.64, 0.07), pave(0.92, 0.2, 0.58, 5.83, 0.3, 0.64, 0.07), pave(1.9, 0.5, 0.16, 5.35, 0.5, 0.32, 0.07))
    G.e.push(bol(0.11, 1.75, 0.34, 1.6), bol(0.08, 2.2, 0.34, 1.75))
  } else if (nom === 'coussins') {
    G.b.push(...etagere(1.7, 1.12, 0.36, 4, 2.2, 0, 0.4), pave(0.95, 0.24, 0.62, 0.68, 0.12, 0.5, 0.02))
    const pile = [['t', 1.65], ['p', 2.2], ['n', 2.74]]
    pile.forEach(([k, x], i) => { for (let r = 0; r < 3; r++) for (let q = 0; q < 2 - ((r + i) % 2); q++) G[(r + i) % 3 === 0 ? k : 't'].push(pave(0.42, 0.1, 0.28, x, 0.16 + r * 0.34 + q * 0.11, 0.42, 0.045)) })
    for (const [k, x, z, r] of [['t', 0.5, 0.42, 0.3], ['n', 0.88, 0.5, -0.4]]) G[k].push(pave(0.44, 0.44, 0.14, 0, 0, 0, 0.065).rotateX(-0.35).rotateY(r).translate(x, 0.44, z))
    G.b.push(...tableBasse(1.9, 0.62, 0.22, 1.75, 1.65)); for (const [k, x] of [['p', 1.15], ['a', 1.75], ['t', 2.35]]) G[k].push(pave(0.48, 0.12, 0.46, x, 0.31, 1.65, 0.055))
  } else if (nom === 'chambre') {
    G.f.push(pave(2.05, 0.16, 2.45, 1.42, 0.1, 1.75, 0.02)); G.p.push(pave(1.84, 0.22, 2.2, 1.42, 0.28, 1.8, 0.09)); G.t.push(pave(1.9, 0.1, 1.45, 1.42, 0.38, 2.22, 0.05))
    G.p.push(pave(0.72, 0.16, 0.42, 0.98, 0.46, 0.98, 0.075), pave(0.72, 0.16, 0.42, 1.86, 0.46, 0.98, 0.075)); G.b.push(pave(0.42, 0.34, 0.42, 2.82, 0.17, 0.86, 0.02), pave(1.5, 0.42, 0.4, 2.45, 0.21, 4.1, 0.02))
  } else if (nom === 'bureau') {
    G.b.push(pave(1.6, 0.06, 0.66, 1.95, 0.66, 0.62, 0.012), pave(0.06, 0.64, 0.6, 1.2, 0.32, 0.62, 0.01), pave(0.5, 0.6, 0.6, 2.45, 0.33, 0.62, 0.015)); G.b.push(...etagere(0.95, 1.2, 0.34, 5, 0.62, 0, 0.34))
    for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) if ((r * 3 + q * 5) % 4) G[['p', 't', 'n', 'p'][(q + r) % 4]].push(pave(0.075, 0.17 + ((q * 7) % 4) * 0.015, 0.2, 0.3 + q * 0.105 + r * 0.04, 0.2 + r * 0.275, 0.34, 0.006))
    G.p.push(pave(0.42, 0.015, 0.28, 1.8, 0.7, 0.66, 0.004)); G.t.push(cyl(0.24, 0.07, 1.8, 0.4, 1.35)); G.b.push(cyl(0.035, 0.36, 1.8, 0.18, 1.35, 12), cyl(0.2, 0.03, 1.8, 0.02, 1.35))
  } else {
    for (const z of [1.75, 4.05]) { G.b.push(...tableBasse(0.8, 1.55, 0.5, 1.2, z)); for (let i = 0; i < 8; i++) G[['e', 'n', 'p', 'e'][(i * 3 + (z > 3)) % 4]].push(bol(0.085 + ((i * 5) % 3) * 0.02, 1.02 + (i % 2) * 0.36, 0.54, z - 0.56 + Math.floor(i / 2) * 0.37)) }
    for (let k = 0; k < 2; k++) { G.b.push(...etagere(1.5, 1.15, 0.34, 4, 0, 0, 0).map((g) => g.rotateY(-Math.PI / 2).translate(2.72, 0, 1.6 + k * 2.1))); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) G[['e', 'p', 'n'][(i + r + k) % 3]].push(bol(0.095, 2.7, 0.13 + r * 0.35, 1.08 + k * 2.1 + i * 0.35)) }
    G.b.push(...etagere(1.7, 1.15, 0.34, 4, 1.2, 0, 0.32)); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) G[['p', 'e', 'n', 'e'][(i * 2 + r) % 4]].push(bol(0.1, 0.55 + i * 0.32, 0.13 + r * 0.35, 0.32))
  }
  return G
}
const LAMPES = { salon: [0.55, 0.62, 0.62, 0.36], coussins: [3, 0.36, 1.95, 0.17], chambre: [2.82, 0.5, 0.86, 0.16], bureau: [2.35, 0.86, 0.5, 0.13], table: [1.2, 0.72, 2.9, 0.19] }

// Papier de riz tendu entre de fins montants, pour les murs donnant dehors
function shoji(long, haut) {
  const g = [pave(long, 0.06, 0.07, 0, haut - 0.03, 0, 0.01), pave(long, 0.06, 0.07, 0, 0.03, 0, 0.01)], n = Math.round(long / 0.42)
  for (let i = 0; i <= n; i++) g.push(pave(i % 3 ? 0.02 : 0.05, haut, i % 3 ? 0.05 : 0.07, -long / 2 + (i * long) / n, haut / 2, 0, 0.006))
  for (let j = 1; j < 4; j++) g.push(pave(long, 0.02, 0.05, 0, (j * haut) / 4, 0, 0.006))
  return { bois: fusion(g), papier: pave(long, haut - 0.06, 0.015, 0, haut / 2, 0, 0.004) }
}

function lumineux(feu) { // papier des lampes et des shoji
  const m = new T.MeshStandardMaterial({ color: '#f4e9d5', roughness: 1, emissive: '#ffffff' })
  m.onBeforeCompile = (s) => {
    s.uniforms.uFeu = feu; VOBJ(s)
    s.fragmentShader = 'uniform float uFeu;' + BRUIT + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fi=bruit(vObj*vec3(16.,30.,16.)); diffuseColor.rgb*=(.92+.1*fi)*(1.-.55*clamp(uFeu,0.,1.));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance=vec3(1.,.52,.15)*(.88+.24*fi)*uFeu;')
  }
  m.customProgramCacheKey = () => 'lumineux'
  return m
}

export class Maquette extends T.Group {
  constructor() {
    super()
    const uni = (c, r = 0.9) => new T.MeshStandardMaterial({ color: c, roughness: r })
    const M = {
      x: bois({ clair: '#cda571', fonce: '#9a6a38', graine: 3, axe: 'x', echelle: 2.6, joints: 0.42 }), z: bois({ clair: '#cda571', fonce: '#9a6a38', graine: 5, axe: 'z', echelle: 2.6 }), y: bois({ clair: '#c79b63', fonce: '#8f5f30', graine: 8, axe: 'x', echelle: 4 }),
      brule: bois({ clair: '#4a3021', fonce: '#1d110a', graine: 2, axe: 'x', echelle: 2.4, rugosite: 0.5 }),
      mur: uni('#ecdcc2', 1), p: uni('#efe5d3', 1), t: uni('#a8967c', 1), e: uni('#8fa096', 0.3), n: uni('#33415c', 0.95), a: uni(couleurs.laque, 0.95), tatami: uni('#b3a673', 1),
    }
    M.b = M.y; M.f = M.brule
    const maille = (g, m, ou) => { const o = new T.Mesh(Array.isArray(g) ? fusion(g) : g, m); o.castShadow = o.receiveShadow = true; ou.add(o); return o }

    // Le cadre : fond et quatre bords à queues droites
    const cadre = (this.cadre = new T.Group()), by = -0.28
    maille([pave(10.9, 0.16, 9, 0, by - 0.16, 0, 0.03), pave(10.9, 0.62, 0.2, 0, by + 0.1, -4.4, 0.03), pave(10.9, 0.62, 0.2, 0, by + 0.1, 4.4, 0.03), pave(0.2, 0.62, 9, -5.35, by + 0.1, 0, 0.03), pave(0.2, 0.62, 9, 5.35, by + 0.1, 0, 0.03)], M.brule, cadre)
    // L'entrée et l'ascenseur restent fixes
    maille(pave(2.84, 0.1, 2.06, 8.5 - CX, 0, 7 - CZ), M.x, cadre); maille([pave(1.1, 1.3, 1.1, 9.3 - CX, 0.7, 7.4 - CZ, 0.02), pave(EP, 1, 0.9, 7.2 - CX, 0.55, 6.45 - CZ, 0.01)], M.mur, cadre); maille(pave(0.7, 0.98, 0.04, 9.3 - CX, 0.56, 7.96 - CZ, 0.008), M.brule, cadre)
    // La caisse s'éteint avec le magasin : même voile que les pièces
    this.ombreCaisse = new T.Mesh(new T.BoxGeometry(2.95, 1.6, 2.2).translate(8.5 - CX, 0.75, 7 - CZ), new T.MeshBasicMaterial({ color: '#14160f', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); this.ombreCaisse.renderOrder = 5; this.ombreCaisse.visible = false; cadre.add(this.ombreCaisse)
    this.add(cadre)

    this.plateaux = ORDRE.map((nom) => {
      const { x, z, sol } = PLAN[nom], l = x[1] - x[0] - 0.12, p = z[1] - z[0] - 0.12, g = new T.Group(), corps = new T.Group(), feu = { value: 0 }, lum = lumineux(feu)
      g.maison = new T.Vector3((x[0] + x[1]) / 2 - CX, 0, (z[0] + z[1]) / 2 - CZ); corps.position.set(-l / 2, 0, -p / 2); g.add(corps)
      if (sol === 'tatami') {
        maille(pave(l, 0.1, p, l / 2, 0, p / 2, 0.02), M.brule, corps); const T1 = []
        for (const [a, b, c, d] of [[0, 0, 2, 1], [0, 1, 1, 2], [1, 1, 1, 2], [0, 3, 2, 1]]) { const u = l / 2, v = p / 4; T1.push(pave(c * u - 0.05, 0.05, d * v - 0.05, (a + c / 2) * u, 0.055, (b + d / 2) * v, 0.008)) }
        maille(T1, M.tatami, corps)
      } else maille(pave(l, 0.1, p, l / 2, 0, p / 2, 0.02), M[sol], corps)
      // murs hauts au fond et à gauche, simple rebord devant et à droite : on voit toujours l'intérieur
      const dehors = nom === 'salon' || nom === 'chambre'
      const murs = [pave(l, MUR, EP, l / 2, MUR / 2 + 0.05, EP / 2, 0.012)]
      if (!dehors) murs.push(pave(EP, MUR, p, EP / 2, MUR / 2 + 0.05, p / 2, 0.012))
      maille(murs, M.mur, corps)
      maille([pave(l + 0.02, 0.06, EP + 0.04, l / 2, MUR + 0.07, EP / 2, 0.01), pave(EP + 0.04, 0.06, p, EP / 2, MUR + 0.07, p / 2, 0.01), pave(l, 0.16, 0.07, l / 2, 0.1, p - 0.035, 0.012), pave(0.07, 0.16, p, l - 0.035, 0.1, p / 2, 0.012)], M.y, corps)
      if (dehors) { const s = shoji(p - 0.06, MUR), poser = (q) => q.rotateY(Math.PI / 2).translate(EP / 2, 0.05, p / 2); maille(poser(s.bois), M.y, corps); maille(poser(s.papier), lum, corps) }
      for (const [k, v] of Object.entries(contenu(nom, l, p))) if (v.length) maille(v, M[k], corps)
      const [lx, ly, lz, r] = LAMPES[nom]
      const globe = (maille(new T.SphereGeometry(r, 36, 24).scale(1, nom === 'salon' ? 1.45 : 1.12, 1).translate(lx, ly, lz), lum, corps)); globe.castShadow = false
      maille(cyl(0.02, Math.max(0.02, ly - r), lx, (ly - r) / 2 + 0.03, lz, 8), M.brule, corps)
      // L'ombre d'une pièce éteinte : un voile posé sur tout le plateau, invisible en temps normal (voir fermer)
      const ombre = (g.ombre = new T.Mesh(new T.BoxGeometry(l + 0.1, MUR + 0.3, p + 0.1).translate(l / 2, MUR / 2 + 0.04, p / 2), new T.MeshBasicMaterial({ color: '#14160f', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); ombre.renderOrder = 2; corps.add(ombre)
      g.feu = feu; g.lampe = new T.Vector3(lx - l / 2, ly, lz - p / 2); g.tour = PLAN[nom].tour; g.haut = 0; g.actif = 0
      this.add(g); return g
    })
    this.lampe = new T.PointLight(couleurs.lueur, 0, 0, 1.5); this.add(this.lampe)
    this.ry = -0.55; this.zoom = 0; this.vx = this.vz = 0; this.sx = this.sy = 0
  }

  vivre({ t, dt, c, ouvert, centre, taille, souris, reduit }) {
    const pose = (this.pose = reduit ? 1 : clamp((this.pose || 0) + (ouvert ? dt / 1.9 : 0), 0, 1))
    const f = reduit ? 0 : 1, va = (a, b, v) => (reduit ? b : a + (b - a) * (1 - Math.exp(-v * dt)))
    this.sx = va(this.sx, souris.x, 3); this.sy = va(this.sy, souris.y, 3)
    const A = this.plateaux[c], k0 = taille / 13.6
    this.ry = va(this.ry, A ? -0.5 + A.tour * 0.5 : -0.5, 2.6); this.zoom = va(this.zoom, A ? 1 : 0, 2.6)
    this.vx = va(this.vx, A ? A.maison.x : 0, 2.6); this.vz = va(this.vz, A ? A.maison.z : 0, 2.6)
    const k = k0 * (1 + this.zoom * 0.06)
    this.scale.setScalar(Math.max(0.0001, k)); this.rotation.set(0.66 + this.sy * 0.03, this.ry + this.sx * 0.07 + f * Math.sin(t * 0.3) * 0.015, 0)
    // on recentre doucement sur le plateau choisi
    const d = new T.Vector3(this.vx, 0.6, this.vz).multiplyScalar(0.2 * k).applyEuler(this.rotation)
    this.position.copy(centre).sub(d); this.position.y -= (1 - doux(pose, 0, 0.45)) * 7
    this.cadre.position.y = 0; this.ombreCaisse.visible = false
    this.plateaux.forEach((g, i) => {
      g.ombre.visible = false
      const q = doux(pose, 0.3 + i * 0.09, 0.62 + i * 0.09)
      g.actif = va(g.actif, i === c ? 1 : 0, 4.2); g.haut = va(g.haut, i === c ? 1 : 0, 3.6)
      g.position.copy(g.maison); g.position.y = 0.02 + g.haut * 1.75 + (1 - q) * (7 + i * 1.6) + f * g.haut * Math.sin(t * 0.9) * 0.05
      g.rotation.set(g.haut * 0.05 + (1 - q) * 0.35 * (i % 2 ? -1 : 1), (1 - q) * 0.5, g.haut * -0.02)
      g.feu.value = (0.07 + 0.93 * g.actif) * (1 + f * Math.sin(t * 1.3 + i) * R.battement)
    })
    if (A) this.lampe.position.copy(A.lampe).applyEuler(A.rotation).add(A.position).add({ x: 0.1, y: 0.35, z: 0.25 })
    this.lampe.intensity = (A ? A.actif : 0) * 7.5 * k * k * 3
  }

  // La fermeture (fermeture.js) : S.feux allume ou éteint chaque pièce, S.hauts la soulève, S.vols l'emporte,
  // S.chute et S.socle font sortir la maquette, puis son cadre, par le bas.
  fermer({ t, S, centre, taille }) {
    const k = taille / 13.6
    this.scale.setScalar(k); this.rotation.set(0.62, -0.62 + (1 - S.jour) * 0.2 + S.hauts[0] * 0.12 + Math.sin(t * 0.3) * 0.01, 0)
    this.position.copy(centre); this.position.y -= S.chute * 11
    this.cadre.position.y = -S.socle * 15
    this.ombreCaisse.visible = true; this.ombreCaisse.material.opacity = (1 - S.jour) * 0.84 // elle reste éteinte : le magasin est fermé
    this.plateaux.forEach((g, i) => {
      const haut = S.hauts[i], vol = S.vols[i]
      g.actif = g.haut = 0; g.position.copy(g.maison).multiplyScalar(1 + haut * 0.1 + vol * 0.5); g.position.y = 0.02 + haut * (0.75 + (i % 3) * 0.3 + Math.sin(t * 2.1 + i * 1.7) * 0.08) + vol * 17
      g.rotation.set(haut * Math.sin(t * 1.7 + i) * 0.03 + vol * 0.3, vol * (i % 2 ? -0.5 : 0.5), haut * Math.cos(t * 1.5 + i * 2) * 0.03)
      g.feu.value = S.feux[i] * (1 + Math.sin(t * 1.3 + i) * R.battement)
      g.ombre.visible = true; g.ombre.material.opacity = (1 - S.feux[i]) * 0.84
    })
    const allumees = S.feux.reduce((a, b) => a + b) / 5
    this.lampe.position.set(0.4, 2.6, 0.6); this.lampe.intensity = allumees * (1 - S.jour) * (1 - S.vols[0]) * 60 * k * k
  }
}
