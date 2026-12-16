// LE FILM : l'histoire des lampes. Tout est prêt, il suffit de déposer les fichiers dans public/assets/film/ (voir docs/guide.md).
//   L'écran part petit et gagne toute la largeur au défilement. Rien n'est téléchargé avant qu'on lance le film.
//   Hors de l'écran il se met en pause, et l'ambiance sonore se tait pendant la lecture.
import gsap from 'gsap'

export function creerFilm({ reduit, silence }) {
  const sec = document.querySelector('.film'); if (!sec) return
  const ecran = sec.querySelector('.film-ecran'), video = sec.querySelector('video'), bouton = sec.querySelector('.film-lire')
  if (!reduit) {
    const st = { trigger: sec, start: 'top 75%', end: 'top top', scrub: true, invalidateOnRefresh: true }
    gsap.fromTo(ecran, { scale: 0.42, borderRadius: '4rem' }, { scale: 1, borderRadius: '1.4rem', ease: 'none', scrollTrigger: st })
    gsap.fromTo('.film-titre', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { ...st, start: 'top 45%', end: 'top 8%' } })
  }
  if (!video) return // pas encore de film : l'emplacement reste vide
  const lire = () => {
    if (!video.querySelector('source[src]')) { video.querySelectorAll('source').forEach((s) => (s.src = s.dataset.src)); video.load() }
    video.controls = true; sec.classList.add('lecture'); video.play().catch(() => sec.classList.remove('lecture')); video.focus({ preventScroll: true })
  }
  // L'affiche n'est téléchargée qu'à l'approche de la section
  const pres = new IntersectionObserver((e) => { if (!e.at(-1).isIntersecting) return; pres.disconnect(); if (video.dataset.affiche) video.poster = video.dataset.affiche }, { rootMargin: '150% 0px' }); pres.observe(sec)
  bouton.addEventListener('click', lire)
  video.addEventListener('play', () => silence(true)); video.addEventListener('pause', () => silence(false))
  video.addEventListener('ended', () => { video.controls = false; sec.classList.remove('lecture'); video.load() }) // fin du film : l'affiche et le bouton reviennent
  new IntersectionObserver((e) => { if (!e.at(-1).isIntersecting) video.pause() }, { threshold: 0.2 }).observe(ecran)
}
