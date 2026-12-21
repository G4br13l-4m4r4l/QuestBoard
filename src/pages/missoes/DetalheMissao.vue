<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="flag" size="30px" /></div>
        <div>
          <div class="eyebrow">Jornada do grupo</div>
          <h1>{{ mission ? mission.title : 'Missão não encontrada' }}</h1>
          <p>
            {{
              mission
                ? 'Confira os detalhes desta missão.'
                : 'Esta missão não está disponível neste navegador.'
            }}
          </p>
        </div>
      </div>
      <div v-if="mission" class="mission-layout">
        <q-card flat bordered class="mission-card">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-flag-outline" />Sobre esta missão</h2>
            <p class="description mission-description">{{ mission.description }}</p>
            <p>
              <strong>Tipo:</strong> {{ mission.type === 'principal' ? 'Principal' : 'Secundária' }}
            </p>
            <p>
              <strong>Status:</strong>
              {{ mission.status === 'concluida' ? 'Concluída' : 'Em andamento' }}
            </p>
            <p v-if="mission.reward"><strong>Recompensa:</strong> {{ mission.reward }}</p>
            <p v-if="error" role="alert" class="text-negative">{{ error }}</p>
          </q-card-section>
          <q-card-actions align="right" class="actions">
            <q-btn flat no-caps label="Voltar" to="/missoes" />
            <q-btn
              v-if="mission.status !== 'concluida'"
              unelevated
              no-caps
              color="quest-gold"
              label="Marcar como concluída"
              @click="completeMission"
            />
          </q-card-actions>
        </q-card>
        <div class="mission-image-container">
          <img :src="journeyImage" alt="" class="mission-image" />
        </div>
      </div>
      <q-btn v-else flat no-caps label="Voltar para missões" to="/missoes" />
    </div>
  </q-page>
</template>
<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { loadMissions, updateMissionStatus } from '@/data/missions.js'
import journeyImage from '@/assets/group_jorney.jpg'
const route = useRoute()
const mission = ref(
  loadMissions().find((item) => item.source === route.params.source && item.id === route.params.id),
)
const error = ref('')
function completeMission() {
  try {
    updateMissionStatus(mission.value, 'concluida')
    mission.value.status = 'concluida'
    error.value = ''
  } catch {
    error.value = 'Não foi possível atualizar o status neste navegador.'
  }
}
</script>
<style scoped lang="scss" src="./missoes.scss"></style>
