<template>
  <div class="image-tools">
    <template v-if="textMode">
      <q-btn no-caps outline icon="title" label="Inserir texto" @click="open('label')" />
      <q-btn no-caps outline icon="sticky_note_2" label="Inserir anotação" @click="open('note')" />
      <q-dialog v-model="dialog">
        <TextDialog :item="editing" :type="type" :map="map" :center="center" @apply="applyText" />
      </q-dialog>
    </template>
    <template v-else>
      <input
        ref="picker"
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        @change="insert"
      />
      <q-btn
        no-caps
        outline
        icon="add_photo_alternate"
        label="Inserir imagem"
        :loading="loading"
        @click="picker.click()"
      />
    </template>
    <q-select
      v-if="items.length"
      dark
      dense
      outlined
      options-dark
      emit-value
      map-options
      :options="items.map((item, i) => ({ label: i + 1 + ' · ' + item.name, value: item.id }))"
      :label="textMode ? 'Texto ou anotação' : 'Imagem selecionada'"
      :model-value="selectedId"
      @update:model-value="emit('select', $event)"
    />
    <template v-if="selected">
      <q-btn
        v-if="textMode"
        dense
        flat
        no-caps
        icon="edit"
        label="Editar"
        @click="open(selected.type, selected)"
      />
      <q-btn
        dense
        flat
        icon="remove"
        :aria-label="textMode ? 'Reduzir texto' : 'Reduzir imagem'"
        @click="replace(resizeImage(selected, 1 / 1.2, map))"
      />
      <span
        >{{ Number(selected.width.toFixed(1)) }} × {{ Number(selected.height.toFixed(1)) }}</span
      >
      <q-btn
        dense
        flat
        icon="add"
        :aria-label="textMode ? 'Ampliar texto' : 'Ampliar imagem'"
        @click="replace(resizeImage(selected, 1.2, map))"
      />
      <q-btn
        dense
        flat
        icon="rotate_left"
        aria-label="Girar 15 graus à esquerda"
        @click="rotate(-15)"
      />
      <span>{{ selected.rotation }}°</span>
      <q-btn
        dense
        flat
        icon="rotate_right"
        aria-label="Girar 15 graus à direita"
        @click="rotate(15)"
      />
      <q-btn
        dense
        flat
        icon="flip_to_front"
        aria-label="Trazer para frente"
        :disable="items.at(-1).id === selectedId"
        @click="update([...others, selected])"
        ><q-tooltip>Trazer para frente</q-tooltip></q-btn
      >
      <q-btn dense flat icon="content_copy" aria-label="Duplicar elemento" @click="duplicate">
        <q-tooltip>Duplicar (Ctrl + D)</q-tooltip>
      </q-btn>
      <q-btn
        dense
        flat
        icon="delete_outline"
        :aria-label="textMode ? 'Excluir texto ou anotação' : 'Excluir imagem'"
        @click="update(others)"
        ><q-tooltip>Excluir</q-tooltip></q-btn
      >
    </template>
    <span v-else-if="!textMode">PNG, JPEG ou WebP</span>
    <span v-if="error" role="alert" class="text-negative">{{ error }}</span>
  </div>
</template>
<script setup>
import { computed, ref, shallowRef, onBeforeUnmount } from 'vue'
import TextDialog from './TextDialog.vue'
import { loadImage, resizeImage } from './mapImages.js'
const props = defineProps({
  map: { type: Object, required: true },
  selectedId: String,
  center: Function,
  textMode: Boolean,
})
const emit = defineEmits(['select', 'edit'])
const picker = ref(null)
const loading = ref(false)
const error = ref('')
const field = computed(() => (props.textMode ? 'texts' : 'images'))
const items = computed(() => props.map[field.value])
const selected = computed(() => items.value.find((item) => item.id === props.selectedId))
const others = computed(() => items.value.filter((item) => item.id !== props.selectedId))
const dialog = ref(false)
function duplicate() {
  const item = selected.value
  if (!item) return
  const copy = {
    ...item,
    id: 'copy-' + crypto.getRandomValues(new Uint32Array(2)).join('-'),
    x: item.x + (item.x + 1 > props.map.width ? -1 : 1),
    y: item.y + (item.y + 1 > props.map.height ? -1 : 1),
  }
  update([...items.value, copy])
  emit('select', copy.id)
}
defineExpose({
  duplicate,
  remove: () => {
    if (selected.value) update(others.value)
  },
  isEditing: () => dialog.value,
})
const type = ref('label')
const editing = shallowRef(null)
function open(kind, item = null) {
  type.value = kind
  editing.value = item
  dialog.value = true
}
function applyText(item) {
  if (editing.value) replace(item)
  else update([...items.value, item])
  emit('select', item.id)
  dialog.value = false
}
let disposed = false
onBeforeUnmount(() => {
  disposed = true
})
async function insert(e) {
  const file = e.target.files?.[0]
  if (!file) return
  e.target.value = ''
  const original = props.map
  loading.value = true
  error.value = ''
  try {
    const item = await loadImage(file, original, props.center())
    if (disposed || original !== props.map) {
      item.bitmap.close()
      error.value = 'O mapa mudou. Selecione a imagem novamente.'
      return
    }
    update([...original.images, item])
    emit('select', item.id)
  } catch {
    error.value = 'Não foi possível abrir a imagem. Escolha um arquivo PNG, JPEG ou WebP válido.'
  } finally {
    loading.value = false
  }
}
function update(next) {
  emit('edit', { ...props.map, [field.value]: next })
}
function replace(item) {
  update(items.value.map((current) => (current.id === item.id ? item : current)))
}
function rotate(delta) {
  replace({ ...selected.value, rotation: (selected.value.rotation + delta + 360) % 360 })
}
</script>
<style scoped>
.image-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
  color: var(--gold);
}
.image-tools .q-field {
  width: 184px;
  max-width: 100%;
}
.image-tools span {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
</style>
