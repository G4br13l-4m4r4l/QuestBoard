import { mod, roles } from './dnd5e.js'
import { spellLists } from './dndSpellLists.js'

// Nível 1. Magias conhecidas e espaços de conjuração são recursos distintos.
const limits = {
  Bardo: { cantrips: 2, known: 4 },
  Bruxo: { cantrips: 2, known: 2 },
  Clérigo: { cantrips: 3 },
  Druida: { cantrips: 2 },
  Feiticeiro: { cantrips: 4, known: 2 },
  Mago: { cantrips: 3, known: 6 },
}
export const patrons = {
  Arquifada: ['Fogo das Fadas', 'Sono'],
  Corruptor: ['Mãos Flamejantes', 'Comando'],
  'Grande Antigo': ['Sussurros Dissonantes', 'Riso Histérico de Tasha'],
}
export const domains = {
  Conhecimento: ['Comando', 'Identificação'],
  Enganação: ['Enfeitiçar Pessoa', 'Disfarçar-se'],
  Guerra: ['Auxílio Divino', 'Escudo da Fé'],
  Luz: ['Mãos Flamejantes', 'Fogo das Fadas'],
  Natureza: ['Amizade Animal', 'Falar com Animais'],
  Tempestade: ['Névoa Obscurecente', 'Onda Trovejante'],
  Vida: ['Bênção', 'Curar Ferimentos'],
}

export function spellFields(sheet) {
  const { role, domain, patron } = sheet
  const list = spellLists[role]
  if (!list) return []
  const { cantrips, known } = limits[role]
  const prepared = Math.max(1, 1 + mod(sheet, roles[role].magic))
  const wizard = role === 'Mago'
  const cleric = role === 'Clérigo'
  const automatic = cleric ? (domains[domain] ?? []) : []
  const extra = role === 'Bruxo' ? (patrons[patron] ?? []) : []
  const fields = [
    {
      key: 'cantrips',
      label: 'Truques',
      limit: cantrips,
      options: list.cantrips.filter((name) => !(cleric && domain === 'Luz' && name === 'Luz')),
    },
    {
      key: 'spells',
      label: wizard ? 'Grimório' : known ? 'Magias conhecidas' : 'Magias preparadas',
      limit: known ?? prepared,
      options: [...list.spells, ...extra]
        .filter((name) => !automatic.includes(name))
        .sort((a, b) => a.localeCompare(b, 'pt-BR')),
    },
  ]
  if (wizard)
    fields.push({
      key: 'preparedSpells',
      label: 'Preparadas do grimório',
      limit: Math.min(prepared, known),
      options: sheet.spells ?? [],
    })
  if (cleric && domain === 'Natureza')
    fields.push({
      key: 'natureCantrip',
      label: 'Truque de druida',
      limit: 1,
      options: spellLists.Druida.cantrips.filter((name) => !sheet.cantrips?.includes(name)),
    })
  return fields
}

export function validSelection(field, values) {
  return (
    Array.isArray(values) &&
    values.length === field.limit &&
    new Set(values).size === field.limit &&
    values.every((name) => field.options.includes(name))
  )
}

export function syncSpells(sheet) {
  // Guarda as anotações livres de fichas criadas antes dos seletores.
  for (const key of ['cantrips', 'spells']) {
    if (typeof sheet[key] === 'string') {
      sheet.magicNotes = [sheet.magicNotes, sheet[key]].filter(Boolean).join('\n')
      delete sheet[key]
    }
  }
  if (sheet.role !== 'Clérigo') delete sheet.domain
  if (sheet.role !== 'Bruxo') delete sheet.patron
  const fields = spellFields(sheet)
  for (const key of ['cantrips', 'spells', 'preparedSpells', 'natureCantrip']) {
    const field = fields.find((item) => item.key === key)
    if (!field) {
      delete sheet[key]
      continue
    }
    const current = sheet[key] ?? []
    const kept = current.filter((name) => field.options.includes(name))
    if (!sheet[key] || kept.length !== current.length) sheet[key] = kept
  }
}
