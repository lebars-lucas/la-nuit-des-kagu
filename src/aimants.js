// LE RYTHME DU DÉFILEMENT, pour que personne ne rate une section sans jamais se sentir bloqué.
//   1. Les arrêts : un grand élan ne peut pas sauter une section, il s'arrête dessus. Le geste suivant repart aussitôt.
//   2. Les aimants : si on lâche au milieu d'un passage entre deux sections, il se termine tout seul dans le sens du geste.
// Réglages : reglages.js (anim.aimants).
import { anim } from './reglages.js'

const R = anim.aimants

export function creerAimants({ lire }) { // lire() renvoie { arrets: [y…], passages: [[y0, y1]…] }, en pixels depuis le haut
  let L = { arrets: [], passages: [] }, lenis = null, dernier = 0, moyenne = 0, verrou = null, repos = 0, sens = 1, depuis = scrollY
  const mesurer = () => { L = lire(); L.arrets.sort((a, b) => a - b) }

  function finir() {
    const y = lenis ? lenis.targetScroll : scrollY, z = L.passages.find(([a, b]) => y > a + 3 && y < b - 3); if (!z) return
    const p = (y - z[0]) / (z[1] - z[0]), va = sens > 0 ? p > R.seuil : p > 1 - R.seuil, but = va ? z[1] : z[0]
    if (lenis) lenis.scrollTo(but, { duration: R.duree, easing: (x) => 1 - (1 - x) ** 3 }); else scrollTo({ top: but, behavior: 'smooth' })
  }
  // Branché sur la molette et le pavé tactile, avant le défilement fluide
  function roue(data) {
    const { event: e } = data; if (!lenis || lenis.isStopped || e.ctrlKey || !e.type.includes('wheel') || !data.deltaY) return
    if (e.target.closest?.('dialog')) return
    const t = performance.now(), ecart = t - dernier, d = data.deltaY, f = Math.abs(d); dernier = t
    const nouveau = ecart > R.pause || (f > 12 && f > moyenne * 1.7) // un vrai geste, pas la fin de l'élan précédent
    moyenne = ecart > R.pause ? f : moyenne * 0.8 + f * 0.2
    if (verrou) {
      if (t - verrou.t < R.tenue || (!nouveau && t - verrou.t < R.tenueMax)) { if (e.cancelable) e.preventDefault(); data.deltaY = 0; return }
      verrou = null
    }
    sens = Math.sign(d)
    const y = lenis.targetScroll, but = y + d, stop = sens > 0 ? L.arrets.find((a) => a > y + 3 && a < but) : L.arrets.findLast((a) => a < y - 3 && a > but)
    if (stop !== undefined) { data.deltaY = stop - y; verrou = { t } }
    clearTimeout(repos); repos = setTimeout(finir, R.repos)
  }
  // Au doigt, le navigateur garde la main : on termine seulement un passage laissé au milieu
  const suivreDoigt = () => {
    let touche = false
    addEventListener('touchstart', () => { touche = true; depuis = scrollY }, { passive: true }); addEventListener('touchend', () => { touche = false; attendre() }, { passive: true })
    const attendre = () => { clearTimeout(repos); repos = setTimeout(() => { if (touche) return; sens = scrollY >= depuis ? 1 : -1; finir() }, R.repos) }
    addEventListener('scroll', () => !touche && attendre(), { passive: true })
  }
  return { mesurer, roue, brancher(l) { lenis = l; if (!l) suivreDoigt() } }
}
