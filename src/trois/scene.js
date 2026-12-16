// Une seule scène 3D, fixe, posée entre les fonds et les textes.
// De jour : l'assemblage de bois (assemblage.js). Ensuite : la lanterne, qui descend
// au bout de son cordon dans les sections qui portent une ancre [data-lanterne].
// Sa position ne dépend que du défilement, jamais de la souris.
import * as T from 'three'
import gsap from 'gsap'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Lanterne } from './lanterne.js'
import { Assemblage } from './assemblage.js'
import { Kintsugi } from './kintsugi.js'
import { Echantillons } from './echantillons.js'
import { Maquette } from './maquette.js'
import { modele } from './modele.js'
import { passe } from '../passages.js'

import { couleurs, trois as R } from '../reglages.js'

const PX = 100 // pixels par unité 3D, au plan z = 0
const { clamp, lerp } = T.MathUtils
const amorti = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-v * dt))
const doux = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
const pose = (x) => 1 - (1 - clamp(x, 0, 1)) ** 3
const $ = (s) => document.querySelector(s)
const OUVERT = { top: -1e4, bottom: 1e4 } // aucune coupe
// Une section est en scène quand elle a fini de recouvrir la précédente et n'est pas encore recouverte (passages.js)
const enScene = (sec) => !(sec._p < 1) && !sec.classList.contains('couverte')

