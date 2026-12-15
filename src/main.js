import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import * as son from './sons.js'
import { creerReservation } from './reservation.js'
import { fermer } from './fermeture.js'
import { creerTiroir } from './tiroir.js'
import { creerMatieres } from './sections/matieres.js'
import { creerCollection } from './sections/collection.js'
import { anim, couleurs } from './reglages.js'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })
const html = document.documentElement
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
const tactile = matchMedia('(pointer: coarse)').matches
let scene = null, lenis = null

// ── Défilement fluide (souris seulement)
if (!reduit && !tactile) {
  lenis = new Lenis({ lerp: anim.defilement })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
}
const allerA = (cible, direct) => {
  const y = typeof cible === 'number' ? cible : cible.getBoundingClientRect().top + scrollY
  if (lenis) lenis.scrollTo(y, { immediate: direct, force: true }); else scrollTo({ top: y, behavior: direct || reduit ? 'instant' : 'smooth' })
}

// ── Deux actes sur une même page
const couleur = $('meta[name="theme-color"]')
function changerActe(n) {
  html.dataset.acte = n; teinterEntete()
  couleur.content = n === '2' ? '#4E1E20' : '#F4F0E8'
  scene?.inventaire(); scene?.expression('calme')
  allerA(0, true)
  ScrollTrigger.refresh(); preparerTitres()
  surveillerSections()
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return
  menu(false)
  const id = a.hash.slice(1), acte = a.dataset.acteLien
  if (acte && acte !== html.dataset.acte) {
    e.preventDefault(); history.pushState(null, '', a.hash)
    if (acte === '2') { changerActe('2'); son.ambiance('theme') } else { changerActe('1'); son.ambiance('ambianceMagasin') }
    return
  }
  const c = document.getElementById(id === 'haut' ? (html.dataset.acte === '2' ? 'nuit' : 'haut') : id)
  if (!c) return
  e.preventDefault(); history.pushState(null, '', a.hash); son.jouer('washi', 0.3)
  if (c.id === 'contenu') { c.tabIndex = -1; c.focus(); return }
  allerA(c); c.tabIndex = -1; c.focus({ preventScroll: true })
})
addEventListener('popstate', () => {
  const n = $('#acte2').contains(document.getElementById(location.hash.slice(1))) ? '2' : '1'
  if (n !== html.dataset.acte) changerActe(n)
})

// ── Menu
const bMenu = $('.menu-bouton')
function menu(o) { bMenu.setAttribute('aria-expanded', o); html.classList.toggle('menu-ouvert', o); teinterEntete(); if (lenis) o ? lenis.stop() : lenis.start() }
bMenu.onclick = () => menu(bMenu.getAttribute('aria-expanded') !== 'true')
addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menu-ouvert')) { menu(false); bMenu.focus() } })
let dernier = 0
addEventListener('scroll', () => {
  const y = scrollY; $('.entete').classList.toggle('pose', y > 120); if (performance.now() < 1500) { dernier = y; return } if (Math.abs(y - dernier) < 8) return
  $('.entete').classList.toggle('cache', y > dernier && y > 300 && !html.classList.contains('menu-ouvert')); dernier = y
}, { passive: true })

// ── Son
const bSon = $('.son')
son.auChangement((o) => { bSon.setAttribute('aria-pressed', o); $('.son-mot').textContent = o ? 'Couper le son' : 'Activer le son' })
bSon.onclick = async () => {
  const o = !son.sonActif(); await son.activer(o)
  if (!o) return
  if (html.dataset.acte === '1') { son.jouer('jingle', 0.6); son.ambiance('ambianceMagasin') } else son.ambiance(lieu || 'theme')
}
$$('.bouton').forEach((b) => b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && son.jouer('survol', 0.1)))

// ── Lampe : un clic, un clin d'œil
$$('.ancre-lanterne').forEach((b) => b.addEventListener('click', () => {
  son.jouer('murmure', 0.8)
  if (html.dataset.acte === '1') return scene?.clin('clin', 900)
  scene?.expression('clin', 1300); son.parler('voixAncien')
}))

