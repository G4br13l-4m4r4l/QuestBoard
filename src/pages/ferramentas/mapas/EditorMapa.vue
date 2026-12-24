<template>
  <q-page class="quest-page">
    <div class="quest-content editor">
      <header>
        <div>
          <router-link class="quest-eyebrow" to="/ferramentas">‹ Ferramentas</router-link>
          <h1>Mapas e masmorras</h1>
        </div>
        <div class="actions">
          <q-btn outline no-caps icon="add" label="Criar mapa" @click="configure(false)" />
          <q-btn outline no-caps icon="casino" label="Gerar mapa" @click="configure(true)" />
          <q-btn-dropdown
            color="quest-gold"
            no-caps
            unelevated
            icon="download"
            label="Exportar"
            :loading="busy"
          >
            <q-list dark class="bg-dark">
              <q-toggle
                v-if="hasNotes(map)"
                v-model="includeNotes"
                color="secondary"
                label="Incluir anotações"
                class="q-mr-md"
              />
              <q-item
                v-for="format in formats"
                :key="format.id"
                clickable
                v-close-popup
                @click="selectExport(format.id)"
              >
                <q-item-section>{{ format.label }}</q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </header>
      <p class="notice">
        <q-icon name="info_outline" /> O mapa fica apenas nesta tela. Exporte antes de sair. A
        imagem e o PDF não permitem retomar a edição.
      </p>
      <p v-if="error && !printing" role="alert" class="text-negative">{{ error }}</p>
      <q-card flat bordered class="studio">
        <div class="controls">
          <strong>{{ map.name }}</strong>
          <span>{{ map.width }} × {{ map.height }}</span>
          <small v-if="map.hideSecrets">Passagens ocultas na exportação</small>
          <q-space />
          <q-btn flat dense icon="keyboard" aria-label="Atalhos do editor" @click="help = true"
            ><q-tooltip>Atalhos</q-tooltip></q-btn
          >
          <q-toggle
            dark
            dense
            color="secondary"
            v-if="map.kind !== 'outdoor' && !isAtlas(map.kind)"
            :model-value="!map.hideSecrets"
            label="Segredos"
            @update:model-value="commit({ ...map, hideSecrets: !$event })"
            ><q-tooltip>Mostrar passagens secretas no mapa e na exportação</q-tooltip></q-toggle
          >
          <q-toggle dark dense color="secondary" v-model="grid" label="Grade" />
          <q-btn flat dense icon="undo" aria-label="Desfazer" :disable="!past.length" @click="undo"
            ><q-tooltip>Desfazer (Ctrl + Z)</q-tooltip></q-btn
          >
          <q-btn flat dense icon="redo" aria-label="Refazer" :disable="!future.length" @click="redo"
            ><q-tooltip>Refazer (Ctrl + Y)</q-tooltip></q-btn
          >
        </div>
        <div class="materials">
          <q-select
            dark
            dense
            outlined
            options-dark
            emit-value
            map-options
            label="Tema visual"
            :model-value="map.style.theme"
            :options="themeOptions"
            @update:model-value="setStyle({ theme: $event })"
          >
            <template #prepend
              ><q-icon name="palette" :style="{ color: themes[map.style.theme].gold }"
            /></template>
          </q-select>
          <q-select
            dark
            dense
            outlined
            emit-value
            map-options
            options-dark
            :model-value="map.texture"
            :options="textures"
            :label="isAtlas(map.kind) ? 'Terreno' : 'Textura do piso'"
            @update:model-value="commit({ ...map, texture: $event })"
          />
          <q-select
            dark
            dense
            outlined
            emit-value
            map-options
            options-dark
            :model-value="map.light"
            :options="lights"
            label="Iluminação"
            @update:model-value="commit({ ...map, light: $event })"
          />
          <q-btn
            flat
            no-caps
            icon="explore"
            label="Cartografia"
            :icon-right="ornaments ? 'expand_less' : 'expand_more'"
            :aria-expanded="ornaments"
            @click="ornaments = !ornaments"
          />
        </div>
        <CartographyControls v-if="ornaments" :design="map.style" @change="setStyle" />
        <div v-if="tool === 'select'" class="edit-options">
          <span>{{
            area
              ? area.width + ' × ' + area.height + ' células'
              : 'Arraste sobre o mapa para selecionar terreno e objetos.'
          }}</span>
          <template v-if="area">
            <q-btn
              flat
              dense
              no-caps
              icon="content_copy"
              :label="copying ? 'Cancelar cópia' : 'Duplicar'"
              @click="copying = !copying"
            />
            <q-btn
              flat
              dense
              no-caps
              icon="rotate_right"
              label="Girar 90°"
              :disable="!canRotate"
              @click="changeArea('rotate')"
            />
            <q-btn
              flat
              dense
              no-caps
              icon="delete_outline"
              label="Excluir"
              @click="changeArea('delete')"
            />
            <q-btn flat dense no-caps icon="close" label="Desmarcar" @click="mark(null)" />
            <small v-if="!canRotate">A área girada não cabe no mapa.</small>
            <small
              >{{ copying ? 'Clique no destino da cópia.' : 'Arraste para mover.' }} O destino será
              substituído.</small
            >
          </template>
        </div>
        <div v-if="tool === 'brush' || tool === 'fill'" class="edit-options">
          <q-btn
            v-for="choice in materials"
            :key="choice.value"
            dense
            flat
            no-caps
            :label="choice.label"
            :aria-pressed="material === choice.value"
            @click="material = choice.value"
          />
          <template v-if="tool === 'brush'">
            <q-space /><span>Tamanho</span>
            <q-btn
              v-for="n in [1, 3, 5, 7]"
              :key="n"
              dense
              flat
              :label="n + ' × ' + n"
              :aria-pressed="brushSize === n"
              @click="brushSize = n"
            />
          </template>
        </div>
        <div v-if="['corridor', 'river', 'secret', 'trail'].includes(tool)" class="edit-options">
          <span>Primeiro trecho</span>
          <q-btn
            dense
            flat
            no-caps
            label="Horizontal"
            :aria-pressed="!vertical"
            @click="vertical = false"
          />
          <q-btn
            dense
            flat
            no-caps
            label="Vertical"
            :aria-pressed="vertical"
            @click="vertical = true"
          />
        </div>
        <ObjectPalette v-if="tool === 'object'" v-model="object" :theme="map.style.theme" />
        <OverlayTools
          ref="overlayTools"
          v-if="tool === 'image' || tool === 'text'"
          :key="tool"
          :text-mode="tool === 'text'"
          :map="map"
          :selected-id="selectedId"
          :center="() => canvas.center()"
          @select="selectedId = $event"
          @edit="commit"
        />
        <div class="workspace">
          <div class="tools" role="toolbar" aria-label="Ferramentas do mapa">
            <q-btn
              v-for="item in tools"
              :key="item.id"
              flat
              no-caps
              :icon="item.icon"
              :label="item.label"
              :aria-pressed="tool === item.id"
              @click="selectTool(item.id)"
            />
          </div>
          <MapCanvas
            ref="canvas"
            :area="area"
            :copying="copying"
            :brush-size="brushSize"
            :material="material"
            :space="space"
            :vertical="vertical"
            @area="mark"
            :map="map"
            :grid="grid"
            :tool="tool"
            :object="object"
            :selected-id="selectedId"
            @select="selectedId = $event"
            @edit="commit"
          />
        </div>
        <footer>
          <q-icon name="tips_and_updates" /> {{ tools.find((t) => t.id === tool).hint }}
          <q-space /><span v-if="map.seed != null">Semente {{ map.seed }}</span>
        </footer>
      </q-card>
    </div>
    <q-dialog v-model="help">
      <q-card class="quest-dialog text-white">
        <q-card-section>
          <h2>Atalhos do editor</h2>
          <p>V · Selecionar &nbsp; B · Pincel &nbsp; F · Preencher &nbsp; E · Borracha</p>
          <p>Espaço + arrastar · Mover a visão</p>
          <p>Setas · Deslocar a área selecionada uma célula</p>
          <p>Ctrl + D · Duplicar área, imagem ou texto</p>
          <p>Delete · Excluir a seleção</p>
          <p>Ctrl + Z · Desfazer &nbsp; Ctrl + Y · Refazer</p>
          <p>Esc · Cancelar ação ou desmarcar</p>
        </q-card-section>
        <q-card-actions align="right"
          ><q-btn flat no-caps label="Fechar" v-close-popup
        /></q-card-actions>
      </q-card>
    </q-dialog>
    <q-dialog v-model="printing" :persistent="busy" @hide="error = ''">
      <PrintSettings :map="map" :busy="busy" :error="error" @print="download('print', $event)" />
    </q-dialog>
    <q-dialog v-model="dialog" aria-labelledby="map-settings-title">
      <q-card dark class="quest-dialog settings" :class="{ generator: randomize }">
        <q-form class="settings-form" @submit.prevent="create">
          <div class="settings-heading">
            <h2 id="map-settings-title">
              <q-icon class="crest" :name="randomize ? 'casino' : 'map'" />
              {{ randomize ? 'Gerar mapa' : 'Criar mapa em branco' }}
            </h2>
            <q-btn round flat dense icon="close" aria-label="Fechar" v-close-popup />
          </div>
          <div class="settings-body">
            <div class="basic-fields">
              <q-select
                v-if="randomize"
                dark
                outlined
                options-dark
                emit-value
                map-options
                :options="environments"
                label="Tipo de mapa"
                :model-value="form.kind"
                @update:model-value="changeKind"
              />
              <q-input
                dark
                outlined
                v-model.trim="form.name"
                maxlength="60"
                label="Nome do mapa"
                hide-bottom-space
                :rules="[(v) => !!v || 'Informe um nome.']"
              />
              <div class="row q-col-gutter-x-md">
                <q-input
                  v-for="field in dimensions"
                  :key="field.key"
                  class="col"
                  dark
                  outlined
                  type="number"
                  min="16"
                  max="80"
                  step="1"
                  v-model.number="form[field.key]"
                  :label="field.label"
                  hint="16 a 80 células"
                  :rules="[(v) => (Number.isInteger(v) && v >= 16 && v <= 80) || 'Use 16 a 80.']"
                />
              </div>
              <q-input
                v-if="randomize"
                dark
                outlined
                type="number"
                min="0"
                max="999999"
                step="1"
                v-model.number="form.seed"
                label="Semente"
                hint="Repita a semente e os ajustes para recriar o mapa."
                :rules="[
                  (v) => (Number.isInteger(v) && v >= 0 && v <= 999999) || 'Use 0 a 999999.',
                ]"
              >
                <template #append
                  ><q-btn
                    flat
                    dense
                    icon="casino"
                    aria-label="Sortear semente"
                    @click="form.seed = randomSeed()"
                /></template>
              </q-input>
            </div>
            <template v-if="randomize">
              <div class="quest-eyebrow settings-divider">Configurações avançadas</div>
              <div class="advanced">
                <q-select
                  v-if="form.kind === 'outdoor'"
                  dark
                  dense
                  outlined
                  emit-value
                  map-options
                  options-dark
                  v-model="form.biome"
                  label="Bioma"
                  :options="biomes"
                />
                <q-select
                  v-if="form.kind === 'building'"
                  dark
                  dense
                  outlined
                  emit-value
                  map-options
                  options-dark
                  v-model="form.building"
                  label="Construção"
                  :options="buildings"
                />
                <q-input
                  v-for="field in fields"
                  :key="field.key"
                  dark
                  outlined
                  dense
                  type="number"
                  :label="field.label"
                  :min="field.min"
                  :max="field.max"
                  step="1"
                  v-model.number="form[field.key]"
                  :hint="field.min + ' a ' + field.max"
                  reactive-rules
                  :rules="[
                    (v) =>
                      (Number.isInteger(v) && v >= field.min && v <= field.max) ||
                      'Use ' + field.min + ' a ' + field.max,
                  ]"
                />
                <q-select
                  dark
                  outlined
                  dense
                  v-if="form.kind === 'dungeon'"
                  label="Tamanho das salas"
                  emit-value
                  map-options
                  options-dark
                  v-model="form.roomSize"
                  :options="roomSizes"
                />
                <q-select
                  dark
                  outlined
                  dense
                  v-if="!isAtlas(form.kind)"
                  label="Decoração"
                  emit-value
                  map-options
                  options-dark
                  v-model="form.decoration"
                  :options="densities"
                />
              </div>
              <div class="settings-switches">
                <q-toggle
                  v-if="isAtlas(form.kind)"
                  dark
                  color="secondary"
                  label="Ligar cidades por estradas"
                  v-model="form.road"
                />
                <template v-if="form.kind === 'outdoor'">
                  <q-toggle dark color="secondary" label="Rio" v-model="form.river" />
                  <q-toggle dark color="secondary" label="Estrada" v-model="form.road" />
                </template>
                <q-toggle
                  v-if="form.kind === 'cave'"
                  dark
                  color="secondary"
                  label="Cristais luminosos"
                  v-model="form.crystals"
                />
                <q-toggle
                  v-if="['building', 'dungeon'].includes(form.kind)"
                  dark
                  color="secondary"
                  label="Tochas"
                  v-model="form.torches"
                />
                <q-toggle
                  v-if="form.kind === 'dungeon'"
                  dark
                  color="secondary"
                  label="Sala do chefe"
                  v-model="form.boss"
                />
                <q-toggle
                  v-if="form.kind === 'dungeon'"
                  dark
                  color="secondary"
                  label="Tesouro"
                  v-model="form.treasure"
                />
              </div>
              <p v-if="form.kind === 'dungeon'" class="settings-hint">
                A quantidade de passagens secretas depende do espaço entre as salas.
              </p>
            </template>
            <p class="settings-notice">
              <q-icon name="info_outline" size="18px" />
              O novo mapa substituirá o atual. Você pode desfazer essa ação.
            </p>
          </div>
          <div class="settings-actions">
            <q-btn flat no-caps label="Cancelar" v-close-popup />
            <q-btn
              unelevated
              no-caps
              color="quest-gold"
              type="submit"
              :label="randomize ? 'Gerar mapa' : 'Criar mapa'"
            />
          </div>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>
