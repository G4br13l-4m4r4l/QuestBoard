import test from 'node:test'
import assert from 'node:assert/strict'
import { combatWeapons, weaponValues } from '../src/data/combatWeapons.js'
import { examples } from '../src/data/mobileCharacters.js'
import { weapons } from '../src/data/characters.js'

const [lyra, thorin, eldrin, naira] = examples
test('Terravoid cobre todas as armas e separa precisão e dano base', () => {
  const options = combatWeapons({ ...lyra, weapons })
  assert.equal(options.length, weapons.length)
  assert.ok(options.every((w) => !w.custom))
  const [sword, bow] = combatWeapons(lyra)
  assert.equal(weaponValues(lyra, sword).attack, 4)
  assert.deepEqual(weaponValues(lyra, bow), { attack: 2, damage: 4, type: 'Físico' })
  assert.deepEqual(weaponValues(naira, combatWeapons(naira)[0]), {
    attack: 4,
    damage: 4,
    type: 'Mágico',
  })
})
test('D&D calcula acuidade e proficiência sem duplicar o dano anotado', () => {
  const [axe, bow] = combatWeapons(thorin)
  assert.deepEqual(weaponValues(thorin, axe), { attack: 5, damage: 3, type: 'Força' })
  assert.deepEqual(weaponValues(thorin, bow), { attack: 4, damage: 2, type: 'Destreza' })
  const [dagger, staff] = combatWeapons(eldrin)
  assert.equal(dagger.size, 4)
  assert.equal(weaponValues(eldrin, dagger).attack, 5)
  assert.equal(weaponValues(eldrin, staff).damage, -1)
})
test('uma entrada por linha ou ponto e vírgula, com ataque e dano explícitos', () => {
  const sheet = {
    ...thorin,
    demo: false,
    weapons:
      'Espada longa, ataque +7, dano 1d8 + 5; Arco longo (ataque +4, dano 1d8 + 2)\nLâmina solar · 1d20 + 6 · 2d6 + 1',
  }
  const items = combatWeapons(sheet)
  assert.deepEqual(
    items.map((w) => [w.label, w.attack, w.quantity, w.size, w.bonus]),
    [
      ['Espada longa', 7, 1, 8, 5],
      ['Arco longo', 4, 1, 8, 2],
      ['Lâmina solar', 6, 2, 6, 1],
    ],
  )
})
test('armas sem fórmula permitem ajuste e ficha vazia mantém ataque livre', () => {
  assert.equal(combatWeapons({ ...lyra, weapons: [] })[0].label, 'Ataque livre')
  assert.equal(combatWeapons({ ...thorin, weapons: 'Montante, Adaga' })[0].quantity, 2)
  assert.equal(combatWeapons({ ...thorin, weapons: 'Lâmina · 99d6' })[0].quantity, 1)
})
