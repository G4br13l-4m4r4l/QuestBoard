import test from 'node:test'
import assert from 'node:assert/strict'
import {
  examples,
  combatSpells,
  resources,
  normalizeValues,
  rollResult,
  checkModifier,
} from '../src/data/mobileCharacters.js'
import { remainingPoints } from '../src/data/characters.js'
import { abilityError } from '../src/data/dnd5e.js'
import { spellFields, validSelection } from '../src/data/dndSpells.js'
import { nextTick } from 'vue'
import {
  useCombat,
  useFavorite,
  useWeaponSettings,
  useSpellSettings,
} from '../src/composables/useMobileCharacter.js'
import { spellDetails, spellFormula } from '../src/data/combatSpells.js'

const [terra, dnd] = examples
test('mago usa apenas truques e magias preparadas do grimório', () => {
  const wizard = examples.find((sheet) => sheet.role === 'Mago')
  assert.equal(abilityError(wizard), '')
  for (const field of spellFields(wizard)) assert.ok(validSelection(field, wizard[field.key]))
  assert.equal(resources(wizard)['Espaços de magia'], 2)
  assert.deepEqual(
    combatSpells(wizard).map((item) => item.cost),
    [0, 0, 0, 1, 1, 1, 1],
  )
  assert.ok(!combatSpells(wizard).some((item) => item.label === 'Detectar Magia'))
})
test('canalizador possui mana e custos distintos para magia e magia inata', () => {
  const caster = examples.find((sheet) => sheet.role === 'Canalizador')
  assert.equal(remainingPoints(caster.attributes), 0)
  assert.equal(resources(caster).Mana, 6)
  assert.deepEqual(
    combatSpells(caster).map((item) => item.cost),
    [2, 1],
  )
})
test('exemplos respeitam a distribuição e os modificadores dos dois sistemas', () => {
  assert.equal(remainingPoints(terra.attributes), 0)
  assert.equal(abilityError(dnd), '')
  assert.equal(checkModifier(terra, 'Força'), 4)
  assert.equal(checkModifier(dnd, 'Força'), 3)
  assert.equal(resources(terra).Mana, 3)
  assert.equal(resources(dnd).Vida, 12)
  assert.equal(resources({ ...dnd, role: 'Bruxo' })['Espaços de magia'], 1)
})
test('aplica o modificador uma vez após escolher o dado', () => {
  assert.equal(rollResult([7], 'Normal', -1).total, 6)
  assert.equal(rollResult([7, 18], 'Vantagem', 3).total, 21)
  assert.equal(rollResult([7, 18], 'Desvantagem', 3).total, 10)
})
test('recursos respeitam máximos alterados e permitem zero', () => {
  assert.deepEqual(normalizeValues({ Vida: 10, Mana: 4 }, { Vida: 15, Mana: 0 }), {
    Vida: 10,
    Mana: 0,
  })
})
function mockStorage(t) {
  const store = new Map()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: (k) => store.delete(k),
    },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return store
}

test('Terravoid persiste custo e dano por magia, ficha e conta e restaura apenas a selecionada', async (t) => {
  const store = mockStorage(t)
  const caster = examples.find((s) => s.role === 'Canalizador')
  const defaults = combatSpells(caster).map((s) => ({ ...s, ...spellDetails(caster, s) }))
  const load = (sheet = caster) => useSpellSettings(sheet, defaults).options.value
  const [wind, light] = load()
  Object.assign(wind, { quantity: 3, size: 8, modifier: -2, cost: 0 })
  light.cost = 4
  await nextTick()
  const saved = load()
  assert.equal(spellFormula(saved[0]), '3d8 − 2')
  assert.deepEqual(
    saved.map((s) => s.cost),
    [0, 4],
  )
  assert.equal(load({ ...caster, id: 'outra' })[0].cost, 2)
  Object.assign(saved[0], defaults[0])
  await nextTick()
  assert.equal(spellFormula(load()[0]), '2d6 + 4')
  assert.deepEqual(
    load().map((s) => s.cost),
    [2, 4],
  )
  store.set('email', 'outra-conta')
  assert.equal(load()[1].cost, 1)
})

