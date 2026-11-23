import { menuPages } from './menuPages.js'

const key = 'questboard:missions'
const statusKey = 'questboard:mission-statuses'

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

export function loadMissions() {
  const local = read(key, [])
  const statuses = read(statusKey, {}) || {}
  const examples = menuPages.missoes.groups
    .flatMap((group) => group.items)
    .map((mission) => ({
      ...mission,
      source: 'exemplo',
      status: statuses[mission.id] || mission.status,
    }))
  return [
    ...(Array.isArray(local) ? local.map((mission) => ({ ...mission, source: 'local' })) : []),
    ...examples,
  ]
}

export function saveMission(mission) {
  const missions = read(key, [])
  if (!Array.isArray(missions)) throw new Error('Dados inválidos')
  missions.unshift(mission)
  localStorage.setItem(key, JSON.stringify(missions))
}

export function updateMissionStatus(mission, status) {
  if (mission.source === 'exemplo') {
    const statuses = read(statusKey, {}) || {}
    statuses[mission.id] = status
    localStorage.setItem(statusKey, JSON.stringify(statuses))
  } else {
    const missions = read(key, [])
    if (!Array.isArray(missions)) throw new Error('Dados inválidos')
    const item = missions.find((entry) => entry.id === mission.id)
    if (!item) throw new Error('Missão não encontrada')
    item.status = status
    localStorage.setItem(key, JSON.stringify(missions))
  }
}
