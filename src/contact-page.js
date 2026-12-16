// Gabarit HTML de la page contact. Tous les textes viennent de contenu.js (objet « contact »).
import { contenu } from './contenu.js'

const c = contenu.contact, q = c.questions, l = c.lettre
const t = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ ([?!;:»])/g, ' $1')
const fleche = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
const choix = (nom, liste) => `<div class="choix">${liste.map(([v, n]) => `<label><input type="radio" name="${nom}" value="${t(v)}"><span>${t(n)}</span></label>`).join('')}</div>`
const champ = (k, d, type, auto) => `<div class="champ"><label for="c-${k}">${t(d.champ)}</label><input id="c-${k}" name="${k}" type="${type}" ${type === 'tel' ? 'inputmode="tel"' : ''} autocomplete="${auto}" placeholder="${t(d.exemple)}" aria-describedby="e-${k}"><i class="trait" aria-hidden="true"></i></div><p class="erreur" id="e-${k}"></p>`

export const titre = c.titrePage, description = c.description
export const rendre = ({ logo }) => `
<a class="evitement" href="#formulaire">Aller au formulaire</a>
<header class="entete entete-courte">
  <div class="noren" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i></div>
  <a class="entete-logo" href="./" aria-label="Kagu, retour à l’accueil">${logo.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').replace(/viewBox="[^"]*"/, 'viewBox="290 387 121 116"').replace(/id="Calque_1"/, 'class="logo-kagu" aria-hidden="true"')}</a>
  <nav class="entete-nav" aria-label="Principal"><span class="fil" aria-hidden="true"></span><ul><li><a href="./#collection">Collection</a></li><li><a href="./#nuit">La nuit des Kagu</a></li><li><a href="./contact.html" aria-current="page">Contact</a></li></ul></nav>
</header>
<main class="contact">
  <div class="saisie">
    <div class="ouverture"><h1><span><span>${t(c.titre)}</span></span></h1><p>${t(c.texte)}</p></div>
    <form id="formulaire" novalidate>
      <fieldset data-q="sujet"><legend>${t(q.sujet.titre)}</legend>${choix('sujet', q.sujet.options.map((o) => [o.id, o.nom]))}<p class="erreur" id="e-sujet"></p></fieldset>
      <fieldset data-q="nom"><legend>${t(q.nom.titre)}</legend>${champ('nom', q.nom, 'text', 'name')}</fieldset>
      <fieldset data-q="reponse"><legend>${t(q.reponse.titre)}</legend>${choix('format', [['email', q.reponse.email.nom], ['telephone', q.reponse.telephone.nom]])}
        <div class="volet" data-volet="email">${champ('email', q.reponse.email, 'email', 'email')}</div>
        <div class="volet" data-volet="telephone" hidden>${champ('telephone', q.reponse.telephone, 'tel', 'tel')}<p class="sous-question" id="t-moment">${t(q.reponse.momentTitre)}</p><div role="radiogroup" aria-labelledby="t-moment">${choix('moment', q.reponse.moments.map((m) => [m, m[0].toUpperCase() + m.slice(1)]))}</div></div>
      </fieldset>
      <fieldset data-q="message"><legend>${t(q.message.titre)}</legend><div class="champ"><label for="c-message">${t(q.message.champ)}</label><textarea id="c-message" name="message" rows="2" placeholder="${t(q.message.exemple)}" aria-describedby="e-message"></textarea><i class="trait" aria-hidden="true"></i></div><p class="erreur" id="e-message"></p></fieldset>
      <div class="envoi"><button type="submit"><i aria-hidden="true"></i><span>${t(c.envoyer)}</span>${fleche}</button><p class="note">${t(c.note)}</p></div>
    </form>
    <div class="fini" hidden tabindex="-1"><h2>${t(c.complet)}</h2><p>${t(c.completTexte)}</p><div class="actions"><button type="button" class="plein" data-copier>${t(c.copier)}</button><button type="button" class="souligne" data-corriger>${t(c.corriger)}</button><button type="button" class="souligne" data-effacer>${t(c.recommencer)}</button></div></div>
    <div class="ancre-lettre"></div>
  </div>

  <aside class="apercu" aria-label="Aperçu de votre lettre">
    <canvas id="lampe" aria-hidden="true"></canvas>
    <p class="niveau" aria-hidden="true"><b>0</b><span>%</span></p>
    <p class="lecture" role="status"></p>
    <div class="lettre">
      <p>${t(l.bonjour)}</p>
      <p>${t(l.nom)} <span class="mot" data-mot="nom" data-vide="${t(l.trouNom)}"></span> ${t(l.sujet)} <span class="mot" data-mot="sujet" data-vide="${t(l.trouSujet)}"></span>.</p>
      <p><span class="mot long" data-mot="message" data-vide="${t(l.trouMessage)}"></span></p>
      <p><span data-mot="voie">${t(l.email)}</span> <span class="mot" data-mot="reponse" data-vide="${t(l.trouReponse)}"></span><span data-mot="moment"></span>.</p>
    </div>
  </aside>
</main>`
