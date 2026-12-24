import { terrain } from './dungeon.js'

export function draftMap(map) {
  return { ...map, cells: map.cells.slice(), objects: { ...map.objects } }
}
export function changed(map, next) {
  return next.cells.some((cell, i) => cell !== map.cells[i] || next.objects[i] !== map.objects[i])
}

export function bounds(a, b) {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x) + 1,
    height: Math.abs(a.y - b.y) + 1,
  }
}
export function contains(area, p) {
  return (
    area &&
    p.x >= area.x &&
    p.y >= area.y &&
    p.x < area.x + area.width &&
    p.y < area.y + area.height
  )
}
export function place(map, area, x, y) {
  return {
    ...area,
    x: Math.max(0, Math.min(x, map.width - area.width)),
    y: Math.max(0, Math.min(y, map.height - area.height)),
  }
}

function setCell(map, i, value) {
  map.cells[i] = value
  if (![1, terrain.trail, terrain.bridge].includes(value)) delete map.objects[i]
}

// O mapa original continua intacto mesmo quando a origem e o destino se sobrepõem.
export function editArea(map, area, target, action) {
  const next = draftMap(map)
  if (action !== 'copy') {
    for (let y = 0; y < area.height; y++)
      for (let x = 0; x < area.width; x++) {
        setCell(next, (area.y + y) * map.width + area.x + x, 0)
      }
  }
  if (action === 'delete') return next
  for (let y = 0; y < area.height; y++)
    for (let x = 0; x < area.width; x++) {
      const source = (area.y + y) * map.width + area.x + x
      const dx = action === 'rotate' ? area.height - 1 - y : x
      const dy = action === 'rotate' ? x : y
      const dest = (target.y + dy) * map.width + target.x + dx
      next.cells[dest] = map.cells[source]
      if (map.objects[source]) next.objects[dest] = map.objects[source]
      else delete next.objects[dest]
    }
  return next
}

export function fillRegion(map, start, value) {
  const { width, cells } = map
  const first = start.y * width + start.x
  const original = cells[first]
  if (original === value) return
  const queue = [first]
  setCell(map, first, value)
  for (const i of queue) {
    for (const j of [i - 1, i + 1, i - width, i + width]) {
      if (cells[j] !== original || Math.abs((i % width) - (j % width)) > 1) continue
      setCell(map, j, value)
      queue.push(j)
    }
  }
}

// Interpolar os movimentos rápidos mantendo os traços ligados pelos lados das células.
export function brushLine(map, a, b, value, size) {
  const radius = Math.floor(size / 2)
  function stamp(cx, cy) {
    for (let y = Math.max(0, cy - radius); y <= Math.min(map.height - 1, cy + radius); y++) {
      for (let x = Math.max(0, cx - radius); x <= Math.min(map.width - 1, cx + radius); x++) {
        const i = y * map.width + x
        const tile = map.cells[i]
        const crossing =
          (value === terrain.river || value === terrain.trail) &&
          (tile === terrain.bridge ||
            (tile === terrain.river && value === terrain.trail) ||
            (tile === terrain.trail && value === terrain.river))
        setCell(map, i, crossing ? terrain.bridge : value)
      }
    }
  }
  const count = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))
  stamp(a.x, a.y)
  let previous = a
  for (let n = 1; n <= count; n++) {
    const x = Math.round(a.x + ((b.x - a.x) * n) / count)
    const y = Math.round(a.y + ((b.y - a.y) * n) / count)
    if (x !== previous.x && y !== previous.y) stamp(x, previous.y)
    stamp(x, y)
    previous = { x, y }
  }
}
