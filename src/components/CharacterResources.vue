<template>
  <div class="character-resources">
    <div v-for="{ name, icon, color } in visible" :key="name">
      <div class="resource-label">
        <span><q-icon :name="icon" :color="color" size="16px" /> {{ name }}</span>
        <b>{{ state.values[name] }} / {{ limits[name] }}</b>
      </div>
      <div v-if="name === 'Espaços de magia'" class="slots" aria-hidden="true">
        <span
          v-for="slot in limits[name]"
          :key="slot"
          :class="{ available: slot <= state.values[name] }"
        />
      </div>
      <q-linear-progress
        v-else
        rounded
        :color="color"
        size="7px"
        track-color="grey-9"
        :aria-label="name"
        :value="state.values[name] / (limits[name] || 1)"
      />
    </div>
  </div>
</template>

<script setup>
import { useCombat } from '@/composables/useMobileCharacter.js'

const props = defineProps({ sheet: { type: Object, required: true } })
const { state, limits } = useCombat(props.sheet)
const visible = [
  { name: 'Vida', icon: 'favorite', color: 'red-4' },
  { name: 'Mana', icon: 'mdi-water', color: 'light-blue-4' },
  { name: 'Espaços de magia', icon: 'mdi-creation', color: 'amber-4' },
].filter(({ name }) => Object.hasOwn(limits, name))
</script>

<style scoped>
.character-resources {
  display: grid;
  gap: 10px;
  font-size: 13px;
}
.resource-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
b {
  color: #fff1d6;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.slots {
  display: flex;
  gap: 5px;
}
.slots span {
  flex: 1;
  height: 7px;
  background: #493455;
  border-radius: 4px;
}
.slots .available {
  background: linear-gradient(90deg, #dbb86f, #ffe2a1);
}
</style>
