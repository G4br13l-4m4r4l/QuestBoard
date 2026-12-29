<template>
  <q-page class="quest-page">
    <div class="quest-content character-sheet">
      <header class="sheet-header">
        <q-btn flat round icon="arrow_back" :to="returnPath" aria-label="Voltar" />
        <div>
          <div class="quest-eyebrow">✦ &nbsp; {{ system }} · Nível I &nbsp; ✦</div>
          <h1>
            {{ desktopEdit ? 'Editar ficha' : id ? 'Ficha do personagem' : 'Novo personagem' }}
          </h1>
        </div>
      </header>
      <p v-if="!sheet" role="alert">Ficha não encontrada neste navegador.</p>
      <q-form v-else :key="system" @submit="save">
        <section>
          <q-select
            v-if="!id"
            class="q-mb-lg"
            dark
            outlined
            label="Sistema de jogo"
            popup-content-class="character-options"
            :model-value="system"
            :options="['Terravoid', 'D&D 5e']"
            :disable="processingImage"
            @update:model-value="switchSystem"
          >
            <template #prepend><q-icon name="mdi-dice-d20-outline" /></template>
          </q-select>
          <h2><q-icon class="crest" name="mdi-account-circle-outline" />Identidade</h2>
          <div class="grid">
            <q-input
              dark
              outlined
              hide-bottom-space
              v-model.trim="sheet.name"
              label="Nome do personagem"
              maxlength="80"
              :rules="[required]"
              ><template #prepend><q-icon name="mdi-feather" /></template
            ></q-input>
            <q-select
              popup-content-class="character-options"
              dark
              outlined
              v-model="sheet.campaign"
              :options="campaigns"
              label="Campanha"
              ><template #prepend><q-icon name="mdi-map-outline" /></template
            ></q-select>
            <q-select
              popup-content-class="character-options"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.species"
              :label="dnd ? 'Raça e sub-raça' : 'Espécie'"
              :options="dnd ? Object.keys(races) : [...Object.keys(species), 'Personalizada']"
              :rules="[required]"
              ><template #prepend><q-icon name="mdi-dna" /></template
            ></q-select>
            <q-select
              popup-content-class="character-options"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.role"
              label="Classe inicial"
              :options="Object.keys(dnd ? roles : classes)"
              :rules="[required]"
              ><template #prepend><q-icon name="mdi-chess-knight" /></template
            ></q-select>
            <template v-if="custom">
              <q-input
                dark
                outlined
                hide-bottom-space
                v-model.trim="sheet.customSpecies"
                label="Nome da espécie"
                maxlength="60"
                :rules="[required]"
              />
              <q-input
                dark
                outlined
                v-model="sheet.traits"
                label="Elemento e habilidades da espécie"
                autogrow
              />
            </template>
            <q-select
              popup-content-class="character-options"
              v-if="starcan"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.birthElement"
              :options="elements"
              label="Elemento de nascimento"
              :rules="[required]"
              ><template #prepend><q-icon name="mdi-star-four-points-outline" /></template
            ></q-select>
            <q-select
              popup-content-class="character-options"
              v-if="caster"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.element"
              :options="elements"
              label="Elemento de canalização"
              :rules="[required]"
              ><template #prepend><q-icon name="mdi-creation" /></template
            ></q-select>
          </div>
          <div v-if="!dnd && (lineage || role)" class="grid traits">
            <div v-if="lineage">
              <strong>{{ lineage.element }} · {{ lineage.skill }}</strong>
              <p>{{ lineage.effect }}</p>
            </div>
            <div v-if="role">
              <strong>{{ sheet.role }} · {{ role.skill }}</strong>
              <p>{{ role.effect }}</p>
            </div>
          </div>
        </section>

        <DndFields v-if="dnd" v-model="sheet" @processing="processingImage = $event" />
        <section v-else>
          <div class="attribute-heading">
            <h2><q-icon class="crest" name="mdi-dice-d20-outline" />Atributos</h2>
            <strong aria-live="polite" :class="{ warning: remaining === null || remaining < 0 }">{{
              balance
            }}</strong>
          </div>
          <q-linear-progress
            rounded
            class="progress"
            size="6px"
            :value="remaining === null ? 0 : Math.min(1, 1 - remaining / points)"
          />
          <p>
            Distribua os {{ points }} pontos. O modificador de cada teste é metade do atributo,
            arredondada para baixo.
          </p>
          <div class="grid scores">
            <div v-for="key in attributes" :key="key" class="score">
              <q-icon class="attribute-icon" :name="attributeIcons[key]" />
              <label :for="key"
                >{{ key }} <small>Mod. +{{ modifier(sheet.attributes[key]) }}</small></label
              >
              <q-btn
                flat
                dense
                round
                icon="remove"
                :aria-label="'Diminuir ' + key"
                :disable="!(sheet.attributes[key] > 0)"
                @click="sheet.attributes[key]--"
              />
              <input
                :id="key"
                type="number"
                required
                min="0"
                :max="points"
                step="1"
                v-model.number="sheet.attributes[key]"
                @focus="$event.target.select()"
              />
              <q-btn
                flat
                dense
                round
                icon="add"
                :aria-label="'Aumentar ' + key"
                :disable="!remaining || remaining < 0"
                @click="sheet.attributes[key]++"
              />
            </div>
          </div>
          <div class="stats">
            <div v-for="(value, label) in combatStats(sheet)" :key="label">
              <q-icon :name="statIcons[label]" /><b>{{ value }}</b
              >{{ label }}
            </div>
          </div>
          <p v-if="sheet.attributes.Resistência === 0" class="warning">
            Com Resistência zero, o personagem começa sem pontos de vida.
          </p>
        </section>

        <section v-if="!dnd">
          <h2><q-icon class="crest" name="mdi-sword-cross" />Equipamentos</h2>
          <div class="grid">
            <q-select
              popup-content-class="character-options"
              dark
              outlined
              v-model="sheet.armor"
              label="Armadura"
              :options="Object.keys(armor)"
              ><template #prepend><q-icon name="mdi-shield-half-full" /></template
            ></q-select>
            <q-select
              popup-content-class="character-options"
              dark
              outlined
              v-model="sheet.weapons"
              label="Armas (até 2)"
              multiple
              use-chips
              :max-values="2"
              :options="weapons"
              ><template #prepend><q-icon name="mdi-sword" /></template
            ></q-select>
            <q-input
              dark
              outlined
              autogrow
              v-model="sheet.inventory"
              type="textarea"
              label="Inventário (um item por linha)"
              hide-bottom-space
              :rules="[checkInventory]"
              ><template #prepend><q-icon name="mdi-bag-personal-outline" /></template
            ></q-input>
            <q-input dark outlined autogrow v-model="sheet.extras" label="Moedas e itens pequenos"
              ><template #prepend><q-icon name="mdi-gold" /></template
            ></q-input>
          </div>
          <p>Limite de 10 itens, incluindo as armas. Itens pequenos ficam fora da contagem.</p>
        </section>

        <section v-if="!dnd && (caster || starcan)">
          <h2><q-icon class="crest" name="mdi-creation" />Magias</h2>
          <template v-if="caster">
            <p>
              Equilibre a energia positiva de Poder, Quantidade, Efeito, Distância e Duração com a
              negativa de Custo, Tempo de Canalização e Dificuldade. Estilo de Canalização é neutro.
            </p>
            <q-input
              dark
              outlined
              autogrow
              v-model="sheet.spell"
              label="Magia de nível I e modificadores"
              ><template #prepend><q-icon name="mdi-auto-fix" /></template
            ></q-input>
          </template>
          <q-input
            v-if="starcan"
            class="q-mt-md"
            dark
            outlined
            autogrow
            v-model="sheet.innateSpell"
            label="Magia inata e modificadores"
            ><template #prepend><q-icon name="mdi-star-four-points" /></template
          ></q-input>
        </section>
        <section v-if="!dnd">
          <h2>
            <q-icon class="crest" name="mdi-book-open-page-variant-outline" />História e proezas
          </h2>
          <div class="background-layout">
            <CharacterPortrait v-model="sheet.image" @processing="processingImage = $event" />
            <div class="feats">
              <q-select
                popup-content-class="character-options"
                dark
                outlined
                clearable
                v-model="sheet.focus"
                label="Atributo de foco da sessão"
                :options="attributes"
                ><template #prepend><q-icon name="mdi-bullseye-arrow" /></template
              ></q-select>
              <q-input dark outlined autogrow v-model="sheet.feat1" label="Primeira proeza"
                ><template #prepend><q-icon name="mdi-flag-outline" /></template
              ></q-input>
              <q-input dark outlined autogrow v-model="sheet.feat2" label="Segunda proeza"
                ><template #prepend><q-icon name="mdi-flag-checkered" /></template
              ></q-input>
              <p>
                Combine duas proezas com o mestre. Ao concluir uma delas, ganhe 10 pontos no
                atributo de foco após a criação.
              </p>
            </div>
          </div>
          <q-input
            dark
            outlined
            type="textarea"
            rows="7"
            v-model="sheet.story"
            label="Aparência e história"
          />
        </section>
        <p v-if="error" role="alert" class="warning">{{ error }}</p>
        <footer class="row items-center justify-end q-gutter-sm">
          <span v-if="dnd">{{ abilityError(sheet) }}</span>
          <span v-else-if="remaining !== 0">{{ balance }}</span>
          <q-btn flat no-caps label="Cancelar" :to="returnPath" />
          <q-btn
            unelevated
            no-caps
            class="submit"
            icon="mdi-check-decagram-outline"
            type="submit"
            :disable="invalidScores || processingImage"
            :label="id ? 'Salvar alterações' : 'Criar personagem'"
          />
        </footer>
      </q-form>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import CharacterPortrait from './CharacterPortrait.vue'
