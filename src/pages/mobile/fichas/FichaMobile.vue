<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <div class="row items-center justify-between q-mb-md">
        <q-btn flat no-caps icon="arrow_back" label="Minhas fichas" to="/m/fichas" />
        <q-btn
          v-if="sheet"
          flat
          round
          class="star"
          aria-label="Favorito"
          :aria-pressed="favorite === id"
          :icon="favorite === id ? 'star' : 'star_border'"
          @click="toggle(id)"
        />
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <template v-if="sheet">
        <div class="quest-eyebrow">
          {{ sheet.demo ? 'Exemplo · ' : '' }}{{ sheet.system || 'Terravoid' }} · Nível
          {{ sheet.level || 1 }}
        </div>
        <h1>{{ sheet.name }}</h1>
        <p>{{ sheet.customSpecies || sheet.species }} · {{ sheet.role }} · {{ sheet.campaign }}</p>
        <div class="row q-gutter-sm">
          <q-btn
            unelevated
            no-caps
            color="quest-gold"
            icon="mdi-sword-cross"
            label="Modo de combate"
            :to="path + '/combate'"
          />
          <q-btn
            v-if="!sheet.demo"
            flat
            no-caps
            icon="edit"
            label="Ficha completa e edição"
            :to="path + '/editar'"
          />
        </div>
        <h2>Combate</h2>
        <dl>
          <div v-for="(value, key) in combatStats(sheet)" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <h2>Atributos</h2>
        <p class="hint">Toque em um atributo para rolar com seu modificador.</p>
        <div class="attributes">
          <button
            v-for="(value, key) in sheet.attributes"
            :key="key"
            @click="roll = { title: 'Teste de ' + key, modifier: checkModifier(sheet, key) }"
          >
            {{ key }}
            <span
              ><q-icon name="mdi-dice-d20-outline" /> {{ dnd ? value + bonus(sheet, key) : value }}
              <small>({{ signed(checkModifier(sheet, key)) }})</small></span
            >
          </button>
        </div>
        <template v-if="sheet.inventory"
          ><h2>Inventário</h2>
          <p class="inventory">{{ sheet.inventory }}</p></template
        >
        <SheetRoll v-if="roll" v-bind="roll" @close="roll = null" />
      </template>
      <p v-else role="alert">Ficha não encontrada neste navegador.</p>
    </div></q-page
  >
</template>
<script setup>
import { ref } from 'vue'
import { combatStats } from '@/data/characters.js'
import { bonus, signed } from '@/data/dnd5e.js'
import { mobileSheets, checkModifier } from '@/data/mobileCharacters.js'
import { useFavorite } from '@/composables/useMobileCharacter.js'
import SheetRoll from '@/components/combat/SheetRoll.vue'
const props = defineProps({ id: String })
const sheet = mobileSheets().find((item) => item.id === props.id)
const path = '/m/fichas/' + encodeURIComponent(props.id)
const { favorite, toggle, error } = useFavorite()
const dnd = sheet?.system === 'D&D 5e'
const roll = ref(null)
</script>
<style scoped>
dl,
.attributes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}
dl div,
button {
  background: #301d43;
  border: 1px solid #634672;
  border-radius: 12px;
  text-align: center;
  padding: 12px 4px;
  color: #dccde7;
  font-size: 13px;
}
.attributes button {
  cursor: pointer;
  border-color: #997855;
}
dd,
.attributes span {
  display: block;
  margin: 4px 0 0;
  font:
    22px Georgia,
    serif;
  color: #ffdf9e;
}
.star {
  color: #edca83;
}
.inventory {
  white-space: pre-line;
}
</style>
