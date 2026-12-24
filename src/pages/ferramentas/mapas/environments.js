import { blankMap, seededRoll, terrain, generateDungeon } from './dungeon.js'
import { geography, isAtlas } from './geography.js'

export const environments = [
  { label: 'Masmorra', value: 'dungeon', name: 'Nova masmorra' },
  { label: 'Caverna', value: 'cave', name: 'Nova caverna' },
  { label: 'Ambiente externo', value: 'outdoor', name: 'Novo ambiente externo' },
  { label: 'Construção', value: 'building', name: 'Nova construção' },
  { label: 'Mapa regional', value: 'regional', name: 'Nova região' },
  { label: 'Mapa continental', value: 'continental', name: 'Novo continente' },
]
export const environmentDefaults = {
  kind: 'dungeon',
  chambers: 7,
  tunnel: 2,
  crystals: true,
  biome: 'forest',
  river: true,
  road: true,
  riverWidth: 3,
  building: 'tavern',
  wings: 2,
  cities: 6,
  rivers: 3,
  forest: 19,
  mountains: 9,
}

export function generateMap(width, height, seed, settings = {}) {
  const options = { ...environmentDefaults, decoration: 2, torches: true, ...settings }
  if (options.kind === 'dungeon') return generateDungeon(width, height, seed, settings)
  const map = blankMap(width, height)
  map.kind = options.kind
  const roll = seededRoll(seed)
  if (options.kind === 'cave') carveCave(map, options, roll)
  if (options.kind === 'outdoor') landscape(map, options, roll)
  if (options.kind === 'building') floorPlan(map, options, roll)
  if (isAtlas(options.kind)) geography(map, options, roll)
  return map
}

function carveCave(map, options, roll) {
  const { width, height, cells, objects } = map
  map.light = options.crystals ? 'night' : 'warm'
  map.texture = 'rock'
  // Escavar sempre a partir de uma área já conectada. Cada passo toca o anterior.
  function excavate(x, y, radius) {
    for (let dy = -radius; dy <= radius; dy++)
      for (let dx = -radius; dx <= radius; dx++) {
        if (x + dx < 1 || x + dx >= width - 1 || y + dy < 1 || y + dy >= height - 1) continue
        if (dx * dx + dy * dy <= radius * radius) cells[(y + dy) * width + x + dx] = 1
      }
  }
  const centers = [{ x: 2, y: roll(3, height - 4) }]
  const radius = Math.max(2, Math.floor(Math.min(width, height) / Math.sqrt(options.chambers) / 3))
  for (let n = 1; n < options.chambers; n++) {
    // Preferir regiões distantes para evitar sobreposição de câmaras.
    let best,
      score = -1
    for (let attempt = 0; attempt < 18; attempt++) {
      const x = roll(3, width - 4),
        y = roll(3, height - 4)
      const distance = Math.min(...centers.map((c) => (c.x - x) ** 2 + (c.y - y) ** 2))
      if (distance > score) {
        best = { x, y }
        score = distance
      }
    }
    const dist = (c) => Math.abs(c.x - best.x) + Math.abs(c.y - best.y)
    let { x, y } = centers.reduce((a, b) => (dist(a) < dist(b) ? a : b))
    while (x !== best.x || y !== best.y) {
      if (roll(1, dist({ x, y })) <= Math.abs(x - best.x)) x += Math.sign(best.x - x)
      else y += Math.sign(best.y - y)
      excavate(x, y, options.tunnel - 1)
    }
    centers.push(best)
  }
  for (const { x, y } of centers) {
    excavate(x, y, radius)
    for (let n = 0; n < 7; n++) {
      const dx = roll(-radius, radius)
      const dy = roll(-radius + Math.abs(dx), radius - Math.abs(dx))
      excavate(x + dx, y + dy, roll(1, radius))
    }
    const i = y * width + x
    if (options.crystals) objects[i] = 'crystal'
    for (let n = 0; n < options.decoration; n++) {
      const j = i + roll(-1, 1) * width + roll(-1, 1)
      if (!objects[j] && cells[j]) objects[j] = roll(0, 1) ? 'rock' : 'bones'
    }
  }
  objects[centers[0].y * width + 2] = 'stairs'
}

