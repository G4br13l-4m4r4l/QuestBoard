import { illustrations, drawIllustration } from './illustrations.js'
import { themes } from './cartography.js'
import { seededRoll } from './dungeon.js'
export const textures = [
  { value: 'grass', label: 'Relva' },
  { value: 'sand', label: 'Areia' },
  { value: 'rock', label: 'Rocha bruta' },
  { value: 'stone', label: 'Pedra talhada' },
  { value: 'wood', label: 'Tábuas de carvalho' },
  { value: 'mosaic', label: 'Mosaico arcano' },
  { value: 'paper', label: 'Pergaminho' },
]
export const lights = [
  { value: 'day', label: 'Luz natural' },
  { value: 'warm', label: 'Luz de tochas' },
  { value: 'night', label: 'Penumbra' },
]
// Símbolos em coordenadas de 24 × 24, compartilhados pela paleta e pelo mapa.
export const symbols = {
  ...illustrations,
  rock: ['Rocha', '#999196', 'M2 19L4 10L10 4L18 6L22 16L17 21ZM4 10L13 12L18 6M13 12L17 21'],
  cactus: ['Cacto', '#508451', 'M10 22V15H4V6H7V12H10V2H14V15H17V9H20V18H14V22Z'],
  bed: ['Cama', '#b65746', 'M4 2H20V22H4ZM4 10H20M7 4H17V8H7Z'],
  chest: [
    'Baú',
    '#d58b39',
    'M2 10Q2 4 6 4H18Q22 4 22 10V20H2ZM2 11H22M6 4V20M18 4V20M11 10H13V14H11Z',
  ],
  torch: ['Tocha', '#ffb52b', 'M10 13H14L13 23H11ZM12 16C3 16 3 9 7 6L9 10Q13 6 11 1Q22 8 17 14Z'],
  pillar: ['Pilar', '#b6aca0', 'M2 2H22V22H2ZM12 4A8 8 0 1 0 12.1 4ZM12 7A5 5 0 1 0 12.1 7Z'],
  crate: ['Caixote', '#ba7b44', 'M3 3H21V21H3ZM3 3L21 21M3 21L21 3M6 6H18V18H6Z'],
  barrel: ['Barril', '#b77235', 'M12 2A10 10 0 1 0 12.1 2ZM12 5A7 7 0 1 0 12.1 5ZM9 6V18M15 6V18'],
  table: ['Mesa', '#a5693e', 'M5 2H10V22H5ZM14 2H19V22H14ZM1 6H23V18H1ZM2 12H22'],
  bones: [
    'Ossada',
    '#eee1c3',
    'M3 17L21 22M3 22L21 17M8 14C-2 0 26 0 16 14L15 17H9ZM8 10H10V12H8ZM14 10H16V12H14Z',
  ],
  plant: [
    'Arbusto',
    '#83a466',
    'M12 22Q1 22 2 12Q0 5 8 6Q12 -3 17 6Q25 6 21 14Q24 21 12 22ZM12 21L11 7M12 16L17 11M11 13L6 10',
  ],
  stairs: ['Entrada', '#faf0d0', 'M2 21H22V3H17V7H12V12H7V16H2ZM7 16H22M12 12H22M17 7H22'],
  crown: ['Chefe', '#ffc44d', 'M4 19L1 6L8 11L12 2L16 11L23 6L20 19ZM4 16H20'],
  trap: ['Armadilha', '#e36b46', 'M1 20L5 6L9 20L12 2L16 20L20 6L23 20Z'],
  crystal: ['Cristal', '#81e3ff', 'M12 1L20 9L12 23L4 9ZM4 9H20M12 1L9 9L12 23L15 9Z'],
}
const paths = new Map()
export function drawSymbol(ctx, type, x, y, scale = 1, palette = themes.classic) {
  ctx.save()
  ctx.translate(x + (1 - scale) / 2, y + (1 - scale) / 2)
  ctx.scale(scale / 24, scale / 24)
  if (illustrations[type]) {
    drawIllustration(ctx, type, palette)
    ctx.restore()
    return
  }
  const [, color, d] = symbols[type]
  if (!paths.has(type)) paths.set(type, new Path2D(d))
  const path = paths.get(type)
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#fff1ca'
  ctx.lineWidth = 4
  ctx.stroke(path)
  ctx.fillStyle = color
  ctx.fill(path)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = '#301d18'
  ctx.stroke(path)
  ctx.restore()
}

