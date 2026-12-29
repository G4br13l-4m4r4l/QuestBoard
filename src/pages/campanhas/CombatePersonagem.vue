<template>
  <q-page class="quest-page">
    <div :class="desktop ? 'quest-content desktop-combat' : 'mobile-content'">
      <q-btn
        flat
        no-caps
        icon="arrow_back"
        label="Voltar à ficha"
        :to="(desktop ? '/campanhas/personagens/' : '/m/fichas/') + encodeURIComponent(id)"
        class="q-mb-md"
      />
      <template v-if="sheet">
        <header v-if="desktop" class="sheet-header">
          <q-avatar size="68px" class="portrait">
            <img v-if="sheet.image" :src="sheet.image" alt="" />
            <q-icon v-else name="mdi-sword-cross" size="34px" />
          </q-avatar>
          <div class="identity">
            <div class="quest-eyebrow">{{ sheet.demo ? 'Exemplo · ' : '' }}Modo de combate</div>
            <h1>{{ sheet.name }}</h1>
            <div class="hint">
              {{ sheet.system || 'Terravoid' }} · {{ sheet.role }} · Nível {{ sheet.level || 1 }}
            </div>
          </div>
          <dl class="defenses">
            <div v-for="key in summary" :key="key">
              <dt>{{ key }}</dt>
              <dd>{{ stats[key] }}</dd>
            </div>
          </dl>
        </header>
        <template v-else>
          <div class="quest-eyebrow">
            {{ sheet.demo ? 'Exemplo · ' : '' }}Combate · {{ sheet.system || 'Terravoid' }}
          </div>
          <h1>{{ sheet.name }}</h1>
          <p class="hint" v-if="dnd">
            CA {{ stats.CA }} · Iniciativa {{ stats.Iniciativa }} · {{ stats['Desloc. racial'] }}
          </p>
          <p class="hint" v-else>
            Mitigação {{ stats.Mitigação }} · Movimento {{ stats.Movimento }}
          </p>
        </template>
        <p v-if="error" role="alert">{{ error }}</p>
        <div class="combat-board" :class="{ caster: spell }">
          <div class="status-column">
            <section class="vitals">
              <q-card flat class="combat-card">
                <h2 v-if="desktop"><q-icon class="crest" name="mdi-heart-pulse" />Recursos</h2>
                <div v-for="(max, key) in limits" :key="key" class="resource">
                  <div class="row justify-between items-center">
                    <b>{{ key }}</b
                    ><strong>{{ state.values[key] }} / {{ max }}</strong>
                  </div>
                  <q-linear-progress
                    rounded
                    size="8px"
                    :color="key === 'Vida' ? 'red-4' : key === 'Mana' ? 'light-blue-4' : 'amber-4'"
                    :value="state.values[key] / (max || 1)"
                  />
                  <div class="controls">
                    <q-btn
                      v-for="delta in max >= 5 ? [-5, -1, 1, 5] : [-1, 1]"
                      :key="delta"
                      outline
                      :label="signed(delta)"
                      :aria-label="key + ' ' + signed(delta)"
                      :disable="delta < 0 ? state.values[key] === 0 : state.values[key] === max"
                      @click="adjust(key, delta)"
                    />
                  </div>
                </div>
                <div v-if="state.history.length" class="row items-center justify-between q-mt-sm">
                  <small class="hint">{{ state.history[0].label }}</small>
                  <q-btn flat no-caps icon="undo" label="Desfazer" @click="undo" />
                </div>
              </q-card>
            </section>
            <section class="support">
              <component :is="desktop ? QCard : 'div'" class="combat-card" flat>
                <h2>
                  <q-icon v-if="desktop" class="crest" name="mdi-shield-plus-outline" />Condições
                </h2>
                <q-chip
                  v-for="item in state.conditions"
                  :key="item"
                  removable
                  color="deep-purple-8"
                  text-color="white"
                  @remove="remove(item)"
                  >{{ item }}</q-chip
                >
                <form class="row items-center" @submit.prevent="add">
                  <q-input
                    v-model.trim="condition"
                    class="col"
                    dark
                    outlined
                    label="Nova condição"
                    maxlength="32"
                  />
                  <q-btn
                    flat
                    round
                    icon="add"
                    aria-label="Adicionar condição"
                    :disable="!condition || state.conditions.includes(condition)"
                    type="submit"
                  />
                </form>
                <h2>
                  <q-icon v-if="desktop" class="crest" name="mdi-campfire" />{{
                    dnd ? 'Descanso' : 'Recuperação'
                  }}
                </h2>
                <div class="controls">
                  <q-btn
                    v-if="dnd"
                    outline
                    no-caps
                    label="Descanso curto"
                    @click="rest = 'short'"
                  />
                  <q-btn
                    outline
                    no-caps
                    :label="dnd ? 'Descanso longo' : 'Restaurar recursos'"
                    @click="rest = 'full'"
                  />
                </div>
                <q-expansion-item
                  v-if="state.history.length"
                  icon="history"
                  label="Histórico de combate"
                  class="q-mt-md"
                >
                  <p v-for="(entry, index) in state.history" :key="index">
                    {{ entry.time }} · {{ entry.label }}
                  </p>
                </q-expansion-item>
              </component>
            </section>
          </div>
          <div class="action-column">
            <section v-if="spell" class="spells">
              <h2 v-if="!desktop">Magias</h2>
              <q-card flat class="combat-card">
                <h2 v-if="desktop"><q-icon class="crest" name="mdi-creation" />Magias</h2>
                <p v-if="dnd" class="hint">
                  CD {{ 10 + magicMod }} · Ataque mágico {{ signed(2 + magicMod) }}
                </p>
                <q-select
                  dark
                  outlined
                  label="Magia"
                  :options="spells"
                  option-value="id"
                  v-model="spell"
                />
                <p class="spell-description">{{ spell.description }}</p>
                <div class="row items-center justify-between q-my-sm">
                  <span>{{ spell.type }}</span>
                  <span v-if="dnd">{{ spell.cost ? '1 espaço' : 'Sem custo' }}</span>
                  <div v-else class="row items-center">
                    <q-btn
                      flat
                      round
                      icon="remove"
                      aria-label="Diminuir custo"
                      :disable="cost === 0"
                      @click="spell.cost--"
                    />
                    {{ cost }} de mana
                    <q-btn
                      flat
                      round
                      icon="add"
                      aria-label="Aumentar custo"
                      @click="spell.cost++"
                    />
                  </div>
                </div>
                <div class="controls">
                  <q-btn
                    color="quest-gold"
                    unelevated
                    no-caps
                    label="Conjurar"
                    :disable="cost > state.values[pool]"
                    @click="cast"
                  />
                  <q-btn
                    v-if="spell.attack"
                    outline
                    no-caps
                    label="Rolar ataque"
                    @click="
                      roll = {
                        title: spell.label,
                        modifier: dnd ? 2 + magicMod : checkModifier(sheet, 'Precisão'),
                      }
                    "
                  />
                </div>
                <q-btn
                  v-if="spell.quantity"
                  class="full-width q-mt-sm"
                  outline
                  no-caps
                  icon="mdi-dice-multiple-outline"
                  :disable="!validRollBonus(spell.modifier)"
                  :label="'Rolar ' + spell.kind + ' · ' + spellFormula(spell)"
                  @click="
                    roll = {
                      title: spell.label,
                      quantity: spell.quantity,
                      size: spell.size,
                      modifier: spell.modifier,
                    }
                  "
                />
                <p class="hint q-mt-sm q-mb-none" role="status">
                  {{ state.values[pool] }} / {{ limits[pool] }} {{ pool.toLowerCase() }}
                  <span v-if="cost > state.values[pool]"> · Recurso insuficiente</span>
                  <span v-if="castMessage" class="block">{{ castMessage }}</span>
                </p>
                <p v-if="spell.error" role="alert">{{ spell.error }}</p>
                <q-expansion-item
                  v-if="!dnd || spell.kind === 'dano'"
                  :key="spell.id"
                  dense
                  label="Ajustar magia"
                  icon="tune"
                  class="q-mt-sm"
                >
                  <p class="hint q-mt-sm">
                    Os ajustes desta magia são salvos automaticamente na ficha neste navegador.
                    <template v-if="!dnd">Use − e + acima para ajustar o custo de mana.</template>
                  </p>
                  <div class="controls q-mb-sm">
                    <q-select
                      class="col"
                      dark
                      outlined
                      label="Quantidade"
                      v-model="spell.quantity"
                      :options="quantities"
                      :option-label="(n) => (n === 0 ? 'Sem dano' : String(n))"
                    />
                    <q-select
                      class="col"
                      dark
                      outlined
                      label="Dado"
                      v-model="spell.size"
                      :options="sides"
                      :option-label="(n) => 'd' + n"
                      :disable="!spell.quantity"
                    />
                  </div>
                  <q-input
                    dark
                    outlined
                    type="number"
                    label="Bônus de dano"
                    :disable="!spell.quantity"
                    v-model.number="spell.modifier"
                  />
                  <p v-if="!validRollBonus(spell.modifier)" role="alert">
                    Use um bônus inteiro entre −999 e 999.
                  </p>
                  <q-btn
                    flat
                    no-caps
                    label="Restaurar magia"
                    @click="Object.assign(spell, defaults[spell.id])"
                  />
                </q-expansion-item>
              </q-card>
            </section>
            <section class="weapons">
              <h2 v-if="!desktop">Armas</h2>
              <WeaponActions class="combat-card" :sheet="sheet" @roll="roll = $event">
                <h2 v-if="desktop"><q-icon class="crest" name="mdi-sword" />Armas</h2>
              </WeaponActions>
              <q-card v-if="desktop" flat class="combat-card">
                <h2><q-icon class="crest" name="mdi-dice-d20-outline" />Testes de atributo</h2>
                <div class="checks">
                  <q-btn
                    v-for="key in Object.keys(sheet.attributes)"
                    :key="key"
                    no-caps
                    flat
                    @click="
                      roll = { title: 'Teste de ' + key, modifier: checkModifier(sheet, key) }
                    "
                  >
                    <span>{{ key }}</span
                    ><b>{{ signed(checkModifier(sheet, key)) }}</b>
                  </q-btn>
                </div>
              </q-card>
            </section>
          </div>
        </div>
        <q-dialog :model-value="!!rest" @hide="cancelRest">
          <q-card class="quest-dialog rest-panel">
            <q-card-section>
              <template v-if="rest === 'short'">
                <p>Recupere os recursos de descanso curto da classe.</p>
                <q-checkbox
                  v-model="spend"
                  dark
                  :disable="!state.values['Dado de vida'] || state.values.Vida === limits.Vida"
                  :label="
                    'Gastar dado de vida (1d' +
                    roles[sheet.role].die +
                    ' ' +
                    signed(mod(sheet, 'Constituição')) +
                    ')'
                  "
                />
              </template>
              <p v-else>Restaurar a vida e todos os recursos? As condições serão mantidas.</p>
            </q-card-section>
            <q-card-actions align="right"
              ><q-btn flat no-caps label="Cancelar" v-close-popup /><q-btn
                color="quest-gold"
                no-caps
                label="Confirmar"
                @click="recover"
            /></q-card-actions>
          </q-card>
        </q-dialog>
        <SheetRoll v-if="roll" v-bind="roll" :desktop="desktop" @close="roll = null" />
      </template>
      <p v-else role="alert">Ficha não encontrada neste navegador.</p>
    </div>
  </q-page>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { QCard } from 'quasar'
