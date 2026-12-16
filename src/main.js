import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import * as son from './sons.js'
import { creerReservation } from './reservation.js'
import { fermer } from './fermeture.js'
import { creerTiroir } from './tiroir.js'
import { passage, passe } from './passages.js'
import { creerAimants } from './aimants.js'
import { creerFilm } from './sections/nuit/film.js'
import { creerMatieres } from './sections/matieres.js'
import { creerCollection } from './sections/collection.js'
import { creerDixAns } from './sections/dix-ans.js'
import { creerPieces } from './sections/nuit/pieces.js'
import { creerVoix } from './sections/nuit/voix.js'
import { creerNuit } from './sections/nuit/index.js'
import { creerProjecteur } from './sections/nuit/projecteur.js'
import { carte, charger, leger } from './machine.js'
import { brancherEntete } from './entete.js'
import { anim, couleurs } from './reglages.js'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })
const html = document.documentElement
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
const tactile = matchMedia('(pointer: coarse)').matches
let scene = null, lenis = null, aimants = null
let nuit = { rouge: 0, grille: reduit ? 1 : 0 }, projecteur = { allumage: 0 } // état de la partie escape game, rempli par sections/nuit/

// ── Défilement fluide (souris seulement)
if (!reduit && !tactile) {
  lenis = new Lenis({ lerp: anim.defilement, virtualScroll: (d) => aimants?.roue(d) })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
}
const allerA = (cible, direct) => {
  const y = typeof cible === 'number' ? cible : cible.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(cible).scrollMarginTop) || 0) // la marge saute le passage d'entrée
  if (lenis) lenis.scrollTo(y, { immediate: direct, force: true }); else scrollTo({ top: y, behavior: direct || reduit ? 'instant' : 'smooth' })
}

// ── Deux actes sur une même page
const couleur = $('meta[name="theme-color"]')
function changerActe(n) {
  html.dataset.acte = n; teinterEntete()
  couleur.content = n === '2' ? couleurs.encre : couleurs.laque
  scene?.inventaire()
  allerA(0, true); if (n === '2') preparerNuit()
  ScrollTrigger.refresh(); preparerTitres()
  surveillerSections()
  if (n === '2' && !reduit) { // la lampe éclaire les lettres une à une
    gsap.fromTo(projecteur, { allumage: 0 }, { allumage: 1, duration: 2.4, ease: 'power2.out', overwrite: true })
    gsap.from('.nuit-bas > *', { y: 30, opacity: 0, duration: 1, stagger: 0.12, delay: 0.7, ease: 'expo.out', clearProps: 'all' })
  }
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
const entete = brancherEntete()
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
  scene?.vaciller()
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

// ── Les idées : la phrase forte arrive mot à mot, le bloc glisse à une autre vitesse que la page
const mobile = matchMedia('(max-width: 820px)')
if (!reduit) $$('.idee').forEach((e, i) => {
  gsap.fromTo($$('.phrase .m', e), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.3, ease: 'none', scrollTrigger: { trigger: $('.phrase', e), start: 'top 88%', end: 'top 55%', scrub: true } })
  gsap.fromTo($('.suite-texte', e), { y: () => (mobile.matches ? 24 : 90) }, { y: 0, ease: 'none', scrollTrigger: { trigger: e, start: 'top 90%', end: 'top 35%', scrub: true, invalidateOnRefresh: true } })
  if (!mobile.matches && !(html.classList.contains('passages') && e.matches(':last-of-type'))) gsap.to(e, { opacity: 0, ease: 'none', scrollTrigger: { trigger: e, start: 'bottom 24%', end: 'bottom 4%', scrub: true } })
})