// ── Titres : chaque ligne monte derrière un cache, une seule fois, quand elle entre à l'écran
const titresFaits = new WeakSet()
function preparerTitres() {
  if (reduit) return
  $$('[data-titre]').forEach((e) => {
    if (titresFaits.has(e) || !e.offsetParent) return
    titresFaits.add(e)
    SplitText.create(e, { type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ligne-titre', onSplit: (d) =>
      gsap.from(d.lines, { yPercent: 115, duration: anim.titre.duree, stagger: anim.titre.decalage, ease: anim.titre.courbe, scrollTrigger: { trigger: e, start: 'top 88%', once: true } }) })
  })
}
// Textes longs : les mots prennent l'encre au rythme de la lecture
const encrer = (e, de, a, st) => SplitText.create(e, { type: 'words', autoSplit: true, onSplit: (d) => gsap.fromTo(d.words, { opacity: de }, { opacity: a, stagger: 0.06, duration: 0.3, ease: 'none', scrollTrigger: { trigger: e, start: 'top 82%', end: 'top 42%', scrub: true, ...st } }) })

// ── Premier écran : arrivée, puis chaque élément remonte à sa vitesse et s'efface
if (!reduit) {
  const V = anim.parallaxe, st = { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true, invalidateOnRefresh: true }
  $$('.hero [data-vitesse]').forEach((e) => gsap.to(e, { y: () => -innerHeight * V[e.dataset.vitesse], ease: 'none', scrollTrigger: st }))
  gsap.fromTo('.hero h1', { opacity: 1 }, { opacity: 0, ease: 'power1.in', scrollTrigger: { ...st, end: 'bottom 40%' } })
  gsap.timeline({ delay: anim.arrivee.delai, defaults: { duration: anim.arrivee.duree, ease: anim.arrivee.courbe } })
    .from('.hero .masque > span', { yPercent: 112, stagger: 0.12 }, 0)
    .from('.chapo-corps, .descendre svg', { y: 26, opacity: 0, stagger: 0.1 }, 0.45)
  gsap.fromTo('.hero .chapo', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 55%' } })
  gsap.fromTo('.descendre', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 70%' } })
}
preparerTitres()

// ── Les idées : la phrase forte s'encre mot à mot, le bloc glisse à une autre vitesse que la page
const mobile = matchMedia('(max-width: 820px)')
if (!reduit) $$('.idee').forEach((e, i) => {
  encrer($('.phrase', e), 0.14, 1, {})
  gsap.fromTo($('.suite-texte', e), { y: () => (mobile.matches ? 24 : 90) }, { y: 0, ease: 'none', scrollTrigger: { trigger: e, start: 'top 90%', end: 'top 35%', scrub: true, invalidateOnRefresh: true } })
  if (!mobile.matches) gsap.to(e, { opacity: 0, ease: 'none', scrollTrigger: { trigger: e, start: 'bottom 24%', end: 'bottom 4%', scrub: true } })
})

// ── « Lumière » : la lampe s'allume, la nuit tombe sur la page
// L'en-tête prend la couleur de la section qui passe dessous : [sélecteur, couleur, fond foncé ?]
let matiere = [couleurs.affiche, true]
const ZONES = {
  1: [['.hero', 'affiche', true], ['.idees', () => (parseFloat(html.style.getPropertyValue('--tombe')) > 0.5 ? [couleurs.affiche, true] : [couleurs.washi])], ['.materiaux', () => matiere], ['.collection', 'papier'], ['.dix-ans', 'indigo', true], ['.pied', 'affiche', true]],
  2: [['.nuit-hero', 'affiche', true], ['.histoire', 'affiche', true], ['.iris', 'encre', true], ['.pieces', 'encre', true], ['.sosie', 'expert', true], ['.fissure', 'affiche', true], ['.kintsugi', 'affiche', true], ['.infos', 'papier'], ['.fin', 'affiche', true], ['.pied', 'indigo', true]],
}
function teinterEntete() {
  let z = null
  for (const l of ZONES[html.dataset.acte]) { const r = $(l[0]).getBoundingClientRect(); if (r.height && r.top <= 44 && r.bottom > 44) z = l }
  if (!z) return
  const [c, fonce] = typeof z[1] === 'function' ? z[1]() : [couleurs[z[1]], z[2]]
  html.classList.toggle('soir', html.classList.contains('menu-ouvert') ? html.dataset.acte === '2' : !!fonce); html.style.setProperty('--fond-entete', c)
}
addEventListener('scroll', teinterEntete, { passive: true }); addEventListener('resize', teinterEntete)
{
  const l = $$('.idee').at(-1), tombe = (s) => html.style.setProperty('--tombe', s.progress.toFixed(3))
  if (!reduit) ScrollTrigger.create({ trigger: l, start: 'top 78%', end: 'top 42%', onUpdate: tombe, onRefresh: tombe })
}

// ── Passages d'une section à l'autre : un seul effet par passage, tous liés au défilement
if (!reduit) {
  const lie = (trigger, start, end, plus) => ({ trigger, start, end, scrub: true, invalidateOnRefresh: true, ...plus })
  // 1. La nuit arrive en s'élargissant : le panneau des dix ans part d'un format arrondi et gagne les bords
  ScrollTrigger.create({ trigger: '.dix-ans', start: 'top bottom', end: 'top top', onUpdate: elargir, onRefresh: elargir })
  function elargir({ progress: p }) { const q = 1 - p * p * (3 - 2 * p); $('.dix-ans').style.clipPath = p > 0 && p < 1 ? `inset(0 ${(q * 3.4).toFixed(2)}% 0 round ${(q * 4).toFixed(2)}rem ${(q * 4).toFixed(2)}rem 0 0)` : '' }
  // 5. L'iris : la lumière se resserre autour de la lampe avant d'entrer dans les pièces
  gsap.fromTo('.iris div', { '--r': 130 }, { '--r': 0, ease: 'power1.out', scrollTrigger: lie('.iris', 'top top', 'bottom bottom') })
  // 6. « Cinq pièces endormies » : les deux lignes se croisent
  gsap.fromTo('.pieces-intro h2 span:first-child', { xPercent: -24 }, { xPercent: 10, ease: 'none', scrollTrigger: lie('.pieces-intro', 'top bottom', 'bottom top') })
  gsap.fromTo('.pieces-intro h2 span:last-child', { xPercent: 30 }, { xPercent: -8, ease: 'none', scrollTrigger: lie('.pieces-intro', 'top bottom', 'bottom top') })
  // 7. Les lames : la dernière pièce se referme par bandes
  gsap.fromTo('.lames i', { scaleX: 0 }, { scaleX: 1.01, ease: 'power2.inOut', stagger: { each: 0.09, from: 'center' }, scrollTrigger: lie('.piece:last-of-type', () => `bottom ${innerHeight * 1.9}`, 'bottom bottom') })
  // 8. La fissure : la terre cuite monte, le liseré d'or prend de l'avance
  gsap.fromTo('.fissure svg:first-child', { y: 0 }, { y: () => -innerHeight * 0.022, ease: 'none', scrollTrigger: lie('.fissure', 'top bottom', 'top top') })
  // 9. La feuille : les informations se posent sur le bol, d'abord de travers
  gsap.fromTo('.infos', { rotation: () => (mobile.matches ? 2.5 : 4.5), transformOrigin: '0% 0%' }, { rotation: 0, ease: 'power1.out', scrollTrigger: { trigger: '.kintsugi', start: () => `bottom ${innerHeight * 2}`, end: 'bottom 110%', scrub: true, invalidateOnRefresh: true } })
  // 10. Les bas de page se découvrent sous la section précédente
  gsap.fromTo('.fin-corps', { yPercent: -42 }, { yPercent: 0, ease: 'none', scrollTrigger: lie('.fin', 'top bottom', 'top top') })
  gsap.fromTo('.pied-corps', { yPercent: -48 }, { yPercent: 0, ease: 'none', scrollTrigger: lie('.pied', 'top bottom', 'bottom bottom') })
}

// ── Matières et collection : chaque section vit dans son fichier et publie son état pour la 3D
const etatMatieres = creerMatieres({ reduit, jouer: son.jouer, couleurChangee: (fonce, couleur) => { matiere = [couleur, fonce]; teinterEntete() } })
const etatCollection = creerCollection({ reduit, jouer: son.jouer })

// ── Dix ans : le soir tombe, la lampe descend et éclaire une date après l'autre
const dix = $('.dix-ans'), dates = $$('.dix-ans li')
if (!reduit) ScrollTrigger.create({ trigger: dix, start: 'top bottom', end: 'bottom bottom', onUpdate: () => {
  const p = -dix.getBoundingClientRect().top / (dix.offsetHeight - innerHeight)
  const u = ((p - 0.16) / 0.62) * 3
  dates.forEach((d, i) => d.style.setProperty('--eclat', Math.max(0, Math.min(1, (u - i + 0.75) / 0.6)).toFixed(3)))
} })

// ── La fermeture
$('[data-fermeture]').onclick = () => { lenis?.stop(); history.pushState(null, '', '#nuit'); fermer({ scene, reduit, versActe2: () => { lenis?.start(); changerActe('2') } }) }

// ── L'affiche s'ouvre pour laisser passer la lampe
if (!reduit) {
  const st = { trigger: '.nuit-hero', start: 'top top', end: 'bottom 15%', scrub: true }
  gsap.to('.nuit-kanji span:first-child', { xPercent: -34, opacity: 0, ease: 'none', scrollTrigger: st })
  gsap.to('.nuit-kanji span:last-child', { xPercent: 34, opacity: 0, ease: 'none', scrollTrigger: st })
  gsap.fromTo('.nuit-bas', { autoAlpha: 1 }, { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { ...st, end: 'bottom 66%' } })
  gsap.to('.nuit-nom', { y: -70, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 45%' } })
}

// ── Histoire : chaque ligne s'éclaire en passant devant la lampe
if (!reduit) $$('.ligne').forEach((l) => encrer(l, 0.22, 1, { start: 'top 80%', end: 'top 38%' }))
$$('[data-voix]').forEach((b) => {
  const texte = b.textContent
  b.onclick = async () => {
    if (b.dataset.parle) return son.taire()
    if (!son.sonActif()) await son.activer(true)
    const st = b.dataset.sousTitre && document.getElementById(b.dataset.sousTitre); if (st) st.hidden = false
    if (son.parler(b.dataset.voix, () => { delete b.dataset.parle; b.textContent = texte; scene?.expression('calme') })) { b.dataset.parle = 1; b.textContent = 'Arrêter'; scene?.expression('joyeux') }
  }
})

// ── Les cinq pièces
const REVEILS = { canape: [['boite', 0]], coussin: [['cloche', 0], ['coussin', 700]], futon: [['grincement', 0]], bureau: [['tiroir', 0], ['coffre', 900]], bol: [['aimant', 0]] }
$$('.piece').forEach((art) => {
  const lum = $('.photo-lumiere', art), propre = art.dataset.lampe?.split(',').map(Number), ancre = $('[data-lanterne]', art)
  const e = { r: reduit ? 1 : 0, feu: reduit ? 1 : 0, eveil: 0 }
  const peindre = () => {
    const l = lum.clientWidth, h = lum.clientHeight, W = Math.max(l, (h * 16) / 9), H = (W * 9) / 16
    if (propre) { // la lampe de la photo, retrouvée dans l'image recadrée
      lum.style.setProperty('--lx', `${mobile.matches ? propre[0] * l : l / 2 + (propre[0] - 0.5) * W}px`); lum.style.setProperty('--ly', `${h / 2 + (propre[1] - 0.5) * H}px`)
    } else if (!scene) { lum.style.setProperty('--lx', `${ancre.offsetLeft + ancre.offsetWidth / 2}px`); lum.style.setProperty('--ly', `${ancre.offsetTop + ancre.offsetHeight / 2}px`) }
    lum.style.setProperty('--r', `${Math.hypot(l, h) * (0.2 + 0.34 * e.r + 1.5 * e.eveil)}px`); lum.style.opacity = e.feu
  }
  if (propre && mobile.matches) $$('img', art).forEach((i) => (i.style.objectPosition = `${propre[0] * 100}% 50%`))
  peindre(); new ResizeObserver(peindre).observe(art); art.peindre = peindre; art.lumiere = e
  if (reduit) return
  ScrollTrigger.create({ trigger: art, start: 'top 80%', end: 'bottom top', onUpdate: () => {
    const p = -art.getBoundingClientRect().top / (innerHeight * (mobile.matches ? 0.9 : 1.3))
    e.r = Math.max(0, Math.min(1, (p - 0.1) / 0.75))
    if (!propre) e.feu = Math.max(0, Math.min(1, (p - 0.02) / 0.22))
    else { const on = p > 0.1; if (on !== e.on) { e.on = on; gsap.killTweensOf(e, 'feu'); on ? gsap.to(e, { keyframes: { feu: [0, 0.75, 0.15, 0.9, 0.55, 1] }, duration: 0.85, ease: 'none', onUpdate: peindre }) : gsap.to(e, { feu: 0, duration: 0.3, onUpdate: peindre }) } }
    peindre()
  } })
  const fond = $('.piece-fond', art)
  gsap.fromTo(fond, { yPercent: -38 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: art, start: 'top bottom', end: 'top top', scrub: true } }) // la photo attend derrière la précédente
  gsap.fromTo($$('img', art), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom bottom', scrub: true } })
  gsap.fromTo($('h3', art), { x: () => innerWidth * 0.09 }, { x: 0, ease: 'none', scrollTrigger: { trigger: art, start: 'top 70%', end: 'top top', scrub: true, invalidateOnRefresh: true } })
})
$$('[data-reveil]').forEach((b) => (b.onclick = () => {
  const nom = b.dataset.reveil, art = b.closest('.piece')
  REVEILS[nom].forEach(([s, t]) => setTimeout(() => son.jouer(s, 0.8), t))
  const p = b.parentElement.querySelector('.piece-reveil'); p.textContent = p.dataset.texte
  gsap.to(art.lumiere, { eveil: 1, duration: reduit ? 0 : 1.6, ease: 'power2.out', onUpdate: art.peindre }) // toute la pièce s'éclaire
  scene?.expression('joyeux', 1800)
}))

// ── Le Sosie
let tGlitch
const glitch = (force, duree) => { if (reduit) return; $('.sosie').classList.add('glitch'); if (scene) scene.glitch = force; clearTimeout(tGlitch); tGlitch = setTimeout(() => { $('.sosie').classList.remove('glitch'); if (scene) scene.glitch = 0 }, duree) }
$('[data-toquer]').onclick = (e) => {
  son.jouer('plastique', 0.9); glitch(1, 900)
  const s = scene?.objet('sosie'); s?.visage.set('fache'); setTimeout(() => s?.visage.set('ruse'), 2600)
  setTimeout(() => son.parler('voixSosie'), 700)
  scene?.expression('surpris', 2200)
  const p = e.target.parentElement.querySelector('.piece-reveil'); p.textContent = p.dataset.texte
}
ScrollTrigger.create({ trigger: '.sosie', start: 'top -55%', onEnter: () => glitch(0.8, 700), onEnterBack: () => glitch(0.5, 400) })

// ── Le bol kintsugi
let son1 = false, son2 = false
const bol = (p) => {
  const k = scene?.objet('kintsugi'); k?.progres(p)
  if (p > 0.5 && !son1) { son1 = true; son.jouer('eclat', 0.7) } if (p > 0.66 && !son2) { son2 = true; son.jouer('lignesOr', 0.7) }
  if (p < 0.3) son1 = son2 = false
}
if (!reduit) ScrollTrigger.create({ trigger: '.kintsugi', start: 'top 20%', end: () => `bottom ${innerHeight * 2}`, invalidateOnRefresh: true, scrub: true, onUpdate: (s) => bol(s.progress) })

// ── Ambiances sonores selon l'endroit
let lieu = null, obs = null
function surveillerSections() {
  obs?.disconnect()
  obs = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { lieu = e.target.dataset.piece || (html.dataset.acte === '2' ? 'theme' : 'ambianceMagasin'); if (!html.classList.contains('bascule')) son.ambiance(lieu) } }, { rootMargin: '-50% 0px -49% 0px' })
  $$(html.dataset.acte === '2' ? '#nuit,#histoire,[data-piece],#sosie,#kintsugi,#infos,#reservation' : '#haut,#idees,#materiaux,#collection,#dix-ans').forEach((s) => obs.observe(s))
}
surveillerSections()

creerReservation({ reduit, ouvrirCb: () => { lenis?.stop(); html.style.overflow = 'hidden'; if (scene) scene.pause = true }, fermerCb: () => { lenis?.start(); html.style.overflow = ''; if (scene) scene.pause = false } })

creerTiroir({ reduit, scene: () => scene, jouer: son.jouer, auOuvrir: () => { menu(false); lenis?.stop(); html.classList.add('tiroir-ouvert') }, auFermer: () => { lenis?.start(); html.classList.remove('tiroir-ouvert') } })

// ── La 3D arrive après le premier affichage ; sans elle, une image fixe la remplace
const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
const leger = tactile || innerWidth < 820
if (!webgl() || (navigator.deviceMemory && navigator.deviceMemory <= 1) || new URLSearchParams(location.search).has('sans3d')) html.classList.add('sans-3d')
else (window.requestIdleCallback || setTimeout)(() => import('./trois/scene.js').then(({ Scene }) => {
  scene = new Scene($('#scene'), { reduit, leger, etatMatieres, etatCollection })
  scene.expression('calme')
  if (reduit) bol(1)
  if (import.meta.env.DEV) window.scene3d = scene
}).catch((e) => { console.warn('3D indisponible', e); html.classList.add('sans-3d') }), { timeout: 800 })

// Polices, images, textes découpés : dès que la hauteur de la page change, on recalcule tous les repères
let hauteurPage = 0, minuteur
new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - hauteurPage) < 2) return; hauteurPage = h; clearTimeout(minuteur); minuteur = setTimeout(() => ScrollTrigger.refresh(), 160) }).observe(document.body)
document.fonts?.ready.then(() => ScrollTrigger.refresh())
