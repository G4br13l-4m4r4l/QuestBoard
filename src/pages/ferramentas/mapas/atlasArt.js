import { terrain } from './dungeon.js'

export function drawRoutes(ctx, map, palette, bounds) {
  const { width, height, cells } = map
  const at = (x, y) => (x < 0 || x >= width || y < 0 || y >= height ? 0 : cells[y * width + x])
  const shore = new Path2D()
  const river = new Path2D()
  const road = new Path2D()
  const bridges = []
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]
  for (let row = bounds.top; row < bounds.bottom; row++) {
    for (let i = row * width + bounds.left; i < row * width + bounds.right; i++) {
      const x = (i % width) + 0.5,
        y = Math.floor(i / width) + 0.5
      const tile = cells[i]
      if (tile === terrain.water) {
        for (const [dx, dy] of directions) {
          const neighbor = at(x - 0.5 + dx, y - 0.5 + dy)
          if (neighbor && neighbor !== tile) {
            shore.moveTo(x + (dx + dy) / 2, y + (dy + dx) / 2)
            shore.lineTo(x + (dx - dy) / 2, y + (dy - dx) / 2)
          }
        }
        continue
      }
      if (tile === terrain.bridge) bridges.push([x, y])
      for (const kind of [terrain.river, terrain.trail]) {
        if (tile !== kind && tile !== terrain.bridge) continue
        const path = kind === terrain.river ? river : road
        const links = []
        for (const [dx, dy] of directions) {
          const t = at(x - 0.5 + dx, y - 0.5 + dy)
          if (t === kind || t === terrain.bridge || (kind === terrain.river && t === terrain.water))
            links.push([x + dx / 2, y + dy / 2])
        }
        if (links.length === 2) {
          path.moveTo(...links[0])
          path.quadraticCurveTo(x, y, ...links[1])
        } else {
          for (const end of links) {
            path.moveTo(x, y)
            path.lineTo(...end)
          }
          if (!links.length) {
            path.moveTo(x - 0.15, y)
            path.lineTo(x + 0.15, y)
          }
        }
      }
    }
  }
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function stroke(path, color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(path)
  }
  stroke(shore, palette.gold + 'b5', 0.55)
  stroke(shore, palette.ink, 0.12)
  stroke(river, palette.sea, 0.38)
  stroke(river, palette.river, 0.2)
  stroke(road, palette.gold, 0.31)
  stroke(road, palette.ink, 0.13)
  for (const [x, y] of bridges) {
    ctx.save()
    ctx.translate(x, y)
    if (at(x - 0.5, y - 1.5) === terrain.trail || at(x - 0.5, y + 0.5) === terrain.trail)
      ctx.rotate(Math.PI / 2)
    ctx.fillStyle = '#673c26'
    ctx.fillRect(-0.44, -0.27, 0.88, 0.54)
    ctx.fillStyle = '#efc68c'
    for (let i = 0; i < 4; i++) ctx.fillRect(-0.38 + i * 0.2, -0.17, 0.15, 0.34)
    ctx.restore()
  }
  ctx.restore()
}
