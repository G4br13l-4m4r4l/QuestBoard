import { combatStats, loadCharacters, modifier } from './characters.js'
import { mod, roles } from './dnd5e.js'
import { domains } from './dndSpells.js'

import { examples } from './characterExamples.js'
export { examples }

export function combatSpells(sheet) {
  if (sheet.system !== 'D&D 5e') {
    return ['spell', 'innateSpell']
      .filter((key) => sheet[key])
      .map((key) => ({
        label: sheet[key].split(/\r?\n/)[0],
        notes: sheet[key],
        type: key === 'spell' ? sheet.element : 'Inata · ' + sheet.birthElement,
        cost: sheet.manaCosts?.[key] ?? 1,
      }))
  }
  const cleric = sheet.role === 'Clérigo'
  const list = (items) => (Array.isArray(items) ? items : [])
  const tricks = [...list(sheet.cantrips), ...list(sheet.natureCantrip)]
  if (cleric && sheet.domain === 'Luz') tricks.push('Luz')
  const spells = list(sheet.role === 'Mago' ? sheet.preparedSpells : sheet.spells)
  const extra = cleric ? list(domains[sheet.domain]) : []
  return [
    ...tricks.map((label) => ({ label, type: 'Truque', cost: 0 })),
    ...[...spells, ...extra].map((label) => ({ label, type: '1º círculo', cost: 1 })),
  ]
}

export function mobileSheets() {
  return [...loadCharacters(), ...examples]
}

export function checkModifier(sheet, attribute) {
  return sheet.system === 'D&D 5e' ? mod(sheet, attribute) : modifier(sheet.attributes[attribute])
}

export function resources(sheet) {
  const stats = combatStats(sheet)
  const limits = { Vida: stats['Vida máxima'] }
  if (sheet.system === 'D&D 5e') {
    limits['Dado de vida'] = 1
    if (roles[sheet.role].magic) limits['Espaços de magia'] = sheet.role === 'Bruxo' ? 1 : 2
    if (sheet.role === 'Guerreiro') limits['Retomar o fôlego'] = 1
  } else {
    limits.Mana = stats['Mana máxima']
    if (sheet.role === 'Guerreiro') limits.Fortalecimento = 1
    if (sheet.role === 'Ladino') limits.Eficiência = 2
  }
  return limits
}

export function normalizeValues(limits, values = {}) {
  return Object.fromEntries(
    Object.entries(limits).map(([key, max]) => [
      key,
      Number.isInteger(values?.[key]) ? Math.max(0, Math.min(max, values[key])) : max,
    ]),
  )
}

export function rollResult(values, mode, bonus) {
  const kept =
    mode === 'Vantagem'
      ? Math.max(...values)
      : mode === 'Desvantagem'
        ? Math.min(...values)
        : values[0]
  return { values, kept, bonus, total: kept + bonus, mode }
}
