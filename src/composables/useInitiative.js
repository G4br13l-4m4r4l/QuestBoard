import { computed, reactive, watch } from 'vue'

export function useInitiative() {
  const key = 'questboard:initiative:' + (localStorage.getItem('email') || 'guest')
  const state = reactive({ entries: [], currentId: null, round: 1 })
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved?.entries)) Object.assign(state, saved)
  } catch {
    // Ignore malformed local data.
  }
  watch(state, () => localStorage.setItem(key, JSON.stringify(state)))

  const active = computed(() => state.entries.filter((entry) => !entry.skipped))
  const position = computed(() => active.value.findIndex((entry) => entry.id === state.currentId))
  const current = computed(() => active.value[position.value])
  const timeline = computed(() => [
    ...active.value.slice(position.value),
    ...active.value.slice(0, position.value),
  ])
  const canGoBack = computed(() => !!current.value && (position.value > 0 || state.round > 1))

  function add(name) {
    if (!name.trim()) return
    const id = Math.max(0, ...state.entries.map((entry) => entry.id)) + 1
    state.entries.push({ id, name: name.trim(), skipped: false })
    state.currentId ??= id
  }

  function step(direction) {
    if (!current.value || (direction < 0 && !canGoBack.value)) return
    const index = position.value + direction
    const count = active.value.length
    if (index < 0 || index >= count) state.round += direction
    state.currentId = active.value[(index + count) % count].id
  }

  function toggle(entry) {
    if (entry.id === state.currentId) {
      if (active.value.length > 1) step(1)
      else state.currentId = null
    }
    entry.skipped = !entry.skipped
    if (!entry.skipped) state.currentId ??= entry.id
  }

  function remove(index) {
    const entry = state.entries[index]
    if (entry.id === state.currentId) toggle(entry)
    state.entries.splice(index, 1)
    if (!state.entries.length) state.round = 1
  }

  function move(from, to) {
    if (to < 0 || to >= state.entries.length || from === to) return
    const [entry] = state.entries.splice(from, 1)
    state.entries.splice(to, 0, entry)
  }

  function restart() {
    state.round = 1
    state.currentId = active.value[0]?.id ?? null
  }

  return { state, current, timeline, canGoBack, add, step, toggle, remove, move, restart }
}