import DndFields from './DndFields.vue'
import { newDndSheet, races, roles, abilityError } from '@/data/dnd5e.js'
import { useRouter } from 'vue-router'
import { menuPages } from '@/data/menuPages.js'
import { loadCampaigns } from '@/data/campaigns.js'
import { desktopCharacter, saveDesktopCharacter } from '@/data/desktopCharacters.js'
import {
  armor,
  attributes,
  classes,
  combatStats,
  elements,
  loadCharacters,
  modifier,
  points,
  remainingPoints,
  saveCharacter,
  species,
  weapons,
} from '@/data/characters.js'

const attributeIcons = {
  Força: 'mdi-arm-flex',
  Resistência: 'mdi-shield-plus-outline',
  Mana: 'mdi-water',
  Agilidade: 'mdi-lightning-bolt',
  Precisão: 'mdi-crosshairs-gps',
  Velocidade: 'mdi-run-fast',
  Inteligência: 'mdi-brain',
  Percepção: 'mdi-eye-outline',
  Furtividade: 'mdi-eye-off-outline',
  Carisma: 'mdi-drama-masks',
}
const statIcons = {
  'Vida máxima': 'mdi-heart',
  'Mana máxima': 'mdi-water',
  'Dano físico base': 'mdi-sword',
  'Dano mágico base': 'mdi-auto-fix',
  Movimento: 'mdi-shoe-print',
  Mitigação: 'mdi-shield-outline',
}

