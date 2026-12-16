// La lampe de la page contact : la même andon que sur l'accueil (assemblage.js), mais c'est le
// remplissage du formulaire qui l'assemble, et non le défilement.
//   but : remplissage demandé, 0 à 1     n : remplissage affiché, amorti
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Assemblage } from './assemblage.js'

const PX = 100, { clamp, lerp } = T.MathUtils

export class SceneContact {
  constructor(toile, { reduit, leger }) {
    this.toile = toile; this.reduit = reduit; this.but = 0; this.n = 0; this.t = 0; this.top = performance.now(); this.entree = reduit || leger ? 1 : 0
    const r = (this.rendu = new T.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(Math.min(devicePixelRatio || 1, leger ? 1.5 : 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true
    this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(18, 1, 1, 200)
    const pm = new T.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose()
    this.ciel = new T.HemisphereLight('#ffe9cf', '#4a2a18', 0.4); const so = (this.soleil = new T.DirectionalLight('#ffe6c4', 1.2)); so.position.set(-5, 9, 10); so.castShadow = true
    so.shadow.mapSize.setScalar(leger ? 1024 : 2048); so.shadow.radius = 5; so.shadow.normalBias = 0.03; so.shadow.bias = -0.0004; Object.assign(so.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 })
    this.scene.add(this.ciel, so); this.lampe = new Assemblage(); this.scene.add(this.lampe)
    this.souris = { x: 0, y: 0 }
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { this.souris.x = (e.clientX / innerWidth) * 2 - 1; this.souris.y = (e.clientY / innerHeight) * 2 - 1 } }, { passive: true })
    new ResizeObserver(() => this.tailler()).observe(toile); this.tailler()
    new IntersectionObserver((e) => (this.vue = e.at(-1).isIntersecting)).observe(toile); this.vue = true
    const boucle = () => { requestAnimationFrame(boucle); this.image() }; boucle()
  }
  tailler() {
    const l = this.toile.clientWidth, h = this.toile.clientHeight; if (!l || !h) return
    this.l = l / PX; this.h = h / PX; this.rendu.setSize(l, h, false); this.camera.aspect = l / h
    this.camera.position.z = this.h / 2 / Math.tan(T.MathUtils.degToRad(this.camera.fov / 2)); this.camera.updateProjectionMatrix()
  }
  image() {
    if (document.hidden || !this.vue) { this.top = performance.now(); return }
    const m = performance.now(); if (Math.abs(this.n - this.but) < 0.002 && this.entree > 0.99 && m - this.top < 30) return // rien ne bouge : 30 images par seconde
    const dt = Math.min(0.05, (m - this.top) / 1000); this.top = m; this.t += dt
    const va = (a, b, v) => (this.reduit ? b : a + (b - a) * (1 - Math.exp(-v * dt)))
    this.n = va(this.n, this.but, 2.4); this.entree = va(this.entree, 1, 2)
    const n = this.n, etroit = this.l < 5.2 || this.h < 5
    // 0 à 45 % : la charpente s'assemble. 45 à 100 % : panneaux, lumière, chapeau.
    const s = lerp(0.11, 0.6, clamp(n / 0.45, 0, 1)), b = clamp((n - 0.42) / 0.58, 0, 1) * 3
    const taille = Math.min(this.h * (etroit ? 0.86 : 0.55), this.l * 0.94)
    this.lampe.vivre({ t: this.t, dt, s, b, l: this.l, h: this.h, souris: this.souris, reduit: this.reduit, entree: this.entree, champ: 0.7, col: { x: 0, y: etroit ? -0.05 : this.h * 0.115, taille } })
    const a = this.lampe.allume || 0
    this.soleil.intensity = lerp(1.5, 0.55, a); this.ciel.intensity = lerp(0.42, 0.2, a); this.scene.environmentIntensity = lerp(0.24, 0.15, a)
    this.rendu.render(this.scene, this.camera); document.documentElement.classList.add('en-3d')
  }
}
