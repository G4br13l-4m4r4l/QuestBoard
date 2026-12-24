import test from 'node:test'
import assert from 'node:assert/strict'
import { imageAt, resizeImage, transformImage } from '../src/pages/ferramentas/mapas/mapImages.js'

const map = { width: 48, height: 32 }
const image = { x: 10, y: 12, width: 8, height: 4, rotation: 0 }
test('a seleção respeita a rotação e a ordem de sobreposição', () => {
  const rotated = { ...image, rotation: 90 }
  const stack = [image, rotated]
  assert.equal(imageAt(stack, { x: 10, y: 12 }), rotated)
  assert.equal(imageAt(stack, { x: 13, y: 12 }), image)
  assert.equal(imageAt(stack, { x: 10, y: 15 }), rotated)
  assert.equal(imageAt(stack, { x: 13, y: 15 }), undefined)
})
test('arrastar desloca o centro e mantém a imagem acessível nas bordas', () => {
  const moved = transformImage(image, 'move', { x: 11, y: 13 }, { x: 15.5, y: 17 }, map)
  assert.deepEqual(moved, { ...image, x: 14.5, y: 16 })
  assert.deepEqual(transformImage(image, 'move', image, { x: -5, y: 100 }, map), {
    ...image,
    x: 0,
    y: 32,
  })
})
test('as alças mantêm o centro e as proporções sem alterar o histórico', () => {
  const resized = transformImage(image, 'resize', { x: 14, y: 14 }, { x: 18, y: 16 }, map)
  assert.deepEqual(resized, { ...image, width: 16, height: 8 })
  assert.equal(resizeImage(image, 0, map).width, 0.5)
  const rotated = transformImage(image, 'rotate', { x: 10, y: 8 }, { x: 6, y: 12 }, map)
  assert.deepEqual(rotated, { ...image, rotation: 270 })
  assert.equal(image.rotation, 0)
})
