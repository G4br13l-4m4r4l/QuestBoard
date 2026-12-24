import { themes, drawCartography } from './cartography.js'
import { flora, peaks, buildings } from './illustrations.js'
import { terrain } from './dungeon.js'
import { isAtlas } from './geography.js'
import { drawRoutes } from './atlasArt.js'
import { drawImages } from './mapImages.js'
import { exportLayers } from './mapText.js'
import { printPdf } from './printMap.js'
import { drawSymbol, floorPattern, illuminate } from './art.js'
export const cellSize = 24

// Mesmo desenho para a camada do editor e para a exportação, sem a câmera.
export function renderMap(canvas, map, grid, scale = 1, region) {
  const { width, height, cells } = map
  const { theme } = map.style
  const palette = themes[theme]
  const size = cellSize * scale
  if (canvas.width !== width * size) canvas.width = width * size
  if (canvas.height !== height * size) canvas.height = height * size
  const ctx = canvas.getContext('2d')
  ctx.setTransform(size, 0, 0, size, 0, 0)
  ctx.save()
  const { left, top, right, bottom } = region ?? { left: 0, top: 0, right: width, bottom: height }
  if (right - left < width || bottom - top < height) {
    ctx.beginPath()
    ctx.rect(left, top, right - left, bottom - top)
    ctx.clip()
  }
  // Símbolos e traços de fora do recorte também podem cruzar sua borda.
  const bounds = {
    left: Math.max(0, left - 1),
    top: Math.max(0, top - 1),
    right: Math.min(width, right + 1),
    bottom: Math.min(height, bottom + 1),
  }
  const paper = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.hypot(width, height) / 2,
  )
  paper.addColorStop(0, palette.paper[0])
  paper.addColorStop(0.8, palette.paper[1])
  paper.addColorStop(1, palette.paper[2])
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, width, height)
  const pattern = map.texture === 'paper' ? null : floorPattern(ctx, map.texture, theme)
  const atlas = isAtlas(map.kind)
  const outdoors = map.kind === 'outdoor' || atlas
  const surfaces = outdoors
    ? {
        [terrain.water]: floorPattern(ctx, 'water', theme),
        [terrain.trail]: floorPattern(ctx, 'trail', theme),
        [terrain.bridge]: floorPattern(ctx, 'wood', theme),
      }
    : {}
  const secrets = []
  const occupied = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return 0
    const tile = cells[y * width + x]
    return tile === 3 && map.hideSecrets ? 0 : tile
  }
  const walls = new Path2D()
  function edge(x, y, dx, dy) {
    walls.moveTo(x, y)
    walls.lineTo(x + dx, y + dy)
  }
  const doors = []
  const entries = []
  for (let y = bounds.top; y < bounds.bottom; y++) {
    for (let x = bounds.left; x < bounds.right; x++) {
      const index = y * width + x
      const type = map.objects[index]
      if (type) entries.push([index, type])
      const tile = occupied(x, y)
      if (!tile) {
        // Pequenas marcas de tinta nas áreas de rocha.
        const offset = ((x * 37 + y * 73 + x * y * 17) % 91) / 100
        ctx.fillStyle = '#613e2426'
        ctx.fillRect(x + offset, y + offset, 0.055, 0.055)
        continue
      }
      const ground = atlas && tile !== terrain.water ? pattern : (surfaces[tile] ?? pattern)
      ctx.fillStyle =
        ground ??
        (atlas
          ? paper
          : theme !== 'classic'
            ? palette.snow
            : (x * 3 + y * 7) % 11 === 0
              ? '#f1dfb8'
              : '#f9ebc9')
      if (tile === 3) secrets.push({ x, y })
      ctx.fillRect(x, y, 1, 1)
      if (atlas) {
        if (flora[type] || peaks[type]) {
          ctx.fillStyle = flora[type] ? palette.leaf + '38' : palette.shade + '38'
          ctx.beginPath()
          ctx.arc(x + 0.5, y + 0.5, 0.7, 0, 2 * Math.PI)
          ctx.fill()
        }
        continue
      }
      if (outdoors && tile === terrain.bridge) {
        ctx.fillStyle = '#623e27'
        if (occupied(x, y - 1) !== tile) ctx.fillRect(x, y, 1, 0.1)
        if (occupied(x, y + 1) !== tile) ctx.fillRect(x, y + 0.9, 1, 0.1)
      }
      if (!occupied(x, y - 1)) edge(x, y, 1, 0)
      if (!occupied(x, y + 1)) edge(x, y + 1, 1, 0)
      if (!occupied(x - 1, y)) edge(x, y, 0, 1)
      if (!occupied(x + 1, y)) edge(x + 1, y, 0, 1)
      if (tile === 2) doors.push({ x, y })
    }
  }
  if (atlas) drawRoutes(ctx, map, palette, bounds)
  illuminate(ctx, map)
  if (grid) {
    ctx.beginPath()
    for (let x = 1; x < width; x++) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
    }
    for (let y = 1; y < height; y++) {
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
    }
    ctx.lineWidth = 0.045
    ctx.strokeStyle = palette.grid
    ctx.stroke()
  }
  ctx.lineCap = 'square'
  ctx.lineWidth = 0.38
  ctx.strokeStyle = map.light === 'night' ? '#100e1b99' : '#64381345'
  ctx.stroke(walls)
  ctx.lineWidth = 0.14
  ctx.strokeStyle =
    map.light === 'night' || theme === 'arcane' || theme === 'ember' ? palette.gold : palette.ink
  ctx.stroke(walls)
  for (const { x, y } of doors) {
    ctx.save()
    ctx.translate(x + 0.5, y + 0.5)
    const horizontal = occupied(x + 1, y) || occupied(x - 1, y)
    if (horizontal) ctx.rotate(Math.PI / 2)
    if (!horizontal && (!occupied(x, y + 1) || !occupied(x, y - 1))) {
      // A porta externa deve abrir o contorno da fachada.
      ctx.fillStyle = '#b45528'
      ctx.fillRect(-0.42, occupied(x, y - 1) ? 0.38 : -0.58, 0.84, 0.2)
    }
    ctx.fillStyle = '#b45528'
    ctx.fillRect(-0.5, -0.16, 1, 0.32)
    ctx.lineWidth = 0.09
    ctx.strokeRect(-0.5, -0.16, 1, 0.32)
    ctx.restore()
  }
  for (const { x, y } of secrets) {
    const adjacent = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].filter(([dx, dy]) => occupied(x + dx, y + dy) === 3)
    ctx.fillStyle = '#773653'
    if (adjacent.length === 2) {
      for (const [dx, dy] of adjacent) {
        ctx.fillRect(x + 0.4 + dx * 0.25, y + 0.4 + dy * 0.25, 0.2, 0.2)
      }
      continue
    }
    ctx.beginPath()
    ctx.arc(x + 0.5, y + 0.5, 0.48, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffe4ab'
    ctx.font = 'bold 0.8px Georgia'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('S', x + 0.5, y + 0.55)
  }
  for (const [i, type] of entries) {
    if (atlas && buildings[type]) continue
    const natural = atlas && (flora[type] || peaks[type])
    const offset = natural ? Math.sin(i * 13) * 0.15 : 0
    const scale = natural ? (flora[type] ? 1.12 : 1.42) + offset : 1
    drawSymbol(
      ctx,
      type,
      (i % width) + offset,
      Math.floor(i / width) + (natural ? Math.cos(i * 9) * 0.15 : 0),
      scale,
      palette,
    )
  }
  if (atlas)
    for (const [i, type] of entries) {
      if (buildings[type]) drawSymbol(ctx, type, i % width, Math.floor(i / width), 1.85, palette)
    }
  drawCartography(ctx, map)
  ctx.restore()
}

