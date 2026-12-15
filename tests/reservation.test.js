import test from 'node:test'
import assert from 'node:assert/strict'
import { joursOuverts, creneaux, libres, estComplet, verifier, nouveauCode, ics, dateLongue, grille } from '../src/reservation-logique.js'

test('21 après-midi, du mardi au samedi, 16 départs : 336 créneaux', () => {
  const j = joursOuverts()
  assert.equal(j.length, 21)
  assert.equal(j[0], '2027-02-13'); assert.equal(j.at(-1), '2027-03-13')
  assert.ok(j.every((d) => ![0, 1].includes(new Date(d + 'T12:00Z').getUTCDay())))
  assert.equal(creneaux().length * j.length, 336)
})
test('départs toutes les 15 minutes de 14:00 à 17:45', () => {
  const c = creneaux()
  assert.equal(c[0], '14:00'); assert.equal(c[1], '14:15'); assert.equal(c.at(-1), '17:45')
})
test('les disponibilités simulées sont stables, avec des jours complets', () => {
  for (const d of joursOuverts()) assert.deepEqual(libres(d), libres(d))
  const pleins = joursOuverts().filter((d) => estComplet(d))
  assert.ok(pleins.length >= 1 && pleins.length <= 4)
})
test('un créneau déjà réservé n’est plus proposé', () => {
  const d = joursOuverts().find((x) => !estComplet(x)), h = libres(d)[0]
  assert.ok(!libres(d, [{ date: d, heure: h }]).includes(h))
})
test('la grille commence un lundi et finit un dimanche', () => {
  const g = grille(); assert.equal(g.length % 7, 0); assert.equal(g[0], '2027-02-08'); assert.equal(g.at(-1), '2027-03-14')
})
test('vérification des champs', () => {
  const ok = { prenom: 'Aiko', email: 'aiko@exemple.fr', telephone: '06 12 34 56 78' }
  assert.deepEqual(verifier(ok), {})
  assert.ok(verifier({ ...ok, prenom: ' ' }).prenom)
  assert.ok(verifier({ ...ok, email: 'aiko@' }).email)
  assert.ok(verifier({ ...ok, telephone: '0612' }).telephone)
  assert.deepEqual(verifier({ ...ok, telephone: '+33 6 12 34 56 78' }), {})
  assert.deepEqual(verifier({ ...ok, telephone: '+41 79 123 45 67' }), {})
})
test('code lisible, sans caractères ambigus', () => {
  for (let i = 0; i < 200; i++) assert.match(nouveauCode(), /^KAGU-[A-HJ-NP-Z2-9]{4}$/)
})
test('fichier calendrier valide', () => {
  const s = ics({ code: 'KAGU-AB23', date: '2027-02-13', heure: '17:45', niveau: 'famille', joueurs: 4 })
  assert.match(s, /DTSTART;TZID=Europe\/Paris:20270213T174500/); assert.match(s, /DTEND;TZID=Europe\/Paris:20270213T184500/)
  assert.ok(s.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75))
})
test('date en français', () => assert.equal(dateLongue('2027-02-13'), 'samedi 13 février'))
