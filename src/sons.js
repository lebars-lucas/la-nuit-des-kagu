// Lecteur de sons. Rien ne se charge ni ne se joue avant un clic de l'utilisateur,
// puis chaque fichier n'est téléchargé qu'au moment de servir.
import { sons as noms } from './contenu.js'
import fichiers from 'virtual:fichiers'

const chemin = (cle) => fichiers.find((f) => f.startsWith(`sons/${noms[cle]}`))
const CLE = 'kagu-son'
const etat = { actif: false, H: null, banque: new Map(), ambiance: null, voulu: null, voix: null }
const ecouteurs = new Set()

export const sonActif = () => etat.actif
export const existe = (cle) => !!chemin(cle)
export const auChangement = (f) => ecouteurs.add(f)
export const prefere = () => { try { return localStorage.getItem(CLE) === '1' } catch { return false } }

function piste(cle, options = {}) {
  const f = chemin(cle)
  if (!f || !etat.H) return null
  if (!etat.banque.has(cle)) etat.banque.set(cle, new etat.H.Howl({ src: ['./assets/' + f.split('/').map(encodeURIComponent).join('/')], ...options }))
  return etat.banque.get(cle)
}

export async function activer(oui) {
  if (oui && !etat.H) {
    etat.H = await import('howler')
    const { Howler } = etat.H
    Howler.volume(0.9)
    new etat.H.Howl({ src: ['data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=='] })
    // Filtre passe-bas sur la sortie : sert à étouffer le son pendant la fermeture
    if (Howler.ctx && Howler.masterGain) {
      etat.filtre = Howler.ctx.createBiquadFilter(); etat.filtre.type = 'lowpass'; etat.filtre.frequency.value = 20000
      Howler.masterGain.disconnect(); Howler.masterGain.connect(etat.filtre); etat.filtre.connect(Howler.ctx.destination)
      etat.mesure = Howler.ctx.createAnalyser(); etat.mesure.fftSize = 512; etat.filtre.connect(etat.mesure); etat.onde = new Uint8Array(512)
    }
  }
  etat.actif = oui
  etat.H?.Howler.mute(!oui)
  try { localStorage.setItem(CLE, oui ? '1' : '0') } catch {}
  ecouteurs.forEach((f) => f(oui))
  if (oui && etat.voulu) ambiance(etat.voulu)
}

export function jouer(cle, volume = 0.7) {
  if (!etat.actif) return null
  const p = piste(cle)
  if (!p) return null
  p.volume(volume); p.play()
  return p
}

// Une seule ambiance à la fois, en fondu enchaîné
export function ambiance(cle, volume = 0.32) {
  etat.voulu = cle
  if (!etat.actif || etat.ambiance === cle) return
  const avant = etat.ambiance && etat.banque.get(etat.ambiance)
  if (avant) { avant.fade(avant.volume(), 0, 1200); const a = etat.ambiance; setTimeout(() => etat.ambiance !== a && avant.stop(), 1300) }
  etat.ambiance = cle
  const p = cle && piste(cle, { loop: true, volume: 0 })
  if (p) { p.loop(true); if (!p.playing()) p.play(); p.fade(0, volume, 1600) }
}

// Voix : une seule à la fois, l'ambiance baisse pendant qu'elle parle
export function parler(cle, fin) {
  if (!etat.actif) return null
  etat.voix?.stop()
  const p = piste(cle)
  if (!p) return null
  const fond = etat.ambiance && etat.banque.get(etat.ambiance)
  if (fond) fond.fade(fond.volume(), 0.1, 400)
  p.volume(1); p.off('end'); p.off('stop')
  const clore = () => { const f = etat.ambiance && etat.banque.get(etat.ambiance); if (f) f.fade(f.volume(), 0.32, 900); if (etat.voix === p) etat.voix = null; p.off('end'); p.off('stop'); fin?.() }
  p.once('end', clore); p.once('stop', clore); p.play()
  etat.voix = p
  return p
}
// Volume à cet instant, de 0 à 1 : la lampe qui parle s'en sert pour vaciller
export function niveau() {
  if (!etat.mesure) return 0
  etat.mesure.getByteTimeDomainData(etat.onde); let s = 0
  for (const v of etat.onde) s += ((v - 128) / 128) ** 2
  return Math.min(1, Math.sqrt(s / etat.onde.length) * 5)
}
// Pendant le film, l'ambiance s'efface
export function baisser(oui) { const f = etat.ambiance && etat.banque.get(etat.ambiance); if (f) f.fade(f.volume(), oui ? 0 : 0.32, 600) }
export const taire = () => etat.voix?.stop()

export function etouffer(hz, duree = 2) {
  const f = etat.filtre, c = etat.H?.Howler.ctx
  if (!f || !c) return
  f.frequency.cancelScheduledValues(c.currentTime)
  f.frequency.setValueAtTime(Math.max(60, f.frequency.value), c.currentTime)
  f.frequency.exponentialRampToValueAtTime(hz, c.currentTime + duree)
}
