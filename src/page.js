// Gabarit HTML de la page, rendu par Vite à partir de contenu.js
import { contenu as c, sons } from './contenu.js'

const t = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/ ([?!;:»%])/g, ' $1').replace(/« /g, '« ')
  .replace(/(\d) (h|minutes|joueurs|ans|février|mars)\b/g, '$1 $2').replace(/h (\d\d)/g, 'h $1')

// Ligne de cassure : une marche aléatoire toujours identique, avec de grands éclats et de petites dents
const FISSURE = (() => {
  let g = 11, y = 96, d = `M0 ${y}`
  const al = () => (g = (g * 16807) % 2147483647) / 2147483647
  for (let x = 0; x < 1440;) { x += 10 + al() * 46; y = Math.max(34, Math.min(168, y + (al() - 0.5) * (al() > 0.82 ? 120 : 34))); d += `L${Math.min(1440, x).toFixed(0)} ${y.toFixed(0)}` }
  return d
})()
const jour = (h) => h.replace(':', ' h ')
// L'horloge : chaque chiffre porte l'ancienne et la nouvelle valeur, et roule de l'une à l'autre
const rouleaux = (x, y) => [...x].map((k, i) => (k === ':' ? '<i class="h">h</i>' : `<i><span>${k}</span><span>${y[i]}</span></i>`)).join('')

// Une phrase du manifeste : un <span> par mot pour l'animation, {nom} devient une vignette, [mot] une couleur
// Chaque mot est un élément : les espaces sont tenus par la mise en page (column-gap), aucun navigateur ne peut les perdre
const mots = (texte) => t(texte).split(' ').map((m) => `<span class="m">${m.replace(/^\[(.+?)\](.*)$/, (_, mot, fin) => `<em${mot === 'tsukumogami' ? ' lang="ja-Latn"' : ''}>${mot}</em>${fin}`)}</span>`).join(' ')

const fleche = '<svg class="fleche" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

// Formulaire « être tenu au courant », utilisé dans le tiroir et en bas de page
const formulaire = (n, id) => `
  <form class="nouvelles" data-nouvelles novalidate>
    <label for="nl-${id}">${t(n.champ)}</label>
    <div class="nouvelles-champ"><input id="nl-${id}" name="email" type="email" autocomplete="email" inputmode="email" placeholder="${t(n.exemple)}" required aria-describedby="nl-note-${id} nl-err-${id}"><button type="submit" aria-label="${t(n.envoyer)}">${fleche}</button></div>
    <p class="nouvelles-erreur" id="nl-err-${id}" role="alert"></p>
    <p class="nouvelles-note" id="nl-note-${id}">${t(n.note)}</p>
  </form>
  <div class="nouvelles-merci" data-merci hidden tabindex="-1"><p class="nouvelles-ok">${t(n.merci)}</p><p>${t(n.merciTexte)} <b data-adresse></b></p><button type="button" class="lien" data-retirer-adresse>${t(n.retirer)}</button></div>`