// ── « Lumière » : la lampe s'allume, la nuit tombe sur la page
// L'en-tête prend la couleur de la section qui passe dessous : [sélecteur, couleur, fond foncé ?]
let matiere = [couleurs.laque, true]
const ZONES = {
  1: [['.hero', 'laque', true], ['.idees', () => (parseFloat(html.style.getPropertyValue('--tombe')) > 0.5 ? [couleurs.encre, true] : [couleurs.hinoki])], ['.materiaux', () => matiere], ['.collection', 'hinoki'], ['.dix-ans', 'encre', true], ['.pied', 'laque', true]],
  2: [['.nuit-hero', () => [nuit.rouge > 0.5 ? couleurs.laque : couleurs.encre, true]], ['.histoire', 'laque', true], ['.film', 'laque', true], ['.chapitres', 'hinoki'], ['.voix', 'encre', true], ['.fissure', 'laque', true], ['.kintsugi', 'laque', true], ['.infos', 'hinoki'], ['.fin', 'laque', true], ['.pied', 'encre', true]],
}
const LIENS = { '.idees': '#idees', '.materiaux': '#materiaux', '.collection': '#collection', '.histoire': '#histoire', '.chapitres': '#pieces', '.voix': '#voix', '.infos': '#infos' } // le lien du menu pour chaque section
function teinterEntete() {
  let z = null
  for (const l of ZONES[html.dataset.acte]) { const e = $(l[0]); if (!e) continue; const r = e.getBoundingClientRect(); if (r.height && r.top <= 44 && r.bottom > 44 && !(e._p < e._seuil)) z = l }
  if (!z) return
  entete.situer(LIENS[z[0]])
  const [c, fonce] = typeof z[1] === 'function' ? z[1]() : [couleurs[z[1]], z[2]]
  html.classList.toggle('soir', html.classList.contains('menu-ouvert') ? html.dataset.acte === '2' : !!fonce); html.style.setProperty('--fond-entete', html.classList.contains('menu-ouvert') ? (html.dataset.acte === '2' ? couleurs.encre : couleurs.hinoki) : c)
  html.style.setProperty('--tissu', c === couleurs.hinoki || c === couleurs.encre ? couleurs.laque : couleurs.encre) // le rideau tranche toujours sur la section
  $('.entete').classList.toggle('sur-jaune', c === couleurs.lanterne)
}
addEventListener('scroll', teinterEntete, { passive: true }); addEventListener('resize', teinterEntete)
{
  const l = $$('.idee').at(-1), tombe = (s) => html.style.setProperty('--tombe', s.progress.toFixed(3))
  if (!reduit) ScrollTrigger.create({ trigger: l, start: 'top 78%', end: 'top 42%', onUpdate: tombe, onRefresh: tombe })
}

// ── Passages d'une section à l'autre : un seul effet par passage, tous liés au défilement
if (!reduit) {
  const lie = (trigger, start, end, plus) => ({ trigger, start, end, scrub: true, invalidateOnRefresh: true, ...plus })
  // Quatre passages où la section suivante recouvre la précédente, restée fixe : voir passages.js
  if (html.classList.contains('passages')) {
    passage('.idees', '.materiaux', 'portes', 0.8, teinterEntete); passage('.materiaux', '.collection', 'lattes', 0.9, teinterEntete)
    passage('.collection', '.dix-ans', 'nuit', 0.08, teinterEntete); passage('.chapitres', '.voix', 'iris', 0.35, teinterEntete)
  }
  // Les pièces endormies arrivent en biais, dans le sens où glissent leurs deux lignes de titre
  const biais = ({ progress: p }) => { $('.chapitres').style.clipPath = p >= 1 ? 'none' : `polygon(0 ${(innerHeight * 0.18 * (1 - p)).toFixed(1)}px, 100% 0, 100% 100%, 0 100%)` }
  ScrollTrigger.create({ trigger: '.chapitres', start: 'top bottom', end: 'top top', onUpdate: biais, onRefresh: biais })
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

// ── Dix ans : une lampe par année, puis la lanterne
const etatDixAns = creerDixAns({ reduit, jouer: son.jouer })

// ── La fermeture
$('[data-fermeture]').onclick = (e) => { lenis?.stop(); history.pushState(null, '', '#nuit'); fermer({ scene, reduit, depuis: e.currentTarget, versActe2: () => { lenis?.start(); changerActe('2') } }) }

// ── La partie escape game : le mouvement est dans sections/nuit/
const preparerNuit = () => { if (nuit.pret) return; nuit = Object.assign(creerNuit({ reduit }), { pret: true }); creerFilm({ reduit, silence: (oui) => (oui ? (son.taire(), son.baisser(true)) : son.baisser(false)) }); creerPieces({ reduit, mobile, jouer: son.jouer, ambiance: son.ambiance, vaciller: () => scene?.vaciller(), etat: nuit }) } // mots et lettres ne se mesurent qu'une fois la page de nuit affichée
if (html.dataset.acte === '2') preparerNuit()
projecteur = creerProjecteur({ reduit, tactile, lampe: () => (scene?.lanterne.visible ? scene.ecran : null) })
if (html.dataset.acte === '2') projecteur.allumage = 1

// ── Les deux lampes : on les écoute, et on toque sur la fausse
let tGlitch
const glitch = (force, duree) => { if (reduit) return; $('.voix').classList.add('glitch'); if (scene) scene.glitch = force; clearTimeout(tGlitch); tGlitch = setTimeout(() => { $('.voix').classList.remove('glitch'); if (scene) scene.glitch = 0 }, duree) }
const voix = creerVoix({ reduit, scene: () => scene, glitch })
$('[data-qui-parle]').addEventListener('click', () => voix.premier('ancien'))
$('[data-toquer]').onclick = async () => {
  if (!son.sonActif()) await son.activer(true)
  son.taire(); son.jouer('plastique', 0.9); glitch(1, 900); setTimeout(() => voix.premier('sosie'), 800)
  const p = $('.voix-toc'); p.textContent = p.dataset.texte
}
ScrollTrigger.create({ trigger: '.voix', start: () => `top ${-innerHeight * 0.3 - passe()}`, onEnter: () => glitch(0.8, 700), onEnterBack: () => glitch(0.5, 400) })

// ── Le bol kintsugi : la 3D calcule l'avancement à chaque image (scene.js), ici seulement les sons
let son1 = true, son2 = true
const bol = (p) => {
  if (p > 0.5 && !son1) { son1 = true; son.jouer('eclat', 0.7) } if (p > 0.66 && !son2) { son2 = true; son.jouer('lignesOr', 0.7) }
  if (p < 0.3) son1 = son2 = false
}

// ── Ambiances sonores selon l'endroit
let lieu = null, obs = null
function surveillerSections() {
  obs?.disconnect()
  obs = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { lieu = html.dataset.acte === '2' ? 'theme' : 'ambianceMagasin'; if (!html.classList.contains('bascule')) son.ambiance(lieu) } }, { rootMargin: '-50% 0px -49% 0px' })
  $$(html.dataset.acte === '2' ? '#nuit,#histoire,#pieces,#voix,#kintsugi,#infos,#reservation' : '#haut,#idees,#materiaux,#collection,#dix-ans').forEach((s) => obs.observe(s))
}
surveillerSections()

