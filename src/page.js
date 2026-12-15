// Gabarit HTML de la page, rendu par Vite à partir de contenu.js
import { contenu as c } from './contenu.js'
import { luciole } from './luciole.js'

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

export function rendre({ fichiers, logo }) {
  const a = (f) => `./assets/${f}`
  const a1 = c.acte1, a2 = c.acte2
  const son = (p) => fichiers.some((f) => f.startsWith(`sons/${p}`))
  let n = 0
  const kagu = (cl = '') => logo.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').replace(/viewBox="[^"]*"/, 'viewBox="290 387 121 116"').replace(/id="Calque_1"/, `class="logo-kagu ${cl}" role="img" aria-label="Kagu"`).replaceAll('clippath', `logo${++n}`)
  const photo = (id, alt = '') => `<img src="${a(`pieces/${id}.jpg`)}" srcset="${a(`pieces/${id}-960.jpg`)} 960w, ${a(`pieces/${id}.jpg`)} 1920w" sizes="max(100vw, 178svh)" alt="${alt}" loading="lazy" decoding="async">`
  const photoCollection = (id) => fichiers.find((f) => f.startsWith(`collection/${id}.`))
  const resa = (cl = 'bouton', plus = '') => `<button type="button" class="${cl}" data-reserver ${plus}>${c.resa.bouton}</button>`

  const page = `
<a class="evitement" href="#contenu">Aller au contenu</a>
<canvas id="scene" aria-hidden="true"></canvas>

<header class="entete">
  <a class="entete-logo" href="#haut" data-acte-lien="1" aria-label="Kagu, retour à l’accueil">${kagu()}</a>
  <nav id="menu" aria-label="Principal">
    <ul class="menu-jour">
      <li><a href="#idees">Nos idées</a></li><li><a href="#materiaux">Matières</a></li><li><a href="#collection">Collection</a></li>
      <li><a href="#nuit" data-acte-lien="2">La nuit des Kagu</a></li><li><a href="./contact.html">Contact</a></li><li class="menu-mobile">${resa('')}</li>
    </ul>
    <ul class="menu-nuit">
      <li><a href="#histoire">L’histoire</a></li><li><a href="#pieces">Les pièces</a></li><li><a href="#infos">Avant de venir</a></li>
      <li><a href="#haut" data-acte-lien="1">Retour au magasin</a></li><li><a href="./contact.html">Contact</a></li><li class="menu-mobile">${resa('')}</li>
    </ul>
  </nav>
  <button type="button" class="son" aria-pressed="false"><span class="son-ondes" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="son-mot">Activer le son</span></button>
  ${resa('lien lien-entete')}
  <button type="button" class="pilule" data-tiroir aria-haspopup="dialog">${t(c.nouvelles.bouton)}<span class="pastille" aria-hidden="true"></span></button>
  <button type="button" class="menu-bouton" aria-expanded="false" aria-controls="menu"><span class="menu-barres" aria-hidden="true"></span><span class="menu-mot">Menu</span></button>
</header>

<main id="contenu">
<div id="acte1">
  <section class="hero" id="haut">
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
      <article class="idee"><h3 data-titre>${t(p.nom)}</h3><p class="phrase">${t(p.phrase)}</p><p class="suite-texte">${t(p.texte)}</p></article>`).join('')}
    </div>
  </section>

  <section class="materiaux" id="materiaux" aria-labelledby="titre-materiaux">
    <div class="mat-fond"><div class="geants" aria-hidden="true">${a1.materiaux.liste.map((m) => `<span>${t(m.nom)}</span>`).join('')}</div></div>
    <div class="mat-devant">
      <div class="geants contour" aria-hidden="true">${a1.materiaux.liste.map((m) => `<span>${t(m.nom)}</span>`).join('')}</div>
      <h2 class="mat-titre" id="titre-materiaux">${a1.materiaux.titre.map((l) => `<span>${t(l)}</span>`).join(' ')}</h2>
      <ul class="mat-liste">${a1.materiaux.liste.map((m) => `<li><button type="button" aria-pressed="false"><span lang="ja" aria-hidden="true">${m.kanji}</span>${t(m.nom)}</button></li>`).join('')}</ul>
      <div class="mat-textes" aria-live="polite">${a1.materiaux.liste.map((m) => `
        <div class="mat-texte"><h3>${t(m.nom)}</h3><p>${t(m.texte)}</p><dl><div><dt>Au toucher</dt><dd>${t(m.toucher)}</dd></div><div><dt>On en fait</dt><dd>${t(m.usage)}</dd></div></dl></div>`).join('')}
      </div>
      <div class="mat-fleches"><button type="button" data-pas="-1" aria-label="Matière précédente">${fleche}</button><button type="button" data-pas="1" aria-label="Matière suivante">${fleche}</button></div>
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
      <div class="dix-ans-texte">
        <h2 data-titre>${t(a1.dixAns.titre)}</h2>
        <button type="button" class="bouton bouton-nuit" data-fermeture>${t(a1.dixAns.bouton)}</button>
      </div>
      <button type="button" class="ancre-lanterne dix-ans-lanterne" data-lanterne="cordon" aria-label="Toucher la lampe"></button>
      <ol>${a1.dixAns.liste.map((e) => `<li><span class="date">${t(e.date)}</span><p>${t(e.texte)}</p></li>`).join('')}</ol>
    </div>
  </section>
