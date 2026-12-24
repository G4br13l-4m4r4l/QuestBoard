import test from 'node:test'
import assert from 'node:assert/strict'
import { wrapText, exportLayers } from '../src/pages/ferramentas/mapas/mapText.js'
import { transformImage } from '../src/pages/ferramentas/mapas/mapImages.js'

test('quebra o texto por palavras, respeita parágrafos e divide palavras longas', () => {
  assert.deepEqual(
    wrapText('Salão do Rei\n\nCatacumbas', (s) => s.length, 8),
    ['Salão do', 'Rei', '', 'Catacumb', 'as'],
  )
})
test('ocultar anotações conserva as imagens e os rótulos sem modificar o mapa', () => {
  const image = { id: 'image-1' }
  const label = { type: 'label', text: 'Entrada' }
  const note = { type: 'note', text: 'Armadilha' }
  const map = { images: [image], texts: [note, label] }
  assert.deepEqual(exportLayers(map, false), [image, label])
  assert.deepEqual(exportLayers(map, true), [image, note, label])
})
test('as transformações de uma anotação preservam conteúdo e estilo', () => {
  const note = {
    type: 'note',
    text: 'Segredo',
    style: 1,
    x: 10,
    y: 10,
    width: 6,
    height: 2,
    rotation: 0,
  }
  const map = { width: 32, height: 32 }
  const moved = transformImage(note, 'move', note, { x: 15, y: 20 }, map)
  const scaled = transformImage(moved, 'resize', { x: 16, y: 20 }, { x: 17, y: 20 }, map)
  const rotated = transformImage(scaled, 'rotate', { x: 16, y: 20 }, { x: 15, y: 21 }, map)
  assert.deepEqual(rotated, { ...note, x: 15, y: 20, width: 12, height: 4, rotation: 90 })
})
