<template>
  <q-card class="quest-dialog printing">
    <q-form @submit.prevent="layout && emit('print', layout)">
      <q-card-section>
        <h2><q-icon name="print" />Impressão para miniaturas</h2>
        <div class="row q-col-gutter-md">
          <q-select
            class="col-4"
            dark
            outlined
            options-dark
            label="Papel"
            :options="['A4', 'A3']"
            v-model="paper"
          />
          <q-select
            class="col-8"
            dark
            outlined
            options-dark
            label="Orientação"
            :options="orientations"
            v-model="orientation"
            emit-value
            map-options
          />
          <q-input
            class="col-12"
            dark
            outlined
            v-model="scale"
            inputmode="decimal"
            label="Tamanho de cada célula"
            suffix="mm"
            hint="25,4 mm equivalem a 1 polegada."
            :rules="[() => !!layout || 'Use de 10 a 50 mm, com até uma casa decimal.']"
          />
        </div>
        <div class="row q-gutter-sm q-mt-xs">
          <q-btn
            v-for="preset in ['20', '25', '25,4', '30', '32']"
            :key="preset"
            dense
            flat
            no-caps
            :aria-pressed="scale === preset"
            :label="preset + ' mm'"
            @click="scale = preset"
          />
        </div>
        <div v-if="layout" class="summary" aria-live="polite">
          <div
            class="sheets"
            aria-hidden="true"
            :style="{
              gridTemplateColumns: 'repeat(' + layout.columns + ', 1fr)',
              aspectRatio: (layout.width * layout.columns) / (layout.height * layout.rows),
            }"
          >
            <span v-for="(tile, i) in layout.tiles" :key="i">{{
              layout.tiles.length <= 36 ? i + 1 : ''
            }}</span>
          </div>
          <div>
            <strong
              >{{ layout.tiles.length }} {{ layout.tiles.length === 1 ? 'folha' : 'folhas' }} ·
              {{ layout.landscape ? 'Paisagem' : 'Retrato' }}</strong
            >
            <div>
              {{ layout.columns }} {{ layout.columns === 1 ? 'coluna' : 'colunas' }} ×
              {{ layout.rows }} {{ layout.rows === 1 ? 'linha' : 'linhas' }}
            </div>
            <div>Mapa montado de {{ cm(map.width) }} × {{ cm(map.height) }} cm</div>
          </div>
        </div>
        <p>
          Imprima em <b>tamanho real (100%)</b>, sem ajustar à página. Confira se a régua da
          primeira folha mede 5 cm.
        </p>
        <p class="q-mb-none">
          Recorte pelas marcas dos cantos e una as folhas por linha e coluna, sem sobreposição. A
          grade e as passagens secretas seguem a visualização do editor.
        </p>
        <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat no-caps label="Cancelar" :disable="busy" v-close-popup />
        <q-btn
          unelevated
          color="quest-gold"
          type="submit"
          no-caps
          icon="download"
          label="Baixar PDF"
          :disable="!layout"
          :loading="busy"
        />
      </q-card-actions>
    </q-form>
  </q-card>
</template>
<script setup>
import { computed, ref } from 'vue'
import { printLayout } from './printMap.js'
const props = defineProps({ map: { type: Object, required: true }, busy: Boolean, error: String })
const emit = defineEmits(['print'])
const paper = ref('A4')
const orientation = ref('auto')
const orientations = [
  { label: 'Automática', value: 'auto' },
  { label: 'Retrato', value: 'portrait' },
  { label: 'Paisagem', value: 'landscape' },
]
const scale = ref('25,4')
const layout = computed(() => {
  const raw = scale.value.trim()
  if (!/^\d{1,2}([.,]\d)?$/.test(raw)) return null
  return printLayout(props.map, {
    paper: paper.value,
    orientation: orientation.value,
    mm: Number(raw.replace(',', '.')),
  })
})
function cm(cells) {
  return ((layout.value.mm * cells) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}
</script>
<style scoped>
.printing {
  color: #f8f4fb;
  width: 540px;
  max-width: 94vw;
}
.summary {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 0;
  line-height: 1.65;
}
.summary strong {
  color: #f5d393;
  font-size: 17px;
}
.sheets {
  display: grid;
  gap: 2px;
  width: clamp(65px, 22vw, 125px);
  max-height: 145px;
  flex-shrink: 0;
}
.sheets span {
  display: grid;
  place-items: center;
  background: #dfc491;
  color: #25132e;
  font-size: 10px;
  border-radius: 1px;
  min-height: 0;
  overflow: hidden;
}
[aria-pressed='true'] {
  color: #ffdb98;
  background: #543268;
}
</style>
