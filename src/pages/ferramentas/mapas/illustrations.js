// Cada camada usa a mesma geometria SVG na paleta e no Canvas.
export const flora = {
  tree: [
    'Pinheiro',
    ['leaf', 'M10 23V19H2L7 12H4L12 1L20 12H17L22 19H14V23Z'],
    ['bud', 'M12 3L6 11H10L5 17H12Z'],
    ['ink', 'M13 12L18 10L14 14Z'],
  ],
  oak: [
    'Carvalho',
    ['shade', 'M9 22L12 12L9 8L15 12L14 22Z'],
    ['leaf', 'M4 15Q-1 12 4 8Q3 3 9 4Q14 -1 17 5Q23 5 21 11Q24 17 16 17L12 15Q7 19 4 15Z'],
    ['bud', 'M4 11Q4 6 9 6Q13 1 16 7L12 9L9 8L7 12Z'],
  ],
  palm: [
    'Palmeira',
    ['shade', 'M6 23Q13 15 12 6L15 7Q14 18 10 23Z'],
    [
      'leaf',
      'M12 9Q5 9 2 16Q1 9 8 7Q2 6 1 8Q6 1 12 6Q17 0 22 4L15 7Q23 6 23 14L16 10Q21 14 18 20Z',
    ],
    ['bud', 'M7 6L13 7L20 4L13 9Z'],
  ],
  cypress: [
    'Cipreste',
    ['leaf', 'M11 23V19Q4 16 12 1Q20 16 13 19V23Z'],
    ['bud', 'M12 5L9 14L12 17Z'],
  ],
  autumn: [
    'Bordo',
    ['shade', 'M10 23V14H14V23Z'],
    ['accent', 'M11 18L2 12L5 11L3 6L9 8L12 1L15 8L21 6L19 11L22 12L13 18Z'],
    ['gold', 'M11 16L6 11L11 13L12 6L13 13L18 11L13 16Z'],
  ],
  grove: [
    'Bosque',
    ['leaf', 'M1 19L6 6L10 13L14 2L18 12L21 8L24 19Z'],
    ['bud', 'M8 20L13 7L18 20ZM2 17L6 10L8 17Z'],
    ['ink', 'M11 20H14V23H11Z'],
  ],
}
export const peaks = {
  mountain: [
    'Montanha',
    ['rock', 'M1 21L8 8L10 10L15 3L23 21Z'],
    ['shade', 'M14 6L21 20H14L16 17L13 13Z'],
    ['snow', 'M10 11L15 4L18 11L15 9L13 12Z'],
    ['ink', 'M4 19L8 11L7 17Z'],
  ],
  summit: [
    'Pico nevado',
    ['rock', 'M0 22L8 10L12 1L22 20L24 22Z'],
    ['shade', 'M12 4L22 21H13L15 17L11 12Z'],
    ['snow', 'M5 15L12 2L19 15L14 12L12 15L10 11Z'],
  ],
  hills: [
    'Colinas',
    ['leaf', 'M1 20Q6 0 14 13Q20 4 23 20Z'],
    ['bud', 'M3 19Q8 6 14 19ZM13 19Q18 11 21 19Z'],
  ],
  volcano: [
    'Vulcão',
    ['rock', 'M1 22L9 9H15L23 22Z'],
    ['shade', 'M13 10L20 21H13Z'],
    ['#ef602c', 'M7 13L9 9H15L18 15L14 13L12 18L10 12Z'],
    ['snow', 'M10 7Q5 4 10 2Q18 0 18 5L14 5L12 8Z'],
  ],
  caveMouth: [
    'Gruta',
    ['rock', 'M1 21L5 8L12 3L19 7L23 21Z'],
    ['ink', 'M6 21Q5 8 12 9Q19 9 18 21Z'],
    ['snow', 'M7 8L12 4L16 7L12 6Z'],
  ],
}
export const buildings = {
  city: [
    'Cidade',
    ['snow', 'M2 21V9H7V12H9V6H15V12H17V9H22V21Z'],
    ['accent', 'M1 9L4 3L8 9ZM8 6L12 1L16 6ZM16 9L20 3L23 9Z'],
    ['ink', 'M10 21V17Q12 13 14 17V21ZM4 11H5V14H4ZM19 11H20V14H19ZM11 8H13V11H11Z'],
  ],
  cottage: [
    'Casa',
    ['snow', 'M4 21V11L12 5L20 11V21Z'],
    ['accent', 'M1 12L12 2L23 12H19L12 6L5 12Z'],
    ['shade', 'M10 21V14H14V21ZM6 13H8V16H6ZM16 13H18V16H16Z'],
  ],
  tower: [
    'Torre',
    ['rock', 'M5 22L8 10L5 8V4H9V6H11V3H14V6H16V4H20V8L17 10L20 22Z'],
    ['shade', 'M14 10H17L19 21H14Z'],
    ['ink', 'M11 22V17H14V22ZM11 10H13V14H11Z'],
  ],
  temple: [
    'Templo',
    ['snow', 'M2 22V19H4V10H20V19H22V22Z'],
    ['accent', 'M1 10L12 2L23 10Z'],
    ['ink', 'M6 11H8V19H6ZM11 11H13V19H11ZM16 11H18V19H16Z'],
    ['gold', 'M10 7L12 5L14 7Z'],
  ],
  mill: [
    'Moinho',
    ['snow', 'M5 22L8 8H16L19 22Z'],
    ['accent', 'M6 8L12 2L18 8Z'],
    ['shade', 'M2 5L5 2L12 10L20 1L22 4L14 11L22 17L19 20L12 12L4 20L2 17L10 11Z'],
    ['ink', 'M11 22V17H14V22Z'],
  ],
  camp: [
    'Acampamento',
    ['gold', 'M1 21L11 4H15L23 21Z'],
    ['accent', 'M5 21L11 7L17 21Z'],
    ['ink', 'M8 21L11 12L14 21Z'],
  ],
  lighthouse: [
    'Farol',
    ['snow', 'M6 22L9 9V5H15V9L18 22Z'],
    ['accent', 'M7 6L12 1L17 6ZM8 11H16L17 15H7Z'],
    ['gold', 'M8 7L1 5V9ZM16 7L23 5V9Z'],
  ],
}
export const illustrations = { ...flora, ...peaks, ...buildings }
const paths = new Map()
export function drawIllustration(ctx, type, palette) {
  const [, base, ...details] = illustrations[type]
  ctx.lineJoin = 'round'
  for (const [color, d] of [base, ...details]) {
    if (!paths.has(d)) paths.set(d, new Path2D(d))
    const shape = paths.get(d)
    ctx.fillStyle = palette[color] ?? color
    ctx.fill(shape)
    ctx.strokeStyle = palette.ink
    ctx.lineWidth = d === base[1] ? 1.6 : 0.65
    ctx.stroke(shape)
  }
}
