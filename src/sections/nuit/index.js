// LA PARTIE ESCAPE GAME : tout ce qui bouge au défilement, dans l'ordre de la page.
//   1. l'affiche, dont la lumière gagne la page     3. les lignes croisées, que les pièces recouvrent (pieces.js)
//   2. le manifeste, mots et vignettes              4. le bol : les lettres se recollent avec lui
// Amplitudes, durées et courbes : reglages.js (anim.nuit). Les textes sont dans contenu.js.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anim, couleurs } from '../../reglages.js'

const N = anim.nuit
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
export function creerNuit({ reduit }) {
  const etat = { rouge: 0, grille: reduit ? 1 : 0 } // lus par l'en-tête pour choisir sa couleur
  if (reduit) return etat

  // ── 1. L'affiche : les mots s'écartent, la lumière de la lampe devient rouge et gagne la page
  const rouge = $('.nuit-rouge'), hero = { trigger: '.nuit-hero', start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true }
  const parole = $$('.nuit-parole .m')
  gsap.set(parole, { opacity: 0 })
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { ...hero, onUpdate: (s) => (etat.rouge = s.progress) } })
    .fromTo('.nuit-mot:first-child', { x: 0 }, { x: () => -innerWidth * 0.6, duration: 0.46, stagger: 0.03, ease: 'power2.in' }, 0.02)
    .fromTo('.nuit-mot:last-child', { x: 0 }, { x: () => innerWidth * 0.6, duration: 0.46, stagger: 0.03, ease: 'power2.in' }, 0.02)
    .fromTo('.nuit-bas, .nuit-kanji', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -46, duration: 0.2 }, 0)
    .fromTo(rouge, { '--r': 0 }, { '--r': 1, duration: 0.5, ease: 'power2.in' }, 0.14)
    .fromTo(parole, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, stagger: 0.028, ease: 'power2.out' }, 0.5)
    .to({}, { duration: 0.08 })

  // ── 2. Le manifeste : les mots montent un à un ; entre deux phrases, une image entière passe à une autre vitesse
  $$('.ligne').forEach((l) => gsap.fromTo($$('.m', l), { y: N.manifeste.y, opacity: N.manifeste.repos }, { y: 0, opacity: 1, ease: 'power2.out', duration: 0.5, stagger: 0.1, scrollTrigger: { trigger: l, start: N.manifeste.debut, end: N.manifeste.fin, scrub: N.manifeste.scrub } }))
  $$('.souvenir').forEach((v) => {
    const st = { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    gsap.fromTo(v, { y: () => innerHeight * 0.14 }, { y: () => -innerHeight * 0.14, ease: 'none', scrollTrigger: st })
    gsap.fromTo(v.firstElementChild, { opacity: 0, rotation: v.classList.contains('droite') ? 5 : -4, scale: 0.86 }, { opacity: 1, rotation: 0, scale: 1, ease: 'power2.out', scrollTrigger: { ...st, end: 'top 55%' } })
  })

  // ── 3. Les lignes croisées : texte et bandeaux glissent en sens contraires
  $$('.rang').forEach((r, i) => {
    const g = N.croise[i], st = { trigger: '.chapitres', start: 'top bottom', end: () => `top ${-innerHeight * 0.9}`, scrub: N.scrubCroise, invalidateOnRefresh: true }
    $('b', r).style.backgroundColor = couleurs[g.couleur]
    gsap.fromTo($('span', r), { xPercent: g.texte[0] }, { xPercent: g.texte[1], ease: 'none', scrollTrigger: st })
    gsap.fromTo($('b', r), { x: () => innerWidth * g.bloc[0] }, { x: () => innerWidth * g.bloc[1], ease: 'none', scrollTrigger: st })
  })

  // ── 4. Le bol : les lettres sont en morceaux, elles se recollent en même temps que lui
  // Même avancement que le bol en 3D (trois/scene.js) : en morceaux à l'arrivée, entières quand il est recollé
  const bol = $('.kintsugi'), avance = () => { const r = bol.getBoundingClientRect(), vh = innerHeight; return r.height < vh * 2 ? 1 : Math.max(0, Math.min(1, (-r.top / vh - 0.12) / (r.height / vh - 2.12) / 0.62)) }
  const lettres = gsap.fromTo('.kintsugi .eclat',
    { x: (i) => Math.sin(i * 12.9) * innerWidth * 0.05, y: (i) => Math.cos(i * 7.3) * innerHeight * 0.075, rotation: (i) => Math.sin(i * 4.1) * 34, opacity: 0.35 },
    { x: 0, y: 0, rotation: 0, opacity: 1, ease: 'power2.inOut', stagger: { each: 0.012, from: 'random' }, paused: true })
  const suivre = () => lettres.progress(avance()); suivre()
  ScrollTrigger.create({ trigger: bol, start: 'top bottom', end: 'bottom top', onUpdate: suivre, onRefresh: suivre })
  gsap.from('.kintsugi-texte p', { opacity: 0, y: 40, ease: 'none', scrollTrigger: { trigger: '.kintsugi', start: 'top -45%', end: 'top -90%', scrub: true } })

  // ── « Quand jouer ? » : les réponses arrivent une à une
  gsap.from('.quand li', { y: 46, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.quand', start: 'top 72%', once: true } })
  return etat
}
