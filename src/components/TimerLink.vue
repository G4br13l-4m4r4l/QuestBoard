<template>
  <router-link
    v-if="(state.status !== 'ready' || hasWatch) && route.path !== path"
    :to="path"
    @click="mode = showWatch ? 'stopwatch' : 'timer'"
    class="timer-link"
    :class="{ finished: state.status === 'finished' }"
    :aria-label="(showWatch ? 'Cronômetro' : 'Temporizador') + ' · ' + label"
  >
    <q-icon
      :name="
        showWatch
          ? timing
            ? 'timer'
            : 'pause'
          : state.status === 'paused'
            ? 'pause'
            : state.status === 'finished'
              ? 'notifications_active'
              : 'mdi-timer-sand'
      "
      size="18px"
    />
    {{ label }}
  </router-link>
</template>
<script setup>
import { computed, inject } from 'vue'
import { useRoute } from 'vue-router'
import { timerKey, formatElapsed } from '@/composables/useTimer.js'
const route = useRoute()
const path = computed(() => (route.meta.mobile ? '/m' : '') + '/ferramentas/temporizador')
const { state, display, mode, stopwatch } = inject(timerKey)
const { timing, elapsed } = stopwatch
const hasWatch = computed(() => timing.value || elapsed.value > 0)
const showWatch = computed(
  () =>
    hasWatch.value &&
    state.status !== 'finished' &&
    (state.status === 'ready' ||
      (state.status === 'paused' && timing.value) ||
      (mode.value === 'stopwatch' && (timing.value || state.status === 'paused'))),
)
const label = computed(() =>
  showWatch.value
    ? formatElapsed(elapsed.value, false)
    : state.status === 'finished'
      ? 'Fim!'
      : display.value,
)
</script>
<style scoped>
.timer-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 9px;
  margin-right: 10px;
  color: #ffdf9e;
  border: 1px solid #997855;
  border-radius: 20px;
  text-decoration: none;
  font-variant-numeric: tabular-nums;
}
.finished {
  background: #edca83;
  color: #190b28;
  font-weight: 700;
}
@media (max-width: 420px) {
  .timer-link {
    font-size: 12px;
    padding: 6px;
    margin-right: 0;
  }
}
</style>
