# La Nuit des Kagu

Site du showroom de design japonais **Kagu** et de son escape game, **La Nuit des Kagu** : le jour, on découvre les meubles ; après la fermeture, ils se réveillent.

![La page de la nuit : le titre « La nuit des Kagu » éclairé par une lanterne](docs/captures/nuit.jpg)

Le jeu fête les dix ans de Kagu, du 13 février au 13 mars 2027. Il est gratuit, en famille, de 3 à 6 joueurs, dès 7 ans.

## Le site en images

| | |
| --- | --- |
| ![Accueil du showroom](docs/captures/accueil.jpg)<br>**Accueil.** Les pièces d'une lampe flottent autour du titre, puis s'assemblent au défilement | ![Cinq matières](docs/captures/matieres.jpg)<br>**Cinq matières.** Un nuancier 3D : hinoki, bambou, washi, urushi, céramique |
| ![La collection](docs/captures/collection.jpg)<br>**La collection.** Une maquette du showroom, pièce par pièce | ![Dix ans](docs/captures/dix-ans.jpg)<br>**Dix ans, et une nuit de plus.** Une lanterne s'allume pour chaque année |
| ![Le film](docs/captures/film.jpg)<br>**L'histoire des lampes.** Le motion design du projet | ![Cinq pièces endormies](docs/captures/pieces.jpg)<br>**Cinq pièces endormies.** Le visiteur réveille ce qui y dort |

## Ce qu'on peut y faire

- **Passer du jour à la nuit** : le magasin ferme, la maquette s'éteint, et l'escape game s'ouvre sur la même page
- **Écouter l'Ancien et le Sosie**, les deux lampes du jeu, avec leur texte qui suit la voix
- **Réserver un départ** : niveau, date, horaire, équipe, puis un billet et un fichier pour son calendrier
- **Écrire à Kagu** : sur la page contact, une lampe se construit à mesure qu'on remplit le formulaire
- **Se perdre** : la page 404 se visite dans le noir, à la lumière de la souris

> **Projet de démonstration.** Les réservations, les e-mails et les messages restent dans le navigateur du visiteur : rien n'est envoyé.

## Lancer le projet

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```bash
git clone https://github.com/lebars-lucas/la-nuit-des-kagu.git
cd la-nuit-des-kagu
npm install
npm run dev
```

| Commande | Effet |
| --- | --- |
| `npm run dev` | Ouvre le site en local, mis à jour à chaque modification |
| `npm run build` | Fabrique le site final dans `dist/` |
| `npm run preview` | Montre le site final en local |
| `npm test` | Vérifie les règles de réservation et du formulaire de contact |

## Construit avec

| Outil | Rôle |
| --- | --- |
| [Vite](https://vite.dev) | Serveur local et construction du site |
| [Three.js](https://threejs.org) | Les scènes 3D : lampe, matières, maquette, bol kintsugi |
| [GSAP](https://gsap.com) | Les animations liées au défilement |
| [Lenis](https://lenis.darkroom.engineering) | Le défilement fluide |
| [Howler](https://howlerjs.com) | Les voix, la musique et les ambiances |

Pas de framework : du HTML, du CSS et du JavaScript. La lanterne a été modélisée dans Blender.

## Où est quoi

```text
src/
  contenu.js      tous les textes du site
  reglages.js     couleurs, durées, réglages de la 3D
  page.js         structure de la page d'accueil
  sections/       une section, un fichier
  trois/          les scènes 3D
  styles/         les feuilles de style
public/assets/    images, sons, film, modèle 3D
outils/           préparation des images, des polices et du référencement
tests/            tests automatiques
docs/guide.md     comment modifier le site
```

Pour changer un texte, une voix, une image ou le film, tout est expliqué dans le **[guide](docs/guide.md)**.

## Vitesse et accessibilité

Mesures Lighthouse sur la version construite, en local :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
| --- | --- | --- | --- | --- |
| Accueil, téléphone | 98 à 100 | 100 | 100 | 100 |
| Accueil, ordinateur | 100 | 100 | 100 | 100 |
| Contact, téléphone | 100 | 100 | 100 | 100 |

- La 3D s'adapte à l'appareil : elle attend le premier geste sur téléphone, et laisse la place à des images fixes sans carte graphique
- Le site se parcourt au clavier et respecte le réglage « réduire les animations »
- Le son ne démarre que si on l'active, et le film ne se télécharge qu'au clic

## Mise en ligne

Le dépôt est prêt pour [Netlify](https://www.netlify.com) : une fois relié, chaque envoi sur `main` reconstruit et publie le site, selon `netlify.toml`.

## Crédits

La Nuit des Kagu est un projet d'**Argos Studio**. Les textes, les sons, le film, le logo et les images sont réservés au projet.