test('D&D persiste dados e bônus, preservando o custo e o último valor válido', async (t) => {
  mockStorage(t)
  const wizard = examples.find((s) => s.role === 'Mago')
  const defaults = combatSpells(wizard).map((s) => ({ ...s, ...spellDetails(wizard, s) }))
  const load = () => useSpellSettings(wizard, defaults).options.value
  const [fire] = load()
  Object.assign(fire, { quantity: 2, size: 6, modifier: 5, cost: 3 })
  await nextTick()
  Object.assign(fire, { quantity: 0, size: 7, modifier: 1000 })
  await nextTick()
  assert.equal(spellFormula(load()[0]), '2d6 + 5')
  assert.equal(load()[0].cost, 0)
})

test('ajustes persistem por arma, ficha e conta mesmo após reordenar as armas', async (t) => {
  const store = mockStorage(t)
  const [sword, bow] = useWeaponSettings(terra).options.value
  sword.bonus = 6
  Object.assign(bow, { attribute: 'Agilidade', quantity: 2, size: 6, attack: 0, bonus: -1 })
  await nextTick()
  const reordered = { ...terra, weapons: ['Arco', 'Espada'] }
  const { options, defaults } = useWeaponSettings(reordered)
  assert.deepEqual(options.value[0], { ...bow, id: 0 })
  assert.equal(options.value[1].bonus, 6)
  assert.equal(useWeaponSettings({ ...terra, id: 'outra' }).options.value[0].bonus, null)
  Object.assign(options.value[0], defaults[0])
  await nextTick()
  const restored = useWeaponSettings(terra).options.value
  assert.equal(restored[1].bonus, null)
  assert.equal(restored[0].bonus, 6)
  store.set('email', 'outra-conta')
  assert.equal(useWeaponSettings(terra).options.value[0].bonus, null)
})

test('D&D guarda proficiência e bônus em branco sem substituir o último ajuste válido por um inválido', async (t) => {
  mockStorage(t)
  const [axe] = useWeaponSettings(dnd).options.value
  Object.assign(axe, { proficient: false, bonus: null, attack: 7 })
  await nextTick()
  axe.attack = 1000
  await nextTick()
  const [saved] = useWeaponSettings(dnd).options.value
  assert.equal(saved.attack, 7)
  assert.equal(saved.bonus, null)
  assert.equal(saved.proficient, false)
})

test('exemplos desktop separam combate e ajustes dos exemplos mobile', async (t) => {
  mockStorage(t)
  const caster = examples.find((s) => s.role === 'Canalizador')
  const desktop = { ...caster, combatId: 'desktop:' + caster.id }
  const defaults = combatSpells(caster)
  useCombat(desktop).adjust('Mana', -2)
  useSpellSettings(desktop, defaults).options.value[0].cost = 3
  useWeaponSettings(desktop).options.value[0].bonus = 7
  await nextTick()
  assert.equal(useCombat(desktop).state.value.values.Mana, 4)
  assert.equal(useCombat(caster).state.value.values.Mana, 6)
  assert.equal(useSpellSettings(desktop, defaults).options.value[0].cost, 3)
  assert.equal(useSpellSettings(caster, defaults).options.value[0].cost, 2)
  assert.equal(useWeaponSettings(desktop).options.value[0].bonus, 7)
  assert.equal(useWeaponSettings(caster).options.value[0].bonus, null)
})

test('favorito e combate persistem sem alterar fichas ou outras contas', (t) => {
  const store = mockStorage(t)
  useFavorite().toggle(dnd.id)
  assert.equal(useFavorite().favorite.value, dnd.id)
  const combat = useCombat(dnd)
  combat.adjust('Vida', -50)
  assert.equal(useCombat(dnd).state.value.values.Vida, 0)
  assert.equal(useCombat(terra).state.value.values.Vida, 14)
  combat.undo()
  assert.equal(combat.state.value.values.Vida, 12)
  combat.adjust('Vida', -2)
  assert.equal(store.has('questboard:characters'), false)
  store.set('email', 'outra-conta')
  assert.equal(useFavorite().favorite.value, null)
  assert.equal(useCombat(dnd).state.value.values.Vida, 12)
})
