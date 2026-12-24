import { defaultStyle } from './cartography.js'

export const defaults = {
  rooms: 12,
  roomSize: 'medium',
  corridorWidth: 1,
  loops: 2,
  secrets: 2,
  decoration: 2,
  traps: 2,
  boss: true,
  treasure: true,
  torches: true,
}
export const maxRooms = (w, h) => Math.min(60, Math.floor(w / 7) * Math.floor(h / 7))

export const terrain = { water: 4, trail: 5, bridge: 6, river: 7 }

export function terrainAfterStroke(current, value) {
  if (value === terrain.trail && (current === terrain.river || current === terrain.bridge))
    return terrain.bridge
  if (value === terrain.river && (current === terrain.trail || current === terrain.bridge))
    return terrain.bridge
  return value
}

export function blankMap(width, height) {
  return {
    kind: 'dungeon',
    style: { ...defaultStyle },
    width,
    height,
    cells: new Uint8Array(width * height),
    objects: {},
    images: [],
    texts: [],
    texture: 'stone',
    light: 'warm',
  }
}

export function paint(map, tool, start, end, object = 'chest') {
  const { width, cells, objects } = map
  const index = end.y * width + end.x
  const source = start.y * width + start.x
  if (tool === 'object') {
    if (object === 'remove') delete objects[index]
    else if ([1, terrain.trail, terrain.bridge].includes(cells[index])) {
      if (source !== index && objects[source]) {
        objects[index] = objects[source]
        delete objects[source]
      } else objects[index] = object
    }
    return
  }
  if (tool === 'door') {
    cells[index] = 2
    delete objects[index]
    return
  }
  const value = terrain[tool] ?? (tool === 'erase' ? 0 : tool === 'secret' ? 3 : 1)
  const left = Math.min(start.x, end.x),
    right = Math.max(start.x, end.x)
  const top = Math.min(start.y, end.y),
    bottom = Math.max(start.y, end.y)
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (
        (tool === 'corridor' || tool === 'secret' || tool === 'trail' || tool === 'river') &&
        y !== start.y &&
        x !== end.x
      )
        continue
      const i = y * width + x
      // Arrastar entre duas salas preserva as extremidades e os objetos existentes.
      if (tool === 'secret' && cells[i] && source !== index) continue
      const next = terrainAfterStroke(cells[i], value)
      if (next === terrain.bridge && cells[i] === terrain.bridge) continue
      cells[i] = next
      if (cells[i] !== 1 && !(tool === 'trail' && objects[i] === 'city')) delete objects[i]
    }
  }
}

export function seededRoll(seed) {
  let state = Number(seed) >>> 0
  function roll(min, max) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return min + Math.floor((state / 4294967296) * (max - min + 1))
  }
  return roll
}

export function generateDungeon(width, height, seed, settings = {}) {
  const options = { ...defaults, ...settings }
  const map = blankMap(width, height)
  const { cells, objects } = map
  const rooms = []
  const roll = seededRoll(seed)
  const pick = (list) => list[roll(0, list.length - 1)]
  function connect(a, b) {
    // Sobrepor os dois retângulos na curva mantém a largura em qualquer direção.
    const low = Math.floor((options.corridorWidth - 1) / 2)
    const high = options.corridorWidth - 1 - low
    paint(
      map,
      'room',
      { x: Math.min(a.x, b.x) - low, y: a.y - low },
      { x: Math.max(a.x, b.x) + high, y: a.y + high },
    )
    paint(
      map,
      'room',
      { x: b.x - low, y: Math.min(a.y, b.y) - low },
      { x: b.x + high, y: Math.max(a.y, b.y) + high },
    )
  }
  // Cada metade recebe apenas a quantidade de salas que cabe em blocos de 7 × 7.
  function divide(x, y, w, h, count) {
    if (count === 1) {
      const size = (n) =>
        options.roomSize === 'large'
          ? n - 2
          : options.roomSize === 'small'
            ? roll(4, Math.min(6, n - 2))
            : roll(Math.max(4, Math.floor(n * 0.55)), n - 2)
      const rw = size(w),
        rh = size(h)
      const left = x + roll(1, w - rw - 1),
        top = y + roll(1, h - rh - 1)
      paint(map, 'room', { x: left, y: top }, { x: left + rw - 1, y: top + rh - 1 })
      const room = { x: left + Math.floor(rw / 2), y: top + Math.floor(rh / 2), left, top, rw, rh }
      rooms.push(room)
      return room
    }
    const horizontal = h > w
    const length = horizontal ? h : w
    const across = Math.floor((horizontal ? w : h) / 7)
    const blocks = Math.floor(length / 7)
    const split = roll(Math.ceil(blocks * 0.3), Math.floor(blocks * 0.7))
    const cut = split * 7 + roll(0, length % 7)
    const first = Math.min(
      count - 1,
      split * across,
      Math.max(1, count - (blocks - split) * across, Math.round((count * split) / blocks)),
    )
    const a = horizontal ? divide(x, y, w, cut, first) : divide(x, y, cut, h, first)
    const b = horizontal
      ? divide(x, y + cut, w, h - cut, count - first)
      : divide(x + cut, y, w - cut, h, count - first)
    connect(a, b)
    return pick([a, b])
  }
  options.rooms = Math.min(options.rooms, maxRooms(width, height))
  divide(0, 0, width, height, options.rooms)
  for (let i = 0; i < options.loops; i++) {
    const a = pick(rooms)
    connect(a, pick(rooms.filter((r) => r !== a)))
  }

  // Os atalhos usam apenas rocha, sem substituir os caminhos obrigatórios.
  const gaps = []
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      if (!cells[i]) continue
      for (const step of [1, width]) {
        const gap = []
        for (let j = i + step; !cells[j] && j < cells.length && j % width !== 0; j += step)
          gap.push(j)
        if (gap.length && cells[i + step * (gap.length + 1)]) gaps.push(gap)
      }
    }
  for (let n = 0; n < options.secrets && gaps.length; n++) {
    const gap = pick(gaps)
    for (const i of gap) cells[i] = 3
    for (let j = gaps.length - 1; j >= 0; j--) {
      if (
        gaps[j].some(
          (i) => cells[i] || gap.some((k) => Math.abs(k - i) <= 1 || Math.abs(k - i) === width),
        )
      )
        gaps.splice(j, 1)
    }
  }

  const index = (r) => r.y * width + r.x
  const entrance = rooms[0]
  const distance = (r) => Math.abs(r.x - entrance.x) + Math.abs(r.y - entrance.y)
  const boss = rooms.reduce((a, b) => (distance(a) > distance(b) ? a : b))
  objects[index(entrance)] = 'stairs'
  if (options.boss) objects[index(boss)] = 'crown'
  if (options.treasure) {
    const room = pick(rooms.filter((r) => r !== entrance))
    objects[room.top * width + room.left + 1] = 'chest'
  }
  for (const r of rooms) {
    const corner = r.top * width + r.left
    if (options.torches) objects[corner] = 'torch'
    for (let n = 0; n < options.decoration; n++) {
      const i = (r.top + roll(0, r.rh - 1)) * width + r.left + roll(0, r.rw - 1)
      if (!objects[i]) objects[i] = pick(['crate', 'pillar', 'barrel', 'table', 'bones', 'plant'])
    }
  }
  const free = []
  cells.forEach((tile, i) => {
    if (tile === 1 && !objects[i]) free.push(i)
  })
  for (let n = 0; n < options.traps && free.length; n++) {
    const [i] = free.splice(roll(0, free.length - 1), 1)
    objects[i] = 'trap'
  }
  return map
}
