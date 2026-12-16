// LA FERMETURE DU MAGASIN, jouée avec la vraie maquette du showroom.
//   18 h 59 : il fait jour, les cinq pièces sont allumées
//   19 h 00 : elles s'éteignent une à une, et le jour baisse d'un cran à chaque lampe. Noir
//   puis elles se rallument toutes seules en se soulevant : les meubles se réveillent
//   elles s'envolent, et la lanterne descend prendre leur place. Le jeu commence
// Durées : reglages.js (anim.fermeture). La 3D lit l'objet S (voir scene.js et maquette.js).
import gsap from 'gsap'
import { anim, couleurs } from './reglages.js'
import * as son from './sons.js'

const D = anim.fermeture
const EXTINCTION = [4, 3, 1, 2, 0] // table, bureau, coussins, chambre, salon
const CIEL = ['lanterne', 'braise', 'laque', 'cedre', 'encre'] // la couleur du jour après chaque lampe

export function fermer({ scene, reduit, depuis, versActe2 }) {
  const html = document.documentElement, f = document.getElementById('fermeture'), $ = (s) => f.querySelector(s)
  const fond = $('.fermeture-fond'), horloge = $('.horloge'), textes = $('.fermeture-texte'), passer = $('.passer')
  const chiffres = [...f.querySelectorAll('.chiffres i:not(.h)')].filter((i) => i.children[0].textContent !== i.children[1].textContent)
  let fini = false, tl = null
  son.ambiance('ambianceMagasin')

  const finir = (complet) => {
    if (fini) return
    fini = true; tl?.kill(); removeEventListener('keydown', clavier)
    scene?.rendreLampe(complet === true); versActe2()
    f.hidden = true; html.classList.remove('bascule')
    gsap.set([fond, horloge, textes, passer, ...f.querySelectorAll('.chiffres span, .fermeture-texte p, .fermeture-mot span')], { clearProps: 'all' })
    son.etouffer(20000, 1.2); son.ambiance('theme')
    const h = document.querySelector('.nuit-titre'); h.tabIndex = -1; h.focus({ preventScroll: true })
  }
  const clavier = (e) => { if (e.key === 'Escape') finir() }

  f.hidden = false; html.classList.add('bascule')
  addEventListener('keydown', clavier); passer.onclick = () => finir(); passer.focus({ preventScroll: true })
  if (reduit) { tl = gsap.timeline({ onComplete: finir }).from([fond, textes], { opacity: 0, duration: 0.6 }).to({}, { duration: 3.4 }); return } // une image fixe, le temps de lire

  // part : l'ancienne lampe remonte ; chute : maquette sous l'écran ; hauts, vols : chaque pièce se soulève, puis s'en va ; lampe : la lanterne descend
  const S = { part: 0, chute: 1, jour: 1, feux: [1, 1, 1, 1, 1], hauts: [0, 0, 0, 0, 0], vols: [0, 0, 0, 0, 0], socle: 0, lampe: 0, force: 1 }
  scene?.fermer(S)
  const b = depuis.getBoundingClientRect(), t1 = D.premiere, t2 = t1 + EXTINCTION.length * D.eteint + D.noir, t3 = t2 + EXTINCTION.length * D.eveille + 0.8
  const x = b.left + b.width / 2, y = b.top + b.height / 2, iris = { r: 0 }
  const ouvrir = () => (fond.style.clipPath = iris.r >= 1 ? 'none' : `circle(${(iris.r * Math.hypot(innerWidth, innerHeight)).toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`)
  gsap.set(fond, { backgroundColor: couleurs.hinoki }); ouvrir()

  tl = gsap.timeline({ onComplete: () => finir(true) })
    // Le jour s'ouvre depuis le bouton, la maquette monte
    .to(iris, { r: 1, duration: D.arrivee, ease: 'power3.inOut', onUpdate: ouvrir }, 0)
    .to(S, { part: 1, duration: 0.5, ease: 'power2.in' }, 0)
    .to(S, { chute: 0, duration: D.arrivee * 1.15, ease: 'expo.out' }, 0.42)
    .from('.chiffres', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.45)
    .from('.fermeture-texte p', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' }, 0.75)
    .from(passer, { opacity: 0, duration: 0.5 }, 0.9)
    // 19 h sonne : les chiffres roulent
    .add(() => { son.jouer('cloche', 0.6); son.etouffer(420, 2.4) }, t1 - 0.35)
    .to(chiffres.flatMap((i) => [...i.children]), { yPercent: -100, duration: 0.85, stagger: 0.03, ease: 'expo.inOut' }, t1 - 0.5)
  EXTINCTION.forEach((i, k) => {
    const t = t1 + k * D.eteint
    tl.to(S.feux, { [i]: 0, duration: 0.2, ease: 'power2.out' }, t).add(() => son.jouer('tiroir', 0.2), t)
      .to(S, { jour: 1 - (k + 1) / EXTINCTION.length, duration: D.eteint * 1.1, ease: 'sine.inOut' }, t)
      .to(fond, { backgroundColor: couleurs[CIEL[k]], duration: D.eteint * 1.1, ease: 'sine.inOut' }, t)
  })
  tl.to(textes, { color: couleurs.hinoki, duration: 0.16, ease: 'none' }, t1 + D.eteint * 2)
    .to(horloge, { opacity: 0, duration: 0.5 }, t2 - 0.35)
    .to('.fermeture-mot > span', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, t2 - 0.25)
    .add(() => son.jouer('murmure', 0.9), t2 - 0.1)
  // Personne n'a touché aux interrupteurs : les pièces se rallument dans l'autre sens
  ;[...EXTINCTION].reverse().forEach((i, k) => {
    const t = t2 + k * D.eveille
    tl.to(S.feux, { [i]: 0.8, duration: 0.08 }, t).to(S.feux, { [i]: 0.2, duration: 0.1 }, t + 0.1).to(S.feux, { [i]: 1, duration: 0.4, ease: 'power2.out' }, t + 0.2) // la lampe hésite, puis prend
     .add(() => son.jouer('boite', 0.25), t)
      .to(S.hauts, { [i]: 1, duration: 1.1, ease: 'back.out(2.2)' }, t)
      .to(S.vols, { [i]: 1, duration: D.depart, ease: 'power3.in' }, t3 + k * 0.07)
  })
  tl.to(S, { socle: 1, duration: 1, ease: 'power2.in' }, t3)
    .to(S, { lampe: 1, duration: 1.5, ease: 'power3.out' }, t3 + D.depart * 0.62)
    .to([textes, passer], { opacity: 0, duration: 0.4 }, t3 + 0.5)
    .to({}, { duration: 0.05 })
}
