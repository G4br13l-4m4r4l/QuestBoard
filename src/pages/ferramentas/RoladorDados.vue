<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <header class="page-heading">
        <div class="heading-icon crest"><q-icon name="mdi-dice-d20-outline" size="28px" /></div>
        <router-link class="eyebrow" to="/ferramentas">Ferramentas</router-link>
        <h1>Rolador de dados</h1>
      </header>
      <div class="layout">
        <q-card flat bordered class="roller">
          <div class="row items-center justify-between">
            <span class="quest-eyebrow">Dados · {{ faces.length }}/{{ maxDice }}</span>
            <q-btn
              flat
              dense
              no-caps
              icon="restart_alt"
              label="Limpar dados"
              :disable="rolling || !faces.length"
              @click="change()"
            />
          </div>
          <div class="tray">
            <div v-for="size in sides" :key="size" class="die" :class="{ active: counts[size] }">
              <button
                type="button"
                :aria-label="'Adicionar d' + size"
                :disabled="rolling || faces.length >= maxDice"
                @click="change(size, 1)"
              >
                <q-icon
                  :name="
                    size === 100 ? 'mdi-dice-multiple-outline' : 'mdi-dice-d' + size + '-outline'
                  "
                />
                D{{ size }}
              </button>
              <div class="stepper">
                <q-btn
                  flat
                  dense
                  size="sm"
                  icon="remove"
                  :aria-label="'Remover d' + size"
                  :disable="rolling || !counts[size]"
                  @click="change(size, -1)"
                />
                <b>{{ counts[size] || 0 }}</b>
                <q-btn
                  flat
                  dense
                  size="sm"
                  icon="add"
                  :aria-label="'Aumentar d' + size"
                  :disable="rolling || faces.length >= maxDice"
                  @click="change(size, 1)"
                />
              </div>
            </div>
          </div>
          <section
            class="table"
            aria-label="Mesa de rolagem"
            :class="{ critical: last?.natural === 20, fumble: last?.natural === 1 }"
          >
            <q-resize-observer :debounce="0" @resize="resizedRoll = last?.id" />
            <svg
              class="seal"
              viewBox="-110 -110 220 220"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
            >
              <circle r="99" />
              <circle r="94" stroke-dasharray="1 4" />
              <circle r="84" />
              <g v-for="i in 8" :key="i" :transform="'rotate(' + i * 45 + ')'">
                <path d="M0 -104 5 -94 0 -84 -5 -94Z M0 -84 19 -46 -19 -46Z" />
                <path d="M0 -84 0 -46" />
              </g>
              <circle r="42" />
            </svg>
            <q-icon name="mdi-dice-d20-outline" class="sigil" />
            <iframe
              v-if="status !== 'numeric'"
              src="/mesa.html"
              title="Mesa de dados 3D"
              tabindex="-1"
              @load="connect"
            />
            <div v-if="status === 'loading'" class="message">
              <q-spinner size="18px" /> Preparando a mesa…
            </div>
            <div
              v-else-if="status === 'numeric' || (last && last.id === resizedRoll)"
              class="numeric"
            >
              <strong>{{ last?.detail || notation || 'Selecione os dados' }}</strong>
              <span v-if="status === 'numeric'">Modo numérico · 3D indisponível</span>
            </div>
            <div v-else-if="!last && !rolling" class="message">
              {{ notation || 'Selecione os dados' }}
            </div>
          </section>
          <div role="status" class="outcome">
            <template v-if="last">
              <span>{{
                last.natural === 20 ? '20 natural!' : last.natural === 1 ? '1 natural' : last.label
              }}</span>
              <span class="sum">{{ last.detail }}</span>
              <strong>Total {{ last.total }}</strong>
            </template>
            <template v-else>{{
              rolling ? 'Rolando…' : 'Mudar o tipo ou a quantidade de dados limpa o histórico.'
            }}</template>
          </div>
          <div class="controls">
            <div class="colors" role="group" aria-label="Cor dos dados">
              <button
                v-for="(hex, name) in colors"
                :key="hex"
                type="button"
                :style="{ background: hex }"
                :aria-label="name"
                :aria-pressed="color === hex"
                :disabled="rolling"
                @click="color = hex"
              >
                <q-icon v-if="color === hex" name="check" />
              </button>
            </div>
            <q-input
              v-model.number="modifier"
              dark
              outlined
              dense
              stack-label
              hide-bottom-space
              label="Modificador"
              type="number"
              min="-999"
              max="999"
              step="1"
              :disable="rolling"
              :error="!validModifier"
            />
            <q-btn
              unelevated
              no-caps
              icon="casino"
              class="roll"
              :disable="!canRoll"
              :loading="rolling"
              label="Rolar dados"
              @click="roll"
            />
          </div>
          <p v-if="!validModifier" role="alert">Use um modificador inteiro entre −999 e 999.</p>
        </q-card>
        <q-card flat bordered class="history">
          <div class="row items-center justify-between">
            <h2><q-icon name="history" /> Histórico</h2>
            <q-btn
              round
              flat
              dense
              icon="delete_outline"
              aria-label="Limpar histórico"
              :disable="!history.length || rolling"
              @click="history = []"
              ><q-tooltip>Limpar histórico</q-tooltip></q-btn
            >
          </div>
          <ol v-if="history.length" :key="history[0].id">
            <li v-for="entry in history" :key="entry.id">
              <div>
                <time>{{ entry.time }}</time
                ><strong>{{ entry.label }}</strong
                >{{ entry.detail }}
              </div>
              <b>{{ entry.total }}</b>
            </li>
          </ol>
          <div v-else class="empty">
            <q-icon name="mdi-script-text-outline" size="38px" />
            <strong>Nenhuma rolagem</strong>
            <span>Os resultados ficam aqui enquanto você usar os mesmos dados nesta tela.</span>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>
