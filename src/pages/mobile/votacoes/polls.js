import { menuPages } from '@/data/menuPages.js'

export function loadPolls() {
  let local = []
  try {
    const data = JSON.parse(localStorage.getItem('questboard:polls') || '[]')
    if (Array.isArray(data)) local = data
  } catch {
    local = []
  }
  const examples = menuPages.votacoes.groups[0].items
  return [
    ...local.map((item) => ({ ...item, source: 'local' })),
    ...examples.map((item) => ({ ...item, source: 'exemplo' })),
  ]
}

export function answerKey(poll) {
  return (
    'questboard:answer:' + JSON.stringify([localStorage.getItem('email'), poll.source, poll.id])
  )
}

export function closed(poll) {
  return !!poll.endDate && new Date(poll.endDate + 'T23:59:59.999') < new Date()
}
