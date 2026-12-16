// LES CINQ PIÈCES, sur un seul écran. Cinq pilules, une par pièce, s'étirent sur le titre
// puis s'élargissent jusqu'à former la grille. Survol : la lampe de la photo éclaire la pièce.
// Clic : la pièce se réveille pour de bon. Réglages : reglages.js (anim.nuit.grille).
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anim } from '../../reglages.js'

const G = anim.nuit.grille
const borne = (x) => Math.max(0, Math.min(1, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x) }, sortie = (x) => 1 - (1 - borne(x)) ** 3
const mel = (a, b, t) => a + (b - a) * t

export function creerPieces({ reduit, mobile, jouer, ambiance, vaciller, etat }) {
  const sec = document.querySelector('.chapitres'), cadre = sec.querySelector('.bento'), tuiles = [...sec.querySelectorAll('.tuile')], compte = sec.querySelector('.bento-compte b')
  const REVEILS = { canape: [['boite', 0]], coussin: [['cloche', 0], ['coussin', 700]], futon: [['grincement', 0]], bureau: [['tiroir', 0], ['coffre', 900]], bol: [['aimant', 0]] }
  let l = 0, h = 0, p = reduit ? 1 : 0

  // Place chaque tuile entre sa pilule et sa case. p : 0 rien, 1 la grille
  function poser() {
    const cases = mobile.matches ? G.casesMobile : G.cases, e = mobile.matches ? 8 : G.ecart, n = tuiles.length, pas = l / n
    tuiles.forEach((t, i) => {
      const loin = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)
      const leve = sortie((p - loin * 0.12) / 0.34), m = doux((p - 0.42 - loin * 0.08) / 0.5)
      const [cx, cy, cl, ch] = cases[i], B = { x: cx * (l + e), y: cy * (h + e), l: cl * (l + e) - e, h: ch * (h + e) - e }
      const pl = pas * G.largeur, ph = h * (i % 2 ? 0.74 : 0.9), A = { x: pas * (i + 0.5) - pl / 2, y: (h - ph) / 2 + (1 - leve) * h * 1.25, l: pl, h: ph }
      const w = mel(A.l, B.l, m), H = mel(A.h, B.h, m), s = t.style
      s.width = `${w.toFixed(1)}px`; s.height = `${H.toFixed(1)}px`; s.transform = `translate3d(${mel(A.x, B.x, m).toFixed(1)}px,${mel(A.y, B.y, m).toFixed(1)}px,0)`
      s.borderRadius = `${mel(pl / 2, mobile.matches ? 18 : G.rayon, m).toFixed(1)}px`; s.setProperty('--nom', doux((m - 0.72) / 0.28).toFixed(3))
      lumiere(t, w, H)
    })
    sec.classList.toggle('pret', p > 0.94)
  }
  // Retrouve la lampe de la photo dans l'image recadrée
  function lumiere(t, w, H) {
    const [x, y] = t.lampe, L = Math.max(w, (H * 16) / 9), K = (L * 9) / 16, px = Math.min(Math.max(x * 100, 0), 100)
    const ix = (w - L) * (px / 100) + x * L, iy = (H - K) / 2 + y * K
    t.style.setProperty('--lx', `${ix.toFixed(1)}px`); t.style.setProperty('--ly', `${iy.toFixed(1)}px`); t.style.setProperty('--px', `${px}%`)
    t.diag = Math.hypot(w, H); t.style.setProperty('--r', `${(t.diag * t.feu.r).toFixed(1)}px`)
  }
  const eclairer = (t, r, duree = 0.9) => gsap.to(t.feu, { r, duration: reduit ? 0 : duree, ease: 'power3.out', overwrite: true, onUpdate: () => t.style.setProperty('--r', `${(t.diag * t.feu.r).toFixed(1)}px`) })

  tuiles.forEach((t) => {
    t.lampe = t.dataset.lampe.split(',').map(Number); t.feu = { r: G.repos }
    const eveillee = () => t.getAttribute('aria-pressed') === 'true'
    t.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; ambiance(t.dataset.piece); if (!eveillee()) eclairer(t, G.survol) })
    t.addEventListener('pointerleave', () => { if (!eveillee()) eclairer(t, G.repos) })
    t.addEventListener('focus', () => !eveillee() && eclairer(t, G.survol)); t.addEventListener('blur', () => !eveillee() && eclairer(t, G.repos))
    t.addEventListener('click', () => {
      ambiance(t.dataset.piece); REVEILS[t.dataset.reveil].forEach(([s, d]) => setTimeout(() => jouer(s, 0.8), d))
      if (eveillee()) return
      t.setAttribute('aria-pressed', 'true'); eclairer(t, G.reveil, 1.5); vaciller()
      t.querySelector('.tuile-etat').textContent = t.dataset.texte
      compte.textContent = tuiles.filter((x) => x.getAttribute('aria-pressed') === 'true').length
      if (!reduit) gsap.fromTo(t.querySelector('.tuile-fond'), { scale: 1.07 }, { scale: 1, duration: 1.6, ease: 'elastic.out(1,.45)' })
    })
  })
  cadre.addEventListener('pointerleave', () => ambiance('theme'))
  new ResizeObserver(() => { l = cadre.clientWidth; h = cadre.clientHeight; if (l && h) poser() }).observe(cadre)
  if (reduit) return
  const suivre = (s) => { p = s.progress; etat.grille = p; if (l) poser() }
  ScrollTrigger.create({ trigger: sec, start: () => `top ${-innerHeight * G.debut}`, end: () => `top ${-innerHeight * (G.debut + G.duree)}`, invalidateOnRefresh: true, onUpdate: suivre, onRefresh: suivre })
  const st = { trigger: sec, start: () => `top ${-innerHeight * (G.debut + G.duree * 0.38)}`, end: () => `top ${-innerHeight * (G.debut + G.duree * 0.72)}`, scrub: true, invalidateOnRefresh: true }
  gsap.fromTo('.croise', { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.94, ease: 'none', scrollTrigger: st })
  gsap.fromTo('.bento-tete', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: 'none', scrollTrigger: { ...st, start: () => `top ${-innerHeight * (G.debut + G.duree * 0.74)}`, end: () => `top ${-innerHeight * (G.debut + G.duree)}` } })
}
