// RÉFÉRENCEMENT. Fabrique, à partir de contenu.js (« meta », « seo », « reglages »), tout ce que lisent Google et les réseaux :
//   l'adresse officielle, l'aperçu de partage, la fiche du magasin et de l'événement, sitemap.xml et robots.txt.
// Rien à modifier ici : les textes sont dans src/contenu.js.
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export const racine = (seo) => (seo.adresse || process.env.URL || '').replace(/\/+$/, '') // URL : donnée par Netlify à la mise en ligne

export function balises({ contenu, reglages, fichiers, titre, description, chemin = '/', fiche = false }) {
  const S = contenu.seo, R = racine(S), abs = (p) => `${R}/${p}`.replace(/([^:])\/\/+/g, '$1/')
  const l = ['<meta property="og:type" content="website">', `<meta property="og:site_name" content="${e(S.nom)}">`, `<meta property="og:title" content="${e(titre)}">`, `<meta property="og:description" content="${e(description)}">`, '<meta property="og:locale" content="fr_FR">', '<meta name="twitter:card" content="summary_large_image">']
  if (R) {
    l.unshift(`<link rel="canonical" href="${e(abs(chemin))}">`); l.push(`<meta property="og:url" content="${e(abs(chemin))}">`)
    if (fichiers.includes(S.image)) l.push(`<meta property="og:image" content="${e(abs(`assets/${S.image}`))}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', `<meta property="og:image:alt" content="${e(S.imageTexte)}">`)
  }
  if (fiche) l.push(`<script type="application/ld+json">${JSON.stringify(donnees({ contenu, reglages, fichiers, R, abs })).replace(/</g, '\\u003c')}</script>`)
  return l.join('\n')
}

function donnees({ contenu, reglages: g, fichiers, R, abs }) {
  const S = contenu.seo, F = contenu.acte2.film, id = (x) => `${R || ''}/#${x}`, image = R && fichiers.includes(S.image) ? { image: abs(`assets/${S.image}`) } : {}, url = R ? { url: abs('/') } : {}
  const lieu = S.adressePostale ? { address: S.adressePostale } : {}
  const graphe = [
    { '@type': 'WebSite', '@id': id('site'), name: S.nom, inLanguage: 'fr-FR', ...url },
    { '@type': 'FurnitureStore', '@id': id('magasin'), name: S.nom, description: S.activite, ...url, ...image, ...lieu },
    { '@type': 'Event', '@id': id('nuit'), name: S.evenement, description: S.evenementTexte, startDate: g.ouverture.du, endDate: g.ouverture.au, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', inLanguage: 'fr-FR', typicalAgeRange: `${g.agesEnfants.min}-`, ...(g.prix === 'Gratuit' ? { isAccessibleForFree: true } : {}), location: { '@type': 'Place', name: g.lieu, ...lieu }, organizer: { '@id': id('magasin') }, ...image },
  ]
  if (R && fichiers.includes('film/film.mp4')) graphe.push({ '@type': 'VideoObject', name: F.titre, description: F.description, uploadDate: F.date, contentUrl: abs('assets/film/film.mp4'), ...(fichiers.includes('film/affiche.jpg') ? { thumbnailUrl: abs('assets/film/affiche.jpg') } : fichiers.includes('film/affiche.webp') ? { thumbnailUrl: abs('assets/film/affiche.webp') } : {}) })
  return { '@context': 'https://schema.org', '@graph': graphe }
}

// Les deux fichiers que les moteurs de recherche lisent en premier
export function plan(seo) {
  const R = racine(seo), jour = new Date().toISOString().slice(0, 10)
  return {
    'robots.txt': `User-agent: *\nAllow: /\n${R ? `\nSitemap: ${R}/sitemap.xml\n` : ''}`,
    ...(R ? { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/contact.html'].map((p) => `  <url><loc>${R}${p}</loc><lastmod>${jour}</lastmod></url>`).join('\n')}\n</urlset>\n` } : {}),
  }
}
