<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <q-btn flat no-caps icon="arrow_back" label="Minhas fichas" to="/m/fichas" class="q-mb-md" />
      <template v-if="sheet">
        <div class="quest-eyebrow">
          {{ sheet.system || 'Terravoid' }} · Nível {{ sheet.level || 1 }}
        </div>
        <h1>{{ sheet.name }}</h1>
        <p>{{ sheet.customSpecies || sheet.species }} · {{ sheet.role }} · {{ sheet.campaign }}</p>
        <q-btn
          unelevated
          no-caps
          color="quest-gold"
          icon="edit"
          label="Ficha completa e edição"
          :to="'/m/fichas/' + encodeURIComponent(id) + '/editar'"
        />
        <h2>Combate</h2>
        <dl>
          <div v-for="(value, key) in combatStats(sheet)" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <h2>Atributos</h2>
        <dl>
          <div v-for="(value, key) in sheet.attributes" :key="key">
            <dt>{{ key }}</dt>
            <dd>
              {{ dnd ? value + bonus(sheet, key) : value }}
              <small v-if="dnd">({{ signed(mod(sheet, key)) }})</small>
            </dd>
          </div>
        </dl>
        <template v-if="sheet.inventory"
          ><h2>Inventário</h2>
          <p>{{ sheet.inventory }}</p></template
        >
      </template>
      <p v-else role="alert">Ficha não encontrada neste navegador.</p>
    </div></q-page
  >
</template>
<script setup>
import { combatStats, loadCharacters } from '@/data/characters.js'
import { bonus, mod, signed } from '@/data/dnd5e.js'
const props = defineProps({ id: String })
const sheet = loadCharacters().find((item) => item.id === props.id)
const dnd = sheet?.system === 'D&D 5e'
</script>
<style scoped>
dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}
dl div {
  background: #301d43;
  border: 1px solid #634672;
  border-radius: 12px;
  text-align: center;
  padding: 12px 4px;
  color: #dccde7;
  font-size: 13px;
}
dd {
  margin: 4px 0 0;
  font:
    23px Georgia,
    serif;
  color: #ffdf9e;
}
</style>