export async function exportMap(map, grid, format, name, layout, includeNotes = true) {
  const canvas = document.createElement('canvas')
  const scale =
    format === 'print'
      ? Math.min(5, Math.floor(3840 / (cellSize * Math.max(map.width, map.height))))
      : 2
  renderMap(canvas, map, grid, scale)
  drawImages(canvas.getContext('2d'), exportLayers(map, includeNotes))
  let file = await new Promise((resolve) =>
    canvas.toBlob(resolve, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95),
  )
  if (!file) throw new Error('Imagem indisponível')
  if (format === 'print') {
    file = await printPdf(map, file, layout)
  } else if (format === 'pdf') {
    const { PDFDocument, PageSizes } = await import('pdf-lib')
    const pdf = await PDFDocument.create()
    const page = pdf.addPage(map.width > map.height ? [...PageSizes.A4].reverse() : PageSizes.A4)
    const image = await pdf.embedPng(await file.arrayBuffer())
    const { width, height } = image.scaleToFit(page.getWidth() - 48, page.getHeight() - 48)
    page.drawImage(image, {
      x: (page.getWidth() - width) / 2,
      y: (page.getHeight() - height) / 2,
      width,
      height,
    })
    file = new Blob([await pdf.save()], { type: 'application/pdf' })
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = (name.trim() || 'Mapa') + (format === 'print' ? '-miniaturas.pdf' : '.' + format)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
