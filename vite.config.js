import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { balises, plan } from './outils/seo.js'
import { contenu, reglages } from './src/contenu.js'

const RACINE = import.meta.dirname
const ASSETS = path.join(RACINE, 'public/assets')
const V = 'virtual:fichiers'

// Liste les fichiers présents dans public/assets : c'est ce qui permet de
// déposer une voix, un modèle .glb ou une photo sans toucher au code.
const lister = (d = ASSETS) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) =>
  f.name.startsWith('.') ? [] : f.isDirectory() ? lister(path.join(d, f.name)) : [path.relative(ASSETS, path.join(d, f.name)).split(path.sep).join('/').normalize('NFC')])

const perdu = (req, _res, suite) => {
  const u = req.url.split('?')[0]
  if (u !== '/' && !/\.\w+$|^\/(@|src|node_modules|assets)/.test(u) && (req.headers.accept || '').includes('text/html')) req.url = '/404.html'
  suite()
}

function kagu() {
  return {
    name: 'kagu',
    resolveId: (id) => (id === V ? '\0' + V : null),
    load: (id) => (id === '\0' + V ? `export default ${JSON.stringify(lister())}` : null),
    configureServer(s) {
      s.middlewares.use(perdu)
      const maj = (f) => {
        if (!f.startsWith(ASSETS)) return
        const m = s.moduleGraph.getModuleById('\0' + V)
        if (m) s.moduleGraph.invalidateModule(m)
        s.ws.send({ type: 'full-reload' })
      }
      s.watcher.on('add', maj).on('unlink', maj)
      s.watcher.on('change', (f) => /src\/(page|contenu|reglages|perdu-page|contact-page)\.js$/.test(f) && s.ws.send({ type: 'full-reload' }))
    },
    // En local, une adresse inconnue montre la page 404, comme chez un hébergeur
    configurePreviewServer: (s) => void s.middlewares.use(perdu),
    generateBundle() { for (const [fileName, source] of Object.entries(plan(contenu.seo))) this.emitFile({ type: 'asset', fileName, source }) },
    async transformIndexHtml(html, ctx) {
      const lire = (f) => (ctx.server ? ctx.server.ssrLoadModule(f) : import(pathToFileURL(path.join(RACINE, f)).href))
      const { couleurs } = await lire('/src/reglages.js'), textes = await lire('/src/contenu.js')
      html = html.replace('</head>', `<style>:root{${Object.entries(couleurs).map(([k, v]) => `--${k}:${v}`).join(';')}}</style>\n</head>`).replace(/%([A-Z]+)%/g, (m, k) => couleurs[k.toLowerCase()] ?? m) // %AFFICHE%, %INDIGO%… dans les pages
      if (ctx.path.endsWith('404.html')) {
        const p = await lire('/src/perdu-page.js')
        return html.replace('<!--page-->', () => p.rendre({ logo: fs.readFileSync(path.join(ASSETS, 'logo-kagu.svg'), 'utf8') })).replaceAll('%TITRE404%', p.titre)
      }
      if (ctx.path.endsWith('contact.html')) {
        const p = await lire('/src/contact-page.js')
        return html.replace('<!--page-->', () => p.rendre({ logo: fs.readFileSync(path.join(ASSETS, 'logo-kagu.svg'), 'utf8') })).replace('<!--seo-->', () => balises({ ...textes, fichiers: lister(), titre: p.titre, description: p.description, chemin: '/contact.html' })).replaceAll('%TITRE%', p.titre).replaceAll('%DESCRIPTION%', p.description)
      }
      const { rendre } = await lire('/src/page.js')
      const logo = fs.readFileSync(path.join(ASSETS, 'logo-kagu.svg'), 'utf8')
      const r = rendre({ fichiers: lister(), logo, local: !!ctx.server })
      return html.replace('<!--page-->', () => r.page).replace('<!--seo-->', () => balises({ ...textes, fichiers: lister(), titre: r.titre, description: r.description, fiche: true })).replaceAll('%TITRE%', r.titre).replaceAll('%DESCRIPTION%', r.description)
    },
  }
}

export default defineConfig({ base: './', plugins: [kagu()], appType: 'mpa', build: { assetsDir: 'fichiers', rollupOptions: { input: { index: 'index.html', contact: 'contact.html', 404: '404.html' } }, target: 'es2022', chunkSizeWarningLimit: 900 } })
