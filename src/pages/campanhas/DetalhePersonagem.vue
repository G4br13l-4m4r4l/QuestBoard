<template>
  <q-page class="quest-page">
    <div class="quest-content character-view">
      <q-btn
        flat
        no-caps
        icon="arrow_back"
        label="Campanhas e personagens"
        to="/campanhas"
        class="q-mb-md"
      />
      <template v-if="sheet">
        <header class="sheet-header">
          <img v-if="sheet.image" :src="sheet.image" alt="" />
          <div v-else class="portrait">
            <q-icon
              :name="magic.length ? 'mdi-wizard-hat' : 'mdi-shield-sword-outline'"
              size="44px"
            />
          </div>
          <div class="col">
            <div class="quest-eyebrow">
              {{ sheet.demo ? 'Exemplo · ' : '' }}{{ sheet.system || 'Terravoid' }} · Nível
              {{ sheet.level || 1 }}
            </div>
            <h1>{{ sheet.name }}</h1>
            <div class="subtitle">
              {{
                [sheet.customSpecies || sheet.species, sheet.role, sheet.campaign]
                  .filter(Boolean)
                  .join(' · ')
              }}
            </div>
          </div>
          <div class="row items-center q-gutter-sm">
            <FavoriteStar :name="sheet.name" :active="favorite === id" @toggle="toggle(id)" />
            <q-btn
              no-caps
              outline
              color="quest-gold"
              icon="edit"
              label="Editar ficha"
              :to="'/campanhas/personagens/' + encodeURIComponent(id) + '/editar'"
            />
            <q-btn
              no-caps
              unelevated
              color="quest-gold"
              icon="mdi-sword-cross"
              label="Modo de combate"
              :to="'/campanhas/personagens/' + encodeURIComponent(id) + '/combate'"
            />
          </div>
        </header>
        <p v-if="error" role="alert">{{ error }}</p>
        <p v-if="sheet.demo" class="notice">
          <q-icon name="info_outline" size="18px" /> As alterações deste exemplo ficam salvas neste
          navegador, na versão desktop.
        </p>
        <div class="panels">
          <q-card flat class="stat-card" v-for="group in [combat, attributes]" :key="group.name">
            <h2><q-icon class="crest" :name="group.icon" />{{ group.name }}</h2>
            <dl class="scores">
              <div v-for="(value, key) in group.scores" :key="key">
                <dt>{{ key }}</dt>
                <dd>
                  {{ value.score }} <small v-if="value.modifier">({{ value.modifier }})</small>
                </dd>
              </div>
            </dl>
          </q-card>
          <q-card flat v-for="group in sections" :key="group.name" class="stat-card">
            <h2><q-icon class="crest" :name="group.icon" />{{ group.name }}</h2>
            <dl>
              <div v-for="[key, value] in group.rows" :key="key" class="detail">
                <dt>{{ key }}</dt>
                <dd>{{ value }}</dd>
              </div>
            </dl>
          </q-card>
        </div>
      </template>
      <p v-else role="alert">Ficha não encontrada neste navegador.</p>
    </div>
  </q-page>
</template>
<script setup>
import { computed } from 'vue'
import FavoriteStar from '@/components/FavoriteStar.vue'
import { useFavorite } from '@/composables/useMobileCharacter.js'
import { desktopCharacter } from '@/data/desktopCharacters.js'
import { combatStats, classes, species, modifier } from '@/data/characters.js'
import { bonus, mod, roles, signed } from '@/data/dnd5e.js'
import { domains, spellFields } from '@/data/dndSpells.js'

