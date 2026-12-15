# La Nuit des Kagu : site

```bash
npm install
```

```bash
npm run dev
```

`npm run build` crée le site final dans `dist/`. `npm test` vérifie les règles de réservation.

## Ajouter tes éléments (sans toucher au code)

| Élément | Où le déposer | Ce qui se passe |
| --- | --- | --- |
| Voix de l'Ancien | `public/assets/sons/V01….mp3` (le nom doit commencer par `V01`) | Le bouton « Écouter la lampe » apparaît, et un clic sur la lampe la fait parler |
| Lanterne Blender | Déjà en place. Pour une nouvelle version : `node outils/lanterne.mjs "<chemin du .glb>"` | Le script sépare les pièces, allège les textures et remplace `public/assets/modeles/ancien.glb`. Tout le site suit, sauf les images fixes de `public/assets/fixe/` (page 404, vieux téléphones) |
| Photos de la collection | `public/assets/collection/` : `salon`, `coussins`, `chambre`, `bureau`, `table` (.jpg, .webp ou .png) | La photo s'affiche à côté de la maquette quand la famille est active |
| Photos des pièces | `public/assets/pieces/` | Relancer `node outils/images.mjs "<dossier SAÉ>"` pour les tailles web |
| Textes, prix, durée, horaires | `src/contenu.js` | Tout est dans ce fichier |

## Mettre en ligne

Chaque push sur la branche `main` met le site à jour : Netlify lance `npm run build` et publie `dist/` (réglé dans `netlify.toml`).

Un nouveau caractère japonais dans les textes demande de relancer `python outils/polices.py`.

## Où est quoi

**1. Contenu et réglages** (tout ce que tu modifies)
- `src/contenu.js` : tous les textes, les options du contact, les niveaux, les horaires
- `src/reglages.js` : la palette de la charte Figma « Identité Kagu », et aussi couleurs, durées GSAP, réglages 3D, page 404

**2. Défilement et sections**
- `src/main.js` : en-tête, titres, passages numérotés entre sections
- `src/sections/matieres.js`, `src/sections/collection.js` : une section par fichier, un seul écran chacune. On choisit au survol, au clic, aux flèches ou au doigt (`choix.js`), et la 3D suit l'état `actif`
- `src/fermeture.js` : la transition vers la nuit. `src/tiroir.js` : « Être tenu au courant »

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
