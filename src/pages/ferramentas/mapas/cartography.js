export const themes = {
  classic: {
    label: 'Pergaminho antigo',
    paper: ['#f0dfb5', '#d6b87e', '#af8754'],
    ink: '#422e24',
    gold: '#f5d287',
    accent: '#b8472b',
    sea: '#538f99',
    river: '#8ed3d9',
    leaf: '#426841',
    bud: '#8ba855',
    rock: '#af9270',
    shade: '#6e5544',
    snow: '#fff2ce',
    grid: '#593d2852',
  },
  jade: {
    label: 'Reinos de jade',
    paper: ['#e2edb5', '#a4c489', '#689877'],
    ink: '#183e36',
    gold: '#fee09c',
    accent: '#c55a27',
    sea: '#196373',
    river: '#80eee3',
    leaf: '#1e6550',
    bud: '#82c463',
    rock: '#a2ac88',
    shade: '#476358',
    snow: '#fffdd9',
    grid: '#214d484d',
    tint: '#40845d52',
  },
  frost: {
    label: 'Norte glacial',
    paper: ['#f5fcff', '#c3dcea', '#88a9cd'],
    ink: '#253856',
    gold: '#f3fcff',
    accent: '#a22f46',
    sea: '#3c618c',
    river: '#8fd9ff',
    leaf: '#346371',
    bud: '#a5d9ce',
    rock: '#97abcc',
    shade: '#54678b',
    snow: '#ffffff',
    grid: '#27376852',
    tint: '#97cbff8a',
  },
  arcane: {
    label: 'Atlas arcano',
    paper: ['#695082', '#413361', '#251c3f'],
    ink: '#21152f',
    gold: '#ffe3a1',
    accent: '#f18998',
    sea: '#1a2349',
    river: '#79e5ed',
    leaf: '#2d797b',
    bud: '#84dbcd',
    rock: '#af92d4',
    shade: '#644889',
    snow: '#fff1d9',
    grid: '#f2d4ff42',
    tint: '#502b7da1',
  },
  ember: {
    label: 'Terras vulcânicas',
    paper: ['#b06c4d', '#77433c', '#412632'],
    ink: '#301d25',
    gold: '#ffdc91',
    accent: '#f27730',
    sea: '#273846',
    river: '#89cdd3',
    leaf: '#8a4637',
    bud: '#e29b4a',
    rock: '#c67f59',
    shade: '#753a39',
    snow: '#ffd090',
    grid: '#ffdeaa42',
    tint: '#923c2685',
  },
}
export const themeOptions = Object.entries(themes).map(([value, { label }]) => ({ value, label }))
export const compassStyles = { none: 'Sem rosa', nautical: 'Náutica', sun: 'Solar', rune: 'Rúnica' }
export const frames = { none: 'Sem borda', chart: 'Carta náutica', royal: 'Real', rune: 'Rúnica' }
export const corners = {
  nw: 'Superior esquerdo',
  ne: 'Superior direito',
  sw: 'Inferior esquerdo',
  se: 'Inferior direito',
}
export const defaultStyle = {
  theme: 'classic',
  frame: 'none',
  compass: 'none',
  corner: 'se',
  diameter: 5,
}

