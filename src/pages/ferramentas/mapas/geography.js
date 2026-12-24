import { terrain } from './dungeon.js'

export const isAtlas = (kind) => kind === 'regional' || kind === 'continental'

// Ruído de valor em três escalas para formar áreas contínuas com bordas irregulares.
function noise(width, height, roll) {
  const mix = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t)
  const result = new Float32Array(width * height)
  for (const frequency of [4, 8, 16]) {
    const stride = frequency + 1
    const values = Array.from({ length: stride * stride }, () => roll(-1000, 1000) / 1000)
    for (let i = 0; i < result.length; i++) {
      const x = ((i % width) * frequency) / width,
        y = (Math.floor(i / width) * frequency) / height
      const index = Math.floor(y) * stride + Math.floor(x)
      const row = (j) => mix(values[j], values[j + 1], x % 1)
      result[i] += (mix(row(index), row(index + stride), y % 1) * 4) / frequency
    }
  }
  return result
}

function largestLand(cells, neighbors) {
  const seen = new Uint8Array(cells.length)
  let largest = []
  cells.forEach((tile, i) => {
    if (seen[i] || tile === terrain.water) return
    const land = [i]
    seen[i] = 1
    for (const current of land) {
      for (const j of neighbors[current]) {
        if (!seen[j] && cells[j] !== terrain.water) {
          seen[j] = 1
          land.push(j)
        }
      }
    }
    if (land.length > largest.length) largest = land
  })
  return largest
}

// Busca de custo mínimo com filas por custo inteiro. Os rios penalizam subidas
// e as estradas preferem planícies e caminhos já traçados.
function route(start, neighbors, goal, cost) {
  const dist = new Float64Array(neighbors.length).fill(Infinity)
  const parent = new Int32Array(neighbors.length).fill(-1)
  const buckets = [[start]]
  dist[start] = 0
  for (let d = 0; d < buckets.length; d++) {
    for (const i of buckets[d] ?? []) {
      if (dist[i] !== d) continue
      if (goal(i)) {
        const path = []
        for (let j = i; j !== -1; j = parent[j]) path.push(j)
        return path
      }
      for (const j of neighbors[i]) {
        const next = d + cost(i, j)
        if (next >= dist[j]) continue
        dist[j] = next
        parent[j] = i
        buckets[next] ??= []
        buckets[next].push(j)
      }
    }
  }
  return []
}

export function geography(map, options, roll) {
  const { width, height, cells, objects } = map
  const continent = map.kind === 'continental'
  map.texture = 'paper'
  map.style = { ...map.style, frame: 'chart', compass: continent ? 'nautical' : 'none' }
  map.light = 'day'
  const coast = noise(width, height, roll)
  const elevation = noise(width, height, roll)
  const moisture = noise(width, height, roll)
  const neighbors = Array.from(cells, (_, i) =>
    [i - 1, i + 1, i - width, i + width].filter(
      (j) => j >= 0 && j < cells.length && Math.abs((j % width) - (i % width)) <= 1,
    ),
  )
  const edge = (i) => neighbors[i].length < 4
  for (let i = 0; i < cells.length; i++) {
    const x = (((i % width) + 0.5) * 2) / width - 1,
      y = ((Math.floor(i / width) + 0.5) * 2) / height - 1
    const radius = Math.hypot(x, y)
    const sea = continent
      ? edge(i) || radius > Math.max(0.5, 0.82 + 0.28 * coast[i])
      : radius > 0.55 && coast[i] < -0.78
    cells[i] = sea ? terrain.water : 1
    elevation[i] += (1 - radius) * 0.55
  }
  const land = largestLand(cells, neighbors)
  const coastOrEdge = (i) => edge(i) || neighbors[i].some((j) => cells[j] === terrain.water)
  const inland = new Uint16Array(cells.length)
  const queue = land.filter(coastOrEdge)
  for (const i of queue) {
    for (const j of neighbors[i]) {
      if (cells[j] === 1 && !inland[j] && !coastOrEdge(j)) {
        inland[j] = inland[i] + 1
        queue.push(j)
      }
    }
  }
  const variation = Uint8Array.from(cells, () => roll(0, 5))
  const distance = (a, b) =>
    Math.hypot((a % width) - (b % width), Math.floor(a / width) - Math.floor(b / width))
  // Distribuir nascentes nas elevações mais altas e conduzi-las ao litoral ou a outro rio.
  // Só o último ponto escolhido pode reduzir a distância mínima já calculada.
  const nearest = new Float64Array(cells.length).fill(10)
  let lastSource
  for (let n = 0; n < options.rivers; n++) {
    let best = -1,
      score = -Infinity
    for (const i of land) {
      if (cells[i] !== 1 || coastOrEdge(i) || neighbors[i].some((j) => cells[j] === terrain.river))
        continue
      if (n) nearest[i] = Math.min(nearest[i], distance(i, lastSource))
      const spacing = nearest[i]
      const rank = elevation[i] + spacing * 0.18 + Math.min(12, inland[i]) * 0.25
      if (rank > score) {
        best = i
        score = rank
      }
    }
    if (best < 0) break
    lastSource = best
    const path = route(
      best,
      neighbors,
      (i) => coastOrEdge(i) || cells[i] === terrain.river,
      (i, j) => 1 + variation[j] + Math.max(0, Math.round(24 * (elevation[j] - elevation[i]))),
    )
    for (const i of path) cells[i] = terrain.river
  }
  nearest.fill(18)
  const towns = []
  const nearWater = (i) =>
    neighbors[i].some((j) => [terrain.water, terrain.river].includes(cells[j]))
  for (let n = 0; n < options.cities; n++) {
    let best = -1,
      score = -Infinity
    for (const i of land) {
      if (objects[i] || cells[i] !== 1) continue
      if (n) nearest[i] = Math.min(nearest[i], distance(i, towns[n - 1]))
      const spacing = nearest[i]
      const rank =
        spacing + (nearWater(i) ? 1.6 : 0) - elevation[i] - (edge(i) ? 4 : 0) + roll(0, 100) / 100
      if (rank > score) {
        best = i
        score = rank
      }
    }
    if (best < 0) break
    towns.push(best)
    objects[best] = 'city'
  }

  // Cada nova cidade se liga à rede existente, sem atravessar o oceano.
  if (options.road) {
    const connected = new Set([towns[0]])
    for (const town of towns.slice(1)) {
      const path = route(
        town,
        neighbors,
        (i) => connected.has(i),
        (_, j) => {
          if (cells[j] === terrain.water) return Infinity
          if (cells[j] === terrain.river) return 16
          return 2 + variation[j] + Math.round(Math.max(0, elevation[j]) * 6)
        },
      )
      for (const i of path) {
        connected.add(i)
        cells[i] = [terrain.river, terrain.bridge].includes(cells[i])
          ? terrain.bridge
          : terrain.trail
      }
    }
  }
  const free = land.filter((i) => cells[i] === 1 && !objects[i])
  function populate(indices, field, percent, type) {
    const ranked = indices.slice().sort((a, b) => field[b] - field[a])
    const variants =
      type === 'tree'
        ? ['tree', 'tree', 'oak', 'grove', 'cypress']
        : ['mountain', 'mountain', 'summit', 'hills']
    ranked.slice(0, Math.round((indices.length * percent) / 100)).forEach((i, n) => {
      objects[i] = n === 0 ? type : variants[roll(0, variants.length - 1)]
    })
  }
  populate(free, elevation, options.mountains, 'mountain')
  populate(
    free.filter((i) => !objects[i]),
    moisture,
    options.forest,
    'tree',
  )
}