export function rendre({ fichiers, logo, local = false }) {
  const a = (f) => `./assets/${f}`
  const a1 = c.acte1, a2 = c.acte2
  const son = (p) => fichiers.some((f) => f.startsWith(`sons/${p}`))
  let n = 0
  const kagu = (cl = '') => logo.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').replace(/viewBox="[^"]*"/, 'viewBox="290 387 121 116"').replace(/id="Calque_1"/, `class="logo-kagu ${cl}" role="img" aria-label="Kagu"`).replaceAll('clippath', `logo${++n}`)
  const photo = (id, alt = '') => `<img src="${a(`pieces/${id}.jpg`)}" srcset="${a(`pieces/${id}-960.jpg`)} 960w, ${a(`pieces/${id}.jpg`)} 1920w" sizes="max(100vw, 178svh)" alt="${alt}" loading="lazy" decoding="async">`
  const photoCollection = (id) => fichiers.find((f) => f.startsWith(`collection/${id}.`))
  const resa = (cl = 'bouton', plus = '') => `<button type="button" class="${cl}" data-reserver ${plus}>${c.resa.bouton}</button>`

  // Le film : sans fichier, l'emplacement ne se voit qu'en local
  const film = () => {
    const F = a2.film, f = (n) => fichiers.includes(`film/${n}`), source = (n, type, media = '') => (f(n) ? `<source data-src="${a(`film/${n}`)}" type="${type}"${media}>` : ''), affiche = ['affiche.webp', 'affiche.jpg'].find(f), pret = f('film.mp4') || f('film.webm')
    if (!pret && !local) return ''
    return `
  <section class="film" id="film" aria-labelledby="titre-film"><div class="film-cadre">
    <h2 class="film-titre" id="titre-film">${t(F.titre)}</h2>
    <div class="film-ecran">${pret ? `<video preload="none" playsinline tabindex="-1" aria-label="${t(F.titre)}"${affiche ? ` data-affiche="${a(`film/${affiche}`)}"` : ''}>${source('film-mobile.mp4', 'video/mp4', ' media="(max-width: 820px)"')}${source('film.webm', 'video/webm')}${source('film.mp4', 'video/mp4')}${f('sous-titres.vtt') ? `<track kind="subtitles" srclang="fr" label="Français" src="${a('film/sous-titres.vtt')}" default>` : ''}</video><button type="button" class="bouton film-lire">${t(F.bouton)}</button>` : `<p class="film-attente">${t(F.attente)}</p>`}</div>
  </div></section>
`
  }

  const page = `
<a class="evitement" href="#contenu">Aller au contenu</a>
<canvas id="scene" aria-hidden="true"></canvas>

<header class="entete">
  <div class="noren" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}"></i>`).join('')}</div>
  <a class="entete-logo" href="#haut" data-acte-lien="1" aria-label="Kagu, retour à l’accueil">${kagu()}</a>
  <nav id="menu" class="entete-nav" aria-label="Principal"><span class="fil" aria-hidden="true"></span>
    <ul class="menu-jour">
      <li><a href="#idees">Nos idées</a></li><li><a href="#materiaux">Matières</a></li><li><a href="#collection">Collection</a></li>
      <li><a href="#nuit" data-acte-lien="2">La nuit des Kagu</a></li><li><a href="./contact.html">Contact</a></li><li class="menu-mobile">${resa('bouton')}<small>${t(c.resa.mention)}</small></li>
    </ul>
    <ul class="menu-nuit">
      <li><a href="#histoire">L’histoire</a></li><li><a href="#pieces">Les pièces</a></li><li><a href="#voix">Les voix</a></li><li><a href="#infos">Avant de venir</a></li>
      <li><a href="#haut" data-acte-lien="1">Retour au magasin</a></li><li><a href="./contact.html">Contact</a></li><li class="menu-mobile">${resa('bouton')}<small>${t(c.resa.mention)}</small></li>
    </ul>
  </nav>
  <button type="button" class="son" aria-pressed="false"><span class="son-ondes" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="son-mot">Activer le son</span></button>
  <button type="button" class="pilule" data-tiroir aria-haspopup="dialog"><span class="pastille" aria-hidden="true"></span>${t(c.nouvelles.bouton)}</button>
  ${resa('entete-resa')}
  <button type="button" class="menu-bouton" aria-expanded="false" aria-controls="menu"><span class="menu-barres" aria-hidden="true"></span><span class="menu-mot">Menu</span></button>
</header>

