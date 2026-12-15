// Gabarit HTML de la page 404. Les textes sont dans contenu.js (objet « perdu »).
import { contenu } from './contenu.js'

const c = contenu.perdu
const t = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export const titre = c.titrePage
export const rendre = ({ logo }) => `
<div class="lueur" aria-hidden="true"></div>
<header><a href="./" class="logo" aria-label="Kagu, ${t(c.retour.toLowerCase())}">${logo.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').replace(/viewBox="[^"]*"/, 'viewBox="290 387 121 116"').replace(/id="Calque_1"/, 'class="logo-kagu" aria-hidden="true"')}</a></header>
<main>
  <h1 class="lecture">404. ${t(c.phrase)}</h1>
  <div class="nombre"><span class="chiffre" aria-hidden="true">4</span><button type="button" class="lanterne" aria-pressed="false" aria-label="${t(c.allumer)}"><img data-src="./assets/fixe/andon-jour.webp" alt="" width="643" height="1110"><img data-src="./assets/fixe/andon-nuit.webp" alt="" width="643" height="1110"></button><span class="chiffre" aria-hidden="true">4</span></div>
  <p class="phrase" aria-hidden="true">${t(c.phrase)}</p>
  <a class="retour" href="./">${t(c.retour)}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</main>`
