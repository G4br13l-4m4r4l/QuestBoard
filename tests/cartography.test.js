import test from 'node:test'
import assert from 'node:assert/strict'
import { themes } from '../src/pages/ferramentas/mapas/cartography.js'
import { illustrations, flora, peaks } from '../src/pages/ferramentas/mapas/illustrations.js'
import { generateMap } from '../src/pages/ferramentas/mapas/environments.js'

test('todas as camadas das ilustrações têm cor nos cinco temas', () => {
  for (const palette of Object.values(themes)) {
    for (const illustration of Object.values(illustrations)) {
      for (const [fill, path] of illustration.slice(1)) {
        assert.match(palette[fill] ?? fill, /^#[a-f0-9]{6}$/i)
        assert.ok(path.startsWith('M'))
      }
    }
  }
})

test('os ornamentos e a vegetação não alteram o mapa anterior nem a escala', () => {
  const map = generateMap(48, 32, 190, { kind: 'continental' })
  const other = generateMap(48, 32, 190, { kind: 'continental' })
  map.style.frame = 'royal'
  map.style.theme = 'jade'
  assert.equal(other.style.frame, 'chart')
  assert.equal(other.style.theme, 'classic')
  assert.deepEqual(map.cells, other.cells)
  assert.deepEqual(map.objects, other.objects)
  const types = new Set(Object.values(map.objects))
  assert.ok([...types].filter((t) => flora[t]).length > 1)
  assert.ok([...types].filter((t) => peaks[t]).length > 1)
})

test('a geração externa usa vegetação própria de cada bioma', () => {
  for (const [biome, expected] of [
    ['forest', 'grove'],
    ['plains', 'oak'],
    ['desert', 'palm'],
  ]) {
    const map = generateMap(48, 32, 90, { kind: 'outdoor', biome, decoration: 5 })
    assert.ok(Object.values(map.objects).includes(expected))
    assert.equal(map.style.compass, 'none')
  }
})