<main id="contenu">
<div id="acte1">
  <section class="hero" id="haut">
    <picture class="hero-affiche"><source media="(max-width: 820px)" srcset="${a('fixe/pieces-mobile.webp')}"><img src="${a('fixe/pieces.webp')}" alt="" loading="lazy" decoding="async"></picture>
    <h1>${a1.hero.titre.map((l, i) => `<span class="cran" data-vitesse="ligne${i + 1}"><span class="masque"><span>${t(l)}</span></span></span>`).join(' ')}</h1>
    <p class="chapo" data-vitesse="texte"><span class="chapo-corps">${t(a1.hero.texte)}</span></p>
    <a class="descendre" data-vitesse="bouton" href="#idees" aria-label="${t(a1.hero.descendre)}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/></svg></a>
  </section>

  <section class="idees" id="idees" aria-labelledby="titre-idees">
    <div class="idees-colonne">
      <h2 id="titre-idees" data-titre>${t(a1.idees.titre)}</h2>
      <div class="idees-scene" data-structure aria-hidden="true"></div>
    </div>
    <div class="idees-flux">${a1.idees.liste.map((p) => `
      <article class="idee"><h3 data-titre>${t(p.nom)}</h3><p class="phrase mots">${mots(p.phrase)}</p><p class="suite-texte">${t(p.texte)}</p></article>`).join('')}
    </div>
  </section>

  <section class="materiaux" id="materiaux" aria-labelledby="titre-materiaux">
    <div class="mat-fond"><div class="geants" aria-hidden="true">${a1.materiaux.liste.map((m) => `<span>${t(m.nom)}</span>`).join('')}</div></div>
    <div class="mat-devant">
      <i class="montant" aria-hidden="true"></i><i class="montant" aria-hidden="true"></i>
      <div class="geants contour" aria-hidden="true">${a1.materiaux.liste.map((m) => `<span>${t(m.nom)}</span>`).join('')}</div>
      <h2 class="mat-titre" id="titre-materiaux">${a1.materiaux.titre.map((l) => `<span>${t(l)}</span>`).join(' ')}</h2>
      <ul class="mat-liste">${a1.materiaux.liste.map((m) => `<li><button type="button" aria-pressed="false"><span lang="ja" aria-hidden="true">${m.kanji}</span>${t(m.nom)}</button></li>`).join('')}</ul>
      <div class="mat-textes" aria-live="polite">${a1.materiaux.liste.map((m) => `
        <div class="mat-texte"><h3>${t(m.nom)}</h3><p>${t(m.texte)}</p><dl><div><dt>Au toucher</dt><dd>${t(m.toucher)}</dd></div><div><dt>On en fait</dt><dd>${t(m.usage)}</dd></div></dl></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="collection" id="collection" aria-labelledby="titre-collection">
    <div class="maquette" data-maquette></div>
    <div class="col-devant">
      <h2 id="titre-collection">${t(a1.collection.titre)}</h2><p class="col-texte">${t(a1.collection.texte)}</p>
      <ul class="familles">${a1.collection.liste.map((f) => `<li><button type="button" aria-pressed="false"${photoCollection(f.id) ? ` data-photo="${a(photoCollection(f.id))}"` : ''}><span class="famille-nom"><span>${t(f.nom)}</span></span><span class="famille-texte"><span>${t(f.texte)}</span></span></button></li>`).join('')}</ul>
      <img class="famille-photo" alt="" hidden>
    </div>
  </section>

  <section class="dix-ans" id="dix-ans" data-lueur>
    <div class="dix-ans-cadre">
      <div class="ans" aria-hidden="true">${[[5, 17, .8], [14, 33, 1.1], [23.5, 12, .7], [32, 18, .95], [40.5, 15, .75], [59.5, 9, .8], [68, 17, 1], [77, 11, .7], [86, 26, 1.15], [95, 15, .8]].map(([x, y, e]) => `<span class="an" style="--x:${x}%;--y:${y}svh;--e:${e}"><i></i></span>`).join('')}</div>
      <p class="annee" aria-hidden="true"><span class="siecle">20</span><span class="gond"></span><span class="roues"><span class="roue"><span><b>1</b><b>2</b></span></span><span class="roue"><span>${[7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<b>${n}</b>`).join('')}</span></span></span></p>
    </div>
    <div class="dix-ans-devant">
      <button type="button" class="ancre-lanterne dix-ans-lanterne" data-lanterne="cordon" aria-label="Toucher la lampe"></button>
      <div class="dix-ans-bas">
        <h2 data-titre>${t(a1.dixAns.titre)}</h2>
        <ol class="dix-dates">${a1.dixAns.liste.map((e) => `<li><span class="date">${t(e.date)}</span><p>${t(e.texte)}</p></li>`).join('')}</ol>
        <button type="button" class="bouton bouton-nuit" data-fermeture>${t(a1.dixAns.bouton)}</button>
      </div>
    </div>
  </section>
</div>

<div id="acte2">
  <section class="nuit-hero" id="nuit"><div class="nuit-cadre">
    <div class="nuit-rouge" aria-hidden="true"></div>
    <h1 class="nuit-titre" aria-label="${t(a2.hero.titre)}">${[['La', 'nuit'], ['des', 'Kagu']].map((l) => `<span class="nuit-ligne" aria-hidden="true">${l.map((m) => `<span class="nuit-mot">${[...m].map((x) => `<i class="lt">${x}</i>`).join('')}</span>`).join('')}</span>`).join('')}</h1>
    <p class="nuit-kanji" lang="ja" aria-hidden="true">家具の夜</p>
  </div><div class="nuit-devant">
    <button type="button" class="ancre-lanterne nuit-lanterne" data-lanterne="affiche" aria-label="Toucher la lampe"></button>
    <div class="nuit-bas"><p><span class="signature">${t(a2.hero.signature)}</span> ${t(a2.hero.texte)}</p><div class="nuit-actions"><p class="mention">${t(c.resa.mention)}</p><div class="actions">${resa()}<a class="lien" href="#voix">Écouter les voix</a></div></div></div>
    <h2 class="nuit-parole" aria-label="${t(a2.histoire.titre.join(' '))}">${a2.histoire.titre.map((l) => `<span class="mots" aria-hidden="true">${mots(l)}</span>`).join('')}</h2>
  </div></section>

  <section class="histoire" id="histoire">
    ${a2.histoire.lignes.map((l, i) => { const v = a2.histoire.images[i]; return `<p class="ligne mots">${mots(l)}</p>${v ? `<div class="souvenir ${v.cote}${v.detoure ? ' detoure' : ''}" aria-hidden="true"><img src="${a(v.image)}" width="${v.taille[0]}" height="${v.taille[1]}" alt="" loading="lazy" decoding="async"></div>` : ''}` }).join('')}
  </section>