</div>

<div id="acte2">
  <section class="nuit-hero" id="nuit">
    <h1 class="nuit-titre"><span class="nuit-kanji" lang="ja" aria-hidden="true"><span>家具</span><span>の夜</span></span><span class="nuit-nom">${t(a2.hero.titre)}</span></h1>
    <button type="button" class="ancre-lanterne nuit-lanterne" data-lanterne="voyage" aria-label="Toucher la lampe"></button>
    <div class="nuit-bas"><p><span class="signature">${t(a2.hero.signature)}</span> ${t(a2.hero.texte)}</p><div class="actions">${resa()}<a class="lien" href="#histoire">Écouter l’histoire</a></div></div>
  </section>

  <section class="histoire" id="histoire">
    <div class="histoire-colonne">
      <div class="histoire-lampe"><button type="button" class="ancre-lanterne" data-lanterne="histoire" aria-label="Toucher la lampe"></button></div>
    </div>
    <div class="histoire-texte">
      <h2 data-titre>${t(a2.histoire.titre)}</h2>
      ${a2.histoire.lignes.map((l) => `<p class="ligne">${t(l).replace('tsukumogami', '<i lang="ja-Latn">tsukumogami</i>')}</p>`).join('')}
      <div class="actions">
        ${son('V01') ? `<button type="button" class="bouton bouton-clair" data-voix="voixAncien">${t(a2.histoire.ecouter)}</button>` : ''}
        ${son('EN02') ? `<button type="button" class="${son('V01') ? 'lien' : 'bouton bouton-clair'}" data-voix="voixAnglais" data-sous-titre="sous-titre-en">${t(a2.histoire.ecouterAnglais)}</button>` : ''}
      </div>
      <p class="sous-titre" id="sous-titre-en" lang="en" hidden>${t(a2.histoire.transcriptionAnglais)}</p>
    </div>
  </section>
  <div class="passage iris" aria-hidden="true"><div></div></div>

  <section class="pieces" id="pieces">
    <div class="pieces-intro"><h2>${a2.pieces.titre.map((l) => `<span>${t(l)}</span>`).join(' ')}</h2><p>${t(a2.pieces.consigne)}</p></div>
    ${a2.pieces.liste.map((p, i) => `
    <article class="piece" id="piece-${p.id}" data-piece="${p.id}" data-moment=".02,.34" ${p.lampe === 'ancien' ? 'data-lueur' : `data-lampe="${p.lampe.join(',')}"`}>
      <div class="piece-cadre">
        <div class="piece-fond" aria-hidden="true"><div class="photo-nuit">${photo(p.id)}</div><div class="photo-lumiere">${photo(p.id)}</div></div>
        ${p.lampe === 'ancien' ? `<div class="piece-lampe" data-lanterne="descente"></div>` : ''}
        <div class="piece-texte">
          <p class="piece-rang">Pièce ${i + 1} sur ${a2.pieces.liste.length}</p>
          <h3>${t(p.nom)}</h3>
          <div class="piece-bas"><p class="piece-accroche">${t(p.texte)}</p>
          <button type="button" class="bouton bouton-clair" data-reveil="${p.objet}">${t(p.bouton)}</button>
          <p class="piece-reveil" role="status" data-texte="${t(p.reveil)}"></p></div>
        </div>
        ${i === a2.pieces.liste.length - 1 ? `<div class="lames" aria-hidden="true">${'<i></i>'.repeat(9)}</div>` : ''}
      </div>
    </article>`).join('')}
  </section>

  <section class="sosie" id="sosie" data-moment=".0,.4">
    <div class="sosie-cadre">
      <div class="sosie-texte"><h2 data-glitch="${t(a2.sosie.titre)}">${t(a2.sosie.titre)}</h2><p>${t(a2.sosie.texte)}</p>
        <button type="button" class="bouton bouton-clair" data-toquer>${t(a2.sosie.bouton)}</button><p class="piece-reveil" role="status" data-texte="${t(a2.sosie.apres)}"></p></div>
      <div class="sosie-lampes"><div data-lanterne="descente"></div><div data-objet="sosie"></div></div>
    </div>
  </section>

  <div class="passage fissure" aria-hidden="true"><div><svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="fissure-or" d="${FISSURE}V220H0Z"/></svg><svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path class="fissure-terre" d="${FISSURE}V220H0Z"/></svg></div></div>

  <section class="kintsugi" id="kintsugi">
    <div class="kintsugi-cadre">
      <div class="kintsugi-bol" data-objet="kintsugi"></div>
      <div class="kintsugi-texte"><h2 data-titre>${t(a2.kintsugi.titre)}</h2><p>${t(a2.kintsugi.texte)}</p></div>
    </div>
  </section>

  <section class="infos" id="infos">
    <h2 data-titre>${t(a2.infos.titre)}</h2>
    <dl class="infos-liste">${a2.infos.liste.map((i) => `<div><dt>${t(i.nom)}</dt><dd><strong>${t(i.grand)}</strong><span>${t(i.texte)}</span></dd></div>`).join('')}</dl>
    <div class="niveaux">
      <h3 data-titre>${t(a2.infos.niveauxTitre)}</h3><p class="niveaux-aide">${luciole} ${t(a2.infos.lucioles)}</p>
      <ul>${c.niveaux.map((v) => `<li><button type="button" data-reserver="${v.id}"><span class="niveau-nom">${t(v.nom)}</span><span class="niveau-texte"><b>${t(v.public)}</b>${t(v.texte)}</span><span class="niveau-lucioles" aria-label="${v.lucioles} lucioles">${luciole.repeat(v.lucioles)}</span><span class="niveau-action">Réserver en ${t(v.nom)}</span>${fleche}</button></li>`).join('')}</ul>
    </div>
  </section>

  <section class="fin" id="reservation" data-moment=".35,.95"><div class="fin-corps">
    <div class="fin-texte"><h2 data-titre-resa>${t(a2.reservation.titre)}</h2><p data-texte-resa>${t(a2.reservation.texte)}</p>${resa()}</div>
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
  <div class="fermeture-plan"><img src="${a('pieces/accueil.jpg')}" alt="" loading="lazy">
    <svg viewBox="0 0 2000 1500" preserveAspectRatio="none" aria-hidden="true">
      <defs><radialGradient id="trou" gradientUnits="userSpaceOnUse" cx="340" cy="938" r="420"><stop offset=".1" stop-color="#101010" stop-opacity="0"/><stop offset=".45" stop-color="#101010" stop-opacity=".62"/><stop offset="1" stop-color="#101010" stop-opacity=".93"/></radialGradient></defs>
      <g fill="#101010">
        <path class="ombre" d="M1318 180H1660L1818 988H1385L1330 455Z"/>
        <path class="ombre" d="M795 180H1318L1330 455H1088L1086 606H1000L994 455H780Z"/>
        <path class="ombre" d="M780 455H994L1000 606H1086L1088 455H1330L1366 765H770Z"/>
        <path class="ombre" d="M338 170H795L770 765H230Z"/>
        <path class="ombre" d="M848 765H1366L1385 988H1818L1885 1170L1840 1330H1430L1436 1275H835V1110Z"/>
        <path class="ombre ombre-dehors" fill-rule="evenodd" d="M-2000-2000H4000V4000H-2000ZM346 188H1652L1810 985L1872 1168L1832 1318H176L132 1170L240 765Z"/>
      </g>
      <path class="ombre ombre-salon" d="M230 765H848V1275L1436 1275V1330H170L120 1170Z" fill="url(#trou)"/>
    </svg>
  </div>
  <div class="fermeture-noir"></div>
  <p class="horloge" aria-live="polite"><span class="heure">${jour(c.fermeture.avant)}</span><span class="fermeture-texte">${t(c.fermeture.texte)}</span></p>
  <button type="button" class="bouton bouton-clair passer">${t(c.fermeture.passer)}</button>
</div>

<dialog class="resa" id="resa" aria-labelledby="resa-titre"><div class="resa-corps"></div></dialog>`
  return { page, titre: t(c.meta.titre), description: t(c.meta.description) }
}
