import test from 'node:test'
import assert from 'node:assert/strict'
import { generateMap } from '../src/pages/ferramentas/mapas/environments.js'
import { paint, terrain } from '../src/pages/ferramentas/mapas/dungeon.js'

function reachable({ cells, width }, passable) {
  const seen = new Set([cells.findIndex(passable)])
  assert.ok(!seen.has(-1))
  for (const i of seen) {
    for (const j of [i - 1, i + 1, i - width, i + width]) {
      if (
        j >= 0 &&
        j < cells.length &&
        Math.abs((i % width) - (j % width)) <= 1 &&
        passable(cells[j])
      )
        seen.add(j)
    }
  }
  assert.equal(seen.size, cells.filter(passable).length)
}

for (const kind of ['cave', 'building', 'outdoor']) {
  test(kind + ' reproduz o desenho e mantém os caminhos conectados', () => {
    for (const [width, height] of [
      [16, 16],
      [48, 32],
      [80, 80],
      [16, 77],
      [79, 16],
    ]) {
      for (let seed = 0; seed < 24; seed++) {
        const options = {
          kind,
          building: ['house', 'fort', 'tavern'][seed % 3],
          biome: ['forest', 'plains', 'desert'][seed % 3],
          wings: 1 + (seed % Math.floor((height - 3) / 4)),
          chambers: 2 + (seed % 17),
          tunnel: 1 + (seed % 3),
          riverWidth: 1 + (seed % 6),
        }
        const map = generateMap(width, height, seed, options)
        assert.deepEqual(map, generateMap(width, height, seed, options))
        assert.ok(Object.keys(map.objects).every((i) => map.cells[i] === 1))
        if (kind === 'outdoor') {
          assert.ok(map.cells.includes(terrain.bridge))
          reachable(map, (t) => t === terrain.bridge || t === terrain.trail)
          reachable(map, (t) => t === terrain.bridge || t === terrain.water)
        } else {
          reachable(map, Boolean)
          if (kind === 'building')
            assert.equal(map.cells.filter((t) => t === 2).length, 2 * options.wings + 1)
        }
      }
    }
  })
}
test('terreno sem rio ou estrada permite adicionar água e pontes manualmente', () => {
  const map = generateMap(32, 32, 1, { kind: 'outdoor', river: false, road: false, decoration: 0 })
  assert.ok(map.cells.every((t) => t === 1))
  assert.deepEqual(map.objects, {})
  paint(map, 'water', { x: 0, y: 0 }, { x: 3, y: 3 })
  paint(map, 'bridge', { x: 0, y: 1 }, { x: 3, y: 1 })
  assert.equal(map.cells[0], terrain.water)
  assert.equal(map.cells[32], terrain.bridge)
})
