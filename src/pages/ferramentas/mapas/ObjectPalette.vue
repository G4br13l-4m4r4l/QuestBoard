<template>
  <div class="palette">
    <div class="categories">
      <q-btn
        v-for="(group, name) in categories"
        :key="name"
        flat
        no-caps
        :label="name"
        :aria-pressed="category === name"
        @click="chooseCategory(name, group)"
      />
      <q-space />
      <q-btn
        icon="delete_outline"
        label="Remover objeto"
        flat
        no-caps
        :aria-pressed="modelValue === 'remove'"
        @click="emit('update:modelValue', 'remove')"
      />
    </div>
    <q-btn
      v-for="([name, color, path], id) in categories[category]"
      :key="id"
      flat
      no-caps
      :aria-pressed="modelValue === id"
      @click="emit('update:modelValue', id)"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round">
        <template v-if="illustrations[id]">
          <path
            v-for="([fill, d], i) in illustrations[id].slice(1)"
            :key="i"
            :d="d"
            :fill="palette[fill] ?? fill"
            :stroke="palette.ink"
            :stroke-width="i ? 0.65 : 1.6"
          />
        </template>
        <path v-else :d="path" :fill="color" stroke="#301d18" stroke-width="1.6" /></svg
      >{{ name }}
    </q-btn>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'
import { symbols } from './art.js'
import { flora, peaks, buildings, illustrations } from './illustrations.js'
import { themes } from './cartography.js'
const props = defineProps({ modelValue: String, theme: String })
const emit = defineEmits(['update:modelValue'])
const palette = computed(() => themes[props.theme])
const categories = {
  Vegetação: { ...flora, plant: symbols.plant, cactus: symbols.cactus },
  Relevo: { ...peaks, rock: symbols.rock },
  Construções: buildings,
  Aventura: Object.fromEntries(
    Object.entries(symbols).filter(
      ([key]) => !illustrations[key] && !['plant', 'rock', 'cactus'].includes(key),
    ),
  ),
}
const category = ref(
  Object.keys(categories).find((name) => categories[name][props.modelValue]) ?? 'Aventura',
)
function chooseCategory(name, group) {
  category.value = name
  if (!group[props.modelValue]) emit('update:modelValue', Object.keys(group)[0])
}
</script>
<style scoped>
.categories {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line);
}
.palette .q-btn {
  font-size: 13px;
  padding: 5px 9px;
}
.palette svg {
  margin-right: 7px;
  background: #eadbbf;
  border-radius: 5px;
  padding: 1px;
}
.palette [aria-pressed='true'] {
  background: #56336b;
  color: #ffdb98;
  box-shadow: inset 0 0 0 1px #b98b59;
}
</style>
