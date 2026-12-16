// SECTION « LA COLLECTION », sur un seul écran.
// Cinq noms et une maquette. L'état publié ici (actif, ouvert) est lu par la 3D (trois/maquette.js).
import { liste as brancher, glisser } from './choix.js'

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]

export function creerCollection({ reduit, jouer }) {
  const sec = $('.collection'), lignes = $$('.familles button'), photo = $('.famille-photo')
  const etat = { actif: -1, ouvert: reduit }

  function choisir(i) {
    if (i === etat.actif) return
    etat.actif = i; jouer('tiroir', 0.1)
    lignes.forEach((b, k) => b.setAttribute('aria-pressed', k === i))
    const p = lignes[i].dataset.photo; photo.hidden = !p; if (p) photo.src = p
  }
  brancher(lignes, choisir); glisser(sec, (pas) => choisir((Math.max(0, etat.actif) + pas + lignes.length) % lignes.length))
  // Les plateaux tombent dans leur cadre, puis le premier se soulève pour montrer le principe
  const ouvrir = () => { etat.ouvert = true; setTimeout(() => etat.actif < 0 && choisir(0), reduit ? 0 : 2100) }
  if (document.documentElement.classList.contains('passages')) sec.addEventListener('pose', ouvrir, { once: true })
  else new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); ouvrir() } }, { threshold: 0.38 }).observe(sec)
  return etat
}
