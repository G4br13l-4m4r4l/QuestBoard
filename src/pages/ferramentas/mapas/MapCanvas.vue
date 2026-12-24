<template>
  <div
    ref="host"
    class="viewport"
    :class="{ moving: tool === 'move' || space, imaging: editingOverlay }"
    @pointerleave="hover = null"
    @pointerdown="start"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="cancel"
    @lostpointercapture="cancel"
    @wheel.prevent="wheel"
    @contextmenu.prevent
  >
    <Stage :config="size">
      <Layer ref="layer" :config="{ listening: false }">
        <MapImage
          :config="{
            image: paper,
            x: camera.x,
            y: camera.y,
            scaleX: camera.scale,
            scaleY: camera.scale,
          }"
        />
      </Layer>
      <Layer v-if="overlays.length" :config="{ listening: false }">
        <Group
          :config="{
            x: camera.x,
            y: camera.y,
            scaleX: step,
            scaleY: step,
            clipX: 0,
            clipY: 0,
            clipWidth: map.width,
            clipHeight: map.height,
          }"
        >
          <MapImage
            v-for="item in overlays"
            :key="item.id"
            :config="{
              image: item.bitmap,
              x: item.x,
              y: item.y,
              width: item.width,
              height: item.height,
              offsetX: item.width / 2,
              offsetY: item.height / 2,
              rotation: item.rotation,
            }"
          />
        </Group>
      </Layer>
    </Stage>
    <div
      v-if="selected"
      class="selection"
      :style="{
        left: camera.x + selected.x * step + 'px',
        top: camera.y + selected.y * step + 'px',
        width: selected.width * step + 'px',
        height: selected.height * step + 'px',
        transform: 'translate(-50%, -50%) rotate(' + selected.rotation + 'deg)',
      }"
    >
      <span class="handle rotate" data-handle="rotate" title="Girar"
        ><q-icon name="rotate_right"
      /></span>
      <span class="handle resize" data-handle="resize" title="Redimensionar"
        ><q-icon name="open_in_full"
      /></span>
    </div>
    <div
      v-if="guide"
      class="guide"
      :class="{ copy: copying }"
      :style="{
        left: camera.x + guide.x * step + 'px',
        top: camera.y + guide.y * step + 'px',
        width: guide.width * step + 'px',
        height: guide.height * step + 'px',
      }"
    >
      <span v-if="tool === 'select' || guide.width > 1 || guide.height > 1"
        >{{ guide.width }} × {{ guide.height }}</span
      >
    </div>
    <div v-if="hover" class="coordinates">X {{ hover.x + 1 }} · Y {{ hover.y + 1 }}</div>
    <div class="zoom">
      <q-btn flat dense icon="remove" aria-label="Diminuir zoom" @click="zoom(0.8)" />
      <span>{{ Math.round(camera.scale * 100) }}%</span>
      <q-btn flat dense icon="add" aria-label="Aumentar zoom" @click="zoom(1.25)" />
      <q-btn flat dense icon="fit_screen" aria-label="Enquadrar mapa" @click="fit" />
    </div>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import 'konva/lib/shapes/Image'
import { Stage, Layer, Group, Image as MapImage } from 'vue-konva/core'
import { imageAt, transformImage } from './mapImages.js'
import { paint } from './dungeon.js'
import {
  bounds,
  contains,
  place,
  editArea,
  brushLine,
  fillRegion,
  draftMap,
  changed,
} from './editing.js'
import { createRedrawTracker } from './redraw.js'
import { cellSize, renderMap } from './renderMap.js'

const props = defineProps({
  map: { type: Object, required: true },
  tool: String,
  object: String,
  grid: Boolean,
  selectedId: String,
  area: Object,
  copying: Boolean,
  material: Number,
  brushSize: Number,
  vertical: Boolean,
  space: Boolean,
})
const emit = defineEmits(['edit', 'select', 'area'])
const host = ref(null)
const layer = ref(null)
const paper = document.createElement('canvas')
const size = reactive({ width: 1, height: 1 })
const camera = reactive({ x: 0, y: 0, scale: 1 })
const step = computed(() => camera.scale * cellSize)
const hover = ref(null)
const outline = ref(null)
const guide = computed(() => {
  if (props.space) return null
  if (outline.value) return outline.value
  if (props.tool === 'select') {
    if (props.copying && props.area && hover.value)
      return place(props.map, props.area, hover.value.x, hover.value.y)
    return props.area
  }
  if (
    !hover.value ||
    !['brush', 'fill', 'room', 'erase', 'water', 'object', 'door', 'bridge'].includes(props.tool)
  )
    return null
  const radius = props.tool === 'brush' ? Math.floor(props.brushSize / 2) : 0
  const { x, y } = hover.value
  return bounds(
    { x: Math.max(0, x - radius), y: Math.max(0, y - radius) },
    { x: Math.min(props.map.width - 1, x + radius), y: Math.min(props.map.height - 1, y + radius) },
  )
})
const preview = shallowRef(null)
const editingOverlay = computed(() => props.tool === 'image' || props.tool === 'text')
const field = computed(() => (props.tool === 'text' ? 'texts' : 'images'))
const active = computed(() => props.map[field.value])
const overlays = computed(() =>
  [...props.map.images, ...props.map.texts].map((item) =>
    item.id === preview.value?.id ? preview.value : item,
  ),
)
const selected = computed(() =>
  editingOverlay.value ? overlays.value.find((item) => item.id === props.selectedId) : null,
)
function center() {
  const x = (size.width / 2 - camera.x) / step.value
  const y = ((size.height - 40) / 2 - camera.y) / step.value
  if (x < 0 || y < 0 || x > props.map.width || y > props.map.height) {
    fit()
    return { x: props.map.width / 2, y: props.map.height / 2 }
  }
  return { x, y }
}
let drag = null
let frame = null
const trackChanges = createRedrawTracker()

