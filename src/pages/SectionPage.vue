<template>
  <q-page class="section-page quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon"><q-icon :name="page.icon" size="30px" /></div>
        <div>
          <div class="eyebrow">{{ page.eyebrow }}</div>
          <h1>{{ page.title }}</h1>
          <p>{{ page.description }}</p>
        </div>
        <q-space />
        <q-btn
          v-if="addAction"
          round
          unelevated
          color="secondary"
          icon="add"
          :aria-label="addAction.label"
          :to="addAction.to"
        >
          <q-tooltip>{{ addAction.label }}</q-tooltip>
        </q-btn>
      </div>

      <div class="mock-banner">
        <q-icon name="info_outline" size="18px" />
        {{
          section === 'sessoes'
            ? 'Esta agenda inclui exemplos. As sessões criadas são salvas neste navegador.'
            : section === 'campanhas'
              ? 'Esta página inclui exemplos. Suas fichas de Terravoid ficam salvas neste navegador.'
              : 'Dados de exemplo para visualizar a estrutura desta seção.'
        }}
      </div>

      <div v-if="section !== 'missoes'" class="stats-grid">
        <q-card v-for="stat in stats" :key="stat.label" flat bordered class="stat-card">
          <q-card-section class="row items-center no-wrap">
            <q-icon :name="stat.icon" size="28px" color="secondary" class="q-mr-md" />
            <div>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="text-grey-7">{{ stat.label }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <section v-if="section === 'votacoes' && localPolls.length" class="content-section">
        <div class="section-heading">
          <h2>Votações criadas neste navegador</h2>
        </div>
        <div class="items-grid">
          <router-link
            v-for="poll in localPolls"
            :key="poll.id"
            :to="`/votacoes/local/${encodeURIComponent(poll.id)}`"
            class="poll-link"
          >
            <q-card flat bordered class="item-card">
              <q-card-section>
                <div class="row items-start no-wrap">
                  <div class="item-icon"><q-icon name="how_to_vote" size="24px" /></div>
                  <div class="col">
                    <h3>{{ poll.title }}</h3>
                    <div v-if="poll.endDate" class="item-meta">
                      Data de encerramento: {{ poll.endDate.split('-').reverse().join('/') }}
                    </div>
                    <p v-if="poll.description" class="item-description q-mt-sm">
                      {{ poll.description }}
                    </p>
                    <div class="item-meta q-mt-sm">
                      {{ poll.responseType === 'free' ? 'Resposta livre' : 'Opções' }}
                    </div>
                    <ul v-if="poll.responseType !== 'free'" class="poll-options">
                      <li v-for="(option, index) in poll.options" :key="index">{{ option }}</li>
                    </ul>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </router-link>
        </div>
      </section>
      <section
        v-for="missionGroup in section === 'missoes' ? missionGroups : []"
        :key="missionGroup.title"
        class="content-section"
      >
        <div class="section-heading">
          <h2>{{ missionGroup.title }}</h2>
          <p>{{ missionGroup.subtitle }}</p>
        </div>
        <p v-if="!missionGroup.items.length" class="item-description">{{ missionGroup.empty }}</p>
        <div class="items-grid">
          <router-link
            v-for="mission in missionGroup.items"
            :key="`${mission.source}-${mission.id}`"
            :to="`/missoes/${mission.source}/${encodeURIComponent(mission.id)}`"
            class="poll-link"
          >
            <q-card flat bordered class="item-card"
              ><q-card-section>
                <div class="row items-start no-wrap">
                  <div class="item-icon"><q-icon name="flag" size="24px" /></div>
                  <div class="col">
                    <div class="row items-center justify-between q-col-gutter-sm">
                      <h3 class="col-auto">{{ mission.title }}</h3>
                      <q-badge
                        :color="mission.status === 'concluida' ? 'positive' : 'primary'"
                        :label="mission.status === 'concluida' ? 'Concluída' : 'Em andamento'"
                        class="q-px-sm q-py-xs"
                      />
                    </div>
                    <div class="item-meta">
                      Missão {{ mission.type === 'principal' ? 'principal' : 'secundária' }}
                    </div>
                    <p class="item-description">{{ mission.description }}</p>
                  </div>
                </div>
              </q-card-section></q-card
            >
          </router-link>
        </div>
      </section>
      <section
        v-for="group in section === 'missoes' ? [] : groups"
        :key="group.title"
        class="content-section"
      >
        <div class="section-heading">
          <div class="section-title-row">
            <h2>{{ group.title }}</h2>
            <q-btn
              v-if="campaignGroupAction(group.title)"
              round
              dense
              unelevated
              color="secondary"
              :icon="campaignGroupAction(group.title).icon"
              :aria-label="campaignGroupAction(group.title).label"
              :to="campaignGroupAction(group.title).to"
            >
              <q-tooltip>{{ campaignGroupAction(group.title).label }}</q-tooltip>
            </q-btn>
          </div>
          <p>{{ group.subtitle }}</p>
        </div>
        <div class="items-grid">
          <component
            v-for="item in group.items"
            :key="item.id || item.title"
            :is="itemLink(item) ? RouterLink : 'div'"
            :to="itemLink(item)"
            :class="{ 'poll-link': itemLink(item) }"
          >
            <q-card flat bordered class="item-card">
              <q-card-section>
                <div class="row items-start no-wrap">
                  <img v-if="item.image" class="item-icon portrait" :src="item.image" alt="" />
                  <div v-else class="item-icon"><q-icon :name="item.icon" size="24px" /></div>
                  <div class="col">
                    <div class="row items-center justify-between q-col-gutter-sm">
                      <h3>{{ item.title }}</h3>
                      <q-badge :color="item.color" :label="item.tag" class="q-px-sm q-py-xs" />
                    </div>
                    <div class="item-meta">{{ item.meta }}</div>
                    <p class="item-description">{{ item.description }}</p>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </component>
        </div>
      </section>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { menuPages } from '@/data/menuPages.js'
import { loadMissions } from '@/data/missions.js'
import { loadSessions } from '@/data/sessions.js'
import { loadCharacters, combatStats } from '@/data/characters.js'

const props = defineProps({ section: { type: String, required: true } })
const page = computed(() => menuPages[props.section])
const addActions = {
  sessoes: { label: 'Adicionar sessão', to: '/sessoes/nova' },
  missoes: { label: 'Adicionar missão', to: '/missoes/nova' },
  votacoes: { label: 'Adicionar votação', to: '/votacoes/nova' },
}
const addAction = computed(() => addActions[props.section])
const campaignGroupActions = {
  Campanhas: { label: 'Adicionar campanha', icon: 'add' },
  Personagens: {
    label: 'Adicionar personagem',
    icon: 'person_add',
    to: '/campanhas/personagens/novo',
  },
}
const campaignGroupAction = (groupTitle) =>
  props.section === 'campanhas' ? campaignGroupActions[groupTitle] : undefined
const localPolls = ref([])
const localSessions = ref([])
const missions = ref([])
const characters = ref([])
function itemLink(item) {
  return props.section === 'votacoes' && item.id ? `/votacoes/exemplo/${item.id}` : item.to
}
function characterCard(sheet) {
  const stats = combatStats(sheet)
  return {
    id: sheet.id,
    title: sheet.name,
    meta: `${sheet.customSpecies || sheet.species} · ${sheet.role} · Nível I`,
    description: `${sheet.campaign} · ${stats['Vida máxima']} PV · ${stats['Mana máxima']} de mana`,
    tag: 'Abrir ficha',
    icon: 'person',
    image: sheet.image,
    color: 'secondary',
    to: `/campanhas/personagens/${encodeURIComponent(sheet.id)}`,
  }
}
const groups = computed(() => {
  if (props.section === 'campanhas') {
    return page.value.groups.map((group) =>
      group.title === 'Personagens'
        ? { ...group, items: [...characters.value.map(characterCard), ...group.items] }
        : group,
    )
  }
  if (props.section !== 'sessoes') return page.value.groups

  return page.value.groups.map((group) =>
    group.id === 'upcoming' ? { ...group, items: [...localSessions.value, ...group.items] } : group,
  )
})
const stats = computed(() => {
  if (props.section === 'campanhas') {
    const base = page.value.stats
    const count = Number(base[1].value)
    const total = count + characters.value.length
    const average = (count * Number(base[2].value) + characters.value.length) / total
    return [
      base[0],
      { ...base[1], value: total },
      { ...base[2], value: average.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) },
    ]
  }
  return page.value.stats.map((stat) =>
    stat.id === 'upcoming'
      ? { ...stat, value: groups.value.find((group) => group.id === stat.id).items.length }
      : stat,
  )
})
const missionGroups = computed(() => [
  {
    title: 'Missões em andamento',
    subtitle: 'Objetivos atuais',
    empty: 'Nenhuma missão em andamento.',
    items: missions.value.filter((mission) => mission.status !== 'concluida'),
  },
  {
    title: 'Missões concluídas',
    subtitle: 'Conquistas da aventura',
    empty: 'Nenhuma missão concluída.',
    items: missions.value.filter((mission) => mission.status === 'concluida'),
  },
])
watch(
  () => props.section,
  (section) => {
    if (section === 'missoes') missions.value = loadMissions()
    if (section === 'sessoes') localSessions.value = loadSessions()
    if (section === 'campanhas') characters.value = loadCharacters()
  },
  { immediate: true },
)
onMounted(() => {
  try {
    const stored = JSON.parse(localStorage.getItem('questboard:polls') || '[]')
    localPolls.value = Array.isArray(stored) ? stored : []
  } catch {
    localPolls.value = []
  }
})
</script>

