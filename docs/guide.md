# Guide : modifier le site

Comment changer un texte, un son ou une image, et où trouver chaque partie du code. Présentation du projet : [README](../README.md).

## Ajouter tes éléments (sans toucher au code)

| Élément | Où le déposer | Ce qui se passe |
| --- | --- | --- |
| Voix à écouter | `public/assets/sons/`, le nom commence par son code (`V01…`, `V16…`) | Chaque extrait est une ligne dans `src/contenu.js` (`acte2.sosie.voix`) : titre, durée, son, et `lu`, le texte avec la seconde où chaque groupe de mots est dit. Le code du fichier se déclare tout en bas, dans `sons`. Sans fichier, le bouton n'apparaît pas |
| Lanterne Blender | Déjà en place. Pour une nouvelle version : `node outils/lanterne.mjs "<chemin du .glb>"` | Le script sépare les pièces, allège les textures et remplace `public/assets/modeles/ancien.glb`. Tout le site suit, sauf les images fixes de `public/assets/fixe/` (page 404, vieux téléphones) |
| Photos de la collection | `public/assets/collection/` : `salon`, `coussins`, `chambre`, `bureau`, `table` (.jpg, .webp ou .png) | La photo s'affiche à côté de la maquette quand la famille est active |
| Photos des pièces | `public/assets/pieces/` | Relancer `node outils/images.mjs "<dossier SAÉ>"` pour les tailles web |
| Film sur l'histoire des lampes | `public/assets/film/`, voir juste en dessous | La vidéo et son bouton « Regarder le film ». Sans fichier, la section n'apparaît qu'en local |
| Musique de la partie escape game | `public/assets/sons/`, nom qui commence par `M04` | Elle tourne en boucle quand le son est activé, et s'efface pendant le film et les voix |
| Textes, prix, durée, horaires | `src/contenu.js` | Tout est dans ce fichier |

### Le film (motion design)

En place entre « La lampe a quelque chose à vous dire » et « Cinq pièces ». Pour une nouvelle version, remplacer les fichiers de `public/assets/film/` en gardant les noms.

| Fichier | Contenu actuel |
| --- | --- |
| `film.mp4` | V3 en 1920 × 1080, 34 Mo. GitHub refuse les fichiers de plus de 100 Mo : ne pas déposer l'export d'origine |
| `film-mobile.mp4` | V3 en 1280 × 720, 14 Mo, pour les écrans de moins de 820 px |
| `affiche.webp`, `affiche.jpg` | L'image avant la lecture. Le .jpg sert aussi à Google |
| `sous-titres.vtt` | Facultatif, à prévoir si le film a une voix |

Rien n'est téléchargé avant le clic, donc le film ne ralentit pas la page. L'ambiance sonore se coupe pendant la lecture, et la vidéo se met en pause quand on la quitte. Titre et description : `acte2.film` dans `src/contenu.js`.

## Référencement et vitesse

- `src/contenu.js` : `meta` (titre et description dans Google) et `seo` (image de partage, fiche du magasin, événement). `outils/seo.js` en tire les balises, `sitemap.xml` et `robots.txt` à chaque `npm run build`
- L'adresse du site est donnée par Netlify. Avec un nom de domaine à toi : `seo.adresse`. L'adresse postale du magasin va dans `seo.adressePostale`
- Après la mise en ligne, déclarer le site dans Google Search Console et lui donner l'adresse de `sitemap.xml`
- Mesurer avec Lighthouse sur la version construite (`npm run build` puis `npm run preview`), jamais sur `npm run dev`
- La 3D s'adapte (`src/machine.js`) : tout de suite sur ordinateur, au premier geste sur téléphone ou petite machine, jamais sans carte graphique. Si l'image ralentit, elle baisse sa définition, puis ses ombres, puis laisse la place aux images fixes

## Mettre en ligne

Chaque push sur la branche `main` met le site à jour : Netlify lance `npm run build` et publie `dist/` (réglé dans `netlify.toml`).

Un nouveau caractère japonais dans les textes demande de relancer `python outils/polices.py`.

## Où est quoi

**1. Contenu et réglages** (tout ce que tu modifies)
- `src/contenu.js` : tous les textes, les options du contact, les niveaux, les horaires
- `src/reglages.js` : les six couleurs de la charte, les durées GSAP, les réglages 3D et la page 404. `anim.nuit` règle la partie escape game (rayon du projecteur, lignes croisées, cases de la grille des pièces), `anim.dixAns` les dix ans et `anim.fermeture` la fermeture du magasin

**2. Défilement et sections**
- `src/main.js` : en-tête, titres, passages numérotés entre sections
- `src/sections/matieres.js`, `src/sections/collection.js` : une section par fichier, un seul écran chacune. On choisit au survol, au clic, aux flèches ou au doigt (`choix.js`), et la 3D suit l'état `actif`
- `src/sections/nuit/` : le mouvement de la partie escape game. `projecteur.js` éclaire les lettres du titre, `pieces.js` forme la grille des cinq pièces, `voix.js` fait parler les deux lampes, `index.js` gère le reste
- `src/passages.js` : les quatre passages où une section recouvre la précédente (cloisons, lattes, nuit qui tombe, cercle de lumière) et l'ordre des couches. Les autres passages (biais, fissure, feuille) sont dans `src/main.js`
- `src/sections/dix-ans.js` : une lampe par année, les chiffres de 2017 à 2027, puis la lanterne
- `src/entete.js` et `src/styles/entete.css` : l’en-tête, un noren dont les pans tombent quand on remonte. Partagé avec la page contact
- `src/aimants.js` : le rythme du défilement. Un grand élan s'arrête sur chaque section, un passage commencé se termine tout seul. Réglages : `anim.aimants` ; longueur des passages : `--passe` dans `src/styles/base.css`
- `src/sections/nuit/film.js` : la section du film
- `src/fermeture.js` : la fermeture du magasin, jouée avec la maquette 3D. `src/tiroir.js` : « Être tenu au courant »

**3. Scènes 3D** (`src/trois/`)
- `scene.js` : la scène de l'accueil, et les moments où la lanterne descend
- `assemblage.js` : la lampe andon, sur l'accueil et sur la page contact
- `echantillons.js` : les cinq matières. `maquette.js` : le showroom. `outils3d.js` : le bois et les outils communs
- `modele.js` : charge la lanterne de Blender une seule fois pour toutes les scènes
- `lanterne.js` : l'Ancien et le Sosie, suspendus à leur cordon

**4. Pages**
- `index.html` + `src/page.js` ; `contact.html` + `src/contact-page.js` ; `404.html` + `src/perdu-page.js`
- Contact : `contact-etat.js` contient les règles (pourcentage, erreurs, lettre), testées par `npm test` ; `contact.js` affiche ; `trois/scene-contact.js` suit le pourcentage

Ajouter `?sans3d` à l'adresse montre la version pour vieux téléphones.
