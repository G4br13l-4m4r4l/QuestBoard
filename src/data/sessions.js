const storageKey = 'questboard:sessions'
const fullDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' })

export function formatSessionDate(date) {
  return fullDate.format(new Date(`${date}T12:00:00`))
}

function readSessions() {
  const sessions = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  if (!Array.isArray(sessions)) throw new Error('Dados de sessões inválidos')
  return sessions
}

export function loadSessions() {
  try {
    return readSessions()
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
      .map((session) => ({
        ...session,
        meta: `${formatSessionDate(session.date)} · ${session.time}`,
        icon: 'event',
        tag: 'Planejada',
        color: 'primary',
      }))
  } catch {
    return []
  }
}

export function saveSession(session) {
  const sessions = readSessions()
  sessions.push(session)
  localStorage.setItem(storageKey, JSON.stringify(sessions))
}