function frame(ctx, w, h, kind, p) {
  const rect = (offset, color, weight) => {
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.strokeRect(offset, offset, w - 2 * offset, h - 2 * offset)
  }
  rect(0.14, p.ink, 0.28)
  rect(0.16, p.gold, 0.14)
  rect(0.36, p.ink, 0.065)
  if (kind === 'chart') {
    ctx.setLineDash([0.6, 0.6])
    rect(0.16, p.ink, 0.14)
    ctx.setLineDash([])
  }
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.translate(i === 1 || i === 2 ? w : 0, i >= 2 ? h : 0)
    ctx.rotate((i * Math.PI) / 2)
    const length = i % 2 ? h : w
    ctx.fillStyle = p.ink
    ctx.strokeStyle = p.gold
    ctx.lineWidth = 0.045
    const corner = new Path2D('M0 0H1.65L1 .34L.72 .72L.34 1L0 1.65Z')
    ctx.fill(corner)
    ctx.stroke(corner)
    ctx.fillStyle = p.gold
    ctx.fill(new Path2D('M.13 .13L.7 .31L.38 .38L.31 .7Z'))
    if (kind === 'royal') {
      const flourish = new Path2D(
        'M.25 2.4Q.4 1 .95 .95C1.7 .2 2.2 1.6 1.4 1.4C1.1 1.2 1.5 .92 1.6 1.18M.95 .95Q1 .4 2.4 .25',
      )
      ctx.lineWidth = 0.17
      ctx.strokeStyle = p.ink
      ctx.stroke(flourish)
      ctx.lineWidth = 0.067
      ctx.strokeStyle = p.gold
      ctx.stroke(flourish)
    }
    if (kind === 'rune') {
      for (let j = 2; j < length - 1; j += 2) {
        ctx.beginPath()
        ctx.moveTo(j - 0.36, 0.15)
        ctx.lineTo(j, 0.55)
        ctx.lineTo(j + 0.36, 0.15)
        ctx.closePath()
        ctx.fillStyle = p.ink
        ctx.fill()
        ctx.stroke()
      }
    }
    ctx.restore()
  }
}

function compass(ctx, kind, p) {
  function ring(radius, color, weight, fill) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, 2 * Math.PI)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.stroke()
  }
  ring(46, p.ink, 1.5, kind === 'rune' ? p.ink : p.snow)
  const ink = kind === 'rune' ? p.gold : p.ink
  ring(43, ink, 0.8)
  ring(31, ink, 0.9)
  ring(26, ink, 0.65)
  for (let i = 0; i < 64; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 32)
    ctx.fillStyle = ink
    ctx.fillRect(-0.45, 26, 0.9, i % 4 ? 2 : 5)
    ctx.restore()
  }
  const rays = kind === 'sun' ? 16 : 8
  for (let i = rays - 1; i >= 0; i--) {
    ctx.save()
    ctx.rotate((2 * Math.PI * i) / rays)
    const length = i % (rays / 4) === 0 ? 31 : kind === 'sun' ? 25 : 20
    ctx.beginPath()
    ctx.moveTo(-5, 0)
    ctx.lineTo(0, -length)
    ctx.lineTo(5, 0)
    ctx.closePath()
    ctx.fillStyle = i === 0 ? p.accent : p.gold
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.lineWidth = 0.85
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -length)
    ctx.lineTo(5, 0)
    ctx.closePath()
    ctx.fillStyle = kind === 'rune' ? p.shade : p.ink
    ctx.fill()
    ctx.restore()
  }
  ring(kind === 'sun' ? 10 : 5, ink, 1.3, p.accent)
  ring(2, p.ink, 0.5, p.gold)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 11px Georgia'
  ctx.fillStyle = ink
  ctx.fillText('N', 0, -36)
  ctx.fillText('S', 0, 37)
  ctx.fillText('L', 37, 0)
  ctx.fillText('O', -37, 0)
}

// A moldura é interna. Não muda a área de impressão nem o tamanho das células.
export function drawCartography(ctx, map) {
  const { width, height, style } = map
  const p = themes[style.theme]
  ctx.save()
  ctx.lineJoin = 'round'
  if (style.frame !== 'none') frame(ctx, width, height, style.frame, p)
  if (style.compass !== 'none') {
    const d = Math.min(style.diameter, width * 0.35, height * 0.35)
    const inset = d / 2 + 0.55
    ctx.translate(
      style.corner.endsWith('e') ? width - inset : inset,
      style.corner.startsWith('s') ? height - inset : inset,
    )
    ctx.scale(d / 100, d / 100)
    compass(ctx, style.compass, p)
  }
  ctx.restore()
}