const props = defineProps({ id: String })
const { favorite, toggle, error } = useFavorite()
const sheet = computed(() => desktopCharacter(props.id))
const dnd = computed(() => sheet.value.system === 'D&D 5e')
const combat = computed(() => ({
  name: 'Combate',
  icon: 'mdi-shield-outline',
  scores: Object.fromEntries(
    Object.entries(combatStats(sheet.value)).map(([key, score]) => [key, { score }]),
  ),
}))
const attributes = computed(() => {
  const s = sheet.value
  return {
    name: 'Atributos',
    icon: 'mdi-dice-d20-outline',
    scores: Object.fromEntries(
      Object.entries(s.attributes).map(([key, value]) => [
        key,
        {
          score: dnd.value ? value + bonus(s, key) : value,
          modifier: signed(dnd.value ? mod(s, key) : modifier(value)),
        },
      ]),
    ),
  }
})
const list = (value) => (Array.isArray(value) ? value.join(' · ') : value)
const magic = computed(() => {
  const s = sheet.value
  if (!dnd.value)
    return [
      ['Elemento de canalização', s.element],
      ['Magia', s.spell],
      ['Elemento de nascimento', s.birthElement],
      ['Magia inata', s.innateSpell],
    ].filter(([, v]) => v)
  const stat = roles[s.role].magic
  if (!stat) return []
  const score = mod(s, stat)
  return [
    ['Conjuração', stat + ' · CD ' + (10 + score) + ' · Ataque ' + signed(2 + score)],
    ['Espaços de 1º círculo', s.role === 'Bruxo' ? '1' : '2'],
    ['Patrono', s.patron],
    ['Domínio', s.domain],
    ['Sempre preparadas', list(domains[s.domain])],
    ['Truque de domínio', s.domain === 'Luz' ? 'Luz' : null],
    ...spellFields(s).map((field) => [field.label, list(s[field.key])]),
    ['Anotações', s.magicNotes],
  ]
})
const sections = computed(() => {
  const s = sheet.value
  const lineage = species[s.species]
  const role = classes[s.role]
  const traits = dnd.value
    ? [
        [
          'Salvaguardas',
          roles[s.role].saves.map((key) => key + ' ' + signed(mod(s, key) + 2)).join(' · '),
        ],
        ['Perícias', list(s.skills)],
        ['Idiomas', s.languages],
        ['Proficiências', s.proficiencies],
        ['Características', s.features],
      ]
    : [
        ['Elemento', lineage?.element],
        ['Características', s.traits],
        [lineage?.skill, lineage?.effect],
        [role?.skill, role?.effect],
        ['Foco', s.focus],
        ['Primeira proeza', s.feat1],
        ['Segunda proeza', s.feat2],
      ]
  return [
    {
      name: 'Equipamentos',
      icon: 'mdi-sword-cross',
      rows: [
        ['Armadura', s.armor],
        ['Escudo', s.shield ? 'Equipado' : null],
        ['Armas', list(s.weapons)],
        ['Inventário', s.inventory],
        ['Moedas e itens pequenos', s.extras],
      ],
    },
    { name: 'Habilidades', icon: 'mdi-star-four-points-outline', rows: traits },
    { name: 'Magias', icon: 'mdi-creation', rows: magic.value },
    {
      name: 'História e personalidade',
      icon: 'mdi-book-open-page-variant-outline',
      rows: [
        ['Antecedente', s.customBackground || s.background],
        ['Tendência', s.alignment],
        ['Personalidade', s.personality],
        ['Ideal', s.ideal],
        ['Vínculo', s.bond],
        ['Defeito', s.flaw],
        ['História', s.story],
      ],
    },
  ]
    .map((group) => ({ ...group, rows: group.rows.filter(([, value]) => value) }))
    .filter((group) => group.rows.length)
})
</script>
<style scoped lang="scss">
.character-view {
  overflow-wrap: anywhere;
}
.sheet-header {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.portrait,
img {
  width: 96px;
  height: 96px;
  object-fit: cover;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--gold);
  border: 1px solid #997855;
  background: radial-gradient(#54326e, #241535);
}
h1,
h2 {
  font:
    normal 40px/1.2 Georgia,
    serif;
  color: #fff1d6;
  margin: 5px 0;
}
.subtitle,
dt,
.notice {
  color: #cbbad8;
}
.notice {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}
.panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.stat-card {
  padding: 24px;
}
h2 {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 24px;
  margin: 0 0 22px;
}
dl,
dd {
  margin: 0;
}
.scores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.scores > div {
  background: #190b2866;
  border: 1px solid #50335f;
  border-radius: 12px;
  padding: 13px 4px;
  text-align: center;
}
.scores dt {
  font-size: 13px;
}
.scores dd {
  margin-top: 5px;
  color: var(--gold);
  font:
    24px Georgia,
    serif;
}
small {
  font-size: 16px;
}
.detail {
  display: grid;
  grid-template-columns: 32% 1fr;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid #63467288;
}
.detail dd {
  white-space: pre-line;
}
@media (max-width: 1050px) {
  .panels {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 540px) {
  .scores {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-card {
    padding: 16px;
  }
  .sheet-header {
    gap: 14px;
  }
  .portrait,
  img {
    width: 64px;
    height: 64px;
  }
  h1 {
    font-size: 30px;
  }
}
</style>
