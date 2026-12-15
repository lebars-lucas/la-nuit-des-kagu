// La fermeture : 19 h sonne, les pièces s'éteignent une à une, il ne reste
// qu'une lampe. Elle ouvre les yeux, puis le rouge monte. Environ 7 secondes.
import gsap from 'gsap'
import { contenu as c } from './contenu.js'
import * as son from './sons.js'

const LAMPE = { x: 0.17, y: 0.602 } // position de la lampe dans accueil.jpg (0 à 1)
const heure = (h) => h.replace(':', ' h ')

export function fermer({ scene, reduit, versActe2 }) {
  const html = document.documentElement, f = document.getElementById('fermeture')
  const plan = f.querySelector('.fermeture-plan'), noir = f.querySelector('.fermeture-noir'), horloge = f.querySelector('.horloge'), h = f.querySelector('.heure')
  const passer = f.querySelector('.passer'), ombres = f.querySelectorAll('.ombre:not(.ombre-salon):not(.ombre-dehors)')
  let fini = false
  son.ambiance('ambianceMagasin')

  const finir = () => {
    if (fini) return
    fini = true
    tl?.kill()
    removeEventListener('keydown', clavier)
    versActe2()
    if (scene) { scene.scenario = null; scene.expression('calme') }
    f.hidden = true; html.classList.remove('bascule')
    gsap.set([f, plan, noir, horloge, ...f.querySelectorAll('.ombre'), '#acte2'], { clearProps: 'all' })
    h.textContent = heure(c.fermeture.avant)
    son.etouffer(20000, 1.2); son.ambiance('theme')
    document.querySelector('.nuit-titre').setAttribute('tabindex', '-1'); document.querySelector('.nuit-titre').focus({ preventScroll: true })
  }
  const clavier = (e) => { if (e.key === 'Escape') finir() }
  let tl

  f.hidden = false
  addEventListener('keydown', clavier)
  passer.onclick = finir
  passer.focus({ preventScroll: true })

  if (reduit) { // simple fondu
    html.classList.add('bascule')
    gsap.set(noir, { opacity: 1 }); gsap.set(horloge, { opacity: 0 })
    tl = gsap.timeline({ onComplete: finir }).from(f, { opacity: 0, duration: 0.6 })
    return
  }

  html.classList.add('bascule')
  const r = plan.getBoundingClientRect(), centre = { x: innerWidth / 2, y: innerHeight * 0.47 }
  const lampe = { x: r.left + r.width * LAMPE.x, y: r.top + r.height * LAMPE.y }
  gsap.set(plan, { transformOrigin: `${LAMPE.x * 100}% ${LAMPE.y * 100}%` })
  const S = { petit: 0, force: 0.9, yeux: 0 }
  if (scene) { S.ancre = document.querySelector('.nuit-lanterne'); scene.lanterne.visage.set('endormi'); scene.scenario = { petit: 0, force: 0.9, yeux: 0 } }
  const maj = () => scene?.scenario && Object.assign(scene.scenario, S)

  tl = gsap.timeline({ onUpdate: maj, onComplete: finir })
    .from(f, { opacity: 0, duration: 0.5, ease: 'none' }, 0)
    .fromTo(plan, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
    .add(() => { h.textContent = heure(c.fermeture.apres); son.jouer('cloche', 0.6); son.etouffer(380, 2.6) }, 0.85)
    .fromTo(horloge, { rotation: -2.5 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1.2,.3)' }, 0.85)
    .to('.ombre-dehors', { opacity: 1, duration: 1.4, ease: 'none' }, 1.15)
  ombres.forEach((o, i) => tl.to(o, { opacity: 1, duration: 0.14, ease: 'steps(2)' }, 1.3 + i * 0.36).add(() => son.jouer('tiroir', 0.16), 1.3 + i * 0.36))
  tl.to('.ombre-salon', { opacity: 1, duration: 0.5 }, 3.05)
    .to(horloge, { opacity: 0, duration: 0.5 }, 3.1)
    .to(plan, { x: centre.x - lampe.x, y: centre.y - lampe.y, scale: 4.6, duration: 1.55, ease: 'power2.inOut' }, 3.1)
    .to(noir, { opacity: 1, duration: 0.55, ease: 'power1.in' }, 4.05)
    .to(S, { petit: 1, duration: 0.95, ease: 'power3.out' }, 3.95)
    .add(() => son.jouer('murmure', 0.9), 4.6)
    .to(S, { yeux: 1, duration: 0.3 }, 4.85)
    .add(() => scene?.lanterne.visage.set('surpris'), 5.4)
    .add(() => { html.dataset.acte = '2'; scrollTo(0, 0) }, 5.75)
    .fromTo(f, { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: 'inset(0% 0 100% 0)', duration: 1.15, ease: 'power3.inOut' }, 5.8)
    .add(() => scene?.lanterne.visage.set('calme'), 6.5)
    .to({}, { duration: 0.15 })
}
