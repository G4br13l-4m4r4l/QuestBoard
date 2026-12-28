<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <div class="quest-eyebrow">✦ Personagens</div>
      <h1>Minhas fichas</h1>
      <p class="hint">
        {{
          sheets.length
            ? 'Fichas salvas neste navegador.'
            : 'Você ainda não tem fichas neste navegador.'
        }}
      </p>
      <QuestLink
        v-for="sheet in sheets"
        :key="sheet.id"
        :to="'/m/fichas/' + encodeURIComponent(sheet.id)"
        :title="sheet.name"
        :subtitle="[sheet.role, sheet.campaign].join(' · ')"
        icon="person"
        :image="sheet.image"
      />
      <q-btn
        unelevated
        no-caps
        color="quest-gold"
        icon="add"
        to="/m/fichas/novo"
        label="Nova ficha"
      /></div
  ></q-page>
</template>
<script setup>
import QuestLink from '@/components/mobile/QuestLink.vue'
import { loadCharacters } from '@/data/characters.js'
const sheets = loadCharacters()
</script>
