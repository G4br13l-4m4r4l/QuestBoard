import test from 'node:test'
import assert from 'node:assert/strict'
import { blankMap, paint, terrain } from '../src/pages/ferramentas/mapas/dungeon.js'
import {
  bounds,
  place,
  editArea,
  draftMap,
  changed,
  fillRegion,
  brushLine,
} from '../src/pages/ferramentas/mapas/editing.js'

test('mover e copiar sobre a origem preserva os dados originais e substitui o destino', () => {
  const map = blankMap(16, 16)
  map.cells.set([1, 2, 1, 1])
  map.objects = { 0: 'chest', 2: 'torch', 3: 'pillar' }
  const area = bounds({ x: 2, y: 0 }, { x: 0, y: 0 })
  const dest = place(map, area, 1, 0)
  const moved = editArea(map, area, dest, 'move')
  assert.deepEqual([...moved.cells.slice(0, 4)], [0, 1, 2, 1])
  assert.deepEqual(moved.objects, { 1: 'chest', 3: 'torch' })
  const copy = editArea(map, area, dest, 'copy')
  assert.deepEqual(copy.objects, { 0: 'chest', 1: 'chest', 3: 'torch' })
  assert.deepEqual(map.objects, { 0: 'chest', 2: 'torch', 3: 'pillar' })
  assert.equal(copy.images, map.images)
  assert.equal(copy.texts, map.texts)
})
test('a rotação de uma seleção retangular respeita os limites e acompanha os objetos', () => {
  const map = blankMap(16, 16)
  const area = bounds({ x: 13, y: 14 }, { x: 15, y: 15 })
  const target = place(map, { width: 2, height: 3 }, area.x, area.y)
  assert.equal(target.y, 13)
  map.cells[14 * 16 + 13] = 1
  map.objects[14 * 16 + 13] = 'table'
  const rotated = editArea(map, area, target, 'rotate')
  assert.deepEqual(rotated.objects, { [13 * 16 + 14]: 'table' })
  assert.equal(rotated.cells[13 * 16 + 14], 1)
  const cleared = editArea(rotated, target, null, 'delete')
  assert.deepEqual(cleared, blankMap(16, 16))
})
test('preencher não atravessa diagonais, outras superfícies ou bordas de linha', () => {
  const map = blankMap(16, 16)
  for (const i of [14, 15, 16, 29, 31, 47]) map.cells[i] = 1
  map.objects = { 14: 'tree', 16: 'rock' }
  map.cells[30] = 2
  fillRegion(map, { x: 14, y: 0 }, terrain.water)
  assert.equal(map.cells[16], 1)
  assert.equal(map.cells[29], 1)
  assert.equal(map.cells[30], 2)
  assert.equal(map.cells[47], terrain.water)
  assert.deepEqual(map.objects, { 16: 'rock' })
  const copy = draftMap(map)
  fillRegion(copy, { x: 14, y: 0 }, terrain.water)
  assert.ok(!changed(map, copy))
})
test('traços rápidos permanecem conectados e o pincel não ultrapassa as bordas', () => {
  const map = blankMap(16, 16)
  brushLine(map, { x: 0, y: 0 }, { x: 15, y: 15 }, 1, 1)
  assert.equal(map.cells.filter(Boolean).length, 31)
  for (let i = 0; i < 16; i++) assert.equal(map.cells[i * 17], 1)
  brushLine(map, { x: 0, y: 0 }, { x: 0, y: 0 }, terrain.water, 7)
  assert.equal(map.cells.filter((c) => c === terrain.water).length, 16)
})
test('a estrada sobre um rio mantém a ponte mesmo com várias passadas', () => {
  const map = blankMap(16, 16)
  brushLine(map, { x: 8, y: 0 }, { x: 8, y: 15 }, terrain.river, 1)
  for (let i = 0; i < 2; i++) brushLine(map, { x: 0, y: 8 }, { x: 15, y: 8 }, terrain.trail, 1)
  assert.equal(map.cells[8 * 16 + 8], terrain.bridge)
})

test('retraçar estrada ou rio preserva a ponte e seus objetos até a remoção explícita', () => {
  const map = blankMap(16, 16)
  const crossing = { x: 8, y: 8 }
  const index = 8 * map.width + 8
  const road = () => paint(map, 'trail', { x: 0, y: 8 }, { x: 15, y: 8 })
  const river = () => paint(map, 'river', { x: 8, y: 0 }, { x: 8, y: 15 })
  road()
  river()
  assert.equal(map.cells[index], terrain.bridge)
  paint(map, 'object', crossing, crossing, 'torch')
  const original = draftMap(map)
  road()
  assert.deepEqual(map, original)
  river()
  assert.deepEqual(map, original)
  paint(map, 'erase', crossing, crossing)
  assert.equal(map.cells[index], 0)
  assert.equal(map.objects[index], undefined)
})
