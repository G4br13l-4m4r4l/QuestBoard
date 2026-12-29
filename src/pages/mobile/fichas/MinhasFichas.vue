<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <div class="quest-eyebrow">✦ Personagens</div>
      <h1>Minhas fichas</h1>
      <p class="hint">Toque na estrela para destacar um personagem no início.</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <q-btn
        unelevated
        no-caps
        color="quest-gold"
        icon="add"
        to="/m/fichas/novo"
        label="Nova ficha"
      />
      <template v-for="group in groups" :key="group.title">
        <h2 v-if="group.items.length">{{ group.title }}</h2>
        <div v-for="sheet in group.items" :key="sheet.id" class="character-row">
          <QuestLink
            :to="'/m/fichas/' + encodeURIComponent(sheet.id)"
            :title="sheet.name"
            :subtitle="[sheet.system || 'Terravoid', sheet.role].join(' · ')"
            icon="person"
            :image="sheet.image"
          />
          <q-btn
            flat
            round
            :aria-label="'Favorito: ' + sheet.name"
            :aria-pressed="favorite === sheet.id"
            :icon="favorite === sheet.id ? 'star' : 'star_border'"
            @click="toggle(sheet.id)"
          />
        </div>
      </template></div
  ></q-page>
</template>
<script setup>
import QuestLink from '@/components/mobile/QuestLink.vue'
import { loadCharacters } from '@/data/characters.js'
import { examples } from '@/data/mobileCharacters.js'
import { useFavorite } from '@/composables/useMobileCharacter.js'
const { favorite, toggle, error } = useFavorite()
const groups = [
  { title: 'Neste navegador', items: loadCharacters() },
  { title: 'Fichas de exemplo', items: examples },
]
</script>
<style scoped>
.character-row {
  display: flex;
  gap: 6px;
  align-items: center;
  color: #edca83;
  margin-bottom: 12px;
}
.quest-link {
  flex: 1;
  min-width: 0;
  margin: 0;
}
</style>
