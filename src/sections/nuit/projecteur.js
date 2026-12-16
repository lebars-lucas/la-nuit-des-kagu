// L'AFFICHE DE NUIT : chaque lettre s'éclaire selon sa distance à deux lumières, la lampe et le curseur.
// Réglages : reglages.js (anim.nuit.projecteur). Rien ne tourne quand la section est hors de l'écran.
import { anim, couleurs } from '../../reglages.js'

const R = anim.nuit.projecteur
const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const doux = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }

export function creerProjecteur({ reduit, tactile, lampe }) {
  const sec = document.querySelector('.nuit-hero'), lettres = [...sec.querySelectorAll('.lt')], ancre = sec.querySelector('.nuit-lanterne')
  const PAPIER = rvb(couleurs.hinoki), AMBRE = rvb(couleurs.lanterne), OMBRE = mel(rvb(couleurs.encre), PAPIER, R.repos)
  const etat = { allumage: reduit ? 1 : 0 }
  if (reduit) { lettres.forEach((l) => (l.style.color = couleurs.hinoki)); return etat }

  let L = [], visible = false, cote = 1
  const souris = { x: 0, y: 0, vx: 0, vy: 0, force: 0, but: 0 }
  const suivi = lettres.map(() => 0)
  const mesurer = () => {
    const s = sec.getBoundingClientRect()
    L = lettres.map((l) => { let x = 0, y = 0, e = l; while (e && !e.classList.contains('nuit-cadre')) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent } return { x: x + l.offsetWidth / 2, y: y + l.offsetHeight / 2 } })
    cote = Math.max(R.rayon, s.width * R.rayonEcran)
  }
  sec.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { if (!souris.but) { souris.x = e.clientX; souris.y = e.clientY } souris.vx = e.clientX; souris.vy = e.clientY; souris.but = 1 } })
  sec.addEventListener('pointerleave', () => (souris.but = 0))

  let avant = performance.now()
  function image(t) {
    if (!visible) return
    requestAnimationFrame(image)
    const dt = Math.min(0.05, (t - avant) / 1000), k = 1 - Math.exp(-R.suivi * dt); avant = t
    if (tactile) { // au doigt : une luciole se promène doucement entre les lettres
      const s = t / 1000; souris.vx = innerWidth * (0.5 + 0.4 * Math.sin(s * 0.55)); souris.vy = innerHeight * (0.4 + 0.2 * Math.sin(s * 0.83 + 1)); souris.but = 1
    }
    souris.x += (souris.vx - souris.x) * k; souris.y += (souris.vy - souris.y) * k; souris.force += (souris.but - souris.force) * k * 0.6
    const p = lampe() || (() => { const r = ancre.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 } })()
    const vacille = 1 + 0.05 * Math.sin(t / 143) + 0.035 * Math.sin(t / 71)
    L.forEach((c, i) => {
      const dS = Math.hypot(c.x - souris.x, c.y - souris.y), dL = Math.hypot(c.x - p.x, c.y - p.y)
      const s = doux(1 - dS / cote) * souris.force, l = doux(1 - dL / (innerWidth * R.lampe * etat.allumage + 1)) * vacille * R.forceLampe * etat.allumage
      const v = (suivi[i] += (s - suivi[i]) * k), e = lettres[i].style
      const clair = Math.min(1, l + v * 1.15), teinte = mel(OMBRE, PAPIER, clair), chaud = doux((v - 0.45) / 0.55)
      e.color = `rgb(${mel(teinte, AMBRE, chaud).map(Math.round).join(' ')})`
      const ux = (c.x - souris.x) / (dS + 1), uy = (c.y - souris.y) / (dS + 1), o = Math.sin(t / 620 + i * 1.7)
      e.transform = v > 0.002 ? `translate3d(${(ux * v * R.ecart).toFixed(2)}px,${(uy * v * R.ecart + o * v * 3).toFixed(2)}px,0) rotate(${(o * v * R.tour).toFixed(2)}deg) scale(${(1 + v * (R.echelle - 1)).toFixed(4)})` : ''
    })
  }
  new IntersectionObserver((e) => { const v = e.at(-1).isIntersecting; if (v && !visible) { visible = true; mesurer(); avant = performance.now(); requestAnimationFrame(image) } else if (!v) visible = false }).observe(sec)
  new ResizeObserver(mesurer).observe(sec); document.fonts?.ready.then(mesurer)
  return etat
}