creerReservation({ reduit, ouvrirCb: () => { lenis?.stop(); html.style.overflow = 'hidden'; if (scene) scene.pause = true }, fermerCb: () => { lenis?.start(); html.style.overflow = ''; if (scene) scene.pause = false } })

creerTiroir({ reduit, scene: () => scene, jouer: son.jouer, auOuvrir: () => { menu(false); lenis?.stop(); html.classList.add('tiroir-ouvert') }, auFermer: () => { lenis?.start(); html.classList.remove('tiroir-ouvert') } })

// ── La 3D arrive après le premier affichage ; en attendant, ou à sa place, des images fixes
//   ordinateur : dès que le navigateur souffle      téléphone et petite machine : au premier geste
//   pas de carte graphique : jamais. Sans elle, la 3D serait calculée par le processeur et bloquerait tout le PC
const charger3d = () => import('./trois/scene.js').then(({ Scene }) => {
  scene = new Scene($('#scene'), { reduit, leger, etatMatieres, etatCollection, etatDixAns })
  scene.auBol = bol
  if (import.meta.env.DEV) window.scene3d = scene
}).catch((e) => { console.warn('3D indisponible', e); html.classList.add('sans-3d') })
if (new URLSearchParams(location.search).has('sans3d') || !carte()) html.classList.add('sans-3d')
else charger(charger3d, !leger || html.dataset.acte === '2')

// ── Le rythme du défilement : où s'arrêter, quels passages finir tout seuls (aimants.js)
const haut = (sel) => { const e = $(sel); return e && e.offsetParent !== undefined && e.getClientRects().length ? e.getBoundingClientRect().top + scrollY : null }
aimants = reduit || !html.classList.contains('passages') ? null : creerAimants({ lire() {
  const C = passe(), vh = innerHeight, fin = (s) => haut(s) + $(s).offsetHeight, arrets = [], passages = []
  const poser = (sel, plus = 0) => { const y = haut(sel); if (y !== null) arrets.push(Math.round(y + plus)) }, couvrir = (sel) => { const y = haut(sel); if (y !== null) passages.push([Math.round(y), Math.round(y + C)]) }
  if (html.dataset.acte === '1') {
    const i = $('.idee').getBoundingClientRect(); arrets.push(Math.round(i.top + scrollY + i.height / 2 - vh / 2)) // la première idée, au milieu de l'écran
    poser('.materiaux'); for (const s of ['.materiaux', '.collection', '.dix-ans']) { poser(s, C); couvrir(s) }
    arrets.push(Math.round(fin('.dix-ans') - vh))
  } else {
    arrets.push(Math.round(fin('.nuit-hero') - vh)); poser('.film', vh * -0.06)
    poser('.chapitres', vh * 1.02); poser('.voix', C + vh * 0.5); couvrir('.voix'); poser('.kintsugi'); arrets.push(Math.round(fin('.kintsugi') - 2 * vh)); poser('.infos'); poser('.fin')
    const k = haut('.kintsugi'); passages.push([Math.round(k - vh - innerWidth * 0.15), Math.round(k)])
  }
  return { arrets, passages }
} })
if (aimants) { aimants.brancher(lenis); aimants.mesurer(); ScrollTrigger.addEventListener('refresh', aimants.mesurer) }

// Polices, images, textes découpés : dès que la hauteur de la page change, on recalcule tous les repères
let hauteurPage = 0, minuteur
new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - hauteurPage) < 2) return; hauteurPage = h; clearTimeout(minuteur); minuteur = setTimeout(() => ScrollTrigger.refresh(), 160) }).observe(document.body)
document.fonts?.ready.then(() => ScrollTrigger.refresh())
