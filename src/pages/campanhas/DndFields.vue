<template>
  <section>
    <h2><q-icon class="crest" name="mdi-dice-d20-outline" />Habilidades</h2>
    <div class="fields">
      <q-select
        v-bind="selectProps"
        v-model="sheet.method"
        :options="methods"
        label="Método de distribuição"
      />
      <q-select
        v-if="sheet.species === 'Meio-elfo'"
        v-bind="selectProps"
        v-model="sheet.bonuses"
        :options="abilities.filter((key) => key !== 'Carisma')"
        multiple
        use-chips
        :max-values="2"
        label="Duas habilidades com +1"
        :rules="[(v) => v.length === 2 || 'Escolha duas habilidades']"
      />
    </div>
    <p v-if="sheet.method === methods[0]">
      Distribua 15, 14, 13, 12, 10 e 8. Ao escolher um valor, você troca de lugar com a habilidade
      que o usava.
    </p>
    <p v-else-if="sheet.method === methods[1]">
      Valores de 8 a 15 custam 0, 1, 2, 3, 4, 5, 7 e 9 pontos, respectivamente.
      <strong v-if="Number.isFinite(pointsLeft(sheet))" aria-live="polite"
        >{{ pointsLeft(sheet) }} de 27 pontos restantes</strong
      >
    </p>
    <p v-else>
      Role 4d6 para cada habilidade e informe a soma dos três maiores dados. Os bônus raciais são
      aplicados à parte.
    </p>
    <div class="fields">
      <div v-for="key in abilities" :key="key" class="ability">
        <div>
          <strong>{{ key }}</strong
          ><small>Bônus racial {{ signed(bonus(sheet, key)) }}</small>
        </div>
        <q-select
          v-bind="selectProps"
          dense
          label="Base"
          :aria-label="'Base de ' + key"
          :model-value="sheet.attributes[key]"
          :options="scoreOptions"
          @update:model-value="setScore(key, $event)"
        />
        <div class="result">
          {{ sheet.attributes[key] + bonus(sheet, key)
          }}<small>Mod. {{ signed(mod(sheet, key)) }}</small>
        </div>
      </div>
    </div>
    <p v-if="abilityError(sheet)" role="alert" class="warning">{{ abilityError(sheet) }}</p>
    <p v-if="role">
      Dado de vida <strong>1d{{ role.die }}</strong> · Salvaguardas
      <strong>{{
        role.saves.map((key) => key + ' ' + signed(mod(sheet, key) + 2)).join(' e ')
      }}</strong>
    </p>
  </section>
  <section>
    <h2>
      <q-icon class="crest" name="mdi-book-open-page-variant-outline" />Antecedente e personalidade
    </h2>
    <div class="fields">
      <q-select
        v-bind="selectProps"
        v-model="sheet.background"
        :options="backgrounds"
        label="Antecedente"
        :rules="[required]"
      />
      <q-input
        v-if="sheet.background === 'Personalizado'"
        dark
        outlined
        hide-bottom-space
        v-model.trim="sheet.customBackground"
        label="Nome do antecedente"
        :rules="[required]"
      />
      <q-select
        v-bind="selectProps"
        v-model="sheet.alignment"
        :options="alignments"
        label="Tendência"
        :rules="[required]"
      />
      <q-select
        v-bind="selectProps"
        v-model="sheet.skills"
        multiple
        use-chips
        :options="skills"
        label="Perícias proficientes"
      />
      <q-input dark outlined autogrow v-model="sheet.languages" label="Idiomas" />
      <q-input
        dark
        outlined
        autogrow
        v-model="sheet.proficiencies"
        label="Armas, armaduras e ferramentas proficientes"
      />
      <q-input
        dark
        outlined
        autogrow
        v-model="sheet.features"
        label="Características de raça, classe e antecedente"
      />
      <CharacterPortrait v-model="sheet.image" @processing="$emit('processing', $event)" />
      <div class="personality">
        <q-input
          v-for="(label, key) in personality"
          :key="key"
          dark
          outlined
          autogrow
          v-model="sheet[key]"
          :label="label"
        />
      </div>
    </div>
    <q-input
      class="q-mt-md"
      dark
      outlined
      type="textarea"
      rows="4"
      v-model="sheet.story"
      label="Aparência, história e ligação com o grupo"
    />
  </section>
  <section>
    <h2><q-icon class="crest" name="mdi-sword-cross" />Equipamento e combate</h2>
    <div class="fields">
      <q-select
        v-bind="selectProps"
        v-model="sheet.armor"
        :options="Object.keys(armors)"
        label="Armadura"
      />
      <q-checkbox dark v-model="sheet.shield" label="Escudo equipado (+2 CA)" />
      <q-input dark outlined autogrow v-model="sheet.weapons" label="Armas, ataques e dano" />
      <q-input dark outlined autogrow v-model="sheet.inventory" label="Equipamento e moedas" />
    </div>
    <div v-if="role && sheet.species" class="summary" aria-live="polite">
      <div v-for="(value, label) in dndStats(sheet)" :key="label">
        <b>{{ value }}</b
        >{{ label }}
      </div>
    </div>
    <p>
      Confira as proficiências e registre efeitos adicionais de características e equipamentos na
      ficha.
    </p>
  </section>
  <section v-if="role?.magic">
    <h2><q-icon class="crest" name="mdi-creation" />Magias</h2>
    <p>
      Conjuração por {{ role.magic }} · CD <strong>{{ 10 + mod(sheet, role.magic) }}</strong> ·
      Ataque mágico <strong>{{ signed(2 + mod(sheet, role.magic)) }}</strong> ·
      <strong>{{ sheet.role === 'Bruxo' ? '1 espaço' : '2 espaços' }}</strong> de 1º círculo
    </p>
    <div class="fields">
      <q-select
        v-if="sheet.role === 'Bruxo'"
        v-bind="selectProps"
        v-model="sheet.patron"
        label="Patrono"
        :options="Object.keys(patrons)"
        :rules="[required]"
      />
      <q-select
        v-if="sheet.role === 'Clérigo'"
        v-bind="selectProps"
        v-model="sheet.domain"
        label="Domínio divino"
        :options="Object.keys(domains)"
        :rules="[required]"
      />
      <p v-if="sheet.domain">
        Sempre preparadas, fora do limite: <strong>{{ domains[sheet.domain].join(' e ') }}</strong
        >.
        <span v-if="sheet.domain === 'Luz'"> Truque adicional: <strong>Luz</strong>.</span>
      </p>
      <p v-if="sheet.patron">
        O patrono acrescenta <strong>{{ patrons[sheet.patron].join(' e ') }}</strong> às opções de
        magia.
      </p>
      <q-select
        v-for="field in magicFields"
        :key="sheet.role + field.key"
        v-bind="selectProps"
        v-model="sheet[field.key]"
        multiple
        use-chips
        :options="field.options"
        :max-values="field.limit"
        :label="field.label + ' · ' + sheet[field.key].length + '/' + field.limit"
        :disable="!field.options.length"
        :rules="[
          (values) =>
            validSelection(field, values) ||
            'Selecione ' + field.limit + ' ' + (field.limit === 1 ? 'opção' : 'opções'),
        ]"
        reactive-rules
        lazy-rules
        :class="{ 'wide-field': field.key === 'preparedSpells' }"
      />
    </div>
    <p v-if="sheet.role === 'Mago'">
      Escolha seis magias de 1º círculo para o grimório. Prepare apenas as que pretende usar, até o
      limite de 1 + modificador de Inteligência (mínimo 1).
    </p>
    <p v-if="sheet.role === 'Druida' || sheet.role === 'Clérigo'">
      Prepare 1 + modificador de Sabedoria em magias de 1º círculo (mínimo 1).
    </p>
    <p v-if="sheet.magicNotes" class="legacy-notes">
      Anotações da ficha anterior — {{ sheet.magicNotes }}
    </p>
  </section>
