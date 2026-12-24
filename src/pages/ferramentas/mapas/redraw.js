const emitsLight = (type) => type === 'torch' || type === 'crystal'

// O pincel altera o rascunho no lugar. Guarde os valores vistos no último quadro.
export function createRedrawTracker() {
  let previous
  let cells
  let objects

  return (map, grid) => {
    const { width, height, kind, texture, light, hideSecrets, style } = map
    const settings = [
      width,
      height,
      kind,
      texture,
      light,
      hideSecrets,
      grid,
      style.theme,
      style.frame,
      style.compass,
      style.corner,
      style.diameter,
    ]
    const full = !previous || settings.some((value, i) => value !== previous[i])
    previous = settings
    if (full) {
      cells = map.cells.slice()
      objects = Array.from(cells, (_, i) => map.objects[i])
      return { left: 0, top: 0, right: width, bottom: height }
    }

    let left = width,
      top = height,
      right = 0,
      bottom = 0
    for (let i = 0; i < cells.length; i++) {
      const type = map.objects[i]
      if (cells[i] === map.cells[i] && objects[i] === type) continue
      // Incluir o halo antigo e o novo, ou as paredes e símbolos adjacentes.
      const halo =
        light !== 'day' && objects[i] !== type && (emitsLight(type) || emitsLight(objects[i]))
      const margin = halo ? 5 : 2
      const x = i % width,
        y = Math.floor(i / width)
      left = Math.min(left, x - margin)
      top = Math.min(top, y - margin)
      right = Math.max(right, x + margin + 1)
      bottom = Math.max(bottom, y + margin + 1)
      cells[i] = map.cells[i]
      objects[i] = type
    }
    if (!right) return null
    return {
      left: Math.max(0, left),
      top: Math.max(0, top),
      right: Math.min(width, right),
      bottom: Math.min(height, bottom),
    }
  }
}
