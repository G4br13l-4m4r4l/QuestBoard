import test from 'node:test'
import assert from 'node:assert/strict'
import { blankMap, generateDungeon, paint } from '../src/pages/ferramentas/mapas/dungeon.js'

test('a mesma semente reproduz o mapa e todas as salas são acessíveis', () => {
  for (const [width, height] of [
    [16, 16],
    [48, 32],
    [23, 73],
    [80, 80],
  ]) {
    for (let seed = 0; seed < 50; seed++) {
      const map = generateDungeon(width, height, seed)
      assert.deepEqual(map, generateDungeon(width, height, seed))
      const cells = map.cells.map((tile) => (tile === 3 ? 0 : tile))
      const first = cells.indexOf(1)
      assert.ok(first >= 0)
      const visited = new Set([first])
      for (const i of visited) {
        for (const j of [i - 1, i + 1, i - width, i + width]) {
          if (cells[j] && Math.abs((j % width) - (i % width)) <= 1) visited.add(j)
        }
      }
      assert.equal(visited.size, cells.filter(Boolean).length)
    }
  }
})

test('sala, corredor em L, porta e borracha funcionam ao arrastar em sentido inverso', () => {
  const map = blankMap(16, 16)
  const at = (x, y) => map.cells[y * map.width + x]
  paint(map, 'room', { x: 8, y: 8 }, { x: 6, y: 6 })
  assert.equal(map.cells.filter(Boolean).length, 9)
  paint(map, 'corridor', { x: 6, y: 6 }, { x: 2, y: 2 })
  assert.equal(at(2, 6), 1)
  assert.equal(at(6, 2), 0)
  paint(map, 'door', { x: 5, y: 6 }, { x: 5, y: 6 })
  assert.equal(at(5, 6), 2)
  paint(map, 'erase', { x: 8, y: 8 }, { x: 2, y: 2 })
  assert.ok(!map.cells.some(Boolean))
})

test('atalhos preservam salas, objetos e permitem mover e remover a iluminação', () => {
  const map = blankMap(16, 16)
  const a = { x: 1, y: 1 },
    b = { x: 5, y: 1 }
  for (const p of [a, b]) paint(map, 'room', p, p)
  paint(map, 'object', a, a, 'torch')
  paint(map, 'secret', a, b)
  assert.deepEqual([...map.cells.slice(17, 22)], [1, 3, 3, 3, 1])
  assert.equal(map.objects[17], 'torch')
  paint(map, 'object', a, b)
  assert.deepEqual(map.objects, { 21: 'torch' })
  paint(map, 'object', b, b, 'remove')
  assert.deepEqual(map.objects, {})
  assert.equal(map.cells[21], 1)
})

test('configurações controlam salas iluminadas, armadilhas e objetos opcionais', () => {
  const options = {
    rooms: 24,
    roomSize: 'large',
    secrets: 0,
    torches: true,
    decoration: 0,
    boss: false,
    treasure: false,
    traps: 7,
    corridorWidth: 3,
  }
  const map = generateDungeon(48, 32, 7, options)
  assert.equal(map.cells.includes(3), false)
  const items = Object.values(map.objects)
  assert.equal(items.filter((item) => item === 'torch').length, 24)
  assert.equal(items.filter((item) => item === 'trap').length, 7)
  assert.equal(items.length, 32)
  assert.ok(Object.keys(map.objects).every((i) => map.cells[i] === 1))
  assert.ok(generateDungeon(48, 32, 7, { ...options, secrets: 1 }).cells.includes(3))
})