function landscape(map, options, roll) {
  const { width, height, cells, objects } = map
  map.light = 'day'
  map.texture = options.biome === 'desert' ? 'sand' : 'grass'
  cells.fill(1)
  // Um rio contínuo de norte a sul, com ponte em cada cruzamento da estrada.
  if (options.river) {
    let x = roll(Math.floor(width * 0.3), Math.floor(width * 0.6))
    for (let y = 0; y < height; y++) {
      const previous = x
      x = Math.max(2, Math.min(width - options.riverWidth - 2, x + roll(-1, 1)))
      cells.fill(
        terrain.water,
        y * width + Math.min(previous, x),
        y * width + Math.max(previous, x) + options.riverWidth,
      )
    }
  }
  if (options.road) {
    let y = roll(Math.floor(height * 0.3), Math.floor(height * 0.7))
    for (let x = 0; x < width; x++) {
      const previous = y
      if (cells[y * width + x] !== terrain.water)
        y = Math.min(height - 2, Math.max(1, y + roll(-1, 1)))
      for (let row = Math.min(previous, y); row <= Math.max(previous, y) + 1; row++) {
        const i = row * width + x
        cells[i] = cells[i] === terrain.water ? terrain.bridge : terrain.trail
      }
    }
  }
  const density = { forest: 4, plains: 1, desert: 1 }[options.biome]
  const flora = {
    desert: ['cactus', 'cactus', 'cactus', 'palm'],
    forest: ['tree', 'oak', 'cypress', 'grove', 'autumn'],
    plains: ['plant', 'plant', 'oak', 'autumn'],
  }[options.biome]
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1 && roll(1, 100) <= density * options.decoration)
      objects[i] = roll(1, 6) === 1 ? 'rock' : flora[roll(0, flora.length - 1)]
  }
}

function floorPlan(map, options, roll) {
  const { width, height, cells, objects } = map
  const fortress = options.building === 'fort'
  const tavern = options.building === 'tavern'
  map.texture = fortress ? 'stone' : 'wood'
  const center = Math.floor(width / 2)
  const half = Math.max(2, Math.floor(width * (tavern ? 0.18 : fortress ? 0.13 : 0.08)))
  const left = center - half,
    right = center + half
  const top = fortress ? 1 : 2,
    bottom = height - 3
  const fill = (x, y, w, h) => {
    for (let row = y; row < y + h; row++) cells.fill(1, row * width + x, row * width + x + w)
  }
  fill(left, top, right - left + 1, bottom - top + 1)
  cells[(bottom + 1) * width + center] = 2
  objects[bottom * width + center] = 'stairs'
  const wings = options.wings
  for (let n = 0; n < wings; n++) {
    const y = top + Math.floor((n * (bottom - top + 2)) / wings)
    const end = top + Math.floor(((n + 1) * (bottom - top + 2)) / wings) - 2
    for (const side of [-1, 1]) {
      // Nas casas, as alas têm profundidades distintas. A taverna recua junto à entrada.
      const setback = fortress
        ? 0
        : tavern
          ? n === wings - 1
            ? Math.floor(width / 10)
            : 0
          : roll(0, Math.floor(width / 6))
      const x = side < 0 ? Math.min(1 + setback, left - 4) : right + 2
      const last = side < 0 ? left - 2 : Math.max(width - 2 - setback, right + 4)
      const wall = side < 0 ? left - 1 : right + 1
      fill(x, y, last - x + 1, end - y + 1)
      if (fortress) {
        // Bastiões nos quatro cantos, com muralha recuada entre eles.
        for (let row = y; row <= end; row++) {
          if (row >= top + 3 && row <= bottom - 3) cells[row * width + (side < 0 ? x : last)] = 0
        }
      }
      cells[roll(y + 1, end - 1) * width + wall] = 2
      if (options.torches) objects[y * width + wall - side] = 'torch'
      if (!options.decoration) continue
      objects[y * width + x + 1] = fortress ? 'crate' : tavern ? 'barrel' : 'bed'
      const quantity = options.decoration * Math.ceil(((end - y + 1) * (last - x + 1)) / 60)
      for (let j = 1; j < quantity; j++) {
        const i = roll(y, end) * width + roll(x, last)
        if (cells[i] && !objects[i])
          objects[i] = fortress ? 'pillar' : roll(0, 1) ? 'table' : 'plant'
      }
    }
  }
  if (options.decoration) {
    for (let y = top + 1; y < bottom - 1; y += 4) {
      for (const x of [left + 1, right - 1])
        objects[y * width + x] = fortress ? 'pillar' : tavern ? 'table' : 'plant'
    }
    objects[top * width + center] = fortress ? 'crown' : tavern ? 'barrel' : 'table'
  }
}