${film()}

  <section class="chapitres" id="pieces" aria-labelledby="titre-pieces"><div class="chap-cadre">
    <div class="croise" aria-hidden="true">
      ${a2.pieces.titre.map((l) => `<div class="rang"><b></b><span>${t(l)}</span></div>`).join('')}
    </div>
    <div class="bento-tete"><h2 id="titre-pieces">${t(a2.pieces.titre.join(' '))}</h2><p>${t(a2.pieces.consigne)}</p><p class="bento-compte"><span>${t(a2.pieces.compte)}</span> <b>0</b>/5</p></div>
    <div class="bento">${a2.pieces.liste.map((p) => `
      <button type="button" class="tuile" aria-pressed="false" data-piece="${p.id}" data-reveil="${p.objet}" data-lampe="${p.lampe.join(',')}" data-texte="${t(p.reveil)}">
        <span class="tuile-fond" aria-hidden="true"><span class="photo-nuit">${photo(p.id)}</span><span class="photo-lumiere">${photo(p.id)}</span></span>
        <span class="tuile-texte"><span class="tuile-sens">${t(p.sens)}</span><span class="tuile-nom">${t(p.nom)}</span><span class="tuile-plus"><span class="tuile-etat" role="status">${t(p.texte)}</span></span></span>
      </button>`).join('')}
    </div>
  </div></section>

  <section class="voix" id="voix"><div class="voix-cadre">
    <div class="voix-centre"><h2 data-glitch="${t(a2.sosie.titre)}">${t(a2.sosie.titre)}</h2>
      <div class="voix-scene"><div class="voix-repos"><p>${t(a2.sosie.texte)}</p><p>${t(a2.sosie.consigne)}</p></div><p class="voix-dit" aria-live="polite" hidden></p></div>
      <button type="button" class="lien" data-toquer>${t(a2.sosie.bouton)}</button><p class="voix-toc" role="status" data-texte="${t(a2.sosie.apres)}"></p></div>
    ${[['ancien', a2.sosie.voix.ancien, '<button type="button" class="ancre-lanterne" data-lanterne="voix" data-iris data-qui-parle="ancien" aria-label="Écouter la lampe de gauche"></button>'], ['sosie', a2.sosie.voix.sosie, '<div data-objet="sosie"></div>']].map(([id, v, lampe]) => `
    <div class="parleur parleur-${id}">${lampe}<h3>${t(v.nom)}</h3><ul>${v.extraits.filter((x) => son(sons[x.son])).map((x) => `<li><button type="button" class="extrait" aria-pressed="false" data-voix="${x.son}" data-qui="${id}" data-texte="${t(x.lu)}"${x.langue ? ` lang="${x.langue}"` : ''}><span class="extrait-icone" aria-hidden="true"></span><span lang="fr">${t(x.titre)}</span><small lang="fr">${t(x.duree)}</small></button></li>`).join('')}</ul></div>`).join('')}
  </div></section>

  <div class="passage fissure" aria-hidden="true"><div><svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="fissure-or" d="${FISSURE}V220H0Z"/></svg><svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="fissure-terre" d="${FISSURE}V220H0Z"/></svg></div></div>

  <section class="kintsugi" id="kintsugi">
    <div class="kintsugi-cadre">
      <div class="kintsugi-bol" data-objet="kintsugi"></div>
      <div class="kintsugi-texte"><h2 class="mots" aria-label="${t(a2.kintsugi.titre)}">${a2.kintsugi.titre.split(' ').map((m) => `<span class="m" aria-hidden="true">${[...m].map((x) => `<i class="eclat">${x}</i>`).join('')}</span>`).join(' ')}</h2><p>${t(a2.kintsugi.texte)}</p></div>
    </div>
  </section>

  <section class="infos" id="infos">
    <h2 data-titre>${t(a2.infos.titre)}</h2>
    <div class="quand"><h3 data-titre>${t(a2.infos.quand.titre)}</h3><ul>${a2.infos.quand.liste.map((l) => `<li>${t(l).replace(/\[(.+?)\]/g, '<b>$1</b>')}</li>`).join('')}</ul></div>
    <dl class="infos-liste">${a2.infos.liste.map((i) => `<div><dt>${t(i.nom)}</dt><dd><strong>${t(i.grand)}</strong><span>${t(i.texte)}</span></dd></div>`).join('')}</dl>
    <div class="niveaux">
      <h3 data-titre>${t(a2.infos.niveauxTitre)}</h3><p class="niveaux-aide">${t(a2.infos.aides)}</p>
      <ul>${c.niveaux.map((v) => `<li><button type="button" data-reserver="${v.id}"><span class="niveau-nom">${t(v.nom)}</span><span class="niveau-texte"><b>${t(v.public)}</b>${t(v.texte)}</span><span class="niveau-aides"><b>${v.aides}</b> coups de pouce</span><span class="niveau-action">Réserver en ${t(v.nom)}</span>${fleche}</button></li>`).join('')}</ul>
    </div>
  </section>

  <section class="fin" id="reservation" data-moment=".35,.95"><div class="fin-corps">
    <div class="fin-texte"><h2 data-titre-resa>${t(a2.reservation.titre)}</h2><p data-texte-resa>${t(a2.reservation.texte)}</p><p class="mention">${t(c.resa.mention)}</p>${resa()}</div>
    <button type="button" class="ancre-lanterne fin-lanterne" data-lanterne="descente" aria-label="Toucher la lampe"></button>
  </div></section>
