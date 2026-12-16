// SECTION « CINQ MATIÈRES », sur un seul écran.
// On choisit une matière ; l'état publié ici (actif, ouvert) est lu par la 3D (trois/echantillons.js).
import { contenu } from '../contenu.js'
import { couleurs } from '../reglages.js'
import { liste as brancher, glisser } from './choix.js'

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]

export function creerMatieres({ reduit, jouer, couleurChangee }) {
  const sec = $('.materiaux'), liste = contenu.acte1.materiaux.liste
  const boutons = $$('.mat-liste button'), textes = $$('.mat-texte'), fonds = $$('.mat-fond .geants span'), contours = $$('.geants.contour span')
  const etat = { actif: -1, ouvert: reduit }

  function choisir(i, muet) {
    if (i === etat.actif) return
    const x = liste[i], fond = couleurs[x.fond], clair = ['hinoki', 'lanterne'].includes(x.fond), avant = etat.actif
    sec.style.setProperty('--sens', i > avant ? 1 : -1) // le nom entre du côté où l'on va
    etat.actif = i
    sec.style.setProperty('--fm', fond); sec.style.setProperty('--tm', clair ? couleurs.encre : couleurs.hinoki)
    sec.style.setProperty('--tg', x.fond === 'hinoki' ? couleurs.laque : clair ? couleurs.encre : couleurs.hinoki) // laque sur hinoki
    sec.style.setProperty('--pil', { lanterne: couleurs.encre, hinoki: couleurs.laque }[x.fond] ?? couleurs.lanterne); sec.style.setProperty('--pit', clair ? couleurs.hinoki : couleurs.encre); sec.classList.toggle('sur-papier', x.fond === 'hinoki')
    for (const l of [boutons, textes, fonds, contours]) l.forEach((e, k) => { e.classList.toggle('actif', k === i); e.classList.toggle('passe', k === avant) })
    boutons.forEach((b, k) => b.setAttribute('aria-pressed', k === i))
    if (document.documentElement.classList.contains('sans-3d')) sec.style.setProperty('--photo', `url("${new URL(`./assets/matieres/${x.id}.webp`, document.baseURI)}")`) // sans 3D : l'échantillon en photo
    sec.style.setProperty('--tc', couleurs[x.surMatiere]) // couleur du nom là où il passe devant l'échantillon
    couleurChangee(!clair, fond); if (!muet) jouer('washi', 0.14)
  }
  const suivant = (pas) => choisir((etat.actif + pas + liste.length) % liste.length)
  brancher(boutons, choisir); glisser($('.mat-devant'), suivant)
  choisir(0, true)
  // L'éventail s'ouvre quand les cloisons se sont refermées, ou à l'arrivée s'il n'y a pas de passage
  if (document.documentElement.classList.contains('passages')) sec.addEventListener('pose', () => (etat.ouvert = true), { once: true })
  else new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { etat.ouvert = true; o.disconnect() } }, { threshold: 0.38 }).observe(sec)
  return etat
}
