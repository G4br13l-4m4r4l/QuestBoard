<template>
  <div class="materials ornaments">
    <q-select
      v-for="control in controls"
      :key="control.key"
      dark
      outlined
      dense
      options-dark
      emit-value
      map-options
      :label="control.label"
      :model-value="design[control.key]"
      :options="control.options"
      @update:model-value="emit('change', { [control.key]: $event })"
    />
    <div class="samples">
      <q-btn
        flat
        dense
        no-caps
        label="Sem ornamentos"
        icon="layers_clear"
        @click="emit('change', { frame: 'none', compass: 'none' })"
      />
    </div>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { compassStyles, frames, corners } from './cartography.js'
const props = defineProps({ design: { type: Object, required: true } })
const emit = defineEmits(['change'])
function field(key, label, values) {
  return {
    key,
    label,
    options: Object.entries(values).map(([value, label]) => ({
      label,
      value: key === 'diameter' ? Number(value) : value,
    })),
  }
}
const controls = computed(() => [
  field('frame', 'Borda cartográfica', frames),
  field('compass', 'Rosa dos ventos', compassStyles),
  ...(props.design.compass === 'none'
    ? []
    : [
        field('corner', 'Posição', corners),
        field('diameter', 'Tamanho', { 3: 'Pequena', 5: 'Média', 7: 'Grande' }),
      ]),
])
</script>
<style scoped>
.ornaments {
  background: #190d2866;
}
.ornaments .q-field {
  flex: 1 1 160px;
  max-width: 220px;
}
.samples {
  color: var(--gold);
}
</style>
