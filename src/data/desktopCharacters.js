import { examples } from './characterExamples.js'
import { loadCharacters, validateCharacter, saveCharacter } from './characters.js'

function exampleKey(id) {
  return 'questboard:desktop:example:' + JSON.stringify([localStorage.getItem('email'), id])
}

function loadExample(example) {
  try {
    const saved = JSON.parse(localStorage.getItem(exampleKey(example.id)))
    if (saved?.id === example.id && saved.system === example.system) {
      validateCharacter(saved)
      return saved
    }
  } catch {
    // Uma cópia local inválida não deve impedir a consulta das demais fichas.
  }
  return structuredClone(example)
}

export function desktopCharacters() {
  return [...loadCharacters(), ...examples.map(loadExample)]
}

export function desktopCharacter(id) {
  const example = examples.find((item) => item.id === id)
  return example ? loadExample(example) : loadCharacters().find((item) => item.id === id)
}

export function desktopCombatCharacter(id) {
  const sheet = desktopCharacter(id)
  // Exemplos editáveis do desktop têm recursos e ajustes próprios.
  return sheet?.demo ? { ...sheet, combatId: 'desktop:' + sheet.id } : sheet
}

export function saveDesktopCharacter(sheet) {
  const example = examples.find((item) => item.id === sheet.id)
  if (!example) return saveCharacter(sheet)
  validateCharacter(sheet)
  localStorage.setItem(exampleKey(sheet.id), JSON.stringify(sheet))
}
