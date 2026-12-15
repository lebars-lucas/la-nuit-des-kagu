// Une seule scène 3D, fixe, posée entre les fonds et les textes.
// De jour : l'assemblage de bois (assemblage.js). Ensuite : la lanterne, qui descend
// au bout de son cordon dans les sections qui portent une ancre [data-lanterne].
// Sa position ne dépend que du défilement, jamais de la souris.
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Lanterne } from './lanterne.js'
import { Assemblage } from './assemblage.js'
import { Kintsugi } from './kintsugi.js'
import { Echantillons } from './echantillons.js'
import { Maquette } from './maquette.js'
import { modele } from './modele.js'

import { couleurs, trois as R } from '../reglages.js'

const PX = 100 // pixels par unité 3D, au plan z = 0
const { clamp, lerp } = T.MathUtils
const amorti = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-v * dt))
const doux = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
const pose = (x) => 1 - (1 - clamp(x, 0, 1)) ** 3
const $ = (s) => document.querySelector(s)

export class Scene {
  constructor(toile, { reduit, leger, etatMatieres, etatCollection }) {
    this.etats = { matieres: etatMatieres, collection: etatCollection }
    this.toile = toile; this.reduit = reduit; this.leger = leger
    const r = (this.rendu = new T.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' }))
    this.dpr = Math.min(devicePixelRatio || 1, leger ? 1.5 : 2)
    r.setPixelRatio(this.dpr)
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15
    r.localClippingEnabled = true; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(18, 1, 1, 200)
    const pm = new T.PMREMGenerator(r)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    pm.dispose()
    this.ciel = new T.HemisphereLight('#fff6e6', '#b79b7a', 0.55)
    const so = (this.soleil = new T.DirectionalLight('#fff3dc', 1.5)); so.position.set(-5, 9, 10)
    so.castShadow = true; so.shadow.mapSize.setScalar(leger ? 1024 : 2048); so.shadow.radius = 5; so.shadow.normalBias = 0.03; so.shadow.bias = -0.0004
    Object.assign(so.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 1, far: 40 })
    this.feu = new T.PointLight(couleurs.lueur, 0, 0, 1.1)
    this.scene.add(this.ciel, so, this.feu)

    this.lanterne = new Lanterne(); this.lanterne.visible = false
    this.bois = new Assemblage()
    this.scene.add(this.lanterne, this.bois)
    if (reduit) this.lanterne.visage.prochain = Infinity
    this.force = 0.5; this.yeux = 0; this.ombrage = 0; this.angle = 0; this.vAngle = 0; this.y0 = scrollY; this.entree = reduit ? 1 : 0; this.cordon = 1; this.descentes = new WeakMap()
    this.souris = { x: 0, y: 0 } // ne sert qu'à la légère parallaxe des bois
    this.objets = new Map()
    this.top = performance.now(); this.images = 0; this.depuis = 0; this.t = 0
    this.scenario = null // pris en main par la fermeture

    addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { this.souris.x = (e.clientX / innerWidth) * 2 - 1; this.souris.y = (e.clientY / innerHeight) * 2 - 1 } }, { passive: true })
    new ResizeObserver(() => this.taillerToile()).observe(toile)
    this.taillerToile(); this.inventaire()
    // Dès que la lanterne de Blender est là, ses textures et ses matériaux partent sur la carte graphique
    modele().then((m) => { if (!m) return; for (const x of [m.matiere.map, m.matiere.normalMap, m.matiere.roughnessMap]) x && r.initTexture(x); setTimeout(() => r.compileAsync?.(this.lanterne, this.camera, this.scene), 60) })
    this.file = ['sosie', 'kintsugi']
    const boucle = () => { requestAnimationFrame(boucle); this.image() }
    boucle()
  }

  inventaire() {
    this.ancres = [...document.querySelectorAll('[data-lanterne]')]
    this.prises = [...document.querySelectorAll('[data-objet]')]
    this.idees = $('.idees'); this.blocs = [...document.querySelectorAll('.idee')]; this.colonne = $('[data-structure]')
    this.etapes = [...document.querySelectorAll('.dix-ans li')]
  }
  objet(nom) {
    if (!this.objets.has(nom)) {
      const o = nom === 'sosie' ? new Lanterne({ sosie: true }) : new Kintsugi()
      if (nom === 'sosie') o.visage.set('ruse')
      o.visible = false
      this.objets.set(nom, o); this.scene.add(o)
    }
    return this.objets.get(nom)
  }

  taillerToile() {
    const l = this.toile.clientWidth, h = this.toile.clientHeight
    if (!l || !h) return
    this.l = l; this.h = h
    this.rendu.setSize(l, h, false)
    this.camera.aspect = l / h
    this.camera.position.z = h / PX / 2 / Math.tan(T.MathUtils.degToRad(this.camera.fov / 2))
    this.camera.updateProjectionMatrix()
  }
  mx(x) { return (x - this.l / 2) / PX }
  my(y) { return (this.h / 2 - y) / PX }

  // Avancement dans une section fixée à l'écran : 0 quand elle se fixe, 1 quand elle se libère
  avance(sec) { const r = sec.getBoundingClientRect(); return -r.top / Math.max(1, r.height - innerHeight) }
  // 0 = cachée au-dessus de l'écran, 1 = à sa place ; amorti pour que l'arrêt soit souple
  descente(a, but, dt) {
    const v = this.reduit ? 1 : amorti(this.descentes.get(a) ?? (but > 0.98 ? 1 : 0), but, 7, dt)
    this.descentes.set(a, v); return v
  }

  // Où doit pendre la lanterne pour cette ancre ? (en pixels d'écran)
  place(a, dt) {
    const r = a.getBoundingClientRect(); if (!r.height) return null
    const x = (r.left + r.right) / 2, h = r.height, y = (r.top + r.bottom) / 2
    const cache = -h * 0.75
    switch (a.dataset.lanterne) {
      case 'voyage': { // l'affiche, puis la colonne de l'histoire : un seul mouvement
        const b = $('.histoire-lampe .ancre-lanterne').getBoundingClientRect(), haut = $('.histoire').getBoundingClientRect().top
        if (innerWidth <= 820 || this.reduit) return { x, y, h }
        const q = doux(scrollY / innerHeight), fin = haut > 0 ? haut : 0
        const d = this.descente(a, 1, dt * 0.5)
        return { x: lerp(x, (b.left + b.right) / 2, q), y: lerp(cache, lerp(y + scrollY, (b.top + b.bottom) / 2 - fin, q), d), h: lerp(h, b.height, q) }
      }
      case 'histoire': return innerWidth <= 820 || this.reduit ? { x, y, h } : null
      case 'cordon': { // dix ans : elle descend le long des dates
        const p = this.avance(a.closest('section')), c = this.etapes.map((e) => { const q = e.getBoundingClientRect(); return (q.top + q.bottom) / 2 })
        if (this.reduit) return { x, y: Math.min(c.at(-1), r.bottom), h }
        const u = clamp((p - 0.16) / 0.62, 0, 1) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(u))
        const but = Math.min(lerp(c[i], c[i + 1], doux(u - i)), innerHeight - h * 0.58)
        return { x, y: lerp(cache, but, pose((p + 0.12) / 0.28)), h }
      }
      default: { // 'descente' : elle arrive d'en haut pendant que la section est à l'écran
        const sec = a.closest('[data-moment]'), [d0, d1] = sec.dataset.moment.split(',').map(Number), p = sec.dataset.piece ? -sec.getBoundingClientRect().top / (innerHeight * 1.3) : this.avance(sec)
        const libre = sec.getBoundingClientRect().height < innerHeight * 1.3, q = libre ? 1 - sec.getBoundingClientRect().top / innerHeight : p
        return { x, y: lerp(cache, y, this.descente(a, pose((q - d0) / (d1 - d0)), dt)), h }
      }
    }
  }

  image() {
    if (document.hidden || this.pause) { this.top = performance.now(); return }
    const mnt = performance.now(), brut = (mnt - this.top) / 1000; this.top = mnt
    const dt = Math.min(brut, 0.1), t = (this.t += dt), f = this.reduit ? 0 : 1
    this.surveiller(brut)
    if (this.file?.length && t > (this.suivant || 2.5)) { this.suivant = t + 0.6; this.rendu.compileAsync?.(this.objet(this.file.shift()), this.camera, this.scene) }

    const acte2 = document.documentElement.dataset.acte === '2'
    const soir = acte2 || this.scenario || (this.zDix ||= $('.dix-ans')).getBoundingClientRect().top < innerHeight * 0.9 ? 1 : 0
    let qqch = false

    // ── De jour : les pièces de la lanterne
    const B = this.bois; B.visible = false
    if (!acte2 && !this.scenario && this.idees) {
      const z = this.idees.getBoundingClientRect()
      if (z.bottom > -50) {
        const vh = innerHeight, fin = z.bottom + scrollY - vh
        const but = clamp(scrollY / fin, 0, 1), c = this.colonne.getBoundingClientRect()
        this.s = this.reduit ? (z.top > vh * 0.5 ? 0 : 1) : amorti(this.s ?? but, but, R.lissage, dt)
        // numéro du bloc lu, avec sa fraction
        const lect = vh * (innerWidth <= 820 ? 0.7 : 0.5), m = this.blocs.map((e) => { const q = e.getBoundingClientRect(); return (q.top + q.bottom) / 2 })
        let b = 0; for (let i = 0; i < m.length - 1; i++) b += clamp((lect - m[i]) / (m[i + 1] - m[i]), 0, 1)
        this.b = this.reduit ? 3 : amorti(this.b ?? b, b, R.lissage, dt)
        this.entree = amorti(this.entree, 1, 2.2, dt)
        B.visible = qqch = true
        const reste = clamp((z.bottom / vh - 0.12) / 0.6, 0, 1) // le halo s'éteint avant la section suivante
        B.vivre({ t, dt, s: this.s, b: this.b, l: this.l / PX, h: this.h / PX, souris: this.souris, reduit: this.reduit, entree: this.entree,
          col: { x: this.mx((c.left + c.right) / 2), y: this.my((c.top + c.bottom) / 2 - (z.top > 0 ? z.top : 0) * 1), taille: Math.min(c.width, c.height) / PX } })
        B.halo.material.opacity *= reste
      }
    }

    // ── Le nuancier, puis la maquette : créés peu avant d'arriver à l'écran
    const vh = innerHeight, proche = (el) => { const r = el.getBoundingClientRect(); return { vue: r.bottom > -20 && r.top < vh + 20, bientot: r.top < vh * 3 && r.bottom > -vh } }
    this.nuancier && (this.nuancier.visible = false); this.maquette && (this.maquette.visible = false)
    if (!acte2 && !this.scenario) {
      const a = proche(this.zMat ||= $('.materiaux')), b = proche(this.zCol ||= $('.collection')), M = this.etats.matieres, K = this.etats.collection
      // Créés un par un pendant la lecture du premier écran, ou tout de suite si on y arrive avant
      if (!this.nuancier && (t > 1.8 || a.bientot)) {
        const N = (this.nuancier = new Echantillons(this.scene.environment)); N.vivre({ t, dt, actif: 0, ouvert: true, l: 10, h: 8, souris: this.souris, reduit: true }); N.oublier(); this.prechauffer(N)
      } else if (!this.maquette && (t > 2.8 || b.bientot)) { this.maquette = new Maquette(); this.prechauffer(this.maquette) }
      // Les deux scènes montent avec la page et sont coupées net aux bords de leur section
      if (a.vue) {
        const r = this.zMat.getBoundingClientRect(), N = this.nuancier
        N.visible = qqch = true; N.vivre({ t, dt, actif: M.actif, ouvert: M.ouvert, l: this.l / PX, h: r.height / PX, souris: this.souris, reduit: this.reduit }); N.position.y = this.my((r.top + r.bottom) / 2); this.couper(N, r)
      }
      if (b.vue) {
        const r = (this.ancreMaquette ||= $('[data-maquette]')).getBoundingClientRect()
        this.maquette.visible = qqch = true
        this.maquette.vivre({ t, dt, c: K.actif, ouvert: K.ouvert, centre: (this._cm ||= new T.Vector3()).set(this.mx((r.left + r.right) / 2), this.my((r.top + r.bottom) / 2), 0), taille: Math.min(r.width, r.height * 1.5) / PX, souris: this.souris, reduit: this.reduit })
        this.couper(this.maquette, this.zCol.getBoundingClientRect())
      }
    }
    const objets3d = this.nuancier?.visible || this.maquette?.visible

    // ── La lanterne
    let P = null, A = null
    // Une fois la fissure refermée sur les deux lampes, elles s'effacent et les éclats du bol passent devant la terre
    const fis = (this.fissure ||= $('.fissure')), referme = acte2 && fis?.offsetHeight > 0 && fis.getBoundingClientRect().bottom < innerHeight
    fis?.classList.toggle('dessous', !!referme)
    if (this.scenario?.ancre) { const r = this.scenario.ancre.getBoundingClientRect(), z = $('#nuit').getBoundingClientRect().top; P = { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 - z, h: r.height }; A = this.scenario.ancre }
    else {
      let proche = 1e9
      for (const a of this.ancres) {
        if (referme && a.closest('.sosie')) continue
        const q = this.place(a, dt); if (!q || q.y < -q.h * 0.7 || q.y > innerHeight + q.h * 0.6) continue
        const d = Math.abs(q.y - innerHeight / 2); if (d < proche) { proche = d; P = q; A = a }
      }
    }
    const vs = clamp((scrollY - this.y0) / Math.max(dt, 0.008) / 1000, -4, 4); this.y0 = scrollY
    if (f) { const p = Math.min(dt, 0.033); this.vAngle += (-9 * this.angle - 1.7 * this.vAngle + vs * 0.05) * p; this.angle = clamp(this.angle + this.vAngle * p, -0.1, 0.1) }
    const angle = f * (this.angle + Math.sin(t * 0.8) * 0.009)
    const L = this.lanterne
    L.visible = !!P
    this.cordon = this.scenario ? 0 : amorti(this.cordon, 1, 2.6, dt)
    const haut = this.my(0) + 1
    if (P) {
      qqch = true
      const h = (P.h / PX) * (this.scenario?.petit ?? 1), x = this.mx(P.x), y = this.my(P.y)
      L.suspendre(x, y, h, haut, angle, this.cordon)
      L.corps.rotation.x = 0.05; L.corps.rotation.y = -0.16 + f * (Math.sin(t * 0.42) * 0.13 + this.angle * 1.4)
      this.ecran = { x: L.position.x * PX + this.l / 2, y: this.h / 2 - L.position.y * PX }
      if (acte2 && (this.iris ||= $('.iris div'))) { this.iris.style.setProperty('--ix', `${this.ecran.x.toFixed(0)}px`); this.iris.style.setProperty('--iy', `${this.ecran.y.toFixed(0)}px`) }
      // La lumière suit la lampe dans les sections qui l'attendent
      const zone = A.closest('[data-lueur]')
      if (zone) { const r = (zone._l ||= zone.querySelector('.photo-lumiere') || zone).getBoundingClientRect(); zone._l.style.setProperty('--lx', `${(this.ecran.x - r.left).toFixed(1)}px`); zone._l.style.setProperty('--ly', `${(this.ecran.y - r.top).toFixed(1)}px`) }
    }
    const fc = this.scenario?.force ?? lerp(0.5, 1, soir), yc = this.scenario?.yeux ?? (acte2 || this.clinJour ? 1 : 0)
    if (!this.demarre) { this.demarre = true; this.force = fc; this.yeux = yc; this.nuit = soir }
    this.nuit = amorti(this.nuit, soir, 6, dt)
    this.force = amorti(this.force, fc, 4, dt); this.yeux = amorti(this.yeux, yc, this.clinJour ? 22 : 8, dt)
    const n = Math.max(this.nuit, B.visible ? (B.allume || 0) * 0.8 : 0), vac = L.eclairer(this.force, this.yeux, t, n)
    this.ciel.intensity = lerp(0.5, 0.2, n); this.ciel.color.set('#fff6e6').lerp(this._c1 ||= new T.Color('#ffb7a0'), n); this.ciel.groundColor.set('#b79b7a').lerp(this._c2 ||= new T.Color('#3a0d0d'), n)
    this.soleil.intensity = lerp(1.9, 0.34, n); this.scene.environmentIntensity = lerp(0.24, 0.17, n)
    this.soleil.castShadow = B.visible || !!objets3d
    this.feu.position.copy(L.position); this.feu.position.z += L.scale.x * 0.75 + 0.8
    this.feu.intensity = P ? 30 * vac * this.force * n : 0

    // ── Le Sosie et le bol
    for (const o of this.objets.values()) o.visible = false
    if (acte2 && !this.scenario) for (const p of this.prises) {
      const r = p.getBoundingClientRect()
      if (!r.height || r.bottom < -60 || r.top > innerHeight + 60) continue
      const nom = p.dataset.objet, x = this.mx((r.left + r.right) / 2)
      if (nom === 'sosie') {
        if (referme) continue
        const sec = p.closest('[data-moment]'), [d0, d1] = sec.dataset.moment.split(',').map(Number)
        const d = this.descente(p, pose((this.avance(sec) - d0 - 0.16) / (d1 - d0)), dt); if (d < 0.02) continue
        const o = this.objet(nom), h = r.height / PX
        o.suspendre(x, lerp(this.my(-r.height * 0.75), this.my((r.top + r.bottom) / 2), d), h, haut, -angle * 0.8 + 0.006)
        o.corps.rotation.x = 0.05; o.corps.rotation.y = -0.12 + f * Math.sin(t * 0.5) * 0.12
        o.eclairer(1, 1, t); o.glitch.value = amorti(o.glitch.value, this.glitch || 0, 18, dt)
        o.visible = qqch = true
      } else {
        const o = this.objet(nom), e = Math.min(r.height / PX, r.width / PX / 2.2)
        const reste = f * clamp((r.top / innerHeight - 0.2) / 0.7, 0, 1) // les éclats montent du bas de l'écran, un peu plus vite que la page
        o.position.set(x, this.my((r.top + r.bottom) / 2 + innerHeight * 0.42 * reste), 0); o.scale.setScalar(e * 1.25)
        o.rotation.y = f * (0.9 * (o.p - 0.5) + Math.sin(t * 0.35) * 0.06)
        this.feu.position.set(x - e * 0.9, o.position.y + e * 0.9, e * 1.5); this.feu.intensity = P ? this.feu.intensity : 34 // lumière de l'atelier
        o.visible = qqch = true
      }
    }
    // Tiroir ouvert : la scène glisse vers la gauche et s'assombrit, l'animation continue
    this.tir = amorti(this.tir || 0, this.tiroir || 0, 6, dt)
    this.camera.position.x = this.tir * R.tiroirDecalage
    this.rendu.toneMappingExposure = 1.15 * (1 - this.tir * R.tiroirOmbre)
    if (qqch || this.sale) this.rendu.render(this.scene, this.camera)
    this.sale = qqch
  }

  // Coupe un objet en haut et en bas de sa section. Chaque plan passe par la caméra : le bord reste droit à toute profondeur.
  couper(o, r) {
    if (!o.plans) { o.plans = [new T.Plane(), new T.Plane()]; o.traverse((m) => { if (m.material) m.material.clippingPlanes = o.plans }) }
    const D = this.camera.position.z, plan = (P, y, sens) => { const n = Math.hypot(D, y); P.normal.set(0, (sens * D) / n, (sens * y) / n); P.constant = (-sens * D * y) / n }
    plan(o.plans[0], this.my(r.bottom), 1); plan(o.plans[1], this.my(r.top), -1)
  }

  // Compile les matériaux et envoie textures et formes à la carte graphique avant le premier affichage
  prechauffer(o) {
    this.scene.add(o); o.visible = true; this.couper(o, { top: -1e4, bottom: 1e4 })
    const fini = () => { o.traverse((m) => { if (m.isMesh) m.frustumCulled = true }) }
    ;(this.rendu.compileAsync ? this.rendu.compileAsync(o, this.camera, this.scene) : Promise.resolve()).then(fini, fini)
    o.visible = false
  }

  // Si l'appareil peine, on baisse la définition plutôt que la fluidité
  surveiller(dt) {
    if (dt > 0.5) return
    this.images++; this.depuis += dt
    if (this.depuis < 2) return
    const ips = this.images / this.depuis; this.images = this.depuis = 0; this.ips = ips
    if (ips < 38 && this.dpr > 0.8 && this.t > 5) { this.dpr = Math.max(0.8, this.dpr * 0.8); this.rendu.setPixelRatio(this.dpr); this.taillerToile() }
  }

  // De jour, la lampe dort. Parfois deux yeux s'ouvrent une demi-seconde.
  clin(nom = 'clin', duree = 620) {
    if (this.clinJour || !this.lanterne.visible) return
    this.lanterne.visage.set(nom); this.clinJour = true
    setTimeout(() => { this.clinJour = false; if (document.documentElement.dataset.acte === '2') this.lanterne.visage.set('calme') }, duree)
  }
  expression(nom, duree) {
    this.lanterne.visage.set(nom)
    clearTimeout(this.retour)
    if (duree) this.retour = setTimeout(() => this.lanterne.visage.set('calme'), duree)
  }
}
