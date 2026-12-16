// LES VOIX : on écoute les deux lampes avant de les rencontrer dans le jeu.
// Les mots s'allument au rythme de la voix (les temps sont dans contenu.js) et la lampe qui parle suit son volume.
import * as son from '../../sons.js'

export function creerVoix({ reduit, scene, glitch }) {
  const sec = document.querySelector('.voix'), boutons = [...sec.querySelectorAll('[data-voix]')], dit = sec.querySelector('.voix-dit'), repos = sec.querySelector('.voix-repos')
  let actif = null

  function fin(b) {
    if (actif?.b !== b) return
    actif = null; b.setAttribute('aria-pressed', 'false'); b.style.removeProperty('--p'); delete sec.dataset.parle
    const s = scene(); if (s) s.voix = null
    setTimeout(() => { if (!actif) { dit.hidden = true; repos.hidden = false } }, 1400)
  }
  function image() {
    if (!actif) return
    requestAnimationFrame(image)
    const { b, piste, mots } = actif, t = piste.seek(), n = son.niveau()
    if (typeof t !== 'number') return
    b.style.setProperty('--p', (t / (piste.duration() || 1)).toFixed(4))
    actif.n += (n - actif.n) * 0.35; b.style.setProperty('--n', actif.n.toFixed(3))
    mots.forEach((m) => m.e.classList.toggle('dit', t >= m.t))
    const s = scene(); if (s) s.voix = { qui: b.dataset.qui, n: actif.n }
  }
  async function lire(b) {
    if (actif?.b === b) return son.taire()
    if (!son.sonActif()) await son.activer(true)
    son.taire()
    const piste = son.parler(b.dataset.voix, () => fin(b)); if (!piste) return
    // « 0.6 Oui, vous ! | 1.7 Ne regardez pas la caisse. » : un temps par groupe de mots
    dit.lang = b.lang || 'fr'; dit.replaceChildren(); const mots = []
    b.dataset.texte.split('|').forEach((g) => { const [, t, texte] = g.trim().match(/^([\d.]+) (.+)$/), e = document.createElement('span'); e.textContent = texte; dit.append(e, ' '); mots.push({ e, t: +t }) })
    repos.hidden = true; dit.hidden = false; sec.dataset.parle = b.dataset.qui; b.setAttribute('aria-pressed', 'true')
    actif = { b, piste, mots, n: 0 }
    if (b.dataset.qui === 'sosie') glitch(0.5, 500)
    if (reduit) mots.forEach((m) => m.e.classList.add('dit'))
    requestAnimationFrame(image)
  }
  boutons.forEach((b) => b.addEventListener('click', () => lire(b)))
  // Hors de l'écran, la lampe se tait
  new IntersectionObserver((e) => { if (!e.at(-1).isIntersecting && actif) son.taire() }).observe(sec)
  return { premier: (qui) => { const b = boutons.find((x) => x.dataset.qui === qui); if (b && !actif) lire(b) } }
}