import { desktopCombatCharacter } from '@/data/desktopCharacters.js'
import { mobileSheets, checkModifier, combatSpells } from '@/data/mobileCharacters.js'
import { combatStats } from '@/data/characters.js'
import { mod, signed, roles } from '@/data/dnd5e.js'
import { useCombat, useSpellSettings, validRollBonus } from '@/composables/useMobileCharacter.js'
import { numericRoll, sides, maxDice } from '@/composables/useDiceRoller.js'
import WeaponActions from '@/components/combat/WeaponActions.vue'
import SheetRoll from '@/components/combat/SheetRoll.vue'
import { spellDetails, spellFormula } from '@/data/combatSpells.js'
const props = defineProps({ id: String, desktop: Boolean })
const sheet = props.desktop
  ? desktopCombatCharacter(props.id)
  : mobileSheets().find((item) => item.id === props.id)
const { state, limits, adjust, update, error, undo } = sheet ? useCombat(sheet) : {}
const dnd = sheet?.system === 'D&D 5e'
const summary = dnd
  ? ['CA', 'Iniciativa', 'Desloc. racial']
  : ['Mitigação', 'Movimento', 'Dano físico base', 'Dano mágico base']
const stats = sheet && combatStats(sheet)
const quantities = Array.from({ length: maxDice }, (_, i) => i + 1)
if (!dnd) quantities.unshift(0)
const defaults = sheet
  ? combatSpells(sheet).map((item) => ({
      ...item,
      quantity: 0,
      size: 6,
      modifier: 0,
      kind: dnd ? null : 'dano',
      ...spellDetails(sheet, item),
    }))
  : []
