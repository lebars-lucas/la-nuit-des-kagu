// Règles de réservation, sans affichage (testées dans tests/reservation.test.js)
import { reglages as r, contenu } from './contenu.js'

const UN_JOUR = 864e5
const utc = (d) => new Date(d + 'T12:00:00Z')
const iso = (d) => d.toISOString().slice(0, 10)
const serie = (a, b) => { const o = []; for (let t = +utc(a); t <= +utc(b); t += UN_JOUR) o.push(iso(new Date(t))); return o }
const hasard = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296 }

export const estOuvert = (d) => d >= r.ouverture.du && d <= r.ouverture.au && !r.joursFermes.includes(utc(d).getUTCDay())
export const joursOuverts = () => serie(r.ouverture.du, r.ouverture.au).filter(estOuvert)

// Calendrier continu, du lundi avant l'avant-première au dimanche après la fin
export function grille() {
  const rang = (d) => (utc(d).getUTCDay() + 6) % 7
  const a = new Date(+utc(r.avantPremiere) - rang(r.avantPremiere) * UN_JOUR), b = new Date(+utc(r.ouverture.au) + (6 - rang(r.ouverture.au)) * UN_JOUR)
  return serie(iso(a), iso(b))
}

export function creneaux() {
  const [h, m] = r.premierDepart.split(':').map(Number)
  return Array.from({ length: r.departs }, (_, i) => { const t = h * 60 + m + i * r.intervalle; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` })
}

// Démo : occupation inventée mais stable. Le week-end se remplit plus vite.
const COMPLETS = ['2027-02-13', '2027-02-27']
export function libres(date, prises = []) {
  if (COMPLETS.includes(date)) return []
  const taux = utc(date).getUTCDay() === 6 ? 0.62 : 0.34
  return creneaux().filter((h) => hasard(date + h) > taux && !prises.some((p) => p.date === date && p.heure === h))
}
export const estComplet = (date, prises) => libres(date, prises).length === 0

export function verifier({ prenom = '', email = '', telephone = '' }) {
  const e = {}
  if (!prenom.trim()) e.prenom = 'Indiquez un prénom, on l’appellera à l’accueil.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = 'Il manque quelque chose. Exemple : prenom@exemple.fr'
  const t = telephone.replace(/[\s.\-()]/g, '')
  if (!/^(0\d{9}|\+\d{8,14}|00\d{8,14})$/.test(t)) e.telephone = 'Un numéro français compte 10 chiffres. Exemple : 06 12 34 56 78'
  return e
}

const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const nouveauCode = () => 'KAGU-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => LETTRES[n % 32]).join('')

const f = (o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o })
export const dateLongue = (d) => f({ weekday: 'long', day: 'numeric', month: 'long' }).format(utc(d))
export const numero = (d) => utc(d).getUTCDate()
export const mois = (d) => f({ month: 'long' }).format(utc(d))
export const heureFr = (h) => h.replace(':', ' h ')
export const nomNiveau = (id) => contenu.niveaux.find((n) => n.id === id)?.nom

export function ics(x) {
  const [h, m] = x.heure.split(':').map(Number), fin = h * 60 + m + r.dureeSurPlace, j = x.date.replaceAll('-', '')
  const hh = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}${String(t % 60).padStart(2, '0')}00`
  const echap = (s) => s.replace(/([,;\\])/g, '\\$1')
  const plier = (l) => { const o = []; let c = '', n = 0; for (const k of l) { const p = new TextEncoder().encode(k).length; if (n + p > 74) { o.push(c); c = ' '; n = 1 } c += k; n += p } return [...o, c].join('\r\n') }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kagu//La Nuit des Kagu//FR', 'BEGIN:VEVENT', `UID:${x.code}@nuit-des-kagu`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=Europe/Paris:${j}T${hh(h * 60 + m)}`, `DTEND;TZID=Europe/Paris:${j}T${hh(fin)}`, `SUMMARY:${echap('La Nuit des Kagu')}`,
    `DESCRIPTION:${echap(`Code ${x.code}. Niveau ${nomNiveau(x.niveau)}, ${x.joueurs} joueurs. ${r.dureeJeu} minutes de jeu, une heure sur place.`)}`, `LOCATION:${echap(r.lieu)}`, 'END:VEVENT', 'END:VCALENDAR'].map(plier).join('\r\n')
}