const props = defineProps({ id: String, desktopEdit: Boolean })
const returnPath = props.desktopEdit
  ? '/campanhas/personagens/' + encodeURIComponent(props.id)
  : '/campanhas'
const router = useRouter()
const exampleCampaigns = menuPages.campanhas.groups.find((group) => group.title === 'Campanhas')
const campaigns = [...loadCampaigns(), ...exampleCampaigns.items].map((item) => item.title)
const sheet = ref(
  props.id
    ? props.desktopEdit
      ? desktopCharacter(props.id)
      : loadCharacters().find((item) => item.id === props.id)
    : {
        system: 'Terravoid',
        name: '',
        campaign: campaigns[0],
        species: null,
        role: null,
        level: 1,
        attributes: Object.fromEntries(attributes.map((key) => [key, 0])),
        armor: 'Sem armadura',
        weapons: [],
        inventory: '',
      },
)
if (sheet.value?.campaign && !campaigns.includes(sheet.value.campaign))
  campaigns.push(sheet.value.campaign)
const error = ref('')
const processingImage = ref(false)
const system = computed(() => sheet.value?.system ?? 'Terravoid')
const dnd = computed(() => system.value === 'D&D 5e')
const drafts = {}
function switchSystem(next) {
  const { name, campaign, image } = sheet.value
  drafts[system.value] = sheet.value
  sheet.value = { ...(drafts[next] ?? newDndSheet()), name, campaign, image }
  error.value = ''
}
const lineage = computed(() => species[sheet.value.species])
const role = computed(() => classes[sheet.value.role])
const caster = computed(() => sheet.value.role === 'Canalizador')
const starcan = computed(() => sheet.value.species === 'Starcan')
const custom = computed(() => sheet.value.species === 'Personalizada')
const remaining = computed(() => remainingPoints(sheet.value.attributes))
const invalidScores = computed(() =>
  dnd.value ? !!abilityError(sheet.value) : remaining.value !== 0,
)
const balance = computed(() => {
  const n = remaining.value
  if (n === null) return 'Use números inteiros a partir de zero'
  if (n < 0) return `Remova ${-n} ponto(s)`
  return n === 0
    ? 'Todos os pontos distribuídos'
    : n === 1
      ? '1 ponto restante'
      : `${n} pontos restantes`
})
function required(value) {
  return !!value || 'Campo obrigatório'
}
function checkInventory(value) {
  const count = value.split(/\r?\n/).filter((line) => line.trim()).length
  return count + sheet.value.weapons.length <= 10 || 'O inventário excede 10 itens.'
}
function save() {
  if (invalidScores.value || processingImage.value) return
  const data = { ...sheet.value, system: system.value }
  if (dnd.value) {
    if (data.species !== 'Meio-elfo') data.bonuses = []
    if (data.background !== 'Personalizado') delete data.customBackground
  } else {
    if (!custom.value) {
      delete data.customSpecies
      delete data.traits
    }
    if (!caster.value) {
      delete data.element
      delete data.spell
    }
    if (!starcan.value) {
      delete data.birthElement
      delete data.innateSpell
    }
  }
  try {
    if (props.desktopEdit) saveDesktopCharacter(data)
    else saveCharacter(data)
    router.push(returnPath)
  } catch (cause) {
    error.value =
      cause.name === 'QuotaExceededError'
        ? 'O armazenamento do navegador está cheio. Remova a imagem ou libere espaço para salvar.'
        : 'Não foi possível salvar a ficha neste navegador.'
  }
}
</script>
<style scoped lang="scss">
.background-layout {
  display: grid;
  grid-template-columns: minmax(230px, 1fr) minmax(0, 2fr);
  gap: 22px;
  margin-bottom: 20px;
}
.feats {
  display: grid;
  gap: 14px;
  align-content: center;
}
.feats p {
  margin: 0;
}
@media (max-width: 760px) {
  .background-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
.sheet-header {
  position: relative;
  text-align: center;
  margin: 0 0 28px;
  padding: 0 46px;
  background: radial-gradient(ellipse closest-side, #61387a55, transparent);
  .q-btn {
    position: absolute;
    top: 50%;
    left: 0;
    transform: translateY(-50%);
    color: var(--gold);
    border: 1px solid var(--line);
    background: #291939;
  }
}
h1,
h2 {
  margin: 0;
  font:
    normal 24px/1.2 Georgia,
    serif;
  color: #fff1d6;
}
h1 {
  font-size: clamp(28px, 4vw, 40px);
  margin-top: 6px;
}
section {
  padding: clamp(18px, 2.2vw, 28px);
  margin-bottom: 22px;
}
h2 {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  &::after {
    content: '';
    height: 1px;
    flex: 1;
    background: linear-gradient(90deg, #ad845d, transparent);
  }
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
p,
small {
  color: #cbbad8;
}
p {
  margin: 12px 0 0;
  line-height: 1.55;
}
p + .q-field {
  margin-top: 16px;
}
strong,
b {
  color: var(--gold);
}
.warning {
  color: #ffb29e;
}
.traits {
  margin-top: 20px;
  > div {
    border-left: 2px solid #ac865e;
    padding-left: 14px;
  }
  p {
    margin-top: 4px;
  }
}
.attribute-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  h2 {
    flex: 1;
    margin: 0;
  }
  strong {
    font-size: 13px;
    background: #1c102b;
    border: 1px solid #815f48;
    padding: 6px 12px;
    border-radius: 18px;
  }
}
.progress {
  color: var(--gold);
  background: var(--ink);
  :deep(.q-linear-progress__model) {
    background: linear-gradient(90deg, #ad79d7, #f4cf89);
  }
}
.scores {
  gap: 10px 18px;
  margin-top: 16px;
}
.score {
  display: flex;
  align-items: center;
  gap: 9px;
  background: #1d102e;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid #493058;
  &:focus-within {
    border-color: var(--gold);
  }
  .q-btn {
    color: #ffdb98;
    background: #39234a;
    border: 1px solid #705480;
  }
  .q-btn:not(.disabled):hover {
    background: var(--gold);
    color: var(--ink);
  }
}
.attribute-icon {
  color: #cfabe8;
  font-size: 22px;
  margin-right: 4px;
}
label {
  flex: 1;
  font-weight: 500;
}
small,
b {
  display: block;
}
small {
  font-weight: 400;
}
input {
  width: 38px;
  appearance: textfield;
  background: transparent;
  border: 0;
  color: #fff1d6;
  text-align: center;
  font:
    normal 21px Georgia,
    serif;
  padding: 6px 0;
  border-radius: 6px;
  &:focus-visible {
    outline: 1px solid var(--gold);
  }
}
input::-webkit-inner-spin-button,
input::-webkit-outer-spin-button {
  appearance: none;
}
.stats {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  text-align: center;
  row-gap: 16px;
  padding: 18px 0;
  background: radial-gradient(ellipse at bottom, #48315a, #1b102c);
  border: 1px solid #795773;
  border-radius: 12px;
  margin-top: 20px;
  font-size: 13px;
  color: #e4d5eb;
  > div + div {
    border-left: 1px solid #85649466;
  }
  .q-icon {
    font-size: 19px;
    color: #d7b6f4;
  }
  > div:first-child .q-icon {
    color: #ff949b;
  }
  > div:nth-child(2) .q-icon {
    color: #8ecfff;
  }
}
b {
  font:
    normal 26px Georgia,
    serif;
  margin: 4px 0;
}
footer {
  color: #d7c6e4;
  .q-btn {
    border-radius: 10px;
    min-height: 44px;
  }
  .submit {
    background: linear-gradient(115deg, #ffe4ad, #d6a75e);
    color: #251438;
    font-weight: 700;
    padding: 0 24px;
  }
}
@media (max-width: 950px) {
  .stats {
    grid-template-columns: repeat(3, 1fr);
    > div:nth-child(4) {
      border: 0;
    }
  }
}
@media (max-width: 760px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .attribute-heading {
    display: block;
    h2 {
      margin-bottom: 18px;
    }
    strong {
      display: inline-block;
    }
  }
  .score {
    padding: 8px;
    gap: 5px;
  }
  .attribute-icon {
    font-size: 19px;
  }
  .sheet-header .quest-eyebrow {
    letter-spacing: 0.08em;
  }
  h2 {
    font-size: 21px;
    gap: 13px;
  }
  .stats {
    font-size: 12px;
    > div {
      padding: 0 4px;
    }
  }
  footer span {
    width: 100%;
    text-align: right;
  }
  footer .submit {
    padding: 0 12px;
  }
}
@media (max-width: 370px) {
  .attribute-icon {
    display: none;
  }
  :deep(.q-field__prepend) {
    padding-right: 6px;
  }
}
</style>
<style lang="scss">
.character-options.q-menu,
.character-options.q-dialog__inner > div {
  background: #211431;
  color: #f8f4fb;
  border: 1px solid #76548a;
  border-radius: 10px;
  .q-item--active {
    background: #432a55;
    color: #ffdc96;
  }
}
</style>