const { options: spells } = useSpellSettings(sheet, defaults)
const spell = ref(spells.value[0])

const cost = computed(() => spell.value?.cost)
const castMessage = ref('')
if (state)
  watch(
    state,
    () => {
      castMessage.value = ''
    },
    { flush: 'sync' },
  )
watch([spell, cost], () => {
  castMessage.value = ''
})
const pool = dnd ? 'Espaços de magia' : 'Mana'
const magicMod = computed(() => mod(sheet, roles[sheet.role].magic))
function cast() {
  const current = state.value.values[pool]
  if (cost.value > current) return
  const label =
    spell.value.label +
    (cost.value ? ' · −' + cost.value + (dnd ? ' espaço' : ' mana') : ' · sem custo')
  update(label, { values: { ...state.value.values, [pool]: current - cost.value } })
  castMessage.value =
    error.value || 'Conjurada às ' + state.value.history[0].time + ' · ' + spell.value.label
}
const roll = ref(null)
const condition = ref('')
const rest = ref(null)
const spend = ref(false)
function add() {
  if (!condition.value || state.value.conditions.includes(condition.value)) return
  update('Aplicada: ' + condition.value, {
    conditions: [...state.value.conditions, condition.value],
  })
  condition.value = ''
}
function remove(item) {
  update('Removida: ' + item, { conditions: state.value.conditions.filter((c) => c !== item) })
}
function cancelRest() {
  spend.value = false
  rest.value = null
}
function recover() {
  if (rest.value === 'full')
    update(dnd ? 'Descanso longo' : 'Recuperação', { values: { ...limits } })
  else {
    const values = { ...state.value.values }
    if (sheet.role === 'Bruxo') values['Espaços de magia'] = limits['Espaços de magia']
    if (sheet.role === 'Guerreiro') values['Retomar o fôlego'] = 1
    if (spend.value && values['Dado de vida'] && values.Vida < limits.Vida) {
      const [die] = numericRoll([roles[sheet.role].die])
      values.Vida = Math.min(
        limits.Vida,
        values.Vida + Math.max(0, die + mod(sheet, 'Constituição')),
      )
      values['Dado de vida']--
    }
    update('Descanso curto · +' + (values.Vida - state.value.values.Vida) + ' PV', { values })
  }
  cancelRest()
}
</script>
<style scoped lang="scss">
.mobile-content {
  .combat-board {
    display: flex;
    flex-direction: column;
  }
  .status-column,
  .action-column {
    display: contents;
  }
  .support {
    order: 1;
  }
}
.desktop-combat {
  container-type: inline-size;
  overflow-wrap: anywhere;
  .hint,
  dt {
    color: #cbbad8;
  }
  .sheet-header {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    margin-bottom: 28px;
  }
  .identity {
    flex: 1 1 190px;
  }
  .portrait {
    color: var(--gold);
    border: 1px solid #997855;
    background: radial-gradient(#54326e, #241535);
  }
  h1,
  h2 {
    font:
      normal 36px/1.18 Georgia,
      serif;
    color: #fff1d6;
    margin: 4px 0;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 23px;
    margin: 0 0 20px;
  }
  .support h2:not(:first-child) {
    margin-top: 22px;
  }
  .defenses {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 12px 0;
  }
  .defenses div {
    padding: 0 16px;
    text-align: center;
    border-left: 1px solid #634672;
  }
  dt {
    font-size: 13px;
  }
  dd {
    margin: 5px 0 0;
    font:
      23px Georgia,
      serif;
    color: var(--gold);
  }
  .combat-board,
  .action-column,
  .status-column,
  .weapons {
    display: grid;
    gap: 18px;
    align-items: start;
    align-content: start;
    min-width: 0;
  }
  section {
    min-width: 0;
  }
  .combat-card {
    padding: 22px;
    min-width: 0;
  }
  .controls .q-btn,
  .checks .q-btn,
  :deep(.actions .q-btn) {
    min-height: 40px;
  }
  .resource + .resource {
    padding-top: 16px;
    border-top: 1px solid #63467280;
  }
  .checks {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .checks .q-btn {
    padding: 6px 10px;
    background: #190b2866;
    border: 1px solid #50335f;
    border-radius: 10px;
  }
  .checks :deep(.q-btn__content) {
    justify-content: space-between;
  }
  .checks b {
    color: var(--gold);
    font:
      19px Georgia,
      serif;
  }
  .checks .q-btn:hover {
    border-color: var(--gold);
  }
  @container (max-width: 679px) {
    .status-column {
      display: contents;
    }
    .support {
      order: 1;
    }
  }
  @container (min-width: 680px) {
    .combat-board {
      grid-template-columns: minmax(320px, 0.9fr) minmax(0, 1.1fr);
    }
  }
  @container (min-width: 956px) {
    .combat-board.caster {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2.1fr);
    }
    .caster .action-column {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .caster .weapons {
      order: -1;
    }
  }
  @container (min-width: 956px) and (max-width: 1099px) {
    .caster .combat-card {
      padding: 16px;
    }
    .caster .checks .q-btn {
      padding: 6px;
      font-size: 13px;
    }
  }
  @container (max-width: 520px) {
    .defenses div {
      padding: 0 9px;
    }
    .combat-card {
      padding: 16px;
    }
    .checks {
      grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .combat-card {
      animation: quest-arrive 360ms var(--quest-ease) 60ms backwards;
    }
    .support .combat-card,
    .weapons .combat-card:last-child {
      animation-delay: 125ms;
    }
  }
}
.spell-description {
  margin: 14px 0;
  padding-left: 12px;
  border-left: 2px solid #dbb86f;
  color: #e8ddee;
  line-height: 1.5;
  white-space: pre-line;
}
.resource + .resource {
  margin-top: 18px;
}
strong {
  color: #ffdf9e;
  font:
    22px Georgia,
    serif;
}
.controls {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.controls .q-btn {
  flex: 1;
  padding: 4px;
  color: #ffdf9e;
}

.rest-panel {
  background: #301d43;
  color: #fff1d6;
  padding: 10px;
  width: min(100%, 420px);
}
</style>
