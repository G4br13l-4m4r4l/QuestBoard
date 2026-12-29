import test from 'node:test'
import assert from 'node:assert/strict'
import { examples } from '../src/data/characterExamples.js'
import {
  desktopCharacter,
  desktopCombatCharacter,
  desktopCharacters,
  saveDesktopCharacter,
} from '../src/data/desktopCharacters.js'
import { loadCharacters } from '../src/data/characters.js'
import { useFavorite, useCombat } from '../src/composables/useMobileCharacter.js'

function setup(t) {
  const data = new Map()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return data
}

test('favorito no desktop acompanha a vida do exemplo correto e pode ser trocado ou removido', (t) => {
  setup(t)
  const [first, second] = examples
  const { toggle } = useFavorite()
  toggle(first.id)
  useCombat(desktopCombatCharacter(first.id)).adjust('Vida', -3)
  const favorite = desktopCombatCharacter(useFavorite().favorite.value)
  assert.equal(useCombat(favorite).state.value.values.Vida, 11)
  assert.equal(useCombat(first).state.value.values.Vida, 14)
  toggle(second.id)
  assert.equal(useFavorite().favorite.value, second.id)
  toggle(second.id)
  assert.equal(useFavorite().favorite.value, null)
})

test('desktop isola edições dos exemplos por conta e descarta alterações não salvas', (t) => {
  const store = setup(t)
  for (const original of examples) {
    const sheet = desktopCharacter(original.id)
    sheet.name += ' II'
    assert.equal(desktopCharacter(original.id).name, original.name)
    saveDesktopCharacter(sheet)
    assert.equal(desktopCharacter(original.id).name, original.name + ' II')
  }
  assert.deepEqual(loadCharacters(), [])
  store.set('email', 'outra-conta')
  assert.deepEqual(desktopCharacters(), examples)
})

test('desktop mantém validação e armazenamento das fichas locais', (t) => {
  const store = setup(t)
  const local = { ...examples[0], demo: false, id: 'local', name: 'Ayla' }
  store.set('questboard:characters', JSON.stringify([local]))
  assert.equal(desktopCharacters().length, examples.length + 1)
  saveDesktopCharacter({ ...desktopCharacter(local.id), name: 'Mira' })
  assert.equal(loadCharacters()[0].name, 'Mira')
  const invalid = desktopCharacter(examples[0].id)
  invalid.attributes.Força++
  assert.throws(() => saveDesktopCharacter(invalid), /Distribuição inválida/)
  assert.equal(desktopCharacter('inexistente'), undefined)
})
