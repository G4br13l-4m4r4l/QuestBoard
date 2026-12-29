<template>
  <q-page class="quest-page mobile-home">
    <div class="mobile-content">
      <div class="quest-eyebrow">✦ Mesa de aventuras</div>
      <h1>Olá, {{ name }}!</h1>
      <div class="hero">
        <span class="quest-eyebrow">
          <q-icon v-if="favorite === sheet.id" name="star" />
          {{ sheet.demo ? 'Exemplo · ' : '' }}{{ sheet.system || 'Terravoid' }}
        </span>
        <strong>{{ sheet.name }}</strong>
        <span>{{ sheet.role }} · Nível {{ sheet.level || 1 }}</span>
        <CharacterResources :sheet="sheet" />
        <div class="row q-gutter-sm">
          <q-btn outline no-caps label="Abrir ficha" :to="path" />
          <q-btn
            unelevated
            no-caps
            color="quest-gold"
            label="Combate"
            icon="mdi-sword-cross"
            :to="path + '/combate'"
          />
        </div>
      </div>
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
import { mobileSheets } from '@/data/mobileCharacters.js'
import { useFavorite } from '@/composables/useMobileCharacter.js'
import CharacterResources from '@/components/CharacterResources.vue'
import ToolLinks from '@/components/mobile/ToolLinks.vue'
import QuestLink from '@/components/mobile/QuestLink.vue'
const name = localStorage.getItem('displayName') || 'Aventureiro'
const { favorite } = useFavorite()
const sheets = mobileSheets()
const sheet = sheets.find((item) => item.id === favorite.value) ?? sheets[0]
const path = '/m/fichas/' + encodeURIComponent(sheet.id)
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
.character-resources {
  width: 100%;
  margin-top: 4px;
}
.hero .row {
  margin-top: 4px;
}
.hero .q-btn {
  text-shadow: none;
  padding: 0 10px;
}
</style>
