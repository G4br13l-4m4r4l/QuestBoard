import test from 'node:test'
import assert from 'node:assert/strict'
import { generateMap } from '../src/pages/ferramentas/mapas/environments.js'
import { paint, terrain } from '../src/pages/ferramentas/mapas/dungeon.js'

for (const kind of ['regional', 'continental']) {
  test(kind + ': cidades conectadas, nascentes com saída e terrenos reproduzíveis', () => {
    for (const [width, height] of [
      [16, 16],
      [48, 32],
      [80, 80],
      [16, 80],
      [80, 16],
    ]) {
      for (let seed = 0; seed < 12; seed++) {
        const config = { kind, cities: seed % 2 ? 16 : 6, rivers: seed % 2 ? 8 : 3 }
        const map = generateMap(width, height, seed, config)
        assert.deepEqual(map, generateMap(width, height, seed, config))
        const { objects, cells } = map
        const towns = Object.keys(objects)
          .filter((i) => objects[i] === 'city')
          .map(Number)
        assert.equal(towns.length, config.cities)
        assert.ok(Object.values(objects).includes('mountain'))
        assert.ok(Object.values(objects).includes('tree'))
        const boundary = (i) =>
          i % width === 0 || i % width === width - 1 || i < width || i >= cells.length - width
        const connected = (start, types) => {
          const visited = new Set(start)
          for (const i of visited) {
            for (const j of [i - 1, i + 1, i - width, i + width]) {
              if (Math.abs((j % width) - (i % width)) <= 1 && types.includes(cells[j]))
                visited.add(j)
            }
          }
          return visited
        }
        const roads = connected([towns[0]], [terrain.trail, terrain.bridge])
        assert.ok(towns.every((i) => roads.has(i)))
        const outlets = []
        cells.forEach((tile, i) => {
          if (kind === 'continental' && boundary(i)) assert.equal(tile, terrain.water)
          if (tile === terrain.water || boundary(i)) outlets.push(i)
        })
        const rivers = connected(outlets, [terrain.river, terrain.bridge])
        assert.ok(cells.includes(terrain.river))
        cells.forEach((tile, i) => {
          if (tile === terrain.river) assert.ok(rivers.has(i))
        })
      }
    }
  })
}
test('opções desativadas e pontes manuais', () => {
  const map = generateMap(40, 32, 7, {
    kind: 'regional',
    rivers: 0,
    road: false,
    forest: 0,
    mountains: 0,
  })
  assert.ok(Object.values(map.objects).every((t) => t === 'city'))
  assert.ok(!map.cells.some((t) => [terrain.river, terrain.trail, terrain.bridge].includes(t)))
  paint(map, 'river', { x: 2, y: 1 }, { x: 2, y: 9 })
  paint(map, 'trail', { x: 0, y: 4 }, { x: 5, y: 4 })
  assert.equal(map.cells[4 * 40 + 2], terrain.bridge)
})
