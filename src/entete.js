// L'en-tête : un noren, le rideau de tissu à l'entrée des magasins japonais. Invisible en haut de page,
// ses pans tombent l'un après l'autre quand on remonte. Le survol ne touche jamais au tissu.
// Un fil relie les liens : il se tend vers celui qu'on survole, et revient sous la section en cours.
// Styles et rythme : styles/entete.css. Partagé par l'accueil et la page contact.
export function brancherEntete() {
  const entete = document.querySelector('.entete'), nav = entete.querySelector('.entete-nav'), fil = nav.querySelector('.fil')
  let actuel = null, avant = null

  // Chaque lettre a son double, qui monte à sa place au survol
  nav.querySelectorAll('a').forEach((a) => {
    const mot = a.textContent; a.setAttribute('aria-label', mot)
    a.innerHTML = `<span class="lettres" aria-hidden="true">${[...mot].map((l, i) => `<i style="--i:${i}" data-l="${l === ' ' ? ' ' : l}">${l === ' ' ? ' ' : l}</i>`).join('')}</span>`
  })
  function tendre(a) {
    const r = a?.getBoundingClientRect(), n = nav.getBoundingClientRect()
    if (!r?.width) { fil.style.opacity = 0; avant = null; return }
    const g = r.left - n.left, d = n.right - r.right, neuf = avant === null
    if (neuf) { fil.style.transition = 'opacity .3s'; fil.style.left = `${g + r.width / 2}px`; fil.style.right = `${d + r.width / 2}px`; fil.offsetWidth }
    fil.style.transition = ''; fil.dataset.sens = neuf || g > avant ? 'droite' : 'gauche' // le bout de devant part le premier : le fil s'étire puis se rassemble
    fil.style.opacity = 1; fil.style.left = `${g}px`; fil.style.right = `${d}px`; avant = g
  }
  const revenir = () => tendre(actuel)
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && tendre(a))
    a.addEventListener('focus', () => a.matches(':focus-visible') && tendre(a))
  })
  nav.addEventListener('pointerleave', revenir); nav.addEventListener('focusout', revenir); addEventListener('resize', revenir); document.fonts?.ready.then(revenir)

  return {
    // Appelée par main.js : le lien de la section affichée
    situer(ancre) {
      const a = [...nav.querySelectorAll('a')].find((x) => x.getAttribute('href') === ancre && x.offsetParent) || null
      if (a === actuel) return
      actuel?.removeAttribute('aria-current'); actuel = a; a?.setAttribute('aria-current', 'true'); if (!nav.matches(':hover')) revenir()
    },
  }
}
