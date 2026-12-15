// ─────────────────────────────────────────────────────────────
// COULEURS, DURÉES ET RÉGLAGES 3D. Les textes sont dans contenu.js.
// Les couleurs servent à la fois au CSS (variables --affiche, --washi…) et à Three.js.
// ─────────────────────────────────────────────────────────────

export const couleurs = {
  // Charte Figma « Identité Kagu »
  washi: '#F4F1EA', // papier, textes sur fond foncé
  sable: '#D9C3A0', // bois clair
  indigo: '#183A4F', // la nuit du flyer
  encre: '#101010', // textes sur fond clair
  brun: '#573420', // teck
  or: '#B8903A', // kintsugi, lucioles
  // Affiches et cartes de niveau
  affiche: '#A11519', // le rouge de l'affiche : premier écran, nuit, accents
  papier: '#E4D2B5', // le papier sable de l'affiche à la lanterne
  rouge: '#7A1014', // niveau Classique
  jaune: '#F0A700', // boutons, niveau Famille
  expert: '#20231D', // niveau Expert
  sauge: '#9BA58D',
  creme: '#FFF1C9',
  // Lumière des lampes en 3D, hors charte
  lueur: '#F2A541',
}

export const anim = {
  // Titres : chaque ligne monte derrière un cache
  titre: { duree: 1.25, decalage: 0.09, courbe: 'expo.out' },
  // Arrivée sur la page
  arrivee: { delai: 0.15, duree: 1.5, courbe: 'expo.out' },
  // Premier écran : vitesse de montée de chaque élément au défilement (1 = une hauteur d'écran)
  parallaxe: { ligne1: 0.42, ligne2: 0.3, texte: 0.18, bouton: 0.06 },
  // Défilement fluide : plus petit = plus doux
  defilement: 0.1,
  // Tiroir « Être tenu au courant »
  tiroir: {
    glisse: 1.05, // secondes pour entrer
    courbe: 'power3.inOut',
    contenu: 0.9, // durée d'apparition de chaque élément
    decalage: 0.075, // écart entre deux éléments
    courbeContenu: 'expo.out',
    fermeture: 1.35, // vitesse de la fermeture (1 = même vitesse que l'ouverture)
    voile: 0.62, // opacité du voile
  },
}

export const trois = {
  lissage: 9, // suivi du défilement (lerp) : plus grand = plus direct
  flottaison: 0.11, // amplitude du flottement des pièces
  souris: 0.16, // parallaxe des pièces de bois. La lanterne, elle, ignore la souris
  lueur: 14, // intensité de la lumière ambre quand la lampe s'allume
  battement: 0.06, // variation lente de cette lumière
  tiroirDecalage: 1.5, // recul de la scène vers la gauche quand le tiroir s'ouvre
  tiroirOmbre: 0.45, // part de lumière retirée quand le tiroir est ouvert
}

// Page 404
export const perdu = {
  rayon: 0.42, // portée de la lumière, en part du plus grand côté de l'écran
  suivi: 4.5, // suivi de la souris : plus petit = plus lent et plus doux
  eveil: 1.5, // distance à laquelle la lanterne s'éveille, en largeurs de lanterne
}
