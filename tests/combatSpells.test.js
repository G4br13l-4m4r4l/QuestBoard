import test from 'node:test'
import assert from 'node:assert/strict'
import { spellDetails } from '../src/data/combatSpells.js'
import { spellLists } from '../src/data/dndSpellLists.js'
import { domains, patrons } from '../src/data/dndSpells.js'
import { combatSpells, examples } from '../src/data/mobileCharacters.js'

const wizard = examples.find((s) => s.role === 'Mago')
const caster = examples.find((s) => s.role === 'Canalizador')

test('catálogo, domínios e patronos têm descrições de combate', () => {
  for (const [role, list] of Object.entries(spellLists)) {
    for (const label of [
      ...list.spells,
      ...list.cantrips,
      ...Object.values(domains).flat(),
      ...Object.values(patrons).flat(),
    ]) {
      const info = spellDetails({ ...wizard, role }, { label })
      assert.ok(info.description && !info.description.startsWith('Sem descrição'), label)
    }
  }
})
test('magias de ataque, acerto automático, utilidade e sono usam ações distintas', () => {
  const details = (label) => spellDetails(wizard, { label })
  assert.equal(details('Raio de Fogo').formula, '1d10')
  assert.equal(details('Orbe Cromática').formula, '3d8')
  assert.equal(details('Mísseis Mágicos').formula, '3d4 + 3')
  assert.equal(details('Mísseis Mágicos').attack, false)
  assert.equal(details('Luz').quantity, undefined)
  assert.equal(details('Sono').kind, 'PV afetados')
  assert.equal(details('Sono').formula, '5d8')
  assert.equal(
    spellDetails({ ...wizard, role: 'Clérigo' }, { label: 'Curar Ferimentos' }).formula,
    '1d8 + 1',
  )
})
test('Terravoid usa o dano mágico nos exemplos e reconhece dados nas notas da ficha', () => {
  assert.deepEqual(
    combatSpells(caster).map((s) => spellDetails(caster, s).formula),
    ['2d6 + 4', '1d4 + 4'],
  )
  const custom = { ...caster, demo: false, spell: 'Rajada\nDano: 3d6 + 2' }
  const [spell] = combatSpells(custom)
  assert.equal(spell.label, 'Rajada')
  assert.equal(spellDetails(custom, spell).formula, '3d6 + 2')
  assert.equal(spellDetails(custom, { notes: '100d6' }).quantity, undefined)
})
