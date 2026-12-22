<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="mdi-sword-cross" size="28px" /></div>
        <router-link class="eyebrow" to="/ferramentas">Ferramentas</router-link>
        <h1>Controle de iniciativa</h1>
      </div>
      <div class="board">
        <q-card flat bordered class="turn">
          <div class="round-bar">
            <div class="quest-eyebrow" aria-live="polite">
              Rodada {{ state.round }}
              <span class="sr-only" v-if="current"> · Turno de {{ current.name }}</span>
            </div>
            <q-btn
              flat
              no-caps
              size="sm"
              class="muted"
              icon="restart_alt"
              label="Reiniciar turnos"
              :disable="!canGoBack"
              @click="restart"
            />
          </div>
          <div ref="rail" class="rail" role="region" aria-label="Sequência de turnos" tabindex="0">
            <div class="track">
              <div class="lead">
                <span class="quest-eyebrow">Agora</span>
                <div class="diamond">
                  <span v-if="current">{{ initials(current.name) }}</span>
                  <q-icon v-else name="mdi-sword-cross" size="30px" />
                </div>
                <strong :title="current?.name">{{ current?.name ?? '—' }}</strong>
              </div>
              <div
                v-for="(entry, index) in timeline.slice(1)"
                :key="entry.id"
                class="slot"
                :class="{ below: index % 2 }"
                :title="entry.name"
              >
                <div class="marker">
                  <div class="diamond">
                    <span>{{ initials(entry.name) }}</span>
                  </div>
                  <strong>{{ entry.name }}</strong>
                </div>
              </div>
              <div class="tail" aria-hidden="true"></div>
            </div>
          </div>
          <div v-if="!current" class="muted q-mb-md">
            {{
              state.entries.length
                ? 'Reative um nome para continuar.'
                : 'O primeiro nome começa o combate.'
            }}
          </div>
          <div class="actions">
            <q-btn
              outline
              no-caps
              color="quest-gold"
              icon="chevron_left"
              label="Voltar"
              :disable="!canGoBack"
              @click="changeTurn(-1)"
            />
            <q-btn
              unelevated
              no-caps
              color="quest-gold"
              icon-right="chevron_right"
              label="Próximo"
              :disable="!current"
              @click="changeTurn(1)"
            />
          </div>
        </q-card>

        <q-card flat bordered class="order">
          <h2><q-icon class="crest" name="format_list_numbered" />Ordem de iniciativa</h2>
          <form class="actions q-my-lg" @submit.prevent="submit">
            <q-input
              ref="field"
              v-model="name"
              outlined
              dark
              class="col"
              label="Nome do participante"
              maxlength="60"
            />
            <q-btn
              unelevated
              color="quest-gold"
              type="submit"
              icon="add"
              aria-label="Adicionar participante"
              :disable="!name.trim()"
            />
          </form>
          <div v-if="!state.entries.length" class="empty muted">
            <q-icon name="mdi-account-multiple-plus-outline" size="38px" class="q-mb-sm" />
            <div>Adicione heróis e adversários na ordem em que vão agir.</div>
          </div>
          <template v-else>
            <p class="muted">
              Arraste pela alça para reordenar. Marque um nome para riscá-lo e pular seus turnos.
            </p>
            <TransitionGroup tag="ol" name="initiative">
              <li
                v-for="(entry, index) in state.entries"
                :key="entry.id"
                :data-index="index"
                :aria-current="entry.id === state.currentId ? 'step' : undefined"
                :class="{
                  skipped: entry.skipped,
                  dragging: drag?.from === index,
                  before: drag?.to === index && drag.from > index,
                  after: drag?.to === index && drag.from < index,
                }"
              >
                <span class="number">{{ index + 1 }}</span>
                <button
                  class="handle"
                  :aria-label="'Mover ' + entry.name + ' com as setas para cima ou para baixo'"
                  @keydown.up.prevent="move(index, index - 1)"
                  @keydown.down.prevent="move(index, index + 1)"
                  @pointerdown.prevent="startDrag($event, index)"
                  @pointermove="trackDrag"
                  @pointerup="finishDrag"
                  @lostpointercapture="drag = null"
                >
                  <q-icon name="drag_indicator" size="22px" />
                </button>
                <q-checkbox
                  dark
                  color="secondary"
                  :model-value="entry.skipped"
                  :label="entry.name"
                  @update:model-value="toggle(entry)"
                />
                <q-icon
                  v-if="entry.id === state.currentId"
                  name="mdi-sword-cross"
                  color="quest-gold"
                  size="20px"
                  aria-label="Turno atual"
                />
                <q-btn
                  flat
                  round
                  size="sm"
                  icon="delete_outline"
                  :aria-label="'Remover ' + entry.name"
                  @click="remove(index)"
                >
                  <q-tooltip>Remover da ordem</q-tooltip>
                </q-btn>
              </li>
            </TransitionGroup>
            <Teleport to="body">
              <div
                v-if="drag"
                class="drag-preview"
                aria-hidden="true"
                :style="{ '--x': drag.x + 'px', '--y': drag.y + 'px' }"
              >
                <q-icon name="drag_indicator" size="20px" />
                <span :class="{ 'text-strike': drag.entry.skipped }">{{ drag.entry.name }}</span>
              </div>
            </Teleport>
          </template>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { useInitiative } from '../../composables/useInitiative'

