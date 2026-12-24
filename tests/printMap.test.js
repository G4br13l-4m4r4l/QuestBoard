import test from 'node:test'
import assert from 'node:assert/strict'
import { printLayout } from '../src/pages/ferramentas/mapas/printMap.js'

test('uma polegada por célula usa a orientação com menos folhas', () => {
  const map = { width: 48, height: 32 }
  const opts = { paper: 'A4', mm: 25.4 }
  const auto = printLayout(map, { ...opts, orientation: 'auto' })
  assert.equal(auto.landscape, true)
  assert.equal(auto.columns, 5)
  assert.equal(auto.rows, 5)
  assert.equal(printLayout(map, { ...opts, orientation: 'portrait' }).tiles.length, 28)
  assert.equal(
    printLayout({ width: 7, height: 10 }, { ...opts, orientation: 'auto' }).tiles.length,
    1,
  )
})

test('as folhas cobrem o mapa inteiro sem sobreposição, células cortadas ou margem insuficiente', () => {
  for (const paper of ['A4', 'A3'])
    for (const orientation of ['portrait', 'landscape', 'auto']) {
      for (const mm of [10, 20.5, 25.4, 32, 50]) {
        const map = { width: 79, height: 80 }
        const plan = printLayout(map, { paper, orientation, mm })
        const count = new Uint8Array(map.width * map.height)
        for (const { x, y, w, h } of plan.tiles) {
          assert.ok(w * mm <= plan.width - 32 && h * mm <= plan.height - 32)
          assert.ok(x + w <= map.width && y + h <= map.height)
          for (let row = y; row < y + h; row++)
            for (let col = x; col < x + w; col++) count[row * map.width + col]++
        }
        assert.ok(count.every((n) => n === 1))
      }
    }
})

test('rejeita escalas inválidas antes de montar as páginas', () => {
  for (const mm of [0, NaN, Infinity, 9.9, 25.45, 50.1]) {
    assert.equal(
      printLayout({ width: 20, height: 20 }, { paper: 'A4', orientation: 'auto', mm }),
      null,
    )
  }
})