export class Scene {
  constructor(toile, { reduit, leger, etatMatieres, etatCollection, etatDixAns }) {
    this.etats = { matieres: etatMatieres, collection: etatCollection, dixAns: etatDixAns }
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
    this.force = 0.5; this.eclat = 0; this.ombrage = 0; this.angle = 0; this.vAngle = 0; this.y0 = scrollY; this.entree = reduit || leger ? 1 : 0; /* petites machines : l'image fixe montre déjà les pièces en place */ this.cordon = 1; this.descentes = new WeakMap()
    this.souris = { x: 0, y: 0 } // ne sert qu'à la légère parallaxe des bois
    this.objets = new Map()
    this.top = performance.now(); this.images = 0; this.depuis = 0; this.t = 0
    this.scenario = null // état publié par la fermeture du magasin (fermeture.js)

    addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { this.souris.x = (e.clientX / innerWidth) * 2 - 1; this.souris.y = (e.clientY / innerHeight) * 2 - 1 } }, { passive: true })
    new ResizeObserver(() => this.taillerToile()).observe(toile)
    this.taillerToile(); this.inventaire()
    // Dès que la lanterne de Blender est là, ses textures et ses matériaux partent sur la carte graphique
    modele().then((m) => { if (!m) return; for (const x of [m.matiere.map, m.matiere.normalMap, m.matiere.roughnessMap]) x && r.initTexture(x); setTimeout(() => r.compileAsync?.(this.lanterne, this.camera, this.scene), 60) })
    this.file = ['sosie', 'kintsugi']; this.ecran = { x: innerWidth / 2, y: 0, h: 0 }
    this.couper(this.lanterne, OUVERT)
    gsap.ticker.add(() => this.image(), false, false) // après le défilement fluide, dans la même image : la 3D ne traîne jamais derrière la page
  }

  inventaire() {
    this.ancres = [...document.querySelectorAll('[data-lanterne]')]
    this.prises = [...document.querySelectorAll('[data-objet]')]
    this.idees = $('.idees'); this.blocs = [...document.querySelectorAll('.idee')]; this.colonne = $('[data-structure]')
  }
  objet(nom) {
    if (!this.objets.has(nom)) {
      const o = nom === 'sosie' ? new Lanterne({ sosie: true }) : new Kintsugi()
      o.visible = false
      this.objets.set(nom, o); this.scene.add(o); this.couper(o, OUVERT)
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
      case 'affiche': // au milieu du titre de nuit
        return { x, y: lerp(cache, y, this.descente(a, 1, dt * 0.5)), h }
      case 'cordon': // dix ans : elle descend quand les dix années sont passées (sections/dix-ans.js)
        return { x, y: lerp(cache, y, this.etats.dixAns.lampe), h }
      case 'voix': // elle est déjà là : la lumière des pièces s'est resserrée sur elle (passages.js)
        return { x, y, h }
      default: { // 'descente' : elle arrive d'en haut pendant que la section est à l'écran
        const sec = a.closest('[data-moment]'), [d0, d1] = sec.dataset.moment.split(',').map(Number), s = sec.getBoundingClientRect(), vh = innerHeight
        const libre = s.height < vh * 1.3, q = libre ? 1 - s.top / vh : this.avance(sec)
        return { x, y: lerp(cache, y, this.descente(a, pose((q - d0) / (d1 - d0)), dt)), h }
      }
    }
  }

  image() {
    if (document.hidden || this.pause || this.arret) { this.top = performance.now(); return }
    const mnt = performance.now(), brut = (mnt - this.top) / 1000; this.top = mnt
    this.surveiller(brut)
    // Rien ne bouge depuis un moment : 30 images par seconde suffisent aux petits balancements, et l'ordinateur respire
    if (scrollY !== this.yVu || this.scenario || this.tiroir) { this.yVu = scrollY; this.bouge = mnt }
    if ((this.sobre || mnt - (this.bouge || 0) > 1800) && mnt - (this.dessin || 0) < 30) { this.reste = (this.reste || 0) + brut; return }
    this.dessin = mnt
    const dt = Math.min(brut + (this.reste || 0), 0.1), t = (this.t += dt), f = this.reduit ? 0 : 1; this.reste = 0
    if (this.file?.length && t > (this.suivant || 2.5)) { this.suivant = t + 0.6; this.rendu.compileAsync?.(this.objet(this.file.shift()), this.camera, this.scene) }

    const acte2 = document.documentElement.dataset.acte === '2'
    const zDix = (this.zDix ||= $('.dix-ans')), S = this.scenario, soir = S ? 1 - S.jour : acte2 ? 1 : zDix._p ?? (zDix.getBoundingClientRect().top < innerHeight * 0.9 ? 1 : 0)
    let qqch = false

    // ── De jour : les pièces de la lanterne
    const B = this.bois; B.visible = false
    if (!acte2 && !this.scenario && this.idees) {
      const z = this.idees.getBoundingClientRect()
      if (z.bottom > -50 && enScene(this.idees)) {
        const vh = innerHeight, recouvre = (this.zMat ||= $('.materiaux'), passe()), fin = z.bottom + scrollY - vh - recouvre
        const but = clamp(scrollY / fin, 0, 1), c = this.colonne.getBoundingClientRect()
        this.s = this.reduit ? (z.top > vh * 0.5 ? 0 : 1) : amorti(this.s ?? but, but, R.lissage, dt)
        // numéro du bloc lu, avec sa fraction
        const lect = vh * (innerWidth <= 820 ? 0.7 : 0.5), m = this.blocs.map((e) => { const q = e.getBoundingClientRect(); return (q.top + q.bottom) / 2 })
        let b = 0; for (let i = 0; i < m.length - 1; i++) b += clamp((lect - m[i]) / (m[i + 1] - m[i]), 0, 1)
        b = Math.min(3, b * R.avance); this.b = this.reduit ? 3 : amorti(this.b ?? b, b, R.lissage, dt) // la lampe est finie un peu avant la dernière idée
        this.entree = amorti(this.entree, 1, 2.2, dt)
        B.visible = qqch = true
        const reste = recouvre ? 1 : clamp((z.bottom / vh - 0.12) / 0.6, 0, 1) // le halo s'éteint avant la section suivante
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
      if (this.nuancier && !enScene(this.zMat)) this.nuancier.oublier() // l'éventail se rouvre à chaque arrivée
      if (a.vue && this.nuancier && enScene(this.zMat)) {
        const r = (this.fondMat ||= $('.mat-fond')).getBoundingClientRect(), N = this.nuancier
        N.visible = qqch = true; N.vivre({ t, dt, actif: M.actif, ouvert: M.ouvert, l: this.l / PX, h: r.height / PX, souris: this.souris, reduit: this.reduit }); N.position.y = this.my((r.top + r.bottom) / 2); this.couper(N, r); this.nommer(N.cartes[M.actif])
      }
      if (this.maquette && this.zCol._p < 1) this.maquette.pose = 0
      if (b.vue && this.maquette && enScene(this.zCol)) {
        const r = (this.ancreMaquette ||= $('[data-maquette]')).getBoundingClientRect()
        this.maquette.visible = qqch = true
        this.maquette.vivre({ t, dt, c: K.actif, ouvert: K.ouvert, centre: (this._cm ||= new T.Vector3()).set(this.mx((r.left + r.right) / 2), this.my((r.top + r.bottom) / 2), 0), taille: Math.min(r.width, r.height * 1.5) / PX, souris: this.souris, reduit: this.reduit })
        this.couper(this.maquette, (this.devantCol ||= $('.col-devant')).getBoundingClientRect())
      }
    }
    // ── La fermeture : la même maquette, dont les pièces s'éteignent une à une
    const ancreNuit = S && (() => { const r = S.ancre.getBoundingClientRect(), z = $('#nuit').getBoundingClientRect().top; return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 - z, h: r.height } })()
    if (S && S.part > 0.6) {
      if (!this.maquette) { this.maquette = new Maquette(); this.scene.add(this.maquette) }
      const M = this.maquette, large = innerWidth > 820, v = (n, x, y) => (this[n] ||= new T.Vector3()).set(x, y, 0)
      M.visible = S.chute < 0.99; qqch = true
      M.fermer({ t, S, centre: v('_c', this.mx(this.l * (large ? 0.54 : 0.5)), this.my(this.h * (large ? 0.66 : 0.55))), taille: Math.min(this.l * (large ? 0.68 : 1.02), this.h * 1.08) / PX })
      if (M.plans) this.couper(M, OUVERT)
    }
    const objets3d = this.nuancier?.visible || this.maquette?.visible

    // ── La lanterne
    let P = null, A = null
    // Une fois la fissure refermée sur les deux lampes, elles s'effacent et les éclats du bol passent devant la terre
    const fis = (this.fissure ||= $('.fissure')), referme = acte2 && fis?.offsetHeight > 0 && fis.getBoundingClientRect().bottom < innerHeight
    fis?.classList.toggle('dessous', !!referme); if (acte2) (this.zVoix ||= $('.voix')).classList.toggle('couverte', !!referme)
    if (S) {
      const D = S.depart
      if (S.lampe) P = { ...ancreNuit, y: lerp(-ancreNuit.h, ancreNuit.y, S.lampe) }
      else if (S.part < 1 && D.h) P = { x: D.x, y: lerp(D.y, -D.h, S.part), h: D.h }
      A = S.ancre
    }
    else {
      let proche = 1e9
      for (const a of this.ancres) {
        const sec = (a._sec ||= a.closest('section')); if (!enScene(sec)) continue
        const q = this.place(a, dt); if (!q || q.y < -q.h * 0.7 || q.y > innerHeight + q.h * 0.6) continue
        const d = Math.abs(q.y - innerHeight / 2); if (d < proche) { proche = d; P = q; A = a }
      }
    }
    const vs = clamp((scrollY - this.y0) / Math.max(dt, 0.008) / 1000, -4, 4); this.y0 = scrollY
    if (f) { const p = Math.min(dt, 0.033); this.vAngle += (-9 * this.angle - 1.7 * this.vAngle + vs * 0.014) * p; this.angle = clamp(this.angle + this.vAngle * p, -0.1, 0.1) }
    const angle = f * (this.angle + Math.sin(t * 0.8) * 0.004)
    const L = this.lanterne
    L.visible = !!P
    this.cordon = S ? (S.lampe ? 1 : 1 - S.part) : amorti(this.cordon, 1, 2.6, dt)
    const haut = this.my(0) + 1, attache = (y, h) => Math.max(haut, y + h * 0.5 + 1) // le point d'attache sort avec la lampe : elle ne reste jamais coincée en haut de l'écran
    if (P) {
      qqch = true
      const h = P.h / PX, x = this.mx(P.x), y = this.my(P.y)
      L.suspendre(x, y, h, attache(y, h), angle, this.cordon)
      this.couper(L, S || !A ? OUVERT : A._sec.getBoundingClientRect()) // jamais par-dessus la section voisine
      L.corps.rotation.x = 0.05; L.corps.rotation.y = -0.16 + f * Math.sin(t * 0.42) * 0.035
      this.ecran = { x: L.position.x * PX + this.l / 2, y: this.h / 2 - L.position.y * PX, h: P.h }
      if (acte2 && A.dataset.lanterne === 'affiche') { const r = (this.rouge ||= $('.nuit-rouge')).getBoundingClientRect(); this.rouge.style.setProperty('--ix', `${this.ecran.x.toFixed(0)}px`); this.rouge.style.setProperty('--iy', `${(this.ecran.y - r.top).toFixed(0)}px`) }
      // La lumière suit la lampe dans les sections qui l'attendent
      const zone = A.closest('[data-lueur]')
      if (zone) { const r = (zone._l ||= zone.querySelector('.photo-lumiere') || zone).getBoundingClientRect(); zone._l.style.setProperty('--lx', `${(this.ecran.x - r.left).toFixed(1)}px`); zone._l.style.setProperty('--ly', `${(this.ecran.y - r.top).toFixed(1)}px`) }
    }
    const fc = S ? (S.lampe ? S.force : 1) : lerp(0.5, 1, soir)
    if (!this.demarre) { this.demarre = true; this.force = fc; this.nuit = soir }
    this.nuit = amorti(this.nuit, soir, 6, dt)
    this.force = S?.lampe ? S.force : amorti(this.force, fc, 4, dt); this.eclat = amorti(this.eclat, 0, 3.2, dt)
    const n = Math.max(this.nuit, B.visible ? (B.allume || 0) * 0.8 : 0), voix = this.voix?.qui, vac = L.eclairer(this.force * (1 + this.eclat) * (voix ? (voix === 'ancien' ? 0.7 + this.voix.n * 0.9 : 0.45) : 1), 0, t, n)
    this.ciel.intensity = lerp(0.5, 0.2, n); this.ciel.color.set('#fff6e6').lerp(this._c1 ||= new T.Color('#ffb7a0'), n); this.ciel.groundColor.set('#b79b7a').lerp(this._c2 ||= new T.Color('#3a0d0d'), n)
    this.soleil.intensity = lerp(1.9, 0.34, n); this.scene.environmentIntensity = lerp(0.24, 0.17, n)
    this.soleil.castShadow = !this.sobre && (B.visible || !!objets3d)
    this.feu.position.copy(L.position); this.feu.position.z += L.scale.x * 0.75 + 0.8
    this.feu.intensity = P ? 30 * vac * this.force * (1 + this.eclat) * n : 0

    // ── Le Sosie et le bol
    for (const o of this.objets.values()) o.visible = false
    // apresPose : hauteurs d'écran défilées depuis que la section des voix est en place. L'Ancien s'y allume en fondu
    const apresPose = acte2 && !S ? (-this.zVoix.getBoundingClientRect().top - passe()) / innerHeight : 9, fondu = this.zVoix?._p === 1 && !referme ? doux(apresPose / 0.14) : 1
    if (fondu !== this.fondu) { this.fondu = fondu; this.toile.style.opacity = fondu }
    if (acte2 && !this.scenario) for (const p of this.prises) {
      const r = p.getBoundingClientRect()
      if (!r.height || r.bottom < -60 || r.top > innerHeight + 60) continue
      const nom = p.dataset.objet, x = this.mx((r.left + r.right) / 2)
      if (nom === 'sosie') {
        const sec = this.zVoix; if (!enScene(sec)) continue
        const d = sec._p === undefined ? 1 : pose((apresPose - 0.14) / 0.42); if (d < 0.02) continue // l'intrus descend une fois l'Ancien allumé, puis ne bouge plus
        const o = this.objet(nom), h = r.height / PX, yo = lerp(this.my(-r.height * 0.75), this.my((r.top + r.bottom) / 2), d)
        o.suspendre(x, yo, h, attache(yo, h), -angle * 0.8 + 0.006); this.couper(o, sec.getBoundingClientRect())
        o.corps.rotation.x = 0.05; o.corps.rotation.y = -0.12 + f * Math.sin(t * 0.5) * 0.03
        o.eclairer(voix ? (voix === 'sosie' ? 1.2 + this.voix.n * 2.2 : 0.5) : 1, 0, t); o.glitch.value = amorti(o.glitch.value, this.glitch || 0, 18, dt)
        o.visible = qqch = true
      } else {
        const o = this.objet(nom), e = Math.min(r.height / PX, r.width / PX / 2.2)
        // En morceaux à l'arrivée ; il ne commence à se recoller qu'une fois la section fixée
        const s = (this.zBol ||= $('.kintsugi')).getBoundingClientRect(), vh = innerHeight, k = this.reduit ? 1 : clamp((-s.top / vh - 0.12) / Math.max(0.5, s.height / vh - 2.12), 0, 1)
        if (k !== o.p) { o.progres(k); this.auBol?.(k) }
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
    this.sale = qqch; if (!this.prete && qqch) { this.prete = true; document.documentElement.classList.add('en-3d') }
  }

  // Le nom de la matière change de couleur là où il passe devant l'échantillon : on projette ses quatre coins à l'écran
  nommer(carte) {
    const n = (this.nom ||= $('.geants.contour')), r = n.getBoundingClientRect(); if (!carte || !r.width) return
    carte.updateWorldMatrix(true, false); const v = (this._n ||= new T.Vector3())
    n.style.clipPath = `polygon(${[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => { v.set(a * 1.2, b * 1.65, 0.11).applyMatrix4(carte.matrixWorld).project(this.camera); return `${(((v.x + 1) / 2) * this.l - r.left).toFixed(1)}px ${(((1 - v.y) / 2) * this.h - r.top).toFixed(1)}px` }).join(',')})`
  }

  // Coupe un objet en haut et en bas de sa section. Chaque plan passe par la caméra : le bord reste droit à toute profondeur.
  couper(o, r) {
    o.plans ||= [new T.Plane(), new T.Plane()]; o.traverse((m) => { if (m.material && m.material.clippingPlanes !== o.plans) { m.material.clippingPlanes = o.plans; m.material.needsUpdate = true } }) // les matières de Blender arrivent après coup
    const D = this.camera.position.z, plan = (P, y, sens) => { const n = Math.hypot(D, y); P.normal.set(0, (sens * D) / n, (sens * y) / n); P.constant = (-sens * D * y) / n }
    plan(o.plans[0], this.my(r.bottom), 1); plan(o.plans[1], this.my(r.top), -1)
  }

  // Compile les matériaux et envoie textures et formes à la carte graphique avant le premier affichage
  prechauffer(o) {
    this.scene.add(o); o.visible = true; this.couper(o, OUVERT)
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
    if (ips > 38 || this.t < 5) return
    if (this.dpr > 0.8) { this.dpr = Math.max(0.8, this.dpr * 0.8); this.rendu.setPixelRatio(this.dpr); this.taillerToile() }
    else if (!this.sobre) { this.sobre = true } // sans ombres, 30 images par seconde
    else if (ips < 16 && !this.scenario) { this.arret = true; document.documentElement.classList.add('sans-3d') } // dernier recours : les images fixes
  }

  // La flamme monte un instant : réponse à un clic, à une pièce qui s'éveille
  vaciller(force = 0.9) { if (this.lanterne.visible) this.eclat = force }

  // La fermeture prend la main, puis rend la lampe à la page de nuit
  fermer(S) { const L = this.lanterne; Object.assign(S, { ancre: $('.nuit-lanterne'), depart: { x: this.ecran.x, y: this.ecran.y, h: L.visible ? this.ecran.h : 0 } }); this.scenario = S }
  rendreLampe(enPlace) { if (enPlace) this.descentes.set($('.nuit-lanterne'), 1); else this.descentes.delete($('.nuit-lanterne')); if (this.maquette) this.maquette.visible = false; this.scenario = null; this.cordon = 1 }
}
