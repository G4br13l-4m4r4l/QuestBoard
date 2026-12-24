const paperSizes = { A4: [210, 297], A3: [297, 420] }
const margin = 16
const points = (mm) => (mm * 72) / 25.4

// Os cálculos são em décimos de milímetro para evitar dividir uma célula por arredondamento.
export function printLayout(map, { paper, orientation, mm }) {
  if (!Number.isFinite(mm) || mm < 10 || mm > 50 || !Number.isInteger(mm * 10)) return null
  const capacity = (side) => Math.floor(((side - 2 * margin) * 10) / Math.round(mm * 10))
  function plan(landscape) {
    const [width, height] = landscape ? [...paperSizes[paper]].reverse() : paperSizes[paper]
    const columns = Math.ceil(map.width / capacity(width))
    const rows = Math.ceil(map.height / capacity(height))
    const tiles = []
    // Distribuir as sobras evita uma faixa estreita na última folha.
    for (let row = 0; row < rows; row++) {
      const y = Math.floor((row * map.height) / rows)
      for (let col = 0; col < columns; col++) {
        const x = Math.floor((col * map.width) / columns)
        tiles.push({
          row,
          col,
          x,
          y,
          w: Math.floor(((col + 1) * map.width) / columns) - x,
          h: Math.floor(((row + 1) * map.height) / rows) - y,
        })
      }
    }
    return { width, height, columns, rows, tiles, landscape, mm }
  }
  if (orientation !== 'auto') return plan(orientation === 'landscape')
  const portrait = plan(false),
    landscape = plan(true)
  return portrait.tiles.length <= landscape.tiles.length ? portrait : landscape
}

export async function printPdf(map, png, layout) {
  const {
    PDFDocument,
    StandardFonts,
    clip,
    endPath,
    rectangle,
    pushGraphicsState,
    popGraphicsState,
  } = await import('pdf-lib')
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const image = await pdf.embedPng(await png.arrayBuffer())
  const { width, height, tiles, mm, columns, rows } = layout
  pdf.setTitle(map.name)
  for (const [index, tile] of tiles.entries()) {
    const page = pdf.addPage([points(width), points(height)])
    const w = tile.w * mm,
      h = tile.h * mm
    const left = (width - w) / 2,
      bottom = (height - h) / 2
    // Reutilizar a imagem na escala física original. O PDF tem origem no canto inferior esquerdo.
    page.pushOperators(
      pushGraphicsState(),
      rectangle(points(left), points(bottom), points(w), points(h)),
      clip(),
      endPath(),
    )
    page.drawImage(image, {
      x: points(left - tile.x * mm),
      y: points(bottom + h - (map.height - tile.y) * mm),
      width: points(map.width * mm),
      height: points(map.height * mm),
    })
    page.pushOperators(popGraphicsState())
    const line = (x, y, u, v) =>
      page.drawLine({
        start: { x: points(x), y: points(y) },
        end: { x: points(u), y: points(v) },
        thickness: 0.55,
      })
    for (const dx of [-1, 1])
      for (const dy of [-1, 1]) {
        const x = dx < 0 ? left : left + w,
          y = dy < 0 ? bottom : bottom + h
        line(x + dx, y, x + 5 * dx, y)
        line(x, y + dy, x, y + 5 * dy)
      }
    const label = (text, x, y) => page.drawText(text, { x: points(x), y: points(y), font, size: 9 })
    label(
      `Folha ${index + 1}/${tiles.length}     Linha ${tile.row + 1}/${rows}     Coluna ${tile.col + 1}/${columns}`,
      margin,
      height - 10,
    )
    label(`${String(mm).replace('.', ',')} mm por célula`, width - 52, height - 10)
    label('Imprima a 100% sem ajustar. Corte pelas marcas.', margin, 8)
    label('50 mm', width - margin - 65, 8)
    const end = width - margin
    line(end - 50, 9, end, 9)
    for (const x of [end - 50, end]) line(x, 7.5, x, 10.5)
  }
  return new Blob([await pdf.save()], { type: 'application/pdf' })
}