<script setup>
import { ref } from 'vue'
import { maxDice, sides, useDiceRoller } from '@/composables/useDiceRoller.js'
// O Dice Box limpa o canvas ao redimensionar uma simulação já encerrada.
const resizedRoll = ref()
const {
  counts,
  modifier,
  history,
  last,
  rolling,
  color,
  status,
  faces,
  notation,
  validModifier,
  canRoll,
  connect,
  change,
  roll,
} = useDiceRoller()
const colors = { Ametista: '#8440c8', Rubi: '#bf344e', Esmeralda: '#10836e', Safira: '#3972cf' }
</script>
<style scoped lang="scss">
.eyebrow {
  text-decoration: none;
}
.quest-content {
  container-type: inline-size;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 20px;
}
.roller,
.history {
  padding: 20px;
  min-width: 0;
  color: #dbcae8;
}
.tray {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
  margin: 12px 0 18px;
}
button {
  color: inherit;
  cursor: pointer;
  border: 0;
  background: none;
}
button:disabled {
  cursor: default;
}
.die {
  border-radius: 12px;
  background: #1d102d;
  border: 1px solid #573963;
  overflow: hidden;
  &.active {
    background: linear-gradient(135deg, #58356f, #302040);
    border-color: #ba905b;
    color: #ffe2a8;
  }
  > button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    padding: 10px 0;
    font-weight: 600;
    font-size: 13px;
    &:hover:enabled {
      background: #ffffff0a;
      color: var(--gold);
    }
    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: -3px;
    }
    .q-icon {
      font-size: 27px;
    }
  }
}
.stepper {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  border-top: 1px solid #85699a42;
  background: #0d041b38;
  .q-btn {
    height: 30px;
    flex: 1;
    min-width: 0;
  }
  b {
    font-variant-numeric: tabular-nums;
  }
}
.table {
  height: clamp(285px, 39vh, 470px);
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: radial-gradient(ellipse at center, #503064, #301740 65%, #190e27);
  border: 1px solid #ac8555;
  border-radius: 17px;
  box-shadow:
    inset 0 0 0 5px #1a1027,
    inset 0 0 0 6px #966f4c,
    inset 0 0 42px 14px #0e051a;
  &.critical {
    box-shadow: inset 0 0 44px #e5ad46;
    border-color: #ffdc92;
  }
  &.fumble {
    box-shadow: inset 0 0 44px #be355c;
    border-color: #ee6980;
  }
}
.seal,
.sigil,
iframe,
.message,
.numeric {
  position: absolute;
}
.seal {
  height: 78%;
  max-width: 88%;
  color: #ffd79630;
}
.sigil {
  font-size: clamp(52px, 10vh, 98px);
  color: #ffd79636;
}
iframe {
  width: calc(100% - 16px);
  height: calc(100% - 16px);
  border: none;
  pointer-events: none;
}
.message,
.numeric {
  color: #ffe5bc;
  text-align: center;
  padding: 6px 14px;
  max-width: 92%;
  font-size: 14px;
  border-radius: 12px;
  background: #21132fbf;
}
.message {
  bottom: 10%;
  letter-spacing: 0.05em;
}
.numeric strong {
  display: block;
  font:
    24px Georgia,
    serif;
  margin-bottom: 10px;
}
.outcome {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 13px;
  text-align: center;
  strong {
    color: var(--gold);
    font:
      23px Georgia,
      serif;
    white-space: nowrap;
  }
  .sum {
    color: #fff3df;
    font-size: 15px;
  }
}
.controls {
  display: grid;
  grid-template-columns: 1fr 130px minmax(160px, 1fr);
  align-items: center;
  gap: 14px;
}
.colors {
  display: flex;
  gap: 10px;
  padding-left: 3px;
  button {
    border-radius: 50%;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    color: white;
    border: 1px solid #ffffff44;
  }
  [aria-pressed='true'] {
    outline: 1px solid var(--gold);
    outline-offset: 3px;
  }
}
.roll {
  min-height: 46px;
  background: linear-gradient(115deg, #ffe4ad, #d6a75e);
  color: #251438;
  border-radius: 10px;
  font-weight: 700;
  font-size: 16px;
}
.history {
  display: flex;
  flex-direction: column;
  h2 {
    font:
      24px Georgia,
      serif;
    margin: 0;
    color: #fff0d2;
    .q-icon {
      color: var(--gold);
    }
  }
  > .row {
    border-bottom: 1px solid var(--line);
    padding-bottom: 12px;
  }
  ol {
    list-style: none;
    overflow: auto;
    flex: 1 1 0;
    margin: 0;
    padding: 0;
    scrollbar-color: #745086 transparent;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 4px;
    border-bottom: 1px solid #6346727a;
    overflow-wrap: anywhere;
  }
  time {
    font-size: 11px;
    letter-spacing: 0.08em;
  }
  strong {
    display: block;
    color: #fff1d6;
    font-size: 16px;
    margin: 4px 0;
  }
  b {
    flex: none;
    white-space: nowrap;
    font:
      26px Georgia,
      serif;
    color: var(--gold);
  }
}
.empty {
  margin: auto;
  text-align: center;
  padding: 28px 6px;
  line-height: 1.6;
  .q-icon {
    color: #b490ce;
  }
}
@container (max-width: 990px) {
  .layout {
    grid-template-columns: minmax(0, 1fr) 250px;
    gap: 14px;
  }
  .die > button {
    flex-direction: column;
    gap: 2px;
    padding: 6px 0;
  }
}
@container (max-width: 830px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .history ol {
    flex: auto;
    max-height: 330px;
  }
}
@container (max-width: 580px) {
  .roller,
  .history {
    padding: 12px;
  }
  .tray {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 8px 0 12px;
  }
  .die > button {
    flex-direction: row;
    font-size: 11px;
    .q-icon {
      font-size: 21px;
    }
  }
  .table {
    height: clamp(230px, 34vh, 320px);
  }
  .controls {
    grid-template-columns: 1fr 108px;
    gap: 12px;
  }
  .colors {
    gap: 7px;
    button {
      width: 23px;
      height: 23px;
    }
  }
  .roll {
    grid-column: 1/-1;
  }
  .outcome {
    padding: 10px 0;
    flex-wrap: wrap;
    gap: 6px 14px;
  }
}
</style>
