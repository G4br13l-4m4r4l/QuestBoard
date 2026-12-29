import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

export const sides = [4, 6, 8, 10, 12, 20, 100]
export const maxDice = 20

export function numericRoll(faces) {
  return faces.map((size) => Math.floor(Math.random() * size) + 1)
}

export function useDiceRoller({ lazy = false } = {}) {
  const counts = ref({ 20: 1 })
  const modifier = ref(0)
  const history = shallowRef([])
  const last = shallowRef(null)
  const rolling = ref(false)
  const color = ref('#8440c8')
  const status = ref('loading')
  const groups = computed(() =>
    sides
      .filter((size) => counts.value[size])
      .map((size) => ({
        size,
        quantity: counts.value[size],
        notation: counts.value[size] + 'd' + size,
      })),
  )
  const faces = computed(() =>
    groups.value.flatMap(({ quantity, size }) => Array(quantity).fill(size)),
  )
  const notation = computed(() => groups.value.map((g) => g.notation).join(' + '))
  const validModifier = computed(
    () => Number.isSafeInteger(modifier.value) && Math.abs(modifier.value) <= 999,
  )
  const canRoll = computed(
    () =>
      !rolling.value && status.value !== 'loading' && faces.value.length > 0 && validModifier.value,
  )
  let box
  let timeout
  let disposed = false
  let sequence = 0

  function fallback() {
    box = null
    status.value = 'numeric'
  }
  function prepare() {
    clearTimeout(timeout)
    status.value = 'loading'
    timeout = setTimeout(fallback, 15000)
  }
  if (!lazy) onMounted(prepare)
  function disconnect() {
    clearTimeout(timeout)
    box = null
    status.value = 'idle'
  }
  async function connect(event) {
    const frame = event.target
    try {
      const table = await frame.contentWindow.tableReady
      if (disposed || !frame.isConnected || status.value !== 'loading') return
      clearTimeout(timeout)
      if (!table) return fallback()
      box = table
      status.value = 'ready'
    } catch {
      if (frame.isConnected) fallback()
    }
  }
  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timeout)
    box = null
  })

  function change(size, delta) {
    if (rolling.value) return
    if (size) {
      const next = (counts.value[size] ?? 0) + delta
      if (next < 0 || faces.value.length + delta > maxDice) return
      counts.value[size] = next
    } else {
      counts.value = {}
    }
    history.value = []
    last.value = null
    box?.clear()
  }
  async function roll() {
    if (!canRoll.value) return
    rolling.value = true
    last.value = null
    const dice = faces.value
    const bonus = modifier.value
    let values
    try {
      if (box) {
        const result = await Promise.race([
          box.roll(
            groups.value.map((g) => g.notation),
            { themeColor: color.value },
          ),
          new Promise((_, reject) => {
            timeout = setTimeout(reject, 20000)
          }),
        ])
        values = result.map((die) => die.value)
        if (
          values.length !== dice.length ||
          values.some((n, i) => !Number.isInteger(n) || n < 1 || n > dice[i])
        )
          throw new Error('Resultado inválido')
      }
    } catch {
      if (disposed) return
      fallback()
      values = null
    } finally {
      clearTimeout(timeout)
      rolling.value = false
    }
    if (disposed) return
    values ??= numericRoll(dice)
    const suffix = bonus ? (bonus > 0 ? ' + ' : ' − ') + Math.abs(bonus) : ''
    const entry = {
      id: ++sequence,
      time: new Date().toLocaleTimeString('pt-BR'),
      label: notation.value + suffix,
      detail: values.join(' + ') + suffix,
      total: values.reduce((sum, value) => sum + value, bonus),
      natural: dice.length === 1 && dice[0] === 20 ? values[0] : null,
    }
    last.value = entry
    history.value = [entry, ...history.value]
    return values
  }
  return {
    counts,
    modifier,
    history,
    last,
    rolling,
    color,
    status,
    faces,
    notation,
    validModifier,
    canRoll,
    prepare,
    disconnect,
    connect,
    change,
    roll,
  }
}
