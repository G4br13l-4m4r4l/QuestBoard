<template>
  <div
    class="portrait"
    :class="{ dragging }"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="drop"
  >
    <input
      ref="picker"
      type="file"
      hidden
      accept="image/png,image/jpeg,image/webp"
      @change="select"
    />
    <button class="pick" type="button" :disabled="busy" @click="picker.click()">
      <span class="quest-eyebrow">Retrato do personagem</span>
      <span class="frame">
        <img v-if="image" :src="image" alt="Imagem do personagem" />
        <svg v-else viewBox="0 0 120 120" aria-hidden="true">
          <path
            fill="#241639"
            stroke="#b88dea"
            stroke-width="1.5"
            d="M1 120L9 98 29 86 23 76 33 43Q39 20 60 13Q81 20 87 43L97 76 91 86 111 98 119 120"
          />
          <path
            fill="#67458b"
            d="M24 76L35 42Q41 23 60 14L48 36 58 31 34 67 49 83ZM96 76L85 42 73 27 84 58 64 36 88 75 71 83Z"
          />
          <path fill="#100b22" stroke="#c69a63" d="M31 72Q42 47 60 34Q78 47 89 72L60 95Z" />
          <path fill="#ffeaae" d="M42 60L56 64Q47 69 42 60M78 60L64 64Q73 69 78 60" />
          <path fill="#493265" d="M11 97L29 85 60 98 91 85 109 97 83 92 60 114 37 92Z" />
          <path fill="none" stroke="#d6ae70" d="M9 99L29 85 60 99 91 85 111 99" />
          <path fill="#ffdf90" d="M60 89L66 99 60 109 54 99Z" />
        </svg>
        <span class="edit"
          ><q-spinner v-if="busy" /><q-icon v-else :name="image ? 'edit' : 'add'" size="19px"
        /></span>
      </span>
      <span class="action">{{
        dragging ? 'Solte a imagem' : image ? 'Trocar imagem' : 'Escolher imagem'
      }}</span>
    </button>
    <span class="hint">PNG, JPEG ou WebP · Até 5 MB</span>
    <q-btn
      v-if="image"
      class="remove"
      flat
      round
      dense
      size="sm"
      icon="delete_outline"
      aria-label="Remover imagem"
      :disable="busy"
      @click="removeImage"
      ><q-tooltip>Remover imagem</q-tooltip></q-btn
    >
    <span v-if="error" role="alert">{{ error }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const image = defineModel(String)
const emit = defineEmits(['processing'])
const picker = ref(null)
const error = ref('')
const busy = ref(false)
const dragging = ref(false)

function removeImage() {
  image.value = undefined
  error.value = ''
}
function select(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (file) loadImage(file)
}
function drop(event) {
  dragging.value = false
  loadImage(event.dataTransfer.files[0])
}
async function loadImage(file) {
  if (busy.value) return
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(file?.type) ||
    file.size > 5 * 1024 * 1024
  ) {
    error.value = 'Escolha uma imagem PNG, JPEG ou WebP de até 5 MB.'
    return
  }
  busy.value = true
  emit('processing', true)
  error.value = ''
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    image.value = canvas.toDataURL('image/webp', 0.85)
  } catch {
    error.value = 'Não foi possível abrir esta imagem. Escolha outro arquivo.'
  } finally {
    bitmap?.close()
    busy.value = false
    emit('processing', false)
  }
}
</script>
<style scoped lang="scss">
.portrait {
  position: relative;
  display: grid;
  align-content: center;
  text-align: center;
  border-radius: 12px;
  background: radial-gradient(ellipse at 50% 43%, #583871, transparent 66%), #1b102c;
  border: 1px solid #634672;
  padding: 16px 8px;
  transition: border-color 0.2s;
}
.portrait:hover,
.dragging,
.portrait:focus-within {
  border-color: #dbb86f;
}
.pick {
  display: grid;
  justify-items: center;
  gap: 15px;
  background: none;
  border: 0;
  color: #ffe4ab;
  cursor: pointer;
  font: inherit;
}
.pick:focus-visible {
  outline: 2px solid #dbb86f;
  border-radius: 8px;
}
.quest-eyebrow {
  font-size: 10px;
  letter-spacing: 0.13em;
}
.frame {
  position: relative;
  width: 124px;
  height: 124px;
  border-radius: 50%;
  background: linear-gradient(#342248, #8965ae);
  border: 2px solid #e8c585;
  box-shadow:
    0 0 0 4px #211433,
    0 0 0 5px #aa825b,
    0 0 25px #c38afe55;
  transition: box-shadow 0.2s;
}
.pick:hover .frame,
.dragging .frame {
  box-shadow:
    0 0 0 4px #211433,
    0 0 0 5px #ffd998,
    0 0 28px #e8baff99;
}
.frame::before,
.frame::after {
  content: '';
  position: absolute;
  top: calc(50% - 4px);
  width: 8px;
  height: 8px;
  background: #ffe5a5;
  transform: rotate(45deg);
  box-shadow: 0 0 0 2px #493053;
}
.frame::before {
  left: -11px;
}
.frame::after {
  right: -11px;
}
.frame img,
.frame svg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}
.edit {
  position: absolute;
  bottom: 0;
  right: 0;
  display: grid;
  place-items: center;
  background: #edca83;
  color: #251438;
  border: 3px solid #271637;
  border-radius: 50%;
  width: 34px;
  height: 34px;
}
.action {
  font-weight: 600;
  font-size: 14px;
}
.hint {
  font-size: 12px;
  color: #c7b6d8;
  margin-top: 3px;
}
.remove {
  position: absolute;
  right: 6px;
  top: 6px;
  color: #eedcf9;
}
[role='alert'] {
  color: #ffb29e;
  margin-top: 6px;
}
.dragging > * {
  pointer-events: none;
}
</style>