</div>
</main>

<footer class="pied" id="pied"><div class="pied-corps">
  <div class="pied-nouvelles"><h2>${t(c.nouvelles.titre)}</h2><p class="pied-texte">${t(c.nouvelles.texte)}</p>${formulaire(c.nouvelles, 'pied')}</div>
  <ul class="pied-liens pied-jour"><li><a href="#idees">Nos idées${fleche}</a></li><li><a href="#collection">La collection${fleche}</a></li><li><a href="#nuit" data-acte-lien="2">La nuit des Kagu${fleche}</a></li><li><a href="./contact.html">Nous écrire${fleche}</a></li></ul>
  <ul class="pied-liens pied-nuit"><li><a href="#histoire">L’histoire${fleche}</a></li><li><a href="#infos">Avant de venir${fleche}</a></li><li><a href="#haut" data-acte-lien="1">Retour au magasin${fleche}</a></li><li><a href="./contact.html">Nous écrire${fleche}</a></li></ul>
  <div class="pied-bas">${kagu()}<p>${t(c.pied.texte)}</p><p>${t(c.pied.agence)}</p></div>
</div></footer>

<dialog class="tiroir" id="tiroir" aria-labelledby="tiroir-titre">
  <div class="tiroir-voile" data-fermer-tiroir></div>
  <div class="tiroir-panneau">
    <h2 id="tiroir-titre" tabindex="-1">${t(c.nouvelles.titre)}</h2>
    <p class="tiroir-texte" data-monte>${t(c.nouvelles.texte)}</p>
    <div data-monte>${formulaire(c.nouvelles, 'tiroir')}</div>
    <button type="button" class="tiroir-fermer" data-fermer-tiroir aria-label="${t(c.nouvelles.fermer)}"></button>
  </div>
  <span class="tiroir-pastille" aria-hidden="true"><i></i><i></i></span>
</dialog>

<div class="fermeture" id="fermeture" hidden>
  <div class="fermeture-fond"><p class="horloge"><span class="hors-vue">${jour(c.fermeture.avant)}</span><span class="chiffres" aria-hidden="true">${rouleaux(c.fermeture.avant, c.fermeture.apres)}</span></p></div>
  <div class="fermeture-texte">
    <p class="fermeture-mot"><span>${t(c.fermeture.texte)}</span><span class="fermeture-reveil">${t(c.fermeture.reveil)}</span></p>
    <p class="fermeture-vrai">${t(c.fermeture.vrai)}</p>
  </div>
  <button type="button" class="bouton passer">${t(c.fermeture.passer)}</button>
</div>

<dialog class="resa" id="resa" aria-labelledby="resa-titre"><div class="resa-corps"></div></dialog>`
  return { page, titre: t(c.meta.titre), description: t(c.meta.description) }
}