const { state, current, timeline, canGoBack, add, step, toggle, remove, move, restart } =
  useInitiative()
const name = ref('')
const field = ref(null)
const drag = ref(null)
const rail = ref(null)

watch(current, () => {
  rail.value.scrollLeft = 0
})

async function changeTurn(direction) {
  const track = rail.value
  if (timeline.value.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    step(direction)
    return
  }

  track.scrollLeft = 0
  track.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
  const diamonds = [...track.querySelectorAll('.diamond')]
  const previous = diamonds.map((node) => node.getBoundingClientRect())
  step(direction)
  await nextTick()
  if (!rail.value) return

  const timing = { duration: 400, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' }
  track.querySelectorAll('.diamond').forEach((node, index) => {
    const from = previous[index + direction]
    const to = previous[index]
    // The participant wrapping around enters from the edge instead of crossing the entire queue.
    const x = from ? from.left + from.width / 2 - (to.left + to.width / 2) : direction * 48
    const y = from ? from.top + from.height / 2 - (to.top + to.height / 2) : 0
    node.animate(
      [
        {
          translate: `${x}px ${y}px`,
          scale: from ? from.width / to.width : 0.7,
          opacity: from ? 1 : 0,
        },
        { translate: '0 0', scale: 1, opacity: 1 },
      ],
      timing,
    )
    node.nextElementSibling.animate(
      [
        { translate: `${direction * 28}px 0`, opacity: 0 },
        { translate: '0 0', opacity: 1 },
      ],
      timing,
    )
  })
}

function initials(value) {
  const words = value.split(/\s+/)
  return (
    Array.from(words[0])[0] + (words.length > 1 ? Array.from(words.at(-1))[0] : '')
  ).toUpperCase()
}

function submit() {
  add(name.value)
  name.value = ''
  field.value.focus()
}

function startDrag(event, index) {
  if (event.button !== 0 || drag.value) return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag.value = {
    from: index,
    to: index,
    entry: state.entries[index],
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
  }
}

function trackDrag(event) {
  if (drag.value?.pointerId !== event.pointerId) return
  drag.value.x = event.clientX
  drag.value.y = event.clientY
  const list = event.currentTarget.closest('ol')
  const { left, width } = list.getBoundingClientRect()
  const row = document.elementFromPoint(left + width / 2, event.clientY)?.closest('li')
  if (row && list.contains(row)) drag.value.to = Number(row.dataset.index)
}

function finishDrag(event) {
  if (drag.value?.pointerId !== event.pointerId) return
  move(drag.value.from, drag.value.to)
  drag.value = null
}
</script>

<style scoped lang="scss">
.eyebrow {
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
.board {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  max-width: 1020px;
  margin: auto;
}
.order,
.turn {
  padding: clamp(18px, 2.4vw, 32px);
}
.turn {
  text-align: center;
  .actions {
    max-width: 340px;
    margin: auto;
  }
  .actions .q-btn {
    flex: 1;
    padding: 10px 6px;
  }
}
.round-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.rail {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #9272ab transparent;
  margin-bottom: 12px;
}
.track {
  display: flex;
  align-items: center;
  position: relative;
  width: max-content;
  min-width: 100%;
  height: 220px;
  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent,
      var(--gold) 36px,
      #dbb86f 40%,
      #ab90c8 85%,
      transparent
    );
    filter: drop-shadow(0 0 4px #edca8344);
  }
  strong {
    position: absolute;
    width: 100%;
    line-height: 20px;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
}
.lead,
.slot,
.marker {
  position: relative;
  display: grid;
  place-items: center;
}
.diamond {
  width: 34px;
  height: 34px;
  transform: rotate(45deg);
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #583871, var(--ink));
  border: 1px solid #ac8bbf;
  box-shadow:
    inset 0 0 0 3px #281631,
    0 0 14px #c57dff66;
  font:
    bold 14px Georgia,
    serif;
  > * {
    transform: rotate(-45deg);
  }
}
.lead {
  width: 150px;
  margin-right: 30px;
  .quest-eyebrow {
    position: absolute;
    bottom: calc(100% + 24px);
    color: var(--gold);
  }
  .diamond {
    width: 64px;
    height: 64px;
    color: var(--ink);
    background: linear-gradient(135deg, #ffe4ad, #d6a75e);
    border: 2px solid #fff1d6;
    outline: 1px solid var(--gold);
    outline-offset: 5px;
    box-shadow:
      inset 0 0 12px #fff1d6,
      0 0 26px #edca8366;
    font-size: 24px;
  }
  strong {
    top: calc(100% + 26px);
    font-family: Georgia, serif;
    font-size: 19px;
    color: #fff1d6;
  }
}
.slot {
  width: 86px;
  &::before {
    content: '';
    position: absolute;
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    background: #ffdf9e;
    box-shadow: 0 0 9px #ffdf9e99;
  }
  .marker {
    width: 146px;
    position: absolute;
    bottom: 10px;
  }
  strong {
    bottom: calc(100% + 11px);
  }
  &.below {
    .marker {
      bottom: auto;
      top: 10px;
    }
    strong {
      bottom: auto;
      top: calc(100% + 11px);
    }
  }
}
.tail {
  flex: 1;
  min-width: 90px;
  height: 14px;
  margin-left: 12px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='14'%3E%3Cpath fill='%23cab4db' d='M28 2l5 5-5 5-5-5z'/%3E%3C/svg%3E")
    repeat-x;
  mask-image: linear-gradient(90deg, black, transparent);
}
.muted {
  color: #cbbad8;
  font-size: 13px;
}
.empty {
  text-align: center;
  border: 1px dashed var(--line);
  border-radius: 12px;
  padding: 30px 14px;
}
.actions {
  display: flex;
  gap: 10px;
}
ol {
  position: relative;
  margin: 0;
  padding: 0 0 0 46px;
  list-style: none;
  &::before {
    content: '';
    position: absolute;
    top: 28px;
    bottom: 28px;
    left: 16px;
    width: 2px;
    background: var(--line);
  }
}
li {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 56px;
  margin-top: 10px;
  padding: 4px 6px;
  gap: 4px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--ink);
  .q-checkbox {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: 16px;
  }
  .q-btn,
  .handle {
    color: #cbbad8;
  }
  .q-btn:hover {
    color: #ffafaa;
  }
  &[aria-current] {
    border-color: var(--gold);
    background: linear-gradient(100deg, #543551, #382044);
    box-shadow: 0 0 16px #edca831c;
    .number {
      color: var(--ink);
      background: var(--gold);
      border-color: var(--gold);
      box-shadow: 0 0 14px #edca8344;
    }
  }
  &.skipped .q-checkbox {
    text-decoration: line-through;
    color: #aa99b9;
  }
  &.dragging {
    opacity: 0.55;
  }
  &.before {
    box-shadow: 0 -3px var(--gold);
  }
  &.after {
    box-shadow: 0 3px var(--gold);
  }
}
.number {
  position: absolute;
  left: -47px;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  background: #362047;
  border: 1px solid #84619d;
  border-radius: 50%;
  color: var(--gold);
  font-weight: 600;
}
.drag-preview {
  position: fixed;
  z-index: 6000;
  pointer-events: none;
  user-select: none;
  left: 0;
  top: 0;
  translate: min(calc(var(--x) + 14px), calc(100vw - 100% - 8px))
    clamp(8px, calc(var(--y) - 50%), calc(100vh - 100% - 8px));
  width: max-content;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px 10px 10px;
  max-width: min(320px, 75vw);
  overflow-wrap: anywhere;
  color: #fff1d6;
  font-size: 16px;
  background: linear-gradient(110deg, #543551, #281631);
  border: 1px solid #edca83;
  border-radius: 10px;
  box-shadow:
    0 8px 22px #0d031b88,
    0 0 14px #edca8333;
  .q-icon {
    color: #edca83;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .drag-preview {
    transform-origin: left center;
    animation: lift 150ms ease-out;
  }
  .initiative-move {
    transition: transform 240ms ease-out;
  }
}
@keyframes lift {
  from {
    opacity: 0;
    transform: scale(0.86) rotate(-3deg);
  }
}
.handle {
  background: none;
  border: 0;
  touch-action: none;
  cursor: grab;
  padding: 10px 4px;
  &:active {
    cursor: grabbing;
  }
}
@media (max-width: 820px) {
  .board {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .turn,
  .order {
    grid-area: auto;
    position: static;
    padding: 16px;
  }
  .lead {
    width: 120px;
  }
  .slot {
    width: 72px;
    .marker {
      width: 130px;
    }
  }
}
</style>
