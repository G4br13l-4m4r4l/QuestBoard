<template>
  <q-page class="quest-page">
    <div class="quest-content timer-page">
      <header class="page-heading">
        <div class="heading-icon crest"><q-icon name="timer" size="28px" /></div>
        <router-link class="eyebrow" :to="route.meta.mobile ? '/m/ferramentas' : '/ferramentas'"
          >Ferramentas</router-link
        >
        <h1>{{ isWatch ? 'Cronômetro' : 'Temporizador' }}</h1>
      </header>
      <div class="modes" role="group" aria-label="Modo de contagem">
        <q-btn no-caps flat :aria-pressed="!isWatch" @click="mode = 'timer'">
          <q-icon name="mdi-timer-sand" /> Temporizador
          <small v-if="isWatch && state.status !== 'ready'">{{
            finished ? 'Tempo esgotado!' : display
          }}</small>
        </q-btn>
        <q-btn no-caps flat :aria-pressed="isWatch" @click="mode = 'stopwatch'">
          <q-icon name="timer" /> Cronômetro
          <small v-if="!isWatch && (timing || elapsed)">{{ formatElapsed(elapsed, false) }}</small>
        </q-btn>
      </div>
      <div v-if="isWatch" class="timer-grid">
        <q-card flat class="timer-face stat-card">
          <q-circular-progress
            show-value
            rounded
            :value="(elapsed % 60000) / 600"
            size="min(280px, 64vw)"
            :thickness="0.035"
            color="amber-4"
            track-color="deep-purple-10"
            instant-feedback
            aria-label="Segundos do minuto atual"
          >
            <div class="clock stopwatch">
              <q-icon name="timer" size="30px" />
              <time role="timer" :class="{ hours: elapsed >= 3600000 }"
                >{{ formatElapsed(elapsed, false)
                }}<small>,{{ formatElapsed(elapsed).slice(-2) }}</small></time
              >
              <div role="status" class="quest-eyebrow">
                {{ timing ? 'Em andamento' : elapsed ? 'Pausado' : 'Pronto' }}
              </div>
            </div>
          </q-circular-progress>
          <div class="actions">
            <q-btn
              no-caps
              unelevated
              color="quest-gold"
              :icon="timing ? 'pause' : 'play_arrow'"
              :label="timing ? 'Pausar' : elapsed ? 'Continuar' : 'Iniciar'"
              @click="stopwatch.toggle"
            />
            <q-btn
              v-if="timing"
              outline
              no-caps
              color="quest-gold"
              icon="flag"
              label="Volta"
              @click="stopwatch.lap"
            />
            <q-btn
              v-else
              outline
              no-caps
              color="quest-gold"
              icon="restart_alt"
              label="Zerar"
              :disable="!elapsed"
              @click="stopwatch.clear"
            />
          </div>
        </q-card>
        <q-card flat class="settings stat-card laps">
          <h2><q-icon name="flag" class="crest" />Voltas</h2>
          <p v-if="!laps.length" class="hint">
            Inicie o cronômetro e toque em “Volta” para registrar um tempo parcial sem parar a
            contagem.
          </p>
          <div v-else class="lap-list">
            <table>
              <thead>
                <tr>
                  <th>Volta</th>
                  <th>Parcial</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="lap in laps" :key="lap.number">
                  <td>{{ lap.number }}</td>
                  <td>{{ formatElapsed(lap.split) }}</td>
                  <td>{{ formatElapsed(lap.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="!timing && laps.length" class="hint">Zerar também apaga as voltas.</p>
        </q-card>
      </div>
      <div v-else class="timer-grid">
        <q-card flat class="timer-face stat-card">
          <q-circular-progress
            show-value
            rounded
            :value="(100 * state.remaining) / state.duration"
            size="min(280px, 64vw)"
            :thickness="0.035"
            :color="finished ? 'red-4' : 'amber-4'"
            track-color="deep-purple-10"
            :aria-label="'Tempo restante ' + display"
          >
            <div class="clock" :class="{ finished }">
              <q-icon :name="finished ? 'notifications_active' : 'mdi-timer-sand'" size="32px" />
              <time role="timer">{{ display }}</time>
              <div role="status" class="quest-eyebrow">{{ status }}</div>
            </div>
          </q-circular-progress>
          <div class="actions">
            <q-btn
              no-caps
              unelevated
              color="quest-gold"
              :icon="running ? 'pause' : 'play_arrow'"
              :label="running ? 'Pausar' : paused ? 'Continuar' : finished ? 'Repetir' : 'Iniciar'"
              :disable="!active && !duration"
              @click="toggle"
            />
            <q-btn
              outline
              no-caps
              color="quest-gold"
              icon="restart_alt"
              label="Reiniciar"
              @click="restart"
            />
          </div>
        </q-card>
        <q-card flat class="settings stat-card">
          <h2><q-icon name="tune" class="crest" />Duração</h2>
          <div class="fields">
            <q-input
              v-model.number="minutes"
              dark
              outlined
              type="number"
              min="0"
              max="99"
              label="Minutos"
              :disable="active"
            />
            <q-input
              v-model.number="seconds"
              dark
              outlined
              type="number"
              min="0"
              max="59"
              label="Segundos"
              :disable="active"
            />
          </div>
          <p class="hint" :role="duration ? 'note' : 'alert'">
            {{
              !duration
                ? 'Informe de 00:01 a 99:59, com até 59 segundos.'
                : active
                  ? 'Reinicie a contagem para alterar a duração.'
                  : 'Escolha uma duração ou use um dos atalhos.'
            }}
          </p>
          <div class="presets">
            <q-btn
              v-for="[label, value] in presets"
              :key="label"
              no-caps
              :label="label"
              :disable="active"
              :class="{ chosen: duration === value * 1000 }"
              @click="configure(value)"
            />
          </div>
          <q-toggle
            dark
            color="amber-5"
            :model-value="state.sound"
            label="Aviso sonoro ao terminar"
            @update:model-value="sound"
          />
        </q-card>
      </div>
    </div>
  </q-page>
</template>
<script setup>
import { computed, inject, ref, watch, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { timerKey, durationMs, formatElapsed } from '@/composables/useTimer.js'
const route = useRoute()
const { state, display, reset, start, pause, enableSound, mode, stopwatch } = inject(timerKey)
const { timing, elapsed, clock } = stopwatch
const isWatch = computed(() => mode.value === 'stopwatch')
watch(isWatch, (value) => (stopwatch.precise.value = value), { immediate: true })
onUnmounted(() => (stopwatch.precise.value = false))
const laps = computed(() =>
  clock.laps
    .map((total, i) => ({ number: i + 1, total, split: total - (clock.laps[i - 1] ?? 0) }))
    .reverse(),
)
const presets = [
  ['30 s', 30],
  ['1 min', 60],
  ['2 min', 120],
  ['5 min', 300],
  ['10 min', 600],
  ['15 min', 900],
]
const running = computed(() => state.status === 'running')
const paused = computed(() => state.status === 'paused')
const active = computed(() => running.value || paused.value)
const finished = computed(() => state.status === 'finished')
const status = computed(
  () =>
    ({ ready: 'Pronto', running: 'Em andamento', paused: 'Pausado', finished: 'Tempo esgotado!' })[
      state.status
    ],
)
const minutes = ref(Math.floor(state.duration / 60000))
const seconds = ref((state.duration / 1000) % 60)
const duration = computed(() => durationMs(minutes.value, seconds.value))
watch([minutes, seconds], () => {
  if (!active.value && duration.value) reset(duration.value)
})
function configure(value) {
  minutes.value = Math.floor(value / 60)
  seconds.value = value % 60
  reset(value * 1000)
}
function restart() {
  configure(state.duration / 1000)
}
function toggle() {
  if (running.value) pause()
  else start()
}
function sound(enabled) {
  state.sound = enabled
  if (enabled) enableSound()
}
</script>
<style scoped lang="scss">
.timer-page {
  container-type: inline-size;
}
.modes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0 auto 24px;
  padding: 4px;
  max-width: 430px;
  background: #211130;
  border: 1px solid #634672;
  border-radius: 14px;
  .q-btn {
    border-radius: 10px;
    color: #d3c5dd;
  }
  [aria-pressed='true'] {
    background: linear-gradient(115deg, #ffe4ad, #d6a75e);
    color: #251438;
    font-weight: 700;
  }
  .q-icon {
    margin-right: 6px;
    font-size: 18px;
  }
  small {
    flex-basis: 100%;
    color: var(--gold);
    font-variant-numeric: tabular-nums;
  }
}
.stopwatch time {
  font:
    500 min(50px, 12vw)/1.25 Roboto,
    sans-serif;
  font-variant-numeric: tabular-nums;
}
.stopwatch time.hours {
  font-size: min(34px, 8vw);
}
.stopwatch small {
  font-size: 0.55em;
  color: var(--gold);
}
.laps {
  justify-content: flex-start;
}
.lap-list {
  max-height: 270px;
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
th,
td {
  padding: 10px 2px;
  border-bottom: 1px solid #634672;
}
th {
  position: sticky;
  top: 0;
  color: var(--gold);
  background: #301c42;
}
th:first-child,
td:first-child {
  text-align: center;
}
tbody tr:first-child {
  color: #ffdf9e;
}
.timer-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 20px;
}
.timer-face,
.settings {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 32px;
  min-width: 0;
}
.timer-face {
  align-items: center;
  gap: 28px;
}
.clock {
  text-align: center;
  color: var(--gold);
  font-size: 16px;
}
.clock.finished,
.finished .quest-eyebrow {
  color: #ffafaa;
}
time {
  display: block;
  font:
    normal clamp(44px, 12vw, 68px)/1.25 Georgia,
    serif;
  font-variant-numeric: tabular-nums;
  color: #fff1d6;
  margin: 4px 0 10px;
}
.actions,
.fields,
.presets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}
.actions {
  max-width: 380px;
}
.q-btn {
  min-height: 44px;
  padding: 4px 8px;
}
h2 {
  display: flex;
  align-items: center;
  gap: 16px;
  font:
    normal 26px Georgia,
    serif;
  color: #fff1d6;
  margin: 0 0 24px;
}
.hint {
  color: #cbbad8;
  font-size: 13px;
  margin: 12px 0 20px;
}
.hint[role='alert'] {
  color: #ffafaa;
}
.presets {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 20px;
}
.presets .q-btn {
  border: 1px solid #634672;
  border-radius: 10px;
  background: #190b2877;
}
.presets .chosen {
  color: #ffdf9e;
  border-color: #dbb86f;
  background: #dbb86f1a;
}
@container (max-width:760px) {
  .modes .q-btn {
    font-size: 13px;
    padding: 4px 0;
  }
  .modes .q-icon {
    margin-right: 3px;
  }
  table {
    font-size: 13px;
  }
  .timer-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    max-width: 500px;
    margin: auto;
  }
  .timer-face,
  .settings {
    padding: 20px 16px;
  }
  .timer-face {
    gap: 18px;
  }
  .actions,
  .fields,
  .presets {
    gap: 8px;
  }
  .actions .q-btn {
    font-size: 13px;
    padding: 4px;
  }
}
</style>
