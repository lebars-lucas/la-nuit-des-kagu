// Parcours de réservation : un écran par question, le ticket se remplit à côté.
import { contenu as c, reglages as r } from './contenu.js'
import { luciole } from './luciole.js'
import * as L from './reservation-logique.js'
import { jouer } from './sons.js'

const CLE = 'kagu-reservation'
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) } catch { return null } }
const ecrire = (v) => { try { v ? localStorage.setItem(CLE, JSON.stringify(v)) : localStorage.removeItem(CLE) } catch {} }
const e = (s = '') => String(s).replace(/[&<>"]/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[k])
const ETAPES = ['niveau', 'date', 'heure', 'joueurs', 'contact']
const TITRES = { niveau: 'Qui vient jouer ?', date: 'Quel jour ?', heure: 'À quelle heure ?', joueurs: 'Combien serez-vous ?', contact: 'À quel nom ?' }

export function creerReservation({ ouvrirCb, fermerCb, reduit }) {
  const dlg = document.getElementById('resa'), corps = dlg.querySelector('.resa-corps')
  let faite = lire(), etape = 0, declencheur = null, annuler = false
  const d = { joueurs: 4, ages: [], prenom: '', email: '', telephone: '' }

  const ticket = (x, fini) => `
    <aside class="ticket${fini ? ' tamponne' : ''}" aria-label="${fini ? 'Votre ticket' : 'Votre réservation en cours'}">
      <p class="ticket-titre"><span lang="ja" aria-hidden="true">家具の夜</span>La nuit des Kagu</p>
      <dl>
        ${[['Niveau', L.nomNiveau(x.niveau)], ['Jour', x.date && L.dateLongue(x.date)], ['Départ', x.heure && L.heureFr(x.heure)], ['Équipe', (fini || etape > 3 || x.equipeVue) && `${x.joueurs} joueurs${x.niveau === 'famille' && x.ages?.length ? `, dont ${x.ages.length} enfant${x.ages.length > 1 ? 's' : ''} (${new Intl.ListFormat('fr').format(x.ages.map(String))}\u00a0ans)` : ''}`], ['Au nom de', x.prenom]]
          .map(([k, v], i) => `<div class="${v ? 'rempli' : ''}"><dt>${k}</dt><dd>${v ? e(v) : '<span aria-label="à remplir"></span>'}</dd></div>`).join('')}
      </dl>
      ${fini ? `<p class="ticket-code"><span>Code</span>${e(x.code)}</p><p class="tampon" aria-hidden="true"><span lang="ja">十年</span>réservé</p>` : ''}
    </aside>`

  const ecrans = {
    niveau: () => `<ul class="choix-niveau" data-fleches>${c.niveaux.map((n) => `<li><button type="button" data-v="${n.id}" aria-pressed="${d.niveau === n.id}"><b>${n.nom}</b><span class="lucioles" aria-label="${n.lucioles} lucioles">${luciole.repeat(n.lucioles)}</span><span>${e(n.public)}</span><small>${e(n.texte)}</small></button></li>`).join('')}</ul><p class="aide">${luciole} ${e(c.acte2.infos.lucioles)}</p>`,
    date: () => {
      let m = ''
      return `<div class="calendrier"><div class="semaine" aria-hidden="true">${['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'].map((j) => `<span>${j}</span>`).join('')}</div>
      <div class="jours" data-fleches="7">${L.grille().map((j) => {
        const ouvert = L.estOuvert(j), n = ouvert ? L.libres(j).length : 0, av = j === r.avantPremiere
        const nouv = ouvert || av ? L.mois(j) : m, mo = nouv !== m ? (m = nouv, `<i>${L.mois(j).replace('février', 'févr.')}</i>`) : ''
        const raison = av ? 'avant-première, sur invitation' : !ouvert ? 'pas de jeu' : !n ? 'complet' : `${n} départ${n > 1 ? 's' : ''} libre${n > 1 ? 's' : ''}`
        return `<button type="button" data-v="${j}" aria-pressed="${d.date === j}" ${n ? '' : 'disabled'} class="${av ? 'invitation' : ouvert ? (n ? '' : 'complet') : 'ferme'}" aria-label="${L.dateLongue(j)}, ${raison}">${mo}<b>${L.numero(j)}</b>${ouvert ? `<small>${n ? `${n} libre${n > 1 ? 's' : ''}` : 'complet'}</small>` : av ? '<small>invités</small>' : ''}</button>`
      }).join('')}</div></div>`
    },
    heure: () => { const l = L.libres(d.date); return `<p class="resa-note capitale">${e(L.dateLongue(d.date))}. Une seule équipe par départ, prévoyez une heure sur place.</p><div class="heures" data-fleches="4">${l.map((h) => `<button type="button" data-v="${h}" aria-pressed="${d.heure === h}">${L.heureFr(h)}</button>`).join('')}</div>` },
    joueurs: () => `
      <form novalidate><fieldset class="compte"><legend>Joueurs, adultes et enfants compris</legend><div>${Array.from({ length: r.joueurs.max - r.joueurs.min + 1 }, (_, i) => i + r.joueurs.min).map((n) => `<label><input type="radio" name="joueurs" value="${n}" ${d.joueurs === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
      ${d.niveau === 'famille' ? `<fieldset class="ages"><legend>Âge des enfants</legend><p class="resa-note">Dès ${r.agesEnfants.min} ans, avec au moins un adulte dans l’équipe.</p><div class="ages-liste">${d.ages.map((a, i) => `<span class="age"><label><span class="cache-visuel">Âge de l’enfant ${i + 1}</span><select data-age="${i}">${Array.from({ length: r.agesEnfants.max - r.agesEnfants.min + 1 }, (_, k) => k + r.agesEnfants.min).map((k) => `<option value="${k}" ${k === a ? 'selected' : ''}>${k} ans</option>`).join('')}</select></label><button type="button" data-retirer="${i}" aria-label="Retirer l’enfant ${i + 1}">×</button></span>`).join('')}
        ${d.ages.length < d.joueurs - 1 ? '<button type="button" class="ajout" data-ajouter>Ajouter un enfant</button>' : ''}</div><p class="erreur" id="err-ages" role="alert"></p></fieldset>` : ''}
      <button class="bouton">Continuer</button></form>`,
    contact: () => `<form novalidate>${[['prenom', 'Prénom', 'given-name', 'text', 'text'], ['email', 'E-mail', 'email', 'email', 'email'], ['telephone', 'Téléphone', 'tel', 'tel', 'tel']].map(([k, n, ac, ty, im]) => `<div class="champ"><label for="r-${k}">${n}</label><input id="r-${k}" name="${k}" type="${ty}" inputmode="${im}" autocomplete="${ac}" value="${e(d[k])}" required aria-describedby="err-${k}"><p class="erreur" id="err-${k}"></p></div>`).join('')}
      <button class="bouton">Réserver cette partie</button><p class="resa-note">${e(c.resa.demo).replace(' :', ' :')}</p></form>`,
  }

  function dessiner(sens = 1, focus = true) {
    annuler = false
    if (faite) return confirmation(focus)
    const k = ETAPES[etape], atteint = { niveau: d.niveau, date: d.date, heure: d.heure }[k]
    corps.innerHTML = `
      <div class="resa-haut">${etape ? '<button type="button" class="lien" data-retour>Retour</button>' : '<span></span>'}<p>Étape ${etape + 1} sur ${ETAPES.length}</p><button type="button" class="fermer" data-fermer aria-label="Fermer la réservation"><span aria-hidden="true">×</span></button></div>
      <div class="resa-question" data-etape="${k}"><h2 id="resa-titre" tabindex="-1">${TITRES[k]}</h2>${ecrans[k]()}${atteint ? '<button type="button" class="bouton suite" data-suite>Continuer</button>' : ''}</div>
      ${ticket(d)}`
    corps.scrollTop = 0; dlg.scrollTop = 0
    const q = corps.querySelector('.resa-question')
    if (!reduit) q.animate([{ opacity: 0, transform: `translateX(${sens * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' })
    if (focus) corps.querySelector('#resa-titre').focus({ preventScroll: true })
  }

  function confirmation(focus = true, neuve = false) {
    corps.innerHTML = `
      <div class="resa-haut"><span></span><p></p><button type="button" class="fermer" data-fermer aria-label="Fermer"><span aria-hidden="true">×</span></button></div>
      <div class="resa-question resa-fin"><h2 id="resa-titre" tabindex="-1">${c.resa.dejaReserve}</h2>
        <p>Rendez-vous ${e(L.dateLongue(faite.date))} à ${L.heureFr(faite.heure)}, à l’accueil de Kagu. Donnez le code <b>${e(faite.code)}</b>, la lampe vous attend.</p>
        <div class="actions"><button type="button" class="bouton" data-ics>Ajouter au calendrier</button><button type="button" class="lien" data-annuler>${annuler ? '' : 'Annuler la réservation'}</button></div>
        <div class="annuler" hidden><p>Votre départ sera rendu à une autre équipe.</p><div class="actions"><button type="button" class="bouton" data-annuler-oui>Oui, annuler</button><button type="button" class="lien" data-annuler-non>Garder ma place</button></div></div>
        <p class="resa-note">${e(c.resa.demo).replace(' :', ' :')}</p></div>
      ${ticket(faite, true)}`
    corps.querySelector('.ticket').classList.toggle('neuf', neuve)
    dlg.scrollTop = 0
    if (focus) corps.querySelector('#resa-titre').focus({ preventScroll: true })
  }

  const avancer = () => { jouer('valide', 0.35); etape = Math.min(etape + 1, ETAPES.length - 1); dessiner(1) }

  corps.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return
    const s = b.dataset
    if ('fermer' in s) return dlg.close()
    if ('retour' in s) { etape--; return dessiner(-1) }
    if ('suite' in s) return avancer()
    if (s.v) {
      const k = ETAPES[etape]
      if (k === 'date' && d.date !== s.v) d.heure = undefined
      if (k === 'niveau' && s.v !== 'famille') d.ages = []
      d[k] = s.v
      return avancer()
    }
    if ('ajouter' in s) { d.ages.push(10); d.equipeVue = true; dessiner(0, false); return corps.querySelector(`[data-age="${d.ages.length - 1}"]`)?.focus() }
    if (s.retirer) { d.ages.splice(+s.retirer, 1); dessiner(0, false); return (corps.querySelector('[data-ajouter]') || corps.querySelector('form .bouton')).focus() }
    if ('ics' in s) {
      const u = URL.createObjectURL(new Blob([L.ics(faite)], { type: 'text/calendar' })), a = Object.assign(document.createElement('a'), { href: u, download: `${faite.code}.ics` })
      a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); return
    }
    if ('annuler' in s) { b.hidden = true; corps.querySelector('.annuler').hidden = false; return corps.querySelector('[data-annuler-non]').focus() }
    if ('annulerNon' in s) return confirmation()
    if ('annulerOui' in s) { faite = null; ecrire(null); etape = 0; d.date = d.heure = undefined; majBoutons(); return dessiner(1) }
  })
  corps.addEventListener('change', (ev) => {
    if (ev.target.name === 'joueurs') { d.joueurs = +ev.target.value; d.ages.length = Math.min(d.ages.length, d.joueurs - 1); d.equipeVue = true; dessiner(0, false); corps.querySelector('input[name="joueurs"]:checked').focus() }
    if (ev.target.dataset.age) { d.ages[+ev.target.dataset.age] = +ev.target.value; corps.querySelector('.ticket').outerHTML = ticket(d) }
  })
  corps.addEventListener('input', (ev) => {
    if (ETAPES[etape] !== 'contact' || faite) return
    d[ev.target.name] = ev.target.value
    if (ev.target.name === 'prenom') corps.querySelector('.ticket').outerHTML = ticket(d)
    if (ev.target.getAttribute('aria-invalid')) montrerErreurs(L.verifier(d), [ev.target.name])
  })
  function montrerErreurs(err, champs = ['prenom', 'email', 'telephone']) {
    for (const k of champs) { const i = corps.querySelector(`#r-${k}`); i.toggleAttribute('aria-invalid', !!err[k]); if (err[k]) i.setAttribute('aria-invalid', 'true'); corps.querySelector(`#err-${k}`).textContent = (err[k] || '').replace(' :', ' :') }
  }
  corps.addEventListener('submit', (ev) => {
    ev.preventDefault()
    if (ETAPES[etape] === 'joueurs') {
      if (d.niveau === 'famille' && !d.ages.length) { corps.querySelector('#err-ages').textContent = 'Ajoutez au moins un enfant, ou revenez au début pour choisir Classique.'; jouer('erreur', 0.5); return corps.querySelector('[data-ajouter]').focus() }
      d.equipeVue = true; return avancer()
    }
    const err = L.verifier(d), k = Object.keys(err)[0]
    montrerErreurs(err)
    if (k) { jouer('erreur', 0.5); return corps.querySelector(`#r-${k}`).focus() }
    const { equipeVue, ...x } = d
    faite = { ...x, prenom: d.prenom.trim(), email: d.email.trim(), code: L.nouveauCode() }
    ecrire(faite); majBoutons(); confirmation(true, true); jouer('fanfare', 0.7)
  })
  // Flèches du clavier dans les grilles
  corps.addEventListener('keydown', (ev) => {
    const g = ev.target.closest('[data-fleches]'); if (!g) return
    const pas = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: +g.dataset.fleches || 1, ArrowUp: -(+g.dataset.fleches || 1) }[ev.key]; if (!pas) return
    ev.preventDefault()
    const l = [...g.querySelectorAll('button')]; let i = l.indexOf(ev.target)
    do i += pas; while (l[i]?.disabled)
    l[i]?.focus()
  })

  function majBoutons() {
    document.querySelectorAll('button[data-reserver]').forEach((b) => { if (!b.dataset.reserver) b.textContent = faite ? (b.closest('.entete') ? 'Mon ticket' : 'Voir mon ticket') : c.resa.bouton })
    document.querySelector('[data-titre-resa]').textContent = faite ? c.resa.dejaReserve : c.acte2.reservation.titre
    document.querySelector('[data-texte-resa]').textContent = faite ? `Rendez-vous ${L.dateLongue(faite.date)} à ${L.heureFr(faite.heure)}. Code ${faite.code}.` : c.acte2.reservation.texte
    document.querySelectorAll('.niveau-action').forEach((x, i) => { x.textContent = faite ? 'Voir mon ticket' : `Réserver en ${c.niveaux[i].nom}` })
  }

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-reserver]'); if (!b) return
    declencheur = b
    if (b.dataset.reserver && !faite) { if (b.dataset.reserver !== 'famille') d.ages = []; d.niveau = b.dataset.reserver; etape = Math.max(etape, 1) }
    dessiner(1, false); dlg.showModal(); corps.querySelector('#resa-titre').focus({ preventScroll: true }); ouvrirCb?.()
  })
  dlg.addEventListener('close', () => { fermerCb?.(); declencheur?.focus({ preventScroll: true }) })
  majBoutons()
}
