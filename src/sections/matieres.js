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
    const x = liste[i], fond = couleurs[x.fond], clair = !['affiche', 'rouge', 'indigo', 'brun', 'encre', 'expert'].includes(x.fond), avant = etat.actif
    sec.style.setProperty('--sens', i > avant ? 1 : -1) // le nom entre du côté où l'on va
    etat.actif = i
    sec.style.setProperty('--fm', fond); sec.style.setProperty('--tm', clair ? couleurs.encre : couleurs.washi)
    sec.style.setProperty('--tg', x.fond === 'papier' ? couleurs.affiche : clair ? couleurs.encre : couleurs.washi) // rouge sur papier, comme l'affiche à la lanterne
    sec.style.setProperty('--pil', { jaune: couleurs.encre, papier: couleurs.affiche }[x.fond] ?? couleurs.jaune); sec.style.setProperty('--pit', ['jaune', 'papier'].includes(x.fond) ? couleurs.washi : couleurs.encre); sec.classList.toggle('sur-papier', x.id === 'washi')
    for (const l of [boutons, textes, fonds, contours]) l.forEach((e, k) => { e.classList.toggle('actif', k === i); e.classList.toggle('passe', k === avant) })
    boutons.forEach((b, k) => b.setAttribute('aria-pressed', k === i))
    couleurChangee(!clair, fond); if (!muet) jouer('washi', 0.14)
  }
  const suivant = (pas) => choisir((etat.actif + pas + liste.length) % liste.length)
  brancher(boutons, choisir); glisser($('.mat-devant'), suivant)
  $$('.mat-fleches button').forEach((b) => b.addEventListener('click', () => suivant(+b.dataset.pas)))
  choisir(0, true)
  // L'éventail s'ouvre tout seul en arrivant
  new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { etat.ouvert = true; o.disconnect() } }, { threshold: 0.38 }).observe(sec)
  return etat
}
