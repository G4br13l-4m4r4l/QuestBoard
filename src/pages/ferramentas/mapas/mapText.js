let nextId = 0
const fontSize = 56
export const textStyles = [
  { label: 'Marfim', color: '#fff3ce', outline: '#28172e' },
  { label: 'Tinta', color: '#251731', outline: '#ffedc2' },
  { label: 'Ouro', color: '#ffd06b', outline: '#3c1f0d' },
  { label: 'Carmim', color: '#9f2337', outline: '#ffe6be' },
]

export function wrapText(text, measure, limit) {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.trim().split(/\s+/)) {
      if (line && measure(line + ' ' + word) > limit) {
        lines.push(line)
        line = ''
      }
      if (line) line += ' '
      for (const char of word) {
        if (line && measure(line + char) > limit) {
          lines.push(line)
          line = ''
        }
        line += char
      }
    }
    lines.push(line)
  }
  return lines
}

// Usar o mesmo desenho nas camadas do Konva e em todas as exportações.
export function makeText(draft, previous, center, map) {
  const note = draft.type === 'note'
  const text = draft.text.trim()
  const bitmap = document.createElement('canvas')
  const ctx = bitmap.getContext('2d')
  const font = note ? '500 56px Arial' : 'bold 56px Georgia'
  ctx.font = font
  const measure = (s) => ctx.measureText(s).width
  const lines = wrapText(text, measure, note ? 740 : 940)
  if (lines.length > 20) throw new RangeError('Use até 20 linhas por item.')
  const padding = note ? 36 : 14
  const leading = fontSize * 1.3
  bitmap.width = Math.ceil(Math.max(...lines.map(measure)) + padding * 2)
  bitmap.height = Math.ceil(lines.length * leading + padding * 2)
  const style = textStyles[draft.style]
  ctx.font = font
  ctx.lineJoin = 'round'
  ctx.textBaseline = 'middle'
  if (note) {
    ctx.fillStyle = style.outline
    ctx.strokeStyle = style.color
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.roundRect(4, 4, bitmap.width - 8, bitmap.height - 8, 16)
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle = style.color
  ctx.strokeStyle = style.outline
  ctx.lineWidth = 8
  ctx.textAlign = note ? 'left' : 'center'
  lines.forEach((line, i) => {
    const x = note ? padding : bitmap.width / 2,
      y = padding + leading * (i + 0.53)
    if (!note) ctx.strokeText(line, x, y)
    ctx.fillText(line, x, y)
  })
  // Preservar o tamanho da fonte ao editar o conteúdo.
  const ratio = previous
    ? previous.width / previous.bitmap.width
    : Math.min(
        (note ? 0.95 : 1.3) / fontSize,
        (map.width * 0.8) / bitmap.width,
        (map.height * 0.8) / bitmap.height,
      )
  return {
    ...draft,
    text,
    bitmap,
    id: previous?.id ?? 'text-' + ++nextId,
    name: (note ? 'Nota · ' : '') + text.replace(/\s+/g, ' ').slice(0, 42),
    x: previous?.x ?? center.x,
    y: previous?.y ?? center.y,
    rotation: previous?.rotation ?? 0,
    width: bitmap.width * ratio,
    height: bitmap.height * ratio,
  }
}

export function hasNotes(map) {
  return map.texts.some((item) => item.type === 'note')
}

export function exportLayers(map, includeNotes) {
  return [...map.images, ...map.texts.filter((item) => includeNotes || item.type !== 'note')]
}
