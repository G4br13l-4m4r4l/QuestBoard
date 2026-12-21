<template>
  <q-page class="quest-page">
    <div class="quest-content">
      <header class="page-heading row no-wrap">
        <q-btn flat round icon="arrow_back" to="/campanhas" aria-label="Voltar para campanhas" />
        <div>
          <div class="quest-eyebrow">Terravoid · Nível I</div>
          <h1>{{ id ? 'Ficha do personagem' : 'Novo personagem' }}</h1>
        </div>
      </header>
      <p v-if="!sheet" role="alert">Ficha não encontrada neste navegador.</p>
      <q-form v-else @submit="save">
        <section>
          <h2>Identidade</h2>
          <div class="grid">
            <q-input
              dark
              outlined
              hide-bottom-space
              v-model.trim="sheet.name"
              label="Nome do personagem"
              maxlength="80"
              :rules="[required]"
            />
            <q-select
              dark
              outlined
              v-model="sheet.campaign"
              :options="campaigns"
              label="Campanha"
            />
            <q-select
              dark
              outlined
              hide-bottom-space
              v-model="sheet.species"
              label="Espécie"
              :options="[...Object.keys(species), 'Personalizada']"
              :rules="[required]"
            />
            <q-select
              dark
              outlined
              hide-bottom-space
              v-model="sheet.role"
              label="Classe inicial"
              :options="Object.keys(classes)"
              :rules="[required]"
            />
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
              v-if="starcan"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.birthElement"
              :options="elements"
              label="Elemento de nascimento"
              :rules="[required]"
            />
            <q-select
              v-if="caster"
              dark
              outlined
              hide-bottom-space
              v-model="sheet.element"
              :options="elements"
              label="Elemento de canalização"
              :rules="[required]"
            />
          </div>
          <div v-if="lineage || role" class="grid q-mt-md">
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

        <section>
          <div class="row items-center justify-between">
            <h2>Atributos</h2>
            <strong aria-live="polite" :class="{ warning: remaining === null || remaining < 0 }">{{
              balance
            }}</strong>
          </div>
          <q-linear-progress
            class="q-my-sm"
            rounded
            color="secondary"
            size="6px"
            :value="remaining === null ? 0 : Math.min(1, 1 - remaining / points)"
          />
          <p>
            Distribua os {{ points }} pontos. O modificador de cada teste é metade do atributo,
            arredondada para baixo.
          </p>
          <div class="grid scores">
            <div v-for="key in attributes" :key="key" class="score">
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
              <b>{{ value }}</b
              >{{ label }}
            </div>
          </div>
          <p v-if="sheet.attributes.Resistência === 0" class="warning">
            Com Resistência zero, o personagem começa sem pontos de vida.
          </p>
        </section>

        <section>
          <h2>Equipamentos</h2>
          <div class="grid">
            <q-select
              dark
              outlined
              v-model="sheet.armor"
              label="Armadura"
              :options="Object.keys(armor)"
            />
            <q-select
              dark
              outlined
              v-model="sheet.weapons"
              label="Armas (até 2)"
              multiple
              use-chips
              :max-values="2"
              :options="weapons"
            />
            <q-input
              dark
              outlined
              autogrow
              v-model="sheet.inventory"
              type="textarea"
              label="Inventário (um item por linha)"
              hide-bottom-space
              :rules="[checkInventory]"
            />
            <q-input
              dark
              outlined
              autogrow
              v-model="sheet.extras"
              label="Moedas, chaves e itens pequenos"
            />
          </div>
          <p>Limite de 10 itens, incluindo as armas. Itens pequenos ficam fora da contagem.</p>
        </section>

        <section v-if="caster || starcan">
          <h2>Magias</h2>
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
            />
          </template>
          <q-input
            v-if="starcan"
            class="q-mt-md"
            dark
            outlined
            autogrow
            v-model="sheet.innateSpell"
            label="Magia inata e modificadores"
          />
        </section>
        <section>
          <h2>História e proezas</h2>
          <div class="background-layout">
            <CharacterPortrait v-model="sheet.image" @processing="processingImage = $event" />
            <div class="feats">
              <q-select
                dark
                outlined
                clearable
                v-model="sheet.focus"
                label="Atributo de foco da sessão"
                :options="attributes"
              />
              <q-input dark outlined autogrow v-model="sheet.feat1" label="Primeira proeza" />
              <q-input dark outlined autogrow v-model="sheet.feat2" label="Segunda proeza" />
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
          <span v-if="remaining !== 0">{{ balance }}</span>
          <q-btn flat no-caps label="Cancelar" to="/campanhas" />
          <q-btn
            unelevated
            no-caps
            color="secondary"
            type="submit"
            :disable="remaining !== 0 || processingImage"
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
import { useRouter } from 'vue-router'
import { menuPages } from '@/data/menuPages.js'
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

const props = defineProps({ id: String })
const router = useRouter()
const campaigns = menuPages.campanhas.groups
  .find((group) => group.title === 'Campanhas')
  .items.map((item) => item.title)
const sheet = ref(
  props.id
    ? loadCharacters().find((item) => item.id === props.id)
    : {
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
const error = ref('')
const processingImage = ref(false)
const lineage = computed(() => species[sheet.value.species])
const role = computed(() => classes[sheet.value.role])
const caster = computed(() => sheet.value.role === 'Canalizador')
const starcan = computed(() => sheet.value.species === 'Starcan')
const custom = computed(() => sheet.value.species === 'Personalizada')
const remaining = computed(() => remainingPoints(sheet.value.attributes))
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
  if (remaining.value !== 0 || processingImage.value) return
  const data = { ...sheet.value }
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
  try {
    saveCharacter(data)
    router.push('/campanhas')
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
.page-heading {
  gap: 14px;
}
h1,
h2 {
  margin: 0;
  font:
    normal 24px Georgia,
    serif;
}
h1 {
  font-size: clamp(26px, 4vw, 38px);
}
h2 {
  margin-bottom: 14px;
}
section {
  background: #271637;
  border: 1px solid #4a365a;
  border-radius: 14px;
  padding: clamp(16px, 2vw, 26px);
  margin-bottom: 18px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
p,
small {
  color: #cbbad8;
  margin: 6px 0 12px;
}
strong,
b {
  color: #dbb86f;
}
.warning {
  color: #ffb29e;
}
.scores {
  gap: 4px 28px;
}
.score {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #493258;
  padding: 6px 0;
}
label {
  flex: 1;
}
small,
b {
  display: block;
}
input {
  width: 50px;
  appearance: textfield;
  background: #190b28;
  border: 1px solid #665079;
  color: white;
  text-align: center;
  border-radius: 7px;
  padding: 8px 0;
}
input::-webkit-inner-spin-button,
input::-webkit-outer-spin-button {
  appearance: none;
}
.stats {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  text-align: center;
  gap: 12px;
  padding: 18px 10px;
  background: #39234a;
  border-radius: 10px;
  margin-top: 20px;
  font-size: 13px;
}
b {
  font:
    normal 26px Georgia,
    serif;
}
@media (max-width: 950px) {
  .stats {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 720px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
