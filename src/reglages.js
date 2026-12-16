// ─────────────────────────────────────────────────────────────
// COULEURS, DURÉES ET RÉGLAGES 3D. Les textes sont dans contenu.js.
// Les couleurs servent à la fois au CSS (variables --laque, --hinoki…) et à Three.js.
// ─────────────────────────────────────────────────────────────

export const couleurs = {
  // Les six couleurs de la charte (Couleurs.pdf), et rien d'autre
  encre: '#20231D', // fonds de nuit, textes sur fond clair
  laque: '#9E1519', // la couleur du premier écran. Le PDF affiche le code de l'Encre par erreur : teinte relevée sur l'aplat
  braise: '#E55F01', // petites touches seulement
  cedre: '#573420',
  lanterne: '#FFAE00', // boutons, tout ce qui est allumé
  hinoki: '#FAEAC3', // fonds clairs, textes sur fond foncé
  // Lumière des lampes en 3D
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
  // La partie escape game (src/sections/nuit/). Les durées sont en hauteurs d'écran défilées
  nuit: {
    // Titre de l'affiche : rayon en pixels, ou en part de la largeur d'écran si c'est plus grand
    projecteur: { rayon: 180, rayonEcran: 0.17, suivi: 9, echelle: 1.17, ecart: 9, tour: 2.2, repos: 0.26, lampe: 0.78, forceLampe: 1 },
    manifeste: { y: 64, repos: 0, debut: 'top 88%', fin: 'top 34%', scrub: 0.5 },
    // Une entrée par ligne. texte : xPercent de départ et d'arrivée ; bloc : position en largeurs d'écran
    croise: [
      { texte: [-18, 8], bloc: [0.95, 0.12], couleur: 'lanterne' },
      { texte: [34, -2], bloc: [-0.5, 0.5], couleur: 'braise' },
    ],
    scrubCroise: 0.8,
    // Les cinq pièces. debut et duree : en hauteurs d'écran défilées. cases : x, y, largeur, hauteur, en parts de la grille
    grille: {
      debut: 0.08, duree: 0.92, largeur: 0.62, ecart: 14, rayon: 26,
      repos: 0.3, survol: 0.85, reveil: 1.7, // portée de la lampe, en part de la diagonale de la tuile
      cases: [[0, 0, 0.44, 0.56], [0.72, 0, 0.28, 1], [0, 0.56, 0.38, 0.44], [0.44, 0, 0.28, 0.56], [0.38, 0.56, 0.34, 0.44]],
      casesMobile: [[0, 0, 1, 0.34], [0, 0.34, 0.5, 0.33], [0.5, 0.34, 0.5, 0.33], [0, 0.67, 0.5, 0.33], [0.5, 0.67, 0.5, 0.33]],
    },
  },
  // Dix ans : les moments de la section, en part de son défilement (0 à 1)
  dixAns: { annees: [0.02, 0.6], lanterne: [0.6, 0.86], dates: [0.12, 0.56, 0.8], portee: 0.17, lueur: 0.5 }, // portee : distance à laquelle la souris éclaire une lampe, en largeurs d'écran ; lueur : force de l'onde sans souris
  // Le rythme du défilement (aimants.js). Temps en millisecondes ; seuil : part du passage à partir de laquelle il se termine tout seul
  aimants: { tenue: 260, tenueMax: 900, pause: 150, repos: 130, seuil: 0.1, duree: 0.75 },
  // La fermeture du magasin, en secondes. eteint : entre deux pièces qui s'éteignent ; eveille : entre deux qui se réveillent
  fermeture: { arrivee: 1.1, premiere: 1.9, eteint: 0.36, noir: 0.55, eveille: 0.2, depart: 1.25 },
}

export const trois = {
  avance: 1.15, // montage de la lampe : plus grand = terminé plus tôt dans « Quatre idées, une lampe »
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