</template>
<script setup>
import { computed, watch } from 'vue'
import { domains, patrons, spellFields, syncSpells, validSelection } from '@/data/dndSpells.js'
import CharacterPortrait from './CharacterPortrait.vue'
import {
  abilities,
  abilityError,
  armors,
  backgrounds,
  bonus,
  dndStats,
  methods,
  mod,
  pointsLeft,
  roles,
  signed,
  skills,
  standard,
} from '@/data/dnd5e.js'

const sheet = defineModel({ type: Object, required: true })
defineEmits(['processing'])
const selectProps = {
  dark: true,
  outlined: true,
  hideBottomSpace: true,
  popupContentClass: 'character-options',
}
const alignments = [
  'Leal e bom',
  'Neutro e bom',
  'Caótico e bom',
  'Leal e neutro',
  'Neutro',
  'Caótico e neutro',
  'Leal e mau',
  'Neutro e mau',
  'Caótico e mau',
]
const personality = {
  personality: 'Dois traços de personalidade',
  ideal: 'Ideal',
  bond: 'Vínculo',
  flaw: 'Defeito',
}
const required = (value) => !!value || 'Campo obrigatório'
const role = computed(() => roles[sheet.value.role])
const magicFields = computed(() => spellFields(sheet.value))
watch(
  () => [
    sheet.value.role,
    sheet.value.domain,
    sheet.value.patron,
    sheet.value.spells,
    sheet.value.cantrips,
  ],
  () => syncSpells(sheet.value),
  { immediate: true, deep: true },
)
const scoreOptions = computed(() => {
  if (sheet.value.method === methods[0]) return standard
  return sheet.value.method === methods[1]
    ? Array.from({ length: 8 }, (_, i) => 8 + i)
    : Array.from({ length: 16 }, (_, i) => 3 + i)
})
function setScore(key, value) {
  const scores = sheet.value.attributes
  if (sheet.value.method === methods[0]) {
    const other = abilities.find((name) => scores[name] === value)
    if (other) scores[other] = scores[key]
  }
  scores[key] = value
}
</script>
<style scoped lang="scss">
section {
  padding: clamp(18px, 2.2vw, 28px);
  margin-bottom: 22px;
}
h2 {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 22px;
  color: #fff1d6;
  font:
    normal clamp(21px, 3vw, 24px)/1.2 Georgia,
    serif;
  &::after {
    content: '';
    height: 1px;
    flex: 1;
    background: linear-gradient(90deg, #ad845d, transparent);
  }
}
.fields,
.personality {
  display: grid;
  gap: 16px;
  align-content: center;
}
.fields {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.fields > * {
  min-width: 0;
}
.wide-field {
  grid-column: 1 / -1;
}
.legacy-notes {
  white-space: pre-line;
  overflow-wrap: anywhere;
}
p,
small,
.summary {
  color: #cbbad8;
}
p {
  margin: 16px 0;
}
strong,
b,
.result {
  color: var(--gold);
}
.ability,
.summary {
  background: #1d102e;
  border: 1px solid #493058;
  border-radius: 10px;
  display: grid;
  align-items: center;
  padding: 12px;
  gap: 10px;
}
.ability {
  grid-template-columns: 1fr 84px 64px;
}
small,
b {
  display: block;
}
.result,
.summary {
  text-align: center;
}
.result,
b {
  font:
    normal 24px Georgia,
    serif;
}
small {
  font: 12px/1.5 sans-serif;
}
.summary {
  margin-top: 18px;
  grid-template-columns: repeat(6, 1fr);
  font-size: 13px;
}
.warning {
  color: #ffb29e;
}
@media (max-width: 950px) {
  .summary {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 760px) {
  .fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 420px) {
  .ability {
    padding: 8px;
    gap: 4px;
    grid-template-columns: 1fr 70px 51px;
  }
  .summary {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
