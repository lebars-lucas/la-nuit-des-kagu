// Comportement commun aux matières et à la collection : une liste où un seul élément est choisi,
// au survol, au clic, au clavier ou au doigt. Le défilement n'y est pour rien.
export function liste(boutons, choisir) {
  let attente
  boutons.forEach((b, i) => {
    // un survol bref ne suffit pas : on ne change pas d'avis en traversant la liste
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(attente); attente = setTimeout(() => choisir(i), 90) } })
    b.addEventListener('pointerleave', () => clearTimeout(attente))
    b.addEventListener('click', () => { clearTimeout(attente); choisir(i) })
    b.addEventListener('keydown', (e) => {
      const pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!pas) return
      e.preventDefault(); const k = (i + pas + boutons.length) % boutons.length; boutons[k].focus(); choisir(k)
    })
  })
}

// Glisser du doigt vers la gauche ou la droite
export function glisser(zone, suivant) {
  let x = 0, y = 0
  zone.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY }, { passive: true })
  zone.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) suivant(dx < 0 ? 1 : -1) }, { passive: true })
}
