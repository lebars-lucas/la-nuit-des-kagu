// SECTION « DIX ANS » : une lampe s'allume par année, les chiffres défilent de 2017 à 2027,
// puis ils s'écartent et la lanterne descend au milieu : dix ans, et une nuit de plus.
// Réglages : reglages.js (anim.dixAns). La 3D lit « lampe » pour savoir où en est la descente.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anim } from '../reglages.js'
import { passe } from '../passages.js'

const R = anim.dixAns
const borne = (x) => Math.max(0, Math.min(1, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x) }

export function creerDixAns({ reduit, jouer }) {
  const sec = document.querySelector('.dix-ans'), $$ = (s) => [...sec.querySelectorAll(s)]
  const lampes = $$('.an'), dates = $$('.dix-dates li'), [dizaine, unite] = $$('.roue > span'), etat = { lampe: reduit ? 1 : 0 }
  let allumees = -1
  function peindre(p) {
    const v = borne((p - R.annees[0]) / (R.annees[1] - R.annees[0])) * 10, pas = Math.floor(v), u = pas + doux((v - pas - 0.45) / 0.55) // chaque année marque un temps d'arrêt
    unite.style.transform = `translateY(${(-u * 100 / unite.children.length).toFixed(3)}%)`
    dizaine.style.transform = `translateY(${(-borne(u - 2) * 50).toFixed(3)}%)`
    const n = p <= 0 ? 0 : Math.min(10, Math.round(u))
    if (n !== allumees) { if (n > allumees && allumees >= 0) jouer('survol', 0.12); allumees = n; lampes.forEach((l, i) => l.classList.toggle('allumee', i < n)) }
    etat.lampe = doux((p - R.lanterne[0]) / (R.lanterne[1] - R.lanterne[0]))
    sec.style.setProperty('--ouvre', etat.lampe.toFixed(4))
    const k = p >= R.dates[2] ? 3 : p >= R.dates[1] ? 2 : p >= R.dates[0] ? 1 : 0
    dates.forEach((d, i) => { d.classList.toggle('active', i === k); d.classList.toggle('passee', i < k) })
  }
  if (reduit) { peindre(1); return etat }
  const suivre = (s) => peindre(s.progress)
  ScrollTrigger.create({ trigger: sec, start: () => `top ${-passe()}`, end: 'bottom bottom', invalidateOnRefresh: true, onUpdate: suivre, onRefresh: suivre })
  // Les lampes descendent de leur fil en arrivant, et se balancent quand on les frôle
  gsap.from(lampes, { yPercent: -130, duration: 1.5, stagger: { each: 0.05, from: 'center' }, ease: 'expo.out', scrollTrigger: { trigger: sec, start: () => (passe() ? `top ${-passe() * 0.6}` : 'top 55%'), once: true } })
  lampes.forEach((l) => l.addEventListener('pointerenter', (e) => {
    const x = Math.max(-1, Math.min(1, (e.movementX || 1) / 8))
    gsap.timeline({ overwrite: true }).to(l, { rotation: -9 * x, duration: 0.25, ease: 'power2.out' }).to(l, { rotation: 0, duration: 2.4, ease: 'elastic.out(1.3,.22)' })
  }))

  // La souris les réveille : chacune s'éclaire selon sa distance. Sans souris, une lueur passe de l'une à l'autre de temps en temps
  const S = { x: -1e4, y: 0, la: false }, chaleur = lampes.map(() => 0); let centres = [], vue = false
  const mesurer = () => { const c = sec.firstElementChild.getBoundingClientRect(); centres = lampes.map((l) => { const r = l.firstElementChild.getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2 - c.top] }) }
  sec.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; S.x = e.clientX; S.y = e.clientY - sec.firstElementChild.getBoundingClientRect().top; S.la = true }, { passive: true })
  sec.addEventListener('pointerleave', () => (S.la = false))
  const image = (t) => {
    if (!vue) return
    requestAnimationFrame(image)
    const portee = Math.max(170, innerWidth * R.portee)
    lampes.forEach((l, i) => {
      const but = S.la ? doux(1 - Math.hypot(centres[i][0] - S.x, centres[i][1] - S.y) / portee) : R.lueur * Math.max(0, Math.sin(t / 1400 - i * 0.55)) ** 12
      const v = chaleur[i] + (but - chaleur[i]) * (but > chaleur[i] ? 0.16 : 0.045) // vite allumée, longue à s'éteindre
      if (Math.abs(v - chaleur[i]) > 0.002) { chaleur[i] = v; l.style.setProperty('--chaud', v.toFixed(3)) }
    })
  }
  new IntersectionObserver((e) => { const v = e.at(-1).isIntersecting; sec.classList.toggle('vue', v); if (v && !vue) { vue = true; mesurer(); requestAnimationFrame(image) } else if (!v) vue = false }).observe(sec)
  addEventListener('resize', mesurer); sec.addEventListener('pose', () => setTimeout(mesurer, 1600))
  return etat
}
