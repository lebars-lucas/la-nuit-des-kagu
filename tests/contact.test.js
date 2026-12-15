import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VIDE, remplissage, manques, lettre, telephoneValide, emailValide } from '../src/contact-etat.js'
import { contenu } from '../src/contenu.js'

const plein = { ...VIDE, sujet: 'meuble', nom: 'Camille Morel', email: 'camille@exemple.fr', message: 'La table basse du salon existe-t-elle en plus long ?' }

test('les poids des questions font 100', () => assert.equal(Object.values(contenu.contact.questions).reduce((s, q) => s + q.poids, 0), 100))
test('vide : 0 %, complet : 100 %', () => { assert.equal(remplissage(VIDE), 0); assert.equal(remplissage(plein), 100); assert.deepEqual(manques(plein), {}) })
test('le message remplit la lampe au fil des mots', () => { const a = remplissage({ ...VIDE, message: 'Bonjour' }), b = remplissage({ ...VIDE, message: 'Bonjour, une question' }); assert.ok(a > 0 && b > a && b < 25) })
test('changer de format remet en jeu la réponse', () => { const t = { ...plein, format: 'telephone' }; assert.equal(remplissage(t), 70); assert.ok(manques(t).telephone); assert.equal(remplissage({ ...t, telephone: '06 12 34 56 78', moment: 'le matin' }), 100) })
test('le moment d’appel reste facultatif', () => assert.deepEqual(manques({ ...plein, format: 'telephone', telephone: '+81 3 1234 5678' }), {}))
test('contrôles des coordonnées', () => { assert.ok(telephoneValide('06.12.34.56.78')); assert.ok(!telephoneValide('0612')); assert.ok(emailValide('a@b.fr')); assert.ok(!emailValide('a@b')) })
test('la lettre reprend toutes les réponses', () => { const l = lettre(plein); for (const m of ['Camille Morel', 'au sujet d’un meuble', 'table basse', 'camille@exemple.fr']) assert.ok(l.includes(m)) })
