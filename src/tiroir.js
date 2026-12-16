// Le tiroir « Être tenu au courant ». La pastille ambre du bouton quitte l'en-tête, traverse
// l'écran et devient le bouton de fermeture ; à la fermeture, elle revient à sa place.
// Durées et courbes : reglages.js (anim.tiroir).
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { anim, couleurs } from './reglages.js'
import { contenu } from './contenu.js'
gsap.registerPlugin(SplitText)

const A = anim.tiroir, T = contenu.nouvelles, CLE = 'kagu-nouvelles'
const lire = () => { try { return localStorage.getItem(CLE) || '' } catch { return '' } }
const ecrire = (v) => { try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE) } catch { /* navigation privée */ } }

export function creerTiroir({ reduit, scene, auOuvrir, auFermer, jouer }) {
  const dlg = document.getElementById('tiroir'), $ = (s) => dlg.querySelector(s)
  const voile = $('.tiroir-voile'), panneau = $('.tiroir-panneau'), titre = $('#tiroir-titre'), vol = $('.tiroir-pastille'), croix = vol.querySelectorAll('i'), fermer = $('.tiroir-fermer')
  let openTl = null, bouton = null, coupe = null

  function construire() {
    coupe?.revert(); coupe = SplitText.create(titre, { type: 'lines', mask: 'lines', linesClass: 'ligne-titre' })
    const pastille = bouton.querySelector('.pastille'), d = pastille.getBoundingClientRect()
    gsap.set(panneau, { xPercent: 0 }); const a = fermer.getBoundingClientRect()
    const centre = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
    const de = centre(d), vers = centre(a), k = d.width / a.width
    gsap.set(vol, { width: a.width, height: a.width, xPercent: -50, yPercent: -50 })

    const entree = A.glisse * 0.5 // le contenu commence quand le panneau est à mi-course
    return gsap.timeline({
      paused: true,
      defaults: { ease: A.courbe },
      onUpdate() { const s = scene(); if (s) s.tiroir = Math.min(1, this.time() / A.glisse) },
      onReverseComplete: finir,
    })
      .set(pastille, { opacity: 0 }, 0)
      .fromTo(voile, { opacity: 0 }, { opacity: A.voile, duration: A.glisse, ease: 'power2.inOut' }, 0)
      .fromTo(panneau, { xPercent: 100 }, { xPercent: 0, duration: A.glisse }, 0)
      // la pastille : x et y sur deux courbes différentes, elle décrit un arc
      .fromTo(vol, { x: de.x, scale: k }, { x: vers.x, scale: 1, duration: A.glisse }, 0)
      .fromTo(vol, { y: de.y }, { y: vers.y, duration: A.glisse, ease: 'expo.inOut' }, 0)
      .fromTo(vol, { backgroundColor: couleurs.lanterne }, { backgroundColor: couleurs.hinoki, duration: 0.4, ease: 'none' }, A.glisse * 0.72)
      .fromTo(croix, { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.08, ease: 'expo.out' }, A.glisse * 0.85)
      .from(coupe.lines, { yPercent: 115, duration: A.contenu * 1.15, stagger: A.decalage, ease: A.courbeContenu }, entree)
      .from(dlg.querySelectorAll('[data-monte]'), { y: 34, opacity: 0, duration: A.contenu, stagger: A.decalage * 1.4, ease: A.courbeContenu }, entree + 0.16)
  }

  function ouvrir(b) {
    if (dlg.open) return
    bouton = b; dlg.showModal(); titre.focus({ preventScroll: true }); auOuvrir?.(); jouer?.('washi', 0.3)
    if (reduit) { const s = scene(); if (s) s.tiroir = 1; gsap.set(voile, { opacity: A.voile }); return }
    openTl?.kill(); openTl = construire(); openTl.timeScale(1).play(0)
  }
  function refermer() {
    if (!dlg.open) return
    if (reduit || !openTl) return finir()
    jouer?.('washi', 0.2); openTl.timeScale(A.fermeture).reverse()
  }
  function finir() {
    dlg.close(); const s = scene(); if (s) s.tiroir = 0
    if (bouton) gsap.set(bouton.querySelector('.pastille'), { clearProps: 'opacity' })
    auFermer?.(); bouton?.focus({ preventScroll: true })
  }
  document.querySelectorAll('[data-tiroir]').forEach((b) => b.addEventListener('click', () => ouvrir(b)))
  dlg.querySelectorAll('[data-fermer-tiroir]').forEach((b) => b.addEventListener('click', refermer))
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); refermer() })
  dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); refermer() } })
  addEventListener('resize', () => { if (dlg.open && openTl && !openTl.reversed()) { openTl.kill(); openTl = construire(); openTl.progress(1) } })

  // ── Formulaires (tiroir et bas de page) : même état, gardé dans ce navigateur seulement
  const forms = [...document.querySelectorAll('[data-nouvelles]')]
  const majuscule = () => forms.forEach((f) => { const m = f.nextElementSibling, v = lire(); f.hidden = !!v; m.hidden = !v; m.querySelector('[data-adresse]').textContent = v })
  forms.forEach((f) => {
    const champ = f.elements.email, err = f.querySelector('.nouvelles-erreur')
    f.addEventListener('submit', (e) => {
      e.preventDefault()
      const v = champ.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
      err.textContent = ok ? '' : T.erreur; champ.toggleAttribute('aria-invalid', !ok); if (!ok) champ.setAttribute('aria-invalid', 'true')
      if (!ok) { jouer?.('erreur', 0.4); return champ.focus() }
      ecrire(v); majuscule(); jouer?.('valide', 0.4); f.nextElementSibling.focus({ preventScroll: true })
      if (!reduit) gsap.from(f.nextElementSibling.children, { y: 22, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' })
    })
    champ.addEventListener('input', () => { if (err.textContent) { err.textContent = ''; champ.removeAttribute('aria-invalid') } })
    f.nextElementSibling.querySelector('[data-retirer-adresse]').addEventListener('click', () => { ecrire(''); champ.value = ''; majuscule(); champ.focus() })
  })
  majuscule()
}