function draw() {
  if (frame !== null) return
  frame = requestAnimationFrame(() => {
    frame = null
    const map = drag?.preview ?? props.map
    const region = trackChanges(map, props.grid)
    if (!region) return
    renderMap(paper, map, props.grid, 1, region)
    layer.value.getNode().draw()
  })
}
function fit() {
  hover.value = null
  const w = props.map.width * cellSize
  const h = props.map.height * cellSize
  camera.scale = Math.min((size.width - 32) / w, (size.height - 64) / h)
  camera.x = (size.width - w * camera.scale) / 2
  camera.y = (size.height - 40 - h * camera.scale) / 2
}
function zoom(factor, x = size.width / 2, y = size.height / 2) {
  if (drag) return
  hover.value = null
  const next = Math.max(0.08, Math.min(4, camera.scale * factor))
  camera.x = x - ((x - camera.x) * next) / camera.scale
  camera.y = y - ((y - camera.y) * next) / camera.scale
  camera.scale = next
}
function wheel(e) {
  const bounds = host.value.getBoundingClientRect()
  zoom(e.deltaY > 0 ? 0.9 : 1 / 0.9, e.clientX - bounds.left, e.clientY - bounds.top)
}
function point(e) {
  const rect = host.value.getBoundingClientRect()
  return {
    x: (e.clientX - rect.left - camera.x) / step.value,
    y: (e.clientY - rect.top - camera.y) / step.value,
  }
}
function position(e) {
  const p = point(e)
  return {
    x: Math.floor(p.x),
    y: Math.floor(p.y),
  }
}
function start(e) {
  if (drag || e.target.closest('.zoom') || e.button > 1) return
  const cell = position(e)
  const pan = props.tool === 'move' || props.space || e.button === 1
  if (!pan && editingOverlay.value) {
    const from = point(e)
    const mode = e.target.closest('[data-handle]')?.dataset.handle
    const inside =
      from.x >= 0 && from.y >= 0 && from.x <= props.map.width && from.y <= props.map.height
    const item = mode ? selected.value : inside && imageAt(active.value, from)
    emit('select', item?.id)
    if (!item) return
    host.value.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, item, mode, from }
    return
  }
  if (!pan && (cell.x < 0 || cell.y < 0 || cell.x >= props.map.width || cell.y >= props.map.height))
    return
  host.value.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, pan, cell, x: e.clientX - camera.x, y: e.clientY - camera.y }
  if (!pan && props.tool === 'select') {
    drag.action = props.copying ? 'copy' : contains(props.area, cell) ? 'move' : 'select'
  }
  move(e)
}
function move(e) {
  const cursor = position(e)
  const cell =
    cursor.x >= 0 &&
    cursor.y >= 0 &&
    cursor.x < props.map.width &&
    cursor.y < props.map.height &&
    !e.target.closest('.zoom')
      ? cursor
      : null
  if (hover.value?.x !== cell?.x || hover.value?.y !== cell?.y) hover.value = cell
  if (drag?.id !== e.pointerId) return
  if (drag.item) {
    preview.value = transformImage(drag.item, drag.mode, drag.from, point(e), props.map)
    return
  }
  if (drag.pan) {
    camera.x = e.clientX - drag.x
    camera.y = e.clientY - drag.y
    return
  }
  const end = { ...cursor }
  end.x = Math.max(0, Math.min(props.map.width - 1, end.x))
  end.y = Math.max(0, Math.min(props.map.height - 1, end.y))
  if (end.x === drag.end?.x && end.y === drag.end?.y) return
  const previous = drag.end ?? drag.cell
  drag.end = end
  if (drag.action) {
    if (drag.action === 'select') {
      outline.value = bounds(drag.cell, end)
      return
    }
    const a = props.area
    outline.value =
      drag.action === 'copy'
        ? place(props.map, a, end.x, end.y)
        : place(props.map, a, a.x + end.x - drag.cell.x, a.y + end.y - drag.cell.y)
    drag.preview = editArea(props.map, a, outline.value, drag.action)
  } else if (props.tool === 'brush') {
    drag.preview ??= draftMap(props.map)
    brushLine(drag.preview, previous, end, props.material, props.brushSize)
  } else if (props.tool === 'fill') {
    if (drag.preview) return
    drag.preview = draftMap(props.map)
    fillRegion(drag.preview, drag.cell, props.material)
  } else {
    drag.preview = draftMap(props.map)
    if (['room', 'water', 'bridge', 'erase'].includes(props.tool))
      outline.value = bounds(drag.cell, end)
    const reverse = props.vertical && ['corridor', 'trail', 'river', 'secret'].includes(props.tool)
    paint(
      drag.preview,
      props.tool,
      reverse ? end : drag.cell,
      reverse ? drag.cell : end,
      props.object,
    )
  }
  draw()
}
function finish(e) {
  if (drag?.id !== e.pointerId) return
  move(e)
  if (drag.item) {
    const before = drag.item
    const next = preview.value
    if (
      ['x', 'y', 'width', 'height', 'rotation'].some((k) => Math.abs(next[k] - before[k]) > 0.00001)
    ) {
      emit('edit', {
        ...props.map,
        [field.value]: active.value.map((item) => (item.id === before.id ? next : item)),
      })
    }
    preview.value = null
    drag = null
    return
  }
  const next = drag.preview
  if (drag.action) emit('area', outline.value)
  outline.value = null
  drag = null
  if (next && changed(props.map, next)) emit('edit', next)
  if (next) draw()
}
function cancel(e) {
  if (!drag || (e?.pointerId != null && drag.id !== e.pointerId)) return
  if (drag.preview) draw()
  drag = null
  outline.value = null
  preview.value = null
}
defineExpose({ fit, cancel, center, isDragging: () => !!drag, isHovered: () => !!hover.value })
watch(
  () => props.map,
  (map, old) => {
    cancel()
    if (map.width !== old.width || map.height !== old.height) fit()
    if (
      map.kind !== old.kind ||
      map.cells !== old.cells ||
      map.objects !== old.objects ||
      map.style !== old.style ||
      map.texture !== old.texture ||
      map.light !== old.light ||
      map.hideSecrets !== old.hideSecrets
    )
      draw()
  },
)
watch(() => props.grid, draw)
watch(
  () => props.tool,
  () => cancel(),
)
const observer = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect
  if (width < 40 || height < 70) return
  size.width = width
  size.height = height
  fit()
})
onMounted(() => {
  observer.observe(host.value)
  draw()
})
onBeforeUnmount(() => {
  observer.disconnect()
  cancelAnimationFrame(frame)
})
</script>
<style scoped>
.viewport {
  position: relative;
  overflow: hidden;
  min-width: 0;
  min-height: 340px;
  background: radial-gradient(ellipse, #362540, #10091b);
  touch-action: none;
  cursor: crosshair;
  user-select: none;
}
.moving {
  cursor: grab;
}
.guide,
.coordinates {
  position: absolute;
  pointer-events: none;
}
.guide {
  outline: 1px dashed #ffe4a0;
  background: #ffd27124;
  box-shadow: 0 0 0 1px #291437;
}
.guide.copy {
  outline-color: #aaffce;
  background: #4fda9133;
}
.guide span,
.coordinates {
  white-space: nowrap;
  font: 12px/1.4 monospace;
  color: #ffe4a0;
  background: #241030ed;
  border-radius: 5px;
  padding: 3px 6px;
}
.guide span {
  position: absolute;
  top: 0;
  left: 0;
  transform: translateY(-100%);
}
.coordinates {
  bottom: 12px;
  left: 10px;
}
.imaging {
  cursor: default;
}
.selection {
  position: absolute;
  pointer-events: none;
  outline: 2px solid #ffdc88;
  box-shadow: 0 0 0 3px #231331;
}
.handle {
  position: absolute;
  pointer-events: auto;
  display: grid;
  place-items: center;
  background: #301843;
  border: 2px solid #ffdc88;
  color: #fff;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  touch-action: none;
}
.rotate {
  top: -39px;
  left: calc(50% - 13px);
  cursor: grab;
}
.resize {
  bottom: -13px;
  right: -13px;
  cursor: nwse-resize;
}
.moving:active {
  cursor: grabbing;
}
.zoom {
  position: absolute;
  bottom: 8px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #231331ed;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 2px 6px;
  color: var(--gold);
  cursor: default;
}
.zoom span {
  width: 44px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
