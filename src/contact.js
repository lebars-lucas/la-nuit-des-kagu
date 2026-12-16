// Page contact. Un seul sens de lecture : saisie → état → affichage.
//   saisir()  range la réponse dans l'état
//   afficher() en déduit la lettre, le pourcentage et la lumière (règles dans contact-etat.js)
//   la lampe 3D (trois/scene-contact.js) suit le pourcentage avec un amorti
import gsap from 'gsap'
import { contenu } from './contenu.js'
import { anim } from './reglages.js'
import { carte, charger, leger } from './machine.js'
import { brancherEntete } from './entete.js'
import { VIDE, avancement, remplissage, manques, mots, lettre } from './contact-etat.js'

brancherEntete()
let dernier = 0; const entete = document.querySelector('.entete')
addEventListener('scroll', () => { const y = scrollY; entete.classList.toggle('pose', y > 100); if (Math.abs(y - dernier) < 8) return; entete.classList.toggle('cache', y > dernier && y > 200); dernier = y }, { passive: true })
const c = contenu.contact, CLE = 'kagu-lettre'
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)]
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches, etroit = matchMedia('(max-width: 900px)')
const form = $('#formulaire'), fini = $('.fini'), panneau = $('.apercu'), chiffre = $('.niveau b'), statut = $('.lecture'), feuille = $('.lettre'), message = $('#c-message')

const lire = () => { try { return { ...VIDE, ...JSON.parse(sessionStorage.getItem(CLE)) } } catch { return { ...VIDE } } }
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(etat)) } catch { /* navigation privée */ } }
let etat = lire(), lampe = null, tente = false
const jauge = { v: 0 }

// ── Affichage
function afficher(direct) {
  const a = avancement(etat), n = remplissage(etat), m = mots(etat)
  for (const el of $$('[data-mot]')) {
    const k = el.dataset.mot, v = m[k], avant = el.dataset.v ?? ''
    if (v === avant && el.textContent) continue
    el.dataset.v = v; el.textContent = v || el.dataset.vide || ''
    if (el.classList.contains('mot')) {
      el.classList.toggle('plein', !!v)
      // un mot qui arrive reçoit un coup de surligneur hinoki
      if (v && !avant && !direct && !reduit) gsap.fromTo(el, { '--trace': 0 }, { '--trace': 1, duration: 0.8, ease: 'expo.out' })
    }
  }
  $$('[data-q]').forEach((f) => f.style.setProperty('--fait', a[f.dataset.q].toFixed(3)))
  document.documentElement.style.setProperty('--n', (n / 100).toFixed(3)); document.documentElement.classList.toggle('complet', n === 100)
  if (n !== afficher.n) {
    afficher.n = n
    gsap.to(jauge, { v: n, duration: direct || reduit ? 0 : 1.1, ease: 'power3.out', overwrite: true, onUpdate: () => (chiffre.textContent = Math.round(jauge.v)) })
    if (lampe) lampe.but = n / 100
    clearTimeout(afficher.t); afficher.t = setTimeout(() => (statut.textContent = `${n} % ${c.rempli}`), 900)
  }
  $$('.volet').forEach((v) => (v.hidden = v.dataset.volet !== etat.format))
  if (tente) erreurs()
}
function erreurs() {
  const m = manques(etat)
  for (const k of ['sujet', 'nom', 'email', 'telephone', 'message']) {
    $(`#e-${k}`).textContent = m[k] || ''
    const i = $(`#c-${k}`); if (i) m[k] ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')
  }
  return m
}
const grandir = () => { message.style.height = 'auto'; message.style.height = `${message.scrollHeight}px` }
const remettre = () => { for (const [k, v] of Object.entries(etat)) { const e = form.elements[k]; if (e) e.value = v } grandir() }

// ── Saisie
form.addEventListener('input', (e) => { etat[e.target.name] = e.target.value; if (e.target === message) grandir(); garder(); afficher() })
form.addEventListener('submit', (e) => {
  e.preventDefault(); tente = true
  const m = erreurs(), k = Object.keys(m)[0]
  if (k) { const i = k === 'sujet' ? form.elements.sujet[0] : $(`#c-${k}`); i.focus({ preventScroll: true }); return i.closest('fieldset').scrollIntoView({ block: 'center', behavior: reduit ? 'auto' : 'smooth' }) }
  basculer(true)
})
function basculer(oui) {
  const va = oui ? fini : form, part = oui ? form : fini
  const fin = () => { part.hidden = true; va.hidden = false; scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' }); (oui ? fini : form.elements.sujet[0]).focus({ preventScroll: true }); if (!reduit) gsap.fromTo(va.children, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: 'expo.out', clearProps: 'all' }) }
  if (reduit) fin(); else gsap.to(part, { opacity: 0, y: -18, duration: 0.35, ease: 'power2.in', onComplete: () => { gsap.set(part, { clearProps: 'all' }); fin() } })
}
$('[data-corriger]').onclick = () => basculer(false)
$('[data-effacer]').onclick = () => { etat = { ...VIDE }; tente = false; form.reset(); garder(); remettre(); $$('.erreur').forEach((x) => (x.textContent = '')); afficher(); basculer(false) }
$('[data-copier]').onclick = async (e) => {
  const texte = lettre(etat), b = e.currentTarget
  try { await navigator.clipboard.writeText(texte) } catch { const z = Object.assign(document.createElement('textarea'), { value: texte }); document.body.append(z); z.select(); document.execCommand('copy'); z.remove(); b.focus() }
  b.textContent = c.copie; setTimeout(() => (b.textContent = c.copier), 2200)
}

// ── Sur téléphone, la lettre quitte le panneau et se place sous le formulaire
const ranger = () => (etroit.matches ? $('.ancre-lettre') : panneau).append(feuille)
etroit.addEventListener('change', ranger); ranger()

form.elements.format.value = etat.format; remettre(); afficher(true)
if (!reduit) gsap.timeline({ defaults: { duration: anim.arrivee.duree, ease: anim.arrivee.courbe } })
  .from('h1 > span > span', { yPercent: 112 }, 0.1).from('.ouverture p', { y: 24, opacity: 0 }, 0.35).from('fieldset, .envoi', { y: 44, opacity: 0, stagger: 0.08, clearProps: 'all' }, 0.4).from('.lettre > p', { y: 22, opacity: 0, stagger: 0.09, clearProps: 'all' }, 0.6)

// ── La lampe arrive après le texte ; sans WebGL, une image s'éclaire à la place
const image = () => document.documentElement.classList.add('sans-3d')
if (!carte() || new URLSearchParams(location.search).has('sans3d')) image()
else charger(() => import('./trois/scene-contact.js').then(({ SceneContact }) => { lampe = new SceneContact($('#lampe'), { reduit, leger }); lampe.but = remplissage(etat) / 100; if (reduit) lampe.n = lampe.but; if (import.meta.env.DEV) window.lampe3d = lampe }).catch((e) => { console.warn('3D indisponible', e); image() }))
