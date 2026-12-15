// Page 404 : la pièce est éteinte, la souris porte une lumière.
// Un seul point (x, y) suit la souris avec un léger retard. Il éclaire le mur et les chiffres,
// et la lanterne ouvre les yeux quand il s'approche. Un clic sur elle allume toute la pièce.
// Réglages : reglages.js (objet « perdu »). Textes : contenu.js (objet « perdu »).
import { perdu as R } from './reglages.js'
import { contenu } from './contenu.js'

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
const racine = document.documentElement, lueur = $('.lueur'), bouton = $('.lanterne'), chiffres = $$('.chiffre')
$$('.lanterne img').forEach((i) => (i.src = i.dataset.src)) // posées ici : la racine du site est alors connue

let cadres = [], lampe = { x: 0, y: 0 }, rayon = 400
const point = { x: 0, y: 0 }, but = { x: 0, y: 0 }
let guide = false // vrai dès que quelqu'un bouge la souris ou le doigt

function mesurer() {
  rayon = Math.max(innerWidth, innerHeight) * R.rayon
  racine.style.setProperty('--rayon', `${rayon}px`)
  cadres = chiffres.map((c) => c.getBoundingClientRect())
  const r = bouton.getBoundingClientRect(); lampe = { x: r.left + r.width / 2, y: r.top + r.height * 0.55, portee: r.width * R.eveil }
}
// Au repos, la lumière flotte lentement devant la lanterne : on comprend le principe sans rien faire
const repos = (t) => ({ x: lampe.x - lampe.portee * 0.55 + (reduit ? 0 : Math.sin(t * 0.5) * innerWidth * 0.11), y: lampe.y + (reduit ? 0 : Math.sin(t * 0.83) * innerHeight * 0.05) })

const suivre = (e) => { if (reduit) return; guide = true; but.x = e.clientX; but.y = e.clientY }
addEventListener('pointermove', suivre, { passive: true }); addEventListener('pointerdown', suivre, { passive: true })
addEventListener('touchmove', (e) => suivre(e.touches[0]), { passive: true })

function peindre() {
  lueur.style.transform = `translate3d(${(point.x - rayon).toFixed(1)}px,${(point.y - rayon).toFixed(1)}px,0)`
  chiffres.forEach((c, i) => { c.style.setProperty('--x', `${(point.x - cadres[i].left).toFixed(1)}px`); c.style.setProperty('--y', `${(point.y - cadres[i].top).toFixed(1)}px`) })
  const d = Math.max(0, Math.min(1, 1.35 - Math.hypot(point.x - lampe.x, point.y - lampe.y) / lampe.portee))
  const e = d * d * (3 - 2 * d); bouton.style.setProperty("--eveil", e.toFixed(3))
  bouton.classList.toggle("eveillee", e > (bouton.classList.contains("eveillee") ? 0.2 : 0.3)) // les yeux s'ouvrent d'un coup, la lumière monte ensuite
}
let avant = performance.now()
function image(t) {
  requestAnimationFrame(image)
  const dt = Math.min(0.05, (t - avant) / 1000); avant = t
  if (document.hidden) return
  if (!guide) Object.assign(but, repos(t / 1000))
  const k = 1 - Math.exp(-R.suivi * dt); point.x += (but.x - point.x) * k; point.y += (but.y - point.y) * k
  peindre()
}

bouton.addEventListener('click', () => {
  const oui = racine.classList.toggle('allumee')
  bouton.setAttribute('aria-pressed', oui); bouton.setAttribute('aria-label', oui ? contenu.perdu.eteindre : contenu.perdu.allumer)
})

function demarrer() {
  mesurer(); Object.assign(point, repos(performance.now() / 1000)); peindre(); racine.classList.add('prete')
  if (!reduit) requestAnimationFrame(image)
}
Promise.all([document.fonts.load('100px "Shippori Antique"'), ...$$('.lanterne img').map((i) => i.decode().catch(() => {}))]).then(demarrer, demarrer)
addEventListener('resize', () => { mesurer(); if (reduit) { Object.assign(point, repos(0)); peindre() } })