const groundColors = {
  grass: '#a3b879',
  sand: '#e3bf80',
  rock: '#9a948e',
  water: '#4b97ae',
  trail: '#d7b47b',
}
function ground(c, type, palette) {
  const roll = seededRoll(728)
  c.fillStyle = type === 'water' ? palette.sea : groundColors[type]
  c.fillRect(0, 0, 192, 192)
  for (let i = 0; i < 360; i++) {
    const x = roll(0, 191),
      y = roll(0, 191)
    c.strokeStyle = i % 2 ? '#fffbd644' : '#392b2d28'
    c.lineWidth = roll(1, 3)
    c.beginPath()
    c.moveTo(x, y)
    if (type === 'water') c.quadraticCurveTo(x + 6, y + 4, x + 14, y)
    else if (type === 'grass') {
      c.lineTo(x + 3, y + 6)
      c.lineTo(x + 6, y - 1)
    } else if (type === 'rock') {
      c.lineTo(x + 7, y - 3)
      c.lineTo(x + 10, y + 2)
    } else c.lineTo(x + roll(1, 6), y)
    c.stroke()
  }
}

const patterns = new Map()
export function floorPattern(ctx, type, theme) {
  const palette = themes[theme]
  const key = theme + type
  if (patterns.has(key)) return patterns.get(key)
  const tile = document.createElement('canvas')
  tile.width = tile.height = 192
  // A textura é lida repetidamente, inclusive em telas de exportação sem aceleração.
  const c = tile.getContext('2d', { willReadFrequently: true })
  if (groundColors[type]) ground(c, type, palette)
  else {
    c.fillStyle = type === 'wood' ? '#74482b' : '#847868'
    c.fillRect(0, 0, 192, 192)
    for (let y = 0; y < 8; y++)
      for (let x = -1; x < 4; x++) {
        const left = x * 48 + (y % 2) * 24
        const top = y * 24
        const tone = (x + 2 + y * 7) % 3
        if (type === 'mosaic') {
          c.fillStyle = ['#5b898e', '#86a8a6', '#6c9892'][tone]
          c.fillRect(left + 1, top + 1, 47, 23)
          c.fillStyle = '#e5c686'
          c.save()
          c.translate(left + 24, top + 12)
          c.rotate(Math.PI / 4)
          c.fillRect(-5, -5, 10, 10)
          c.restore()
        } else {
          const wood = type === 'wood'
          c.fillStyle = (
            wood ? ['#ca935c', '#d8ac74', '#d19f67'] : ['#d8d0bc', '#cbc1ae', '#e4dac7']
          )[tone]
          c.fillRect(left + 1, top + 1, 47, 23)
          c.fillStyle = '#ffffff52'
          c.fillRect(left + 2, top + 1, 46, 2)
          c.fillStyle = '#59392728'
          for (let n = 1; n <= 5; n++)
            c.fillRect(left + 3 + ((n * 13 + tone * 5) % 19), top + 4 * n, wood ? 23 : 2, 1)
        }
      }
  }
  if (palette.tint && type !== 'water') {
    c.fillStyle = palette.tint
    c.fillRect(0, 0, 192, 192)
  }
  const pattern = ctx.createPattern(tile, 'repeat')
  pattern.setTransform(new DOMMatrix().scale(1 / 48))
  patterns.set(key, pattern)
  return pattern
}

export function illuminate(ctx, map) {
  if (map.light === 'day') return
  ctx.save()
  ctx.fillStyle = map.light === 'night' ? '#0a0d2ab8' : '#1b14314d'
  ctx.fillRect(0, 0, map.width, map.height)
  ctx.globalCompositeOperation = 'screen'
  for (const [i, type] of Object.entries(map.objects)) {
    if (type !== 'torch' && type !== 'crystal') continue
    const x = (i % map.width) + 0.5,
      y = Math.floor(i / map.width) + 0.5
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 4.5)
    const color = type === 'torch' ? '#ffad40' : '#5bdfff'
    glow.addColorStop(0, '#fff1b9')
    glow.addColorStop(0.24, color + 'c5')
    glow.addColorStop(1, color + '00')
    ctx.fillStyle = glow
    ctx.fillRect(x - 4.5, y - 4.5, 9, 9)
  }
  ctx.restore()
}
