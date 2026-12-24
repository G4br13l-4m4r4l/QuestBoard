import test from 'node:test'
import assert from 'node:assert/strict'
import { blankMap } from '../src/pages/ferramentas/mapas/dungeon.js'
import { createRedrawTracker } from '../src/pages/ferramentas/mapas/redraw.js'

test('reaproveita a pintura ao confirmar um traço e restaura a área ao desfazer', () => {
  const track = createRedrawTracker()
  const map = blankMap(30, 20)
  const draft = { ...map, cells: map.cells.slice() }
  track(map, true)
  draft.cells[0] = 1
  assert.deepEqual(track(draft, true), { left: 0, top: 0, right: 3, bottom: 3 })
  draft.cells[599] = 1
  assert.deepEqual(track(draft, true), { left: 27, top: 17, right: 30, bottom: 20 })
  assert.equal(track({ ...draft, cells: draft.cells.slice() }, true), null)
  assert.deepEqual(track(map, true), { left: 0, top: 0, right: 30, bottom: 20 })
})

test('repinta o halo ao adicionar e remover luz no mesmo rascunho', () => {
  const track = createRedrawTracker()
  const map = blankMap(30, 20)
  map.light = 'night'
  track(map, false)
  const halo = { left: 5, top: 5, right: 16, bottom: 16 }
  map.objects[310] = 'torch'
  assert.deepEqual(track(map, false), halo)
  delete map.objects[310]
  assert.deepEqual(track(map, false), halo)
})

test('mudanças de grade, estilo e dimensões invalidam toda a pintura', () => {
  const track = createRedrawTracker()
  const map = blankMap(30, 20)
  const full = { left: 0, top: 0, right: 30, bottom: 20 }
  assert.deepEqual(track(map, false), full)
  assert.equal(track(map, false), null)
  assert.deepEqual(track(map, true), full)
  map.style.theme = 'ember'
  assert.deepEqual(track(map, true), full)
  assert.deepEqual(track(blankMap(20, 30), true), { ...full, right: 20, bottom: 30 })
})
