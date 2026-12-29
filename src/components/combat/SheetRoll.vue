<template>
  <q-dialog :model-value="true" :position="desktop ? 'standard' : 'bottom'" @hide="$emit('close')">
    <q-card class="quest-dialog roll-panel" :class="{ centered: desktop }">
      <div class="row items-center">
        <div class="quest-eyebrow">Rolagem de dados</div>
        <q-space /><q-btn flat round icon="close" aria-label="Fechar" v-close-popup />
      </div>
      <h2>{{ title }}</h2>
      <p v-if="quantity" class="quest-eyebrow">{{ notation }}</p>
      <div v-else class="row q-col-gutter-sm">
        <div class="col">
          <q-select
            dark
            outlined
            label="Dado"
            v-model="die"
            :options="sides"
            :option-label="(n) => 'd' + n"
            :disable="rolling"
          />
        </div>
        <div class="col">
          <q-input
            dark
            outlined
            type="number"
            label="Modificador"
            v-model.number="bonus"
            :disable="rolling"
          />
        </div>
      </div>
      <div v-if="!quantity" class="modes">
        <q-btn
          v-for="option in ['Normal', 'Vantagem', 'Desvantagem']"
          :key="option"
          :label="option"
          :outline="mode !== option"
          :color="mode === option ? 'quest-gold' : undefined"
          no-caps
          :disable="rolling"
          @click="mode = option"
        />
      </div>
      <q-toggle
        dark
        color="amber-5"
        v-model="threeD"
        label="Dados 3D"
        :disable="rolling || status === 'numeric'"
      />
      <span v-if="status === 'numeric'">Modo numérico</span>
      <iframe
        v-if="threeD && status !== 'numeric'"
        src="/mesa.html"
        title="Mesa de dados 3D"
        @load="connect"
      />
      <div aria-live="polite" class="result">
        <template v-if="result">
          <strong>{{ result.total }}</strong>
          <div v-if="quantity">{{ result.values.join(' + ') }}{{ suffix }}</div>
          <template v-else>
            <div v-if="result.values.length > 1">
              {{ result.mode }} · {{ result.values.join(' e ') }}
            </div>
            <div>d{{ die }} · {{ result.kept }} {{ signed(result.bonus) }}</div>
          </template>
        </template>
        <span v-else-if="rolling">Rolando…</span>
        <span v-else-if="!quantity"
          >{{ mode === 'Normal' ? '1' : '2' }}d{{ die }} {{ signed(bonus) }}</span
        >
      </div>
      <q-btn
        class="full-width"
        color="quest-gold"
        no-caps
        unelevated
        icon="mdi-dice-d20-outline"
        :disable="rolling || waiting || !Number.isInteger(bonus) || Math.abs(bonus) > 999"
        :label="waiting ? 'Preparando mesa…' : result ? 'Rolar novamente' : 'Rolar'"
        @click="perform"
      />
    </q-card>
  </q-dialog>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { numericRoll, sides, useDiceRoller } from '@/composables/useDiceRoller.js'
import { signed } from '@/data/dnd5e.js'
import { rollResult } from '@/data/mobileCharacters.js'
const props = defineProps({
  desktop: Boolean,
  title: String,
  modifier: Number,
  quantity: Number,
  size: { type: Number, default: 20 },
})
defineEmits(['close'])
const die = ref(props.size)
const bonus = ref(props.modifier)
const suffix = computed(() =>
  bonus.value ? (bonus.value > 0 ? ' + ' : ' − ') + Math.abs(bonus.value) : '',
)
const notation = computed(() => props.quantity + 'd' + die.value + suffix.value)
const mode = ref('Normal')
const result = ref(null)
const threeD = ref(false)
const { counts, roll, connect, rolling, status, prepare, disconnect } = useDiceRoller({
  lazy: true,
})
watch(threeD, (enabled) => {
  if (enabled) prepare()
  else disconnect()
})
const waiting = computed(() => threeD.value && status.value === 'loading')
watch([die, mode, bonus, threeD], () => (result.value = null))
async function perform() {
  result.value = null
  const count = props.quantity ?? (mode.value === 'Normal' ? 1 : 2)
  counts.value = { [die.value]: count }
  const values = threeD.value ? await roll() : numericRoll(Array(count).fill(die.value))
  if (values)
    result.value = props.quantity
      ? { values, total: values.reduce((sum, value) => sum + value, bonus.value) }
      : rollResult(values, mode.value, bonus.value)
}
</script>
<style scoped>
.roll-panel {
  width: min(100%, 520px);
  padding: 14px 16px calc(20px + env(safe-area-inset-bottom));
  background: linear-gradient(145deg, #38214e, #190b28);
  color: #fff1d6;
  border: 1px solid #634672;
  border-radius: 20px 20px 0 0 !important;
}
.roll-panel.centered {
  border-radius: 20px !important;
  padding: 24px;
}
.centered iframe {
  height: clamp(180px, 30vh, 300px);
}
h2 {
  font:
    24px Georgia,
    serif;
  margin: 0 0 18px;
  overflow-wrap: anywhere;
}
.modes {
  display: flex;
  gap: 6px;
  margin-top: 14px;
}
.modes .q-btn {
  flex: 1;
  padding: 4px;
  font-size: 13px;
}
.q-btn {
  min-height: 44px;
}
.result {
  text-align: center;
  color: #ffdf9e;
  margin: 12px 0 18px;
}
strong {
  display: block;
  font:
    46px Georgia,
    serif;
}
iframe {
  display: block;
  border: 0;
  width: 100%;
  height: 180px;
  background: #190b28;
  border-radius: 14px;
}
</style>
