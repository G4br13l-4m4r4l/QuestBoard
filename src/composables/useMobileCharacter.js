import { ref, watch } from 'vue'
import { combatWeapons } from '../data/combatWeapons.js'
import { sides, maxDice } from './useDiceRoller.js'
import { resources, normalizeValues } from '../data/mobileCharacters.js'

function storageKey(key) {
  return 'questboard:mobile:' + JSON.stringify([localStorage.getItem('email'), key])
}

export function validRollBonus(value) {
  return Number.isInteger(value) && Math.abs(value) <= 999
}

const diceFields = {
  quantity: (value) => Number.isInteger(value) && value >= 1 && value <= maxDice,
  size: (value) => sides.includes(value),
}

export function useWeaponSettings(sheet) {
  return useItemSettings(sheet, 'weapon', combatWeapons(sheet), {
    ...diceFields,
    attribute: (value) => Object.hasOwn(sheet.attributes, value),
    proficient: (value) => typeof value === 'boolean',
    attack: (value) => value === null || validRollBonus(value),
    bonus: (value) => value === null || validRollBonus(value),
  })
}

export function useSpellSettings(sheet, defaults) {
  const fields = { ...diceFields, modifier: validRollBonus }
  if (sheet?.system !== 'D&D 5e') {
    fields.cost = (value) => Number.isSafeInteger(value) && value >= 0
    fields.quantity = (value) => value === 0 || diceFields.quantity(value)
  }
  return useItemSettings(sheet, 'spell', defaults, fields)
}

function useItemSettings(sheet, type, defaults, fields) {
  const options = ref(defaults.map((item, id) => ({ ...item, id, error: '' })))
  const occurrences = new Map()
  for (const item of options.value) {
    // A posição na lista pode mudar quando a ficha é editada.
    const name = item.label.toLowerCase()
    const index = occurrences.get(name) ?? 0
    occurrences.set(name, index + 1)
    const key = storageKey([type, sheet.combatId ?? sheet.id, name, index])
    const original = defaults[item.id]
    const overrides = {}
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      for (const [field, valid] of Object.entries(fields)) {
        if (saved && Object.hasOwn(saved, field) && valid(saved[field])) {
          item[field] = saved[field]
          overrides[field] = saved[field]
        }
      }
    } catch {
      item.error = 'Não foi possível ler os ajustes deste item.'
    }

    // Somente campos ajustados substituem os valores calculados pela ficha.
    watch(
      () => Object.keys(fields).map((field) => item[field]),
      () => {
        for (const [field, valid] of Object.entries(fields)) {
          if (!valid(item[field])) continue
          if (item[field] === original[field]) delete overrides[field]
          else overrides[field] = item[field]
        }
        try {
          if (Object.keys(overrides).length) localStorage.setItem(key, JSON.stringify(overrides))
          else localStorage.removeItem(key)
          item.error = ''
        } catch {
          item.error = 'Não foi possível salvar os ajustes deste item neste navegador.'
        }
      },
    )
  }
  return { defaults, options }
}

export function useFavorite() {
  const key = storageKey('favorite')
  const favorite = ref(localStorage.getItem(key))
  const error = ref('')
  function toggle(id) {
    try {
      const next = favorite.value === id ? null : id
      if (next) localStorage.setItem(key, next)
      else localStorage.removeItem(key)
      favorite.value = next
      error.value = ''
    } catch {
      error.value = 'Não foi possível salvar o favorito.'
    }
  }
  return { favorite, toggle, error }
}

export function useCombat(sheet) {
  const key = storageKey('combat:' + (sheet.combatId ?? sheet.id))
  const limits = resources(sheet)
  const error = ref('')
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {
    error.value = 'Não foi possível ler o combate anterior.'
  }
  const state = ref({
    values: normalizeValues(limits, saved?.values),
    conditions: Array.isArray(saved?.conditions) ? saved.conditions : [],
    history: Array.isArray(saved?.history) ? saved.history : [],
  })
  function save(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      state.value = next
      error.value = ''
    } catch {
      error.value = 'Não foi possível salvar. Verifique o espaço disponível.'
    }
  }
  function update(label, changes) {
    const { values, conditions, history } = state.value
    const entry = { label, time: new Date().toLocaleTimeString('pt-BR'), values, conditions }
    save({ values, conditions, ...changes, history: [entry, ...history].slice(0, 20) })
  }
  function adjust(key, delta) {
    const previous = state.value.values[key]
    const value = Math.max(0, Math.min(limits[key], previous + delta))
    if (value !== previous)
      update(key + ' · ' + previous + ' → ' + value, {
        values: { ...state.value.values, [key]: value },
      })
  }
  function undo() {
    const [last, ...history] = state.value.history
    if (last)
      save({ values: normalizeValues(limits, last.values), conditions: last.conditions, history })
  }
  return { limits, state, error, adjust, update, undo }
}
