// Règles du formulaire de contact, sans aucun affichage : faciles à relire et à tester.
// Un objet d'état décrit les réponses ; tout le reste (pourcentage, lettre, erreurs) s'en déduit.
import { contenu } from './contenu.js'

const c = contenu.contact, Q = c.questions, L = c.lettre
export const VIDE = { sujet: '', nom: '', format: 'email', email: '', telephone: '', moment: '', message: '' }

export const emailValide = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const telephoneValide = (v) => { const n = v.replace(/[\s.()-]/g, ''); return /^0[1-9]\d{8}$/.test(n) || /^\+\d{8,15}$/.test(n) }

// Avancement de chaque question, de 0 à 1
export function avancement(e) {
  const tel = e.format === 'telephone'
  return {
    sujet: e.sujet ? 1 : 0,
    nom: e.nom.trim().length >= 2 ? 1 : 0,
    reponse: tel ? (telephoneValide(e.telephone) ? 0.65 : 0) + (e.moment ? 0.35 : 0) : emailValide(e.email) ? 1 : 0,
    message: Math.min(1, e.message.trim().length / Q.message.minimum),
  }
}
// Remplissage de la lampe, de 0 à 100
export const remplissage = (e) => Math.round(Object.entries(avancement(e)).reduce((s, [k, v]) => s + Q[k].poids * v, 0))

// Ce qui manque, dans l'ordre du formulaire : { champ: message }
export function manques(e) {
  const m = {}, a = avancement(e)
  if (!a.sujet) m.sujet = Q.sujet.manque
  if (!a.nom) m.nom = Q.nom.manque
  if (e.format === 'telephone') { if (!telephoneValide(e.telephone)) m.telephone = Q.reponse.telephone.manque } else if (!a.reponse) m.email = Q.reponse.email.manque
  if (a.message < 1) m.message = Q.message.manque
  return m
}

// Les mots de la lettre ; une chaîne vide laisse un blanc à remplir
export function mots(e) {
  const tel = e.format === 'telephone'
  return {
    nom: e.nom.trim(), sujet: Q.sujet.options.find((o) => o.id === e.sujet)?.lettre || '', message: e.message.trim(),
    voie: tel ? L.telephone : L.email, reponse: (tel ? e.telephone : e.email).trim(), moment: tel && e.moment ? `, ${e.moment}` : '',
  }
}
export function lettre(e) {
  const m = mots(e)
  return `${L.bonjour}\n\n${L.nom} ${m.nom} ${L.sujet} ${m.sujet}.\n\n${m.message}\n\n${m.voie} ${m.reponse}${m.moment}.\n\n${L.fin}\n${m.nom}`
}