<style scoped lang="scss">
.section-page {
  background: #190b28;
  min-height: 100vh;
}
.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 32px 64px;
}
.page-heading {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 24px;
}
.section-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.heading-icon,
.item-icon {
  display: grid;
  place-items: center;
  flex: none;
  color: #dbb86f;
  background: #382249;
  border-radius: 14px;
}
.heading-icon {
  width: 54px;
  height: 54px;
}
.portrait {
  object-fit: cover;
}
.item-icon {
  width: 44px;
  height: 44px;
  margin-right: 14px;
}
.eyebrow {
  color: #dbb86f;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
h1 {
  font-size: clamp(28px, 4vw, 38px);
  line-height: 1.2;
  font-weight: 700;
  margin: 4px 0 8px;
}
.page-heading p,
.section-heading p {
  color: #d9cbe2;
  margin: 0;
}
.mock-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e5d7ed;
  background: #30203f;
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 24px;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.stat-card,
.item-card {
  border-color: #4a365a;
  border-radius: 14px;
  background: #271637;
}
.stat-value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  color: #f8f4fb;
}
.content-section {
  margin-top: 34px;
}
.section-heading {
  margin-bottom: 16px;
}
h2 {
  font-size: 21px;
  line-height: 1.3;
  font-weight: 700;
  margin: 0 0 3px;
}
.items-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
h3 {
  font-size: 16px;
  line-height: 1.35;
  font-weight: 700;
  margin: 0;
}
.item-meta {
  color: #dbb86f;
  font-size: 13px;
  margin: 5px 0;
}
.item-description {
  color: #d9cbe2;
  margin: 0;
  white-space: pre-line;
}
.item-card h3,
.item-meta,
.item-description {
  overflow-wrap: anywhere;
}
.poll-options {
  margin: 0;
  padding-left: 20px;
  color: #d9cbe2;
  overflow-wrap: anywhere;
}
.poll-link {
  display: block;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s;
}
.poll-link:hover .item-card,
.poll-link:focus-visible .item-card {
  border-color: #dbb86f !important;
}
.poll-link:focus-visible {
  outline: 2px solid #dbb86f;
  border-radius: 13px;
}
@media (max-width: 700px) {
  .page-content {
    padding: 24px 16px 48px;
  }
  .stats-grid,
  .items-grid {
    grid-template-columns: 1fr;
  }
  .page-heading {
    gap: 12px;
  }
}
</style>
