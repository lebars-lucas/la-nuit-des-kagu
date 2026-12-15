// LA SCÈNE DE JOUR : la lanterne de Blender en pièces détachées, qui se monte puis s'allume.
// Tout dépend de deux nombres lus dans la page :
//   s : 0 en haut de page, 1 à la fin de la section « idées »
//   b : 0 à 3, le bloc de texte en cours de lecture
// Étape A (s 0 → 0,2)     : les pièces s'écartent et viennent vers nous.
// Étape B (0,14 → 0,5)    : pieds, socle et cage rejoignent la colonne de gauche.
// Étape C (b 0,5 → 3)     : panneaux, grilles, toit et anse se posent, puis la lampe s'allume d'elle-même.
import * as T from 'three'
import { couleurs, trois as R } from '../reglages.js'
import { Visage } from './visages.js'
import { modele } from './modele.js'
import { clamp, lerp, doux, BRUIT, VOBJ, halo } from './outils3d.js'


const S = 6.3 // hauteur de la lanterne montée, dans les unités de cette scène

function washi(feu) {
  const m = new T.MeshStandardMaterial({ color: '#f4ead8', roughness: 1, emissive: couleurs.lueur, emissiveIntensity: 1, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.uFeu = feu; VOBJ(s)
    s.fragmentShader = 'uniform float uFeu;' + BRUIT + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fi=bruit(vec3((vObj.x+vObj.z)*7.,vObj.y*31.,2.))*.55+bruit(vec3((vObj.x+vObj.z)*29.,vObj.y*8.,5.))*.45;
        diffuseColor.rgb*=(.9+.14*fi)*(1.-.72*clamp(uFeu,0.,1.));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float dc=length(vec2(vObj.x+vObj.z,vObj.y)*vec2(.72,.46)+vec2(0.,.06)); // les feuilles de côté s'étendent en z
        totalEmissiveRadiance=mix(vec3(1.,.5,.13),vec3(.72,.17,.02),smoothstep(.1,1.15,dc))*(1.3-.75*smoothstep(0.,1.2,dc))*(.86+.24*fi)*uFeu;`)
  }
  return m
}

// Où flotte chaque pièce sur le premier écran : grand écran (l), téléphone (e) : fractions de la fenêtre et profondeur.
// r : rotation au repos. vient : direction d'où elle coulisse. quand : moment de la pose, sur s (défilement) ou b (bloc lu).
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], moins = (v) => v.map((x) => -x), DEHORS = [Z, X, moins(Z), moins(X)]
const PLACES = {
  // les quatre panneaux de washi tiennent les coins
  panneau_0: { l: [-0.435, 0.15, 1], e: [-0.42, 0.34, -1], r: [0.35, 0.5, -0.5] }, panneau_1: { l: [0.435, 0.16, 0], e: [0.43, 0.33, -1], r: [-0.3, -0.95, 0.4] },
  panneau_2: { l: [-0.345, -0.33, 1], e: [-0.36, -0.39, 0], r: [0.5, 2.6, 0.75] }, panneau_3: { l: [0.365, -0.34, 1.2], e: [0.38, -0.35, 0], r: [0.3, 1.1, -0.7] },
  cage: { l: [-0.53, -0.12, -6], e: [-0.54, -0.27, -11], r: [0.5, 0.7, -0.35] }, toit: { l: [0.51, -0.1, -5], e: [0.54, -0.24, -9], r: [0.95, -0.5, -0.3] },
  socle: { l: [0.03, -0.58, -3], e: [0.02, -0.57, -5], r: [0.5, 0.6, 0.1] }, anse: { l: [0.21, 0.36, -1.5], e: [0.02, 0.43, -2], r: [0.5, 0.5, 0.3] },
  grille_haut_0: { l: [-0.17, 0.37, -2], e: [-0.2, 0.46, -4], r: [0.4, 0.5, 0.2] }, grille_haut_1: { l: [0.48, 0.36, -4], e: [0.22, 0.5, -5], r: [0.4, -0.7, 0.5] }, grille_haut_2: { l: [-0.49, 0.37, -4], e: [-0.5, 0.48, -5], r: [0.5, 3.5, -0.4] }, grille_haut_3: { l: [0.31, 0.4, -5], e: [0.5, 0.48, -6], r: [0.7, 0.9, -0.3] },
  grille_bas_0: { l: [0.2, -0.42, -1.5], e: [0.14, -0.45, -2], r: [0.5, -0.4, -0.3] }, grille_bas_1: { l: [0.5, -0.45, -3], e: [0.5, -0.5, -4], r: [0.4, -1.1, 0.5] }, grille_bas_2: { l: [-0.17, -0.44, -2.5], e: [-0.14, -0.48, -4], r: [0.6, 2.8, 0.4] }, grille_bas_3: { l: [-0.5, -0.44, -3], e: [-0.5, -0.18, -5], r: [0.5, 1.2, -0.4] },
  pied_0: { l: [-0.28, 0.4, -3], e: [0.48, 0.17, -2], r: [0.5, 0.5, 0.8] }, pied_1: { l: [0.09, 0.44, -4], e: [-0.48, 0.17, -2], r: [0.4, 0.8, -0.7] }, pied_2: { l: [-0.05, -0.46, -1], e: [-0.5, 0.06, -2], r: [0.5, -0.5, 0.9] }, pied_3: { l: [0.475, 0.02, -1], e: [0.5, 0.05, -2], r: [0.8, 0.4, 0.6] },
}
function pose(nom) {
  const [genre, ou, k] = nom.split('_'), i = +(k ?? ou) || 0
  if (genre === 'pied') return { vient: moins(Y), course: 2.4, quand: ['s', 0.14 + i * 0.02, 0.4 + i * 0.015] }
  if (genre === 'socle') return { vient: Y, course: 2.6, quand: ['s', 0.15, 0.43] }
  if (genre === 'cage') return { vient: Y, course: 2.1, quand: ['s', 0.15, 0.5] }
  if (genre === 'panneau') return { vient: DEHORS[i], course: 3.1, quand: ['b', 0.45 + i * 0.15, 1.1 + i * 0.15] }
  if (genre === 'grille') return { vient: DEHORS[i], course: 2.2, quand: ['b', (ou === 'bas' ? 1.1 : 1.25) + i * 0.13, (ou === 'bas' ? 1.6 : 1.75) + i * 0.13] }
  if (genre === 'toit') return { vient: Y, course: 1.5, quand: ['b', 2.25, 2.72] }
  return { vient: Y, course: 1.2, quand: ['b', 2.35, 2.85] } // anse
}

export class Assemblage extends T.Group {
  // visage : seulement sur la page contact. Au défilement du magasin, la lampe reste une simple lampe.
  constructor({ visage = false } = {}) {
    super()
    this.avecVisage = visage; this.feu = { value: 0 }
    this.pieces = []; this.venue = 0
    modele().then((m) => {
      if (!m) return
      const papier = washi(this.feu), bois = m.matiere.clone()
      for (const [nom, p] of m.pieces) {
        if (!PLACES[nom]) continue
        const o = new T.Group(), { vient, course, quand } = pose(nom)
        if (p.bois) o.add(new T.Mesh(p.bois.clone().scale(S, S, S), bois)); if (p.papier) o.add(new T.Mesh(p.papier.clone().scale(S, S, S), papier))
        o.traverse((x) => { x.castShadow = x.receiveShadow = true })
        Object.assign(o, { maison: p.centre.clone().multiplyScalar(S), axe: new T.Vector3(...vient), course, quand, place: PLACES[nom], visible: false }); this.add(o); this.pieces.push(o)
      }
      this.boisMat = bois
    })

    this.lueur = new T.PointLight(couleurs.lueur, 0, 0, 1.4); this.add(this.lueur)
    this.halo = halo(); this.add(this.halo)
    this.yeux = new Visage(2.05, 'endormi'); this.add(this.yeux) // le tsukumogami, à peine visible
    this.centre = new T.Vector3(); this.orient = new T.Quaternion(); this._v = new T.Vector3(); this._w = new T.Vector3(); this._q = new T.Quaternion(); this._e = new T.Euler()
    this.sx = this.sy = 0
  }

  // l, h : fenêtre en unités 3D ; col : { x, y, taille } colonne de gauche ; souris : -1 à 1
  vivre({ t, dt, s, b, l, h, col, souris, reduit, entree = 1, champ = 1 }) {
    const f = reduit ? 0 : 1, etroit = l < h * 0.9
    const k = 1 - Math.exp(-3 * dt); this.sx += (souris.x - this.sx) * k; this.sy += (souris.y - this.sy) * k
    const ecart = 1 - doux(s, 0, 0.2) * 0.1, avance = doux(s, 0, 0.22)
    const petite = (etroit ? h * 0.034 : h * 0.054) / champ ** 1.4, grande = col.taille / 7.3, allume = doux(b, 2.4, 2.95) * doux(s, 0.4, 0.5)

    const pas = [0, 1, 2].reduce((a, i) => a + doux(b, i + 0.12, i + 0.88), 0) // un tiers de tour par bloc lu
    this._e.set(0.3 - allume * 0.12 + f * Math.sin(t * 0.5) * 0.015 + this.sy * 0.04, -0.62 + pas * 2.18 + f * Math.sin(t * 0.37) * 0.03 + this.sx * 0.06, 0)
    this.orient.setFromEuler(this._e)
    this.centre.set(col.x, col.y + f * Math.sin(t * 0.8) * 0.05, 0)

    if (this.pieces.length) this.venue = reduit ? 1 : this.venue + (1 - this.venue) * (1 - Math.exp(-2.4 * dt)) // elles grandissent dès que le modèle est chargé
    this.pieces.forEach((o, i) => {
      const [x, y, z] = etroit ? o.place.e : o.place.l, [q, a, c] = o.quand, surB = q === 'b'
      // les panneaux et le chapeau attendent en orbite que leur bloc de texte arrive
      const rejoint = surB ? doux(s, 0.2, 0.5) : doux(s, a, lerp(a, c, 0.75)), serre = surB ? doux(b, a, c) : doux(s, lerp(a, c, 0.42), c)
      const fl = f * (1 - rejoint)
      const v = this._v.set(col.x * (1 - champ) + x * champ * l * ecart + this.sx * R.souris * (1 + z * 0.2), y * champ * h * ecart - this.sy * R.souris * 0.75 * (1 + z * 0.2) + fl * Math.sin(t * 0.7 + i * 1.7) * R.flottaison, z + avance * 2.2 * (z > 0 ? 1 : 0.4))
      this._w.copy(o.maison).addScaledVector(o.axe, o.course * (1 - serre)).multiplyScalar(grande).applyQuaternion(this.orient).add(this.centre)
      const tourne = o.place.r, cote = i % 2 ? -1 : 1
      o.position.copy(v).lerp(this._w, rejoint)
      this._e.set(tourne[0] + fl * Math.sin(t * 0.5 + i) * 0.08 + avance * 0.7 * cote, tourne[1] + avance * 0.6 + this.sx * 0.06, tourne[2] + fl * Math.cos(t * 0.43 + i * 2) * 0.06 + avance * 0.4 * cote)
      o.quaternion.setFromEuler(this._e).slerp(this._q.copy(this.orient), rejoint)
      const visible = surB ? lerp(1, doux(b, a - 0.05, a + 0.2), doux(s, 0.16, 0.3)) : 1
      o.scale.setScalar(Math.max(0.0001, lerp(petite * (0.6 + 0.4 * entree), grande, rejoint) * visible * this.venue)); o.visible = visible > 0.002
    })

    const vit = 1 + f * (Math.sin(t * 1.3) * R.battement + Math.sin(t * 7.7) * R.battement * 0.3)
    this.feu.value = (0.05 + 0.95 * allume) * vit
    this.lueur.position.copy(this.centre); this.lueur.intensity = R.lueur * 0.9 * allume * vit // la lumière naît au cœur de la lampe
    this.yeux.position.set(0, 0.024 * S, 0.215 * S).multiplyScalar(grande).applyQuaternion(this.orient).add(this.centre); this.yeux.quaternion.copy(this.orient); this.yeux.scale.setScalar(grande)
    this.yeux.material.opacity = doux(b, 2.82, 3) * doux(s, 0.4, 0.5) * 0.9; this.yeux.visible = this.avecVisage && this.yeux.material.opacity > 0.01
    this.halo.position.copy(this.centre); this.halo.position.z -= 4; this.halo.scale.setScalar(grande * 17); this.halo.material.opacity = allume * 0.75 * vit; this.halo.visible = allume > 0.01
    this.allume = allume
  }
}
