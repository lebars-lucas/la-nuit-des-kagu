// ─────────────────────────────────────────────────────────────
// TOUT LE TEXTE DU SITE EST ICI. Textes provisoires, tirés du dossier final.
// Modifier ce fichier suffit : aucun autre fichier à toucher.
// ─────────────────────────────────────────────────────────────

export const reglages = {
  dureeJeu: 45, // minutes. Dossier final : 45 (le brief site disait ~30)
  dureeSurPlace: 60, // minutes
  prix: 'Gratuit', // ou par ex. '12 € par joueur'
  premierDepart: '14:00',
  departs: 16,
  intervalle: 15, // minutes
  ouverture: { du: '2027-02-13', au: '2027-03-13' },
  joursFermes: [0, 1], // 0 = dimanche, 1 = lundi. Mardi à samedi donne bien 21 après-midi
  avantPremiere: '2027-02-12',
  joueurs: { min: 3, max: 6 },
  agesEnfants: { min: 7, max: 14 },
  lieu: 'Kagu, accueil au rez-de-chaussée',
}

export const contenu = {
  meta: {
    titre: 'Kagu fête ses 10 ans : La Nuit des Kagu',
    description: 'Showroom de design japonais le jour, escape game en famille après la fermeture. Du 13 février au 13 mars 2027, de 3 à 6 joueurs, dès 7 ans.',
  },

  // RÉFÉRENCEMENT. Titre et description : « meta » juste au-dessus (60 et 155 signes au plus).
  // L'adresse du site est donnée par Netlify à la mise en ligne. Avec un nom de domaine à toi, écris-le ici : 'https://…'
  seo: {
    adresse: '',
    nom: 'Kagu',
    activite: 'Showroom de design japonais : meubles, lampes et arts de la table en hinoki, bambou et washi.',
    image: 'partage.jpg', // dans public/assets, 1200 × 630 : l'image affichée quand on partage le lien
    imageTexte: 'Une lanterne japonaise allumée entre les mots La Nuit des Kagu',
    adressePostale: '', // ex. '12 rue des Arts, 59000 Lille'. Utile pour apparaître dans Google Maps et les événements
    evenement: 'La Nuit des Kagu',
    evenementTexte: 'Escape game gratuit en famille dans un vrai magasin de meubles, de 3 à 6 joueurs, dès 7 ans.',
  },

  acte1: {
    hero: {
      titre: ['Des meubles', 'faits pour durer'], // deux lignes, pas plus
      texte: 'Kagu est un showroom de design japonais. Peu d’objets, bien faits, en hinoki, en bambou, en washi.',
      descendre: 'Découvrir nos idées',
    },
    // Titre fixe à gauche, blocs qui défilent à droite. Un bloc = un nom, une phrase forte, un texte court.
    // La lampe se construit toute seule au fil des blocs : elle est prévue pour 4 blocs.
    idees: {
      titre: 'Quatre idées, une lampe',
      liste: [
        { nom: 'Minimalisme', phrase: 'Le vide compte autant que les objets.', texte: 'On l’appelle « ma » : l’espace laissé autour d’un meuble pour qu’il respire, et nous avec. Une table basse, deux coussins, une lampe au sol. Chez Kagu, une pièce est finie quand il n’y a plus rien à enlever.' },
        { nom: 'Fonctionnalité', phrase: 'Une forme répond à un geste.', texte: 'S’asseoir, ranger, servir le thé, dérouler le lit. Un tiroir s’ouvre d’une main, un plateau se porte sans pencher, une assise basse donne envie de rester. Quand l’usage est juste, la ligne l’est souvent aussi.' },
        { nom: 'Durabilité', phrase: 'Rien n’est vissé, rien n’est collé.', texte: 'Montants, traverses, panneaux : chaque pièce de cette lampe tient par l’emboîtement, comme le font les charpentiers japonais depuis des siècles. Si l’une s’abîme, on la fait coulisser, on la remplace, et l’objet repart pour une génération.' },
        { nom: 'Lumière', phrase: 'Il reste à l’allumer.', texte: 'Le washi n’éteint pas la lumière, il la calme : elle passe entre les fibres et se pose sur le bois sans l’éblouir. Depuis l’ouverture, une vieille lampe de papier veille ainsi sur le magasin. Certains soirs, on jurerait qu’elle nous suit des yeux.' },
      ],
    },
    materiaux: {
      titre: ['Cinq', 'matières'],
      liste: [
        { id: 'hinoki', kanji: '檜', nom: 'Hinoki', texte: 'Le cyprès du Japon. Il sent bon et il dure longtemps.', fond: 'laque', surMatiere: 'encre', toucher: 'Satiné, presque tiède', usage: 'Structures, tiroirs, bancs' },
        { id: 'bambou', kanji: '竹', nom: 'Bambou', texte: 'Fendu en lames, puis tressé. Léger, et assez solide pour tout porter.', fond: 'cedre', surMatiere: 'encre', toucher: 'Lisse et nerveux', usage: 'Paniers, stores, paravents' },
        { id: 'washi', kanji: '和紙', nom: 'Washi', texte: 'Un papier à longues fibres. Devant une lampe, il adoucit la lumière.', fond: 'encre', surMatiere: 'encre', toucher: 'Sec, un peu pelucheux', usage: 'Lampes, cloisons, écrans' },
        { id: 'urushi', kanji: '漆', nom: 'Urushi', texte: 'Une laque tirée de la sève d’un arbre. Elle protège le bois et recolle les bols.', fond: 'lanterne', surMatiere: 'hinoki', toucher: 'Comme de l’eau immobile', usage: 'Bols, plateaux, finitions' },
        { id: 'ceramique', kanji: '陶器', nom: 'Céramique', texte: 'De la terre tournée, puis cuite. L’émail s’arrête où le potier a tenu la pièce.', fond: 'hinoki', surMatiere: 'hinoki', toucher: 'Froid, à peine granuleux', usage: 'Tasses, assiettes, théières' },
      ],
    },
    collection: {
      titre: 'La collection',
      texte: 'Un étage, cinq pièces.',
      // L'ordre doit rester le même que dans src/trois/maquette.js
      liste: [
        { id: 'salon', nom: 'Le salon', texte: 'Table basse, poufs tressés et grande lampe en papier.' },
        { id: 'coussins', nom: 'Les coussins', texte: 'Coton, lin, soie : à choisir du bout des doigts.' },
        { id: 'chambre', nom: 'La chambre', texte: 'Un lit bas, des tatamis, une lumière douce.' },
        { id: 'bureau', nom: 'Le bureau', texte: 'Du bois sombre et des tiroirs qui gardent leurs secrets.' },
        { id: 'table', nom: 'Les arts de la table', texte: 'Bols, assiettes et théières, tous un peu différents.' },
      ],
    },
    dixAns: {
      titre: 'Dix ans, et une nuit de plus',
      liste: [
        { date: '2017', texte: 'Kagu ouvre. En vitrine, une lampe en papier. Juste à côté, un bol.' },
        { date: 'Depuis', texte: 'Les modèles changent. La vieille lampe, elle, est toujours là.' },
        { date: '12 février 2027', texte: 'La soirée des 10 ans, sur invitation.' },
        { date: 'Dès le lendemain', texte: 'On laisse les clients rester au deuxième étage. Les meubles aussi ont quelque chose à fêter.' },
      ],
      bouton: 'Réserver mon après-midi',
    },
  },

  fermeture: { avant: '18:59', apres: '19:00', texte: 'Le magasin ferme.', reveil: 'Les meubles se réveillent.', vrai: 'Dans le jeu, la nuit tombe. En vrai, on joue l’après-midi.', passer: 'Passer' },

  acte2: {
    hero: {
      titre: 'La nuit des Kagu',
      signature: '10 ans. Ce soir, les meubles se réveillent.',
      texte: 'Un escape game gratuit en famille dans un vrai magasin de meubles.',
    },
    histoire: {
      titre: ['La lampe a quelque chose', 'à vous dire'], // de part et d'autre de la lampe
      // Une phrase par écran. [mot] le met en couleur
      lignes: [
        'Au Japon, on raconte qu’un objet fait avec soin finit par avoir une âme. On l’appelle [tsukumogami].',
        'Kagu a dix ans. Au deuxième étage, le canapé s’étire et le coussin ouvre un œil.',
        'Mais on leur a jeté un [sort]. Avant la fin de la soirée, ils se rendormiront pour toujours.',
        'Vous êtes leurs apprentis [artisans]. Prenez la lampe, montez vite, et [réveillez-les].',
      ],
      // Les images entre les phrases, toujours entières. taille : largeur et hauteur du fichier ; cote : 'gauche' ou 'droite' ; detoure : objet sans fond
      images: [
        { image: 'fixe/lampe.webp', taille: [430, 760], cote: 'droite', detoure: true },
        { image: 'pieces/living-room-960.jpg', taille: [960, 540], cote: 'gauche' },
        { image: 'fixe/sosie.webp', taille: [408, 760], cote: 'droite', detoure: true },
      ],
    },
    // Le film sur l'histoire des lampes. Fichiers à déposer dans public/assets/film/ : voir docs/guide.md
    film: {
      titre: 'L’histoire des lampes',
      description: 'Un film d’animation sur l’histoire des lampes de Kagu.', // lu par les moteurs de recherche
      bouton: 'Regarder le film',
      date: '2026-12-16', // date de mise en ligne du film
      attente: 'Emplacement du film. Visible seulement en local, tant que le fichier n’est pas déposé.',
    },
    pieces: {
      titre: ['Cinq pièces', 'endormies'],
      consigne: 'Une lampe s’allume, la pièce apparaît. À vous de réveiller ce qui y dort.',
      compte: 'Pièces réveillées',
      // lampe : [x, y], la place de la lampe dans la photo (0 à 1). C'est elle qui éclaire la pièce
      liste: [
        { id: 'living-room', lampe: [0.314, 0.546], objet: 'canape', nom: 'Living room', sens: 'La vue', texte: 'Derrière l’écran de papier, les ombres dessinent quelque chose.', bouton: 'Réveiller le canapé', reveil: 'Le canapé est réveillé. Il a vu passer une ombre.' },
        { id: 'pillow', lampe: [0.602, 0.715], objet: 'coussin', nom: 'Pillow', sens: 'Le toucher', texte: 'Fermez les yeux et tendez la main. Coton, lin ou soie ?', bouton: 'Réveiller le coussin', reveil: 'Le coussin est réveillé. Il aime bien les cloches.' },
        { id: 'bedroom', lampe: [0.781, 0.735], objet: 'futon', nom: 'Bedroom', sens: 'L’odorat', texte: 'Quatre morceaux de bois. Un seul est du hinoki : suivez votre nez.', bouton: 'Réveiller le lit', reveil: 'Le lit est réveillé. Il aurait bien dormi encore un peu.' },
        { id: 'workspace', lampe: [0.567, 0.51], objet: 'bureau', nom: 'Work space', sens: 'La déduction', texte: 'Un tiroir sonne creux. Quelqu’un ici n’est pas ce qu’il prétend.', bouton: 'Réveiller le bureau', reveil: 'Le bureau est réveillé. Il ne dira rien sans preuve.' },
        { id: 'tableware', lampe: [0.537, 0.64], objet: 'bol', nom: 'Tableware', sens: 'Le geste', texte: 'Un bol est en morceaux. Rien n’est perdu.', bouton: 'Réveiller le bol', reveil: 'Le bol est réveillé. Il se sent encore un peu fêlé.' },
      ],
    },
    sosie: {
      titre: 'Il y en a une de trop',
      texte: 'Deux lampes, la même forme. Mais l’une des deux sent la colle et sonne creux.',
      bouton: 'Toquer sur celle de droite',
      consigne: 'Touchez une phrase pour l’entendre. Dans le jeu, il faudra choisir qui croire.',
      // Les extraits à écouter. son : voir « sons » en bas du fichier. lu : « seconde mots | seconde mots »
      voix: {
        ancien: { nom: 'L’Ancien', extraits: [
          { titre: 'Il vous appelle', duree: '14 s', son: 'voixAncien', lu: '0 Psst ! | 0.6 Oui, vous ! | 1.7 Ne regardez pas | 2.6 la caisse. | 3.3 Les meubles dorment. | 4.8 Et ce soir, | 5.8 c’est notre anniversaire. | 7.4 Montez vite !' },
          { titre: 'Il vous accueille', duree: '11 s', son: 'voixAccueil', lu: '0 Bienvenue chez moi. | 1.2 Enfin, | 2.1 chez nous. | 3.2 Regardez bien. | 4.5 Tout ici | 5 a été fait | 5.6 avec soin. | 6.7 Cherchez ce qui | 7.5 peut porter | 8.1 ce qui est brisé.' },
          { titre: 'En anglais', duree: '9 s', son: 'voixAnglais', langue: 'en', lu: '0 Welcome to my home. | 1.4 Well, | 2.2 our home. | 2.9 Look closely: | 4 everything here | 4.7 was made with care. | 6.1 Find what can carry | 7.4 what is broken.' },
        ] },
        sosie: { nom: 'Le Sosie', extraits: [
          { titre: 'Il se moque', duree: '6 s', son: 'voixSosie', lu: '0 Réveiller un coussin ? | 2 Quelle perte | 2.5 de temps ! | 3.1 Rentrez chez vous !' },
          { titre: 'Il insiste', duree: '7 s', son: 'voixSosie2', lu: '0.5 Vous perdez | 1.5 votre temps. | 2.2 Les originaux | 3.2 sont démodés.' },
        ] },
      },
      apres: 'Du plastique. Gardez-la à l’œil.',
    },
    kintsugi: {
      titre: 'Ce qui se casse se répare',
      texte: 'Le kintsugi recolle la céramique avec de la laque urushi et de la poudre d’or. La fissure reste visible, et le bol reprend sa place à table.',
    },
    infos: {
      titre: 'Avant de venir',
      // Les mots entre [ ] ressortent
      quand: {
        titre: 'Quand jouer ?',
        liste: [
          'Du [13 février au 13 mars 2027], l’après-midi, [de 14 h à 18 h]',
          'Un départ [toutes les 15 minutes], 3 à 6 joueurs par équipe',
          '[45 minutes de jeu], environ 1 h sur place avec l’accueil et le cadeau',
          'Avant-première le [12 février 2027] lors de la soirée des 10 ans de Kagu (sur invitation)',
        ],
      },
      liste: [
        { nom: 'Dates', grand: '13 février au 13 mars', texte: 'En 2027, du mardi au samedi. Un départ toutes les 15 minutes, de 14 h à 17 h 45.' },
        { nom: 'Durée', grand: `${reglages.dureeJeu} minutes`, texte: 'C’est le temps de jeu. Prévoyez une heure sur place.' },
        { nom: 'Équipe', grand: '3 à 6 joueurs', texte: 'Une seule équipe par départ. Les enfants jouent dès 7 ans, avec un adulte.' },
        { nom: 'Lieu', grand: 'Deuxième étage', texte: 'Accueil au rez-de-chaussée, jeu au deuxième étage. Le parcours évite les marches et l’étage a un ascenseur.' },
        { nom: 'Cadeau', grand: 'Un carnet de tampons', texte: 'Chaque équipe repart avec le sien, et un bon de réduction valable un mois : 20 % si vous réussissez, 10 % si la nuit a été plus forte que vous.' },
        { nom: 'Tarif', grand: reglages.prix, texte: reglages.prix === 'Gratuit' ? 'Pour les adultes comme pour les enfants, sur réservation.' : 'Par joueur, adulte ou enfant.' },
      ],
      niveauxTitre: 'Choisissez votre niveau',
      aides: 'Si vous bloquez, la lampe donne des coups de pouce. Leur nombre dépend du niveau.',
    },
    reservation: {
      titre: 'La lampe vous garde une place',
      texte: 'Cinq questions, pas de compte à créer.',
    },
  },

  niveaux: [
    { id: 'famille', nom: 'Famille', aides: 6, public: 'Adultes avec enfants de 7 à 14 ans', texte: 'Des énigmes adaptées aux enfants. Le chrono est là pour le décor.' },
    { id: 'classique', nom: 'Classique', aides: 3, public: 'Adultes', texte: `${reglages.dureeJeu} minutes au chrono, et la lampe vous aide si vous bloquez.` },
    { id: 'expert', nom: 'Expert', aides: 2, public: 'Joueurs aguerris', texte: 'Les mêmes énigmes, presque sans aide. Un tampon d’honneur à la clé.' },
  ],

  resa: {
    bouton: 'Réserver',
    mention: 'Du 13 février au 13 mars, l’après-midi', // à côté des boutons « Réserver »
    dejaReserve: 'Votre soirée est réservée',
    demo: 'Démonstration : rien n’est envoyé, tout reste dans ce navigateur.',
  },

  // Tiroir « Être tenu au courant » et formulaire du bas de page
  nouvelles: {
    bouton: 'Être tenu au courant',
    titre: 'La lampe vous préviendra',
    texte: 'Ouverture des réservations, départs qui se libèrent : deux ou trois messages, pas plus.',
    champ: 'Votre e-mail',
    exemple: 'prenom@exemple.fr',
    envoyer: 'Envoyer',
    fermer: 'Fermer',
    note: 'Démonstration : rien n’est envoyé. Votre adresse reste dans ce navigateur et se retire d’un clic.',
    erreur: 'Il manque quelque chose : vérifiez l’adresse, par exemple prenom@exemple.fr.',
    merci: 'C’est noté',
    merciTexte: 'La lampe garde votre adresse :',
    retirer: 'Retirer mon adresse',
  },

  // Page contact. « poids » : part de chaque question dans le remplissage de la lampe (total 100)
  contact: {
    titrePage: 'Nous écrire, Kagu',
    description: 'Une question sur un meuble, une visite, un groupe : écrivez au showroom Kagu.',
    titre: 'Écrivez-nous',
    texte: 'Quatre questions. À chaque réponse, une pièce de la lampe trouve sa place.',
    questions: {
      sujet: { poids: 25, titre: 'De quoi s’agit-il ?', manque: 'Choisissez un sujet.', options: [
        { id: 'meuble', nom: 'Un meuble', lettre: 'au sujet d’un meuble' },
        { id: 'visite', nom: 'Une visite', lettre: 'pour organiser une visite du showroom' },
        { id: 'groupe', nom: 'Un groupe', lettre: 'pour venir en groupe à la Nuit des Kagu' },
        { id: 'presse', nom: 'La presse', lettre: 'pour un article' },
        { id: 'autre', nom: 'Autre chose', lettre: 'pour une tout autre raison' },
      ] },
      nom: { poids: 20, titre: 'Comment vous appelez-vous ?', champ: 'Prénom et nom', exemple: 'Camille Morel', manque: 'Il nous faut un nom pour vous répondre.' },
      reponse: { poids: 30, titre: 'Comment préférez-vous qu’on réponde ?',
        email: { nom: 'Par e-mail', champ: 'Votre e-mail', exemple: 'camille@exemple.fr', manque: 'Vérifiez l’adresse, par exemple camille@exemple.fr.' },
        telephone: { nom: 'Par téléphone', champ: 'Votre numéro', exemple: '06 12 34 56 78', manque: 'Vérifiez le numéro : dix chiffres, ou un numéro commençant par +.' },
        moments: ['le matin', 'l’après-midi', 'peu importe quand'], momentTitre: 'À quel moment ?' },
      message: { poids: 25, titre: 'Racontez-nous', champ: 'Votre message', exemple: 'La table basse du salon existe-t-elle en plus long ?', minimum: 30, manque: 'Ajoutez quelques mots, une phrase suffit.' },
    },
    lettre: { bonjour: 'Bonjour Kagu,', nom: 'Je m’appelle', trouNom: 'votre nom', sujet: 'et je vous écris', trouSujet: 'votre sujet', trouMessage: 'Votre message s’écrit ici.', email: 'Vous pouvez me répondre à', telephone: 'Vous pouvez m’appeler au', trouReponse: 'votre contact', fin: 'À bientôt,' },
    envoyer: 'Terminer la lettre',
    note: 'Démonstration : la lettre n’est pas envoyée. Elle reste dans cet onglet et s’efface quand vous le fermez.',
    complet: 'La lampe est allumée',
    completTexte: 'Votre lettre est prête. Ce site est une démonstration, alors rien n’est parti : vous pouvez la copier et l’envoyer vous-même.',
    copier: 'Copier la lettre', copie: 'Lettre copiée', corriger: 'Modifier', recommencer: 'Tout effacer',
    rempli: 'de la lampe', // lu après le pourcentage
  },

  // Page 404
  perdu: {
    titrePage: 'Page introuvable, Kagu',
    phrase: 'Cette pièce n’est pas sur le plan',
    allumer: 'Allumer la lanterne',
    eteindre: 'Éteindre la lanterne',
    retour: 'Retour à l’accueil',
  },

  pied: { texte: 'Kagu, 10 ans de design japonais.', agence: 'La Nuit des Kagu est un projet d’Argos Studio.' },
}

// Sons : nom court → début du nom de fichier dans public/assets/sons/
// Un fichier absent est simplement ignoré. Déposer « V01….mp3 » l’active tout seul.
export const sons = {
  jingle: 'M01', theme: 'M04',
  ambianceMagasin: 'A01', 'living-room': 'A02', pillow: 'A03', bedroom: 'A04', workspace: 'A05', tableware: 'A06',
  murmure: 'S01', washi: 'S02', boite: 'S03', eclat: 'S04', cloche: 'S06', coussin: 'S07', grincement: 'S08', tiroir: 'S09', coffre: 'S10', aimant: 'S11', lignesOr: 'S12', fanfare: 'S13', plastique: 'S15',
  survol: 'UI01', valide: 'UI03', erreur: 'UI04',
  voixAncien: 'V01', voixAccueil: 'V03', voixSosie: 'V08', voixSosie2: 'V16', voixAnglais: 'EN02',
}
