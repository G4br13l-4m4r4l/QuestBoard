let nextId = 0

// Posição do centro e dimensões em células, independentes do zoom e da resolução de saída.
export async function loadImage(file, map, center) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Formato inválido')
  let bitmap = await createImageBitmap(file)
  const longest = Math.max(bitmap.width, bitmap.height)
  if (longest > 2048) {
    const original = bitmap
    try {
      bitmap = await createImageBitmap(original, {
        resizeWidth: Math.max(1, Math.round((original.width * 2048) / longest)),
        resizeHeight: Math.max(1, Math.round((original.height * 2048) / longest)),
        resizeQuality: 'high',
      })
    } finally {
      original.close()
    }
  }
  const ratio = Math.min(8, map.width / 3, map.height / 3) / Math.max(bitmap.width, bitmap.height)
  return {
    id: `image-${++nextId}`,
    name: file.name,
    bitmap,
    ...center,
    width: bitmap.width * ratio,
    height: bitmap.height * ratio,
    rotation: 0,
  }
}

export function imageAt(images, point) {
  return images.findLast((item) => {
    const dx = point.x - item.x,
      dy = point.y - item.y
    const angle = (item.rotation * Math.PI) / 180
    const c = Math.cos(angle),
      s = Math.sin(angle)
    return (
      Math.abs(dx * c + dy * s) <= item.width / 2 && Math.abs(dy * c - dx * s) <= item.height / 2
    )
  })
}

export function resizeImage(item, factor, map) {
  const side = Math.max(item.width, item.height)
  const scale = Math.max(0.5, Math.min(side * factor, 2 * Math.max(map.width, map.height))) / side
  return { ...item, width: item.width * scale, height: item.height * scale }
}

export function transformImage(item, mode, from, to, map) {
  if (mode === 'resize') {
    const start = Math.hypot(from.x - item.x, from.y - item.y)
    return resizeImage(item, Math.hypot(to.x - item.x, to.y - item.y) / Math.max(start, 0.001), map)
  }
  if (mode === 'rotate') {
    const angle = (p) => Math.atan2(p.y - item.y, p.x - item.x)
    const rotation = Math.round(item.rotation + ((angle(to) - angle(from)) * 180) / Math.PI)
    return { ...item, rotation: (rotation + 360) % 360 }
  }
  return {
    ...item,
    x: Math.max(0, Math.min(map.width, item.x + to.x - from.x)),
    y: Math.max(0, Math.min(map.height, item.y + to.y - from.y)),
  }
}

export function drawImages(ctx, images) {
  for (const item of images) {
    ctx.save()
    ctx.translate(item.x, item.y)
    ctx.rotate((item.rotation * Math.PI) / 180)
    ctx.drawImage(item.bitmap, -item.width / 2, -item.height / 2, item.width, item.height)
    ctx.restore()
  }
}
