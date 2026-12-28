<template>
  <q-page class="quest-page mobile-home">
    <div class="mobile-content">
      <div class="quest-eyebrow">✦ Mesa de aventuras</div>
      <h1>Olá, {{ name }}!</h1>
      <router-link
        class="hero"
        :to="sheet ? '/m/fichas/' + encodeURIComponent(sheet.id) : '/m/fichas/novo'"
      >
        <span class="quest-eyebrow">{{ sheet?.campaign || 'Minhas fichas' }}</span>
        <strong>{{ sheet?.name || 'Crie seu personagem' }}</strong>
        <span v-if="sheet"
          >{{ sheet.role }} · {{ combatStats(sheet)['Vida máxima'] }} PV máximos</span
        >
        <span class="action"
          >{{ sheet ? 'Abrir ficha' : 'Criar ficha' }} <q-icon name="arrow_forward"
        /></span>
      </router-link>
      <h2>Acesso rápido</h2>
      <ToolLinks />
      <h2>Decisões do grupo</h2>
      <QuestLink
        to="/m/votacoes"
        icon="how_to_vote"
        title="Votações"
        subtitle="Consultar e responder"
      />
    </div>
  </q-page>
</template>
<script setup>
import { loadCharacters, combatStats } from '@/data/characters.js'
import ToolLinks from '@/components/mobile/ToolLinks.vue'
import QuestLink from '@/components/mobile/QuestLink.vue'
const name = localStorage.getItem('displayName') || 'Aventureiro'
const [sheet] = loadCharacters()
</script>
<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  background:
    linear-gradient(90deg, #1b0c2afc, #261130bb 55%, #20102f33),
    url('@/assets/char_sheet.jpeg') center/cover;
  border: 1px solid #997855;
  border-radius: 18px;
  padding: 24px 18px;
  text-decoration: none;
  color: #fff1d6;
  min-height: 180px;
  text-shadow: 0 1px 5px #190b28;
}
strong {
  font:
    26px Georgia,
    serif;
}
.action {
  color: #ffdf9e;
  font-weight: bold;
  padding-top: 16px;
  margin-top: auto;
}
</style>