<script setup>
import {
  computed,
  watch,
  ref,
  shallowRef,
  shallowReactive,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import MapCanvas from './MapCanvas.vue'
import OverlayTools from './OverlayTools.vue'
import PrintSettings from './PrintSettings.vue'
import { lights, textures } from './art.js'
import ObjectPalette from './ObjectPalette.vue'
import CartographyControls from './CartographyControls.vue'
import { themes, themeOptions } from './cartography.js'
import { blankMap, generateDungeon, defaults, maxRooms, terrain } from './dungeon.js'
import { editArea, changed, place } from './editing.js'
import { exportMap } from './renderMap.js'
import { hasNotes } from './mapText.js'

import { generateMap, environmentDefaults, environments } from './environments.js'
import { isAtlas } from './geography.js'
const biomes = [
  { label: 'Floresta', value: 'forest' },
  { label: 'Planície', value: 'plains' },
  { label: 'Deserto', value: 'desert' },
]
const buildings = [
  { label: 'Taverna', value: 'tavern' },
  { label: 'Casa', value: 'house' },
  { label: 'Fortaleza', value: 'fort' },
]
function changeKind(kind) {
  if (environments.some((item) => item.name === form.value.name))
    form.value.name = environments.find((item) => item.value === kind).name
  form.value.kind = kind
}
const commonTools = [
  {
    id: 'select',
    label: 'Selecionar',
    icon: 'select_all',
    hint: 'Selecione uma área e arraste para movê-la. Imagens e textos ficam nas próprias camadas.',
  },
  {
    id: 'brush',
    label: 'Pincel',
    icon: 'brush',
    hint: 'Arraste para pintar à mão livre. Cada traço pode ser desfeito de uma vez.',
  },
  {
    id: 'fill',
    label: 'Preencher',
    icon: 'format_color_fill',
    hint: 'Clique para preencher as células vizinhas do mesmo terreno, sem cruzar diagonais.',
  },
]
const baseTools = [
  {
    id: 'room',
    label: 'Sala',
    icon: 'crop_square',
    hint: 'Arraste para desenhar uma sala. As paredes acompanham o piso.',
  },
  {
    id: 'corridor',
    label: 'Corredor',
    icon: 'linear_scale',
    hint: 'Arraste entre duas salas e escolha a direção do primeiro trecho.',
  },
  {
    id: 'door',
    label: 'Porta',
    icon: 'meeting_room',
    hint: 'Clique em uma célula para colocar uma porta.',
  },
  {
    id: 'secret',
    label: 'Passagem secreta',
    icon: 'visibility_off',
    hint: 'Arraste pela rocha para abrir um atalho. Desative Segredos para ocultá-lo também na exportação.',
  },
  {
    id: 'object',
    label: 'Objetos',
    icon: 'category',
    hint: 'Clique no piso para posicionar ou substituir um objeto. Arraste para movê-lo. Tochas e cristais emitem luz.',
  },
  {
    id: 'image',
    label: 'Imagens',
    icon: 'image',
    hint: 'Arraste a imagem para mover, a alça do canto para redimensionar e a superior para girar.',
  },
  {
    id: 'text',
    label: 'Textos',
    icon: 'text_fields',
    hint: 'Selecione um texto ou anotação para editar. Arraste para mover e use as alças para girar e redimensionar.',
  },
  {
    id: 'erase',
    label: 'Borracha',
    icon: 'mdi-eraser',
    hint: 'Arraste para apagar uma área inteira.',
  },
  {
    id: 'move',
    label: 'Mover',
    icon: 'pan_tool',
    hint: 'Arraste o mapa para navegar. Use a roda do mouse para ajustar o zoom.',
  },
]
const tools = computed(() => [
  ...commonTools,
  ...(map.value.kind === 'outdoor' || isAtlas(map.value.kind)
    ? [
        {
          id: 'room',
          label: 'Terreno',
          icon: 'landscape',
          hint: 'Arraste para restaurar o terreno do bioma.',
        },
        {
          id: 'water',
          label: 'Água',
          icon: 'water',
          hint: 'Arraste para desenhar uma área de água.',
        },
        ...(isAtlas(map.value.kind)
          ? [
              {
                id: 'river',
                label: 'Rio',
                icon: 'waves',
                hint: 'Arraste para traçar o rio. Ao cruzar uma estrada, será criada uma ponte.',
              },
            ]
          : []),
        {
          id: 'trail',
          label: 'Estrada',
          icon: 'route',
          hint: 'Arraste para traçar um caminho em L.',
        },
        {
          id: 'bridge',
          label: 'Ponte',
          icon: 'view_week',
          hint: 'Arraste sobre o rio para criar uma ponte.',
        },
        ...baseTools.filter((t) => ['object', 'image', 'text', 'erase', 'move'].includes(t.id)),
      ]
    : baseTools),
])
const formats = [
  { id: 'png', label: 'Imagem PNG' },
  { id: 'jpg', label: 'Imagem JPEG' },
  { id: 'pdf', label: 'PDF · A4' },
  { id: 'print', label: 'PDF · Impressão para miniaturas' },
]
const dimensions = [
  { key: 'width', label: 'Largura' },
  { key: 'height', label: 'Altura' },
]
const canvas = ref(null)
const help = ref(false)
const overlayTools = ref(null)
const area = ref(null)
const copying = ref(false)
const brushSize = ref(1)
const material = ref(1)
const space = ref(false)
const vertical = ref(false)
const materials = computed(() => {
  const outdoor = map.value.kind === 'outdoor' || isAtlas(map.value.kind)
  return [
    { value: 1, label: outdoor ? 'Terreno' : 'Piso' },
    ...(outdoor
      ? [
          { value: terrain.water, label: 'Água' },
          { value: terrain.trail, label: 'Estrada' },
          { value: terrain.bridge, label: 'Ponte' },
        ]
      : []),
    ...(isAtlas(map.value.kind) ? [{ value: terrain.river, label: 'Rio' }] : []),
    { value: 0, label: outdoor ? 'Apagar' : 'Parede' },
  ]
})
function mark(value) {
  copying.value = false
  area.value = value
}
const canRotate = computed(
  () => area.value && area.value.height <= map.value.width && area.value.width <= map.value.height,
)
function changeArea(action, dx = 0, dy = 0) {
  const source = area.value
  if (!source || (action === 'rotate' && !canRotate.value)) return
  const target =
    action === 'rotate'
      ? place(map.value, { width: source.height, height: source.width }, source.x, source.y)
      : action === 'move'
        ? place(map.value, source, source.x + dx, source.y + dy)
        : null
  const next = editArea(map.value, source, target, action)
  if (changed(map.value, next)) commit(next)
  mark(target)
}
const selectedId = ref()
const includeNotes = ref(true)
const ornaments = ref(false)
function setStyle(changes) {
  commit({ ...map.value, style: { ...map.value.style, ...changes } })
}
const object = ref('chest')
function selectTool(id) {
  if (id === 'secret' && map.value.hideSecrets) commit({ ...map.value, hideSecrets: false })
  tool.value = id
}
const tool = ref('room')
watch(tool, () => mark(null))
const regularGrid = ref(true)
const atlasGrid = ref(false)
const grid = computed({
  get: () => (isAtlas(map.value.kind) ? atlasGrid.value : regularGrid.value),
  set: (value) => {
    if (isAtlas(map.value.kind)) atlasGrid.value = value
    else regularGrid.value = value
  },
})
const map = shallowRef({
  ...generateDungeon(48, 32, 4852),
  name: 'Catacumbas de Valdora',
  seed: 4852,
})
const past = shallowReactive([])
watch(
  () => (tool.value === 'text' ? map.value.texts : map.value.images),
  (items) => {
    if (!items.some((item) => item.id === selectedId.value)) selectedId.value = items.at(-1)?.id
  },
)
watch(
  () => map.value.hideSecrets,
  (hidden) => {
    if (hidden && tool.value === 'secret') tool.value = 'move'
  },
)
const future = shallowReactive([])
const dialog = ref(false)
const printing = ref(false)
const form = ref({})
watch(
  () => map.value.kind,
  () => {
    material.value = 1
    tool.value = 'room'
  },
)
const capacity = computed(() =>
  maxRooms(Math.max(16, form.value.width || 16), Math.max(16, form.value.height || 16)),
)
watch(capacity, (limit) => {
  if (form.value.rooms > limit) form.value.rooms = limit
})
const fields = computed(() => {
  if (isAtlas(form.value.kind))
    return [
      { key: 'cities', label: 'Cidades', min: 2, max: 16 },
      { key: 'rivers', label: 'Nascentes', min: 0, max: 8 },
      { key: 'mountains', label: 'Montanhas (%)', min: 0, max: 25 },
      { key: 'forest', label: 'Florestas (%)', min: 0, max: 60 },
    ]
  if (form.value.kind === 'cave')
    return [
      { key: 'chambers', label: 'Câmaras', min: 2, max: 18 },
      { key: 'tunnel', label: 'Espessura dos túneis', min: 1, max: 3 },
    ]
  if (form.value.kind === 'building')
    return [
      {
        key: 'wings',
        label: 'Cômodos por lado',
        min: 1,
        max: Math.max(1, Math.floor(((form.value.height || 16) - 3) / 4)),
      },
    ]
  if (form.value.kind === 'outdoor')
    return form.value.river ? [{ key: 'riverWidth', label: 'Largura do rio', min: 1, max: 6 }] : []
  return [
    { key: 'rooms', label: 'Salas', min: 2, max: capacity.value },
    { key: 'corridorWidth', label: 'Largura dos corredores', min: 1, max: 3 },
    { key: 'loops', label: 'Conexões extras', min: 0, max: 10 },
    { key: 'secrets', label: 'Passagens secretas', min: 0, max: 10 },
    { key: 'traps', label: 'Armadilhas', min: 0, max: 20 },
  ]
})
const roomSizes = [
  { label: 'Pequenas', value: 'small' },
  { label: 'Médias', value: 'medium' },
  { label: 'Grandes', value: 'large' },
]
const densities = [
  { label: 'Nenhuma', value: 0 },
  { label: 'Leve', value: 2 },
  { label: 'Abundante', value: 5 },
]
const randomize = ref(false)
const busy = ref(false)
const error = ref('')
const randomSeed = () => Math.floor(Math.random() * 1000000)
let lastExport = map.value
function configure(generate) {
  randomize.value = generate
  form.value = {
    ...defaults,
    ...environmentDefaults,
    ...map.value.settings,
    rooms: Math.min(
      map.value.settings?.rooms ?? defaults.rooms,
      maxRooms(map.value.width, map.value.height),
    ),
    width: map.value.width,
    height: map.value.height,
    name: generate
      ? environments.find((e) => e.value === (map.value.kind ?? 'dungeon')).name
      : 'Novo mapa',
    seed: randomSeed(),
  }
  dialog.value = true
}
function create() {
  const { width, height, name, seed, ...settings } = form.value
  const layout = randomize.value
    ? generateMap(width, height, seed, settings)
    : blankMap(width, height)
  commit({
    ...layout,
    style:
      layout.kind === map.value.kind
        ? map.value.style
        : { ...layout.style, theme: map.value.style.theme },
    name,
    settings: randomize.value ? settings : undefined,
    texture:
      layout.kind === map.value.kind && layout.kind === 'dungeon'
        ? map.value.texture
        : layout.texture,
    light:
      layout.kind === map.value.kind && layout.kind === 'dungeon' ? map.value.light : layout.light,
    seed: randomize.value ? seed : null,
  })
  tool.value = 'room'
  dialog.value = false
  nextTick(() => canvas.value.fit())
}
function commit(next) {
  past.push(map.value)
  if (past.length > 50) past.shift()
  future.length = 0
  map.value = next
}
function undo() {
  if (!past.length) return
  mark(null)
  future.push(map.value)
  map.value = past.pop()
}
function redo() {
  if (!future.length) return
  mark(null)
  past.push(map.value)
  map.value = future.pop()
}
function selectExport(format) {
  error.value = ''
  if (format === 'print') printing.value = true
  else download(format)
}
async function download(format, layout) {
  if (busy.value) return
  const current = map.value
  const withNotes = includeNotes.value
  busy.value = true
  error.value = ''
  try {
    await exportMap(current, grid.value, format, current.name, layout, withNotes)
    printing.value = false
    // Uma cópia para os jogadores não substitui a última versão com as notas do mestre.
    if (withNotes || !hasNotes(current)) lastExport = current
  } catch {
    error.value = 'Não foi possível exportar o mapa. Tente novamente em outro formato.'
  } finally {
    busy.value = false
  }
}
function shortcuts(e) {
  if (
    dialog.value ||
    printing.value ||
    help.value ||
    overlayTools.value?.isEditing() ||
    e.defaultPrevented ||
    e.altKey ||
    e.target.closest?.('.q-dialog,.q-menu,input,textarea,[contenteditable=true]')
  )
    return
  const key = e.key.toLowerCase()
  if (key === 'escape') {
    if (canvas.value.isDragging()) canvas.value.cancel()
    else if (copying.value) copying.value = false
    else {
      mark(null)
      selectedId.value = undefined
    }
    return
  }
  if (canvas.value.isDragging()) return
  if (!(e.ctrlKey || e.metaKey)) {
    if (key === ' ') {
      if (e.target.closest?.('button,a,.q-btn') && !canvas.value.isHovered()) return
      e.preventDefault()
      space.value = true
    }
    const next = { v: 'select', b: 'brush', f: 'fill', e: 'erase' }[key]
    if (next) selectTool(next)
    const offset = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[
      key
    ]
    if (area.value && offset) {
      e.preventDefault()
      changeArea('move', ...offset)
    }
    if (key === 'delete' && !e.repeat) {
      if (area.value) changeArea('delete')
      else overlayTools.value?.remove()
    }
    return
  }
  if (key === 'd' && (area.value || overlayTools.value)) {
    e.preventDefault()
    if (!e.repeat) {
      if (area.value) copying.value = true
      else overlayTools.value.duplicate()
    }
    return
  }
  if (key !== 'z' && key !== 'y') return
  e.preventDefault()
  if (key === 'y' || e.shiftKey) redo()
  else undo()
}
function releaseSpace(e) {
  if (e.type === 'blur' || e.key === ' ') space.value = false
}
function warn(e) {
  if (map.value !== lastExport) {
    e.preventDefault()
    e.returnValue = true
  }
}
onBeforeRouteLeave(
  () =>
    map.value === lastExport ||
    window.confirm('As alterações ainda não foram exportadas. Sair e descartar o mapa?'),
)
onMounted(() => {
  window.addEventListener('keydown', shortcuts)
  window.addEventListener('keyup', releaseSpace)
  window.addEventListener('blur', releaseSpace)
  window.addEventListener('beforeunload', warn)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', shortcuts)
  window.removeEventListener('keyup', releaseSpace)
  window.removeEventListener('blur', releaseSpace)
  window.removeEventListener('beforeunload', warn)
})
</script>
<style scoped lang="scss">
.editor {
  width: 100%;
  max-width: 1600px;
  padding: 24px clamp(14px, 3vw, 42px);
}
header,
.actions,
.controls,
footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
header {
  justify-content: space-between;
}
.quest-eyebrow {
  color: var(--gold);
  text-decoration: none;
}
h1 {
  font:
    normal clamp(26px, 3vw, 36px)/1.2 Georgia,
    serif;
  color: #fff1d6;
  margin: 5px 0;
}
.notice,
footer {
  color: #d9cbe2;
  font-size: 13px;
}
.notice {
  margin: 12px 0 18px;
}
.notice i,
footer i,
.controls span {
  color: var(--gold);
}
.studio {
  overflow: hidden;
}
.controls,
footer {
  padding: 12px 18px;
}
.controls {
  border-bottom: 1px solid var(--line);
}
.controls strong {
  font:
    20px Georgia,
    serif;
  color: #fff1d6;
  overflow-wrap: anywhere;
}
.workspace {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  height: max(420px, calc(100dvh - 406px));
}
.tools {
  padding: 12px 8px;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.tools .q-btn {
  justify-content: flex-start;
  padding: 6px;
  flex-shrink: 0;
  border-radius: 8px;
}
.edit-options {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
  color: #e4d4ed;
}
.edit-options .q-btn {
  padding: 4px 9px;
  border-radius: 6px;
}
.edit-options [aria-pressed='true'] {
  background: #56336b;
  color: var(--gold);
  box-shadow: inset 0 0 0 1px #b98b59;
}
.materials,
.palette {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
}
.materials .q-field {
  flex: 1 1 145px;
  max-width: 220px;
}
.materials .q-btn {
  color: var(--gold);
}
.tools {
  overflow: auto;
}
.tools [aria-pressed='true'] {
  background: #56336b;
  color: #ffdb98;
  box-shadow: inset 0 0 0 1px #b98b59;
}
footer {
  border-top: 1px solid var(--line);
}
.quest-dialog.settings {
  width: 520px;
  max-width: calc(100vw - 48px);
  color: #f5edf9;
  &.generator {
    width: 800px;
  }
  .settings-heading h2 {
    margin: 0;
  }
}
.settings-form {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 52px);
}
.settings-heading,
.settings-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line);
}
.settings-body {
  overflow-y: auto;
  padding: 22px 24px;
  scrollbar-color: var(--line) transparent;
}
.basic-fields,
.advanced {
  display: grid;
  gap: 16px;
  align-items: start;
}
.generator .basic-fields {
  grid-template-columns: repeat(auto-fit, minmax(min(290px, 100%), 1fr));
}
.settings-divider {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 22px 0 16px;
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--line);
  }
}
.advanced {
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
}
.settings-switches {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin: 12px 0 0 -8px;
}
.settings-hint,
.settings-notice {
  margin: 4px 0 0;
  color: #d9cbe2;
  font-size: 13px;
  line-height: 1.5;
}
.settings-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  padding: 12px 14px;
  background: var(--ink);
  border-radius: 10px;
  .q-icon {
    color: var(--gold);
  }
}
.settings-actions {
  justify-content: flex-end;
  gap: 12px;
  padding-block: 16px;
  border-top: 1px solid var(--line);
  border-bottom: 0;
  .q-btn {
    padding-inline: 20px;
  }
}
@media (max-width: 760px) {
  .workspace {
    grid-template-columns: 1fr;
    grid-template-rows: auto clamp(340px, 45dvh, 480px);
    height: auto;
  }
  .tools {
    flex-direction: row;
    flex-wrap: wrap;
    border-right: none;
  }
  .tools .q-btn,
  .actions .q-btn {
    font-size: 12px;
    padding: 6px;
  }
  .actions {
    gap: 6px;
  }
  .controls {
    gap: 8px;
  }
  .controls strong {
    width: 100%;
  }
}
</style>
