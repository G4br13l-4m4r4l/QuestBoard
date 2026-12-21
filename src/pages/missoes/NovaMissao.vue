<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="flag" size="30px" /></div>
        <div>
          <div class="eyebrow">Jornada do grupo</div>
          <h1>Nova missão</h1>
          <p>Prepare um objetivo para a próxima aventura.</p>
        </div>
      </div>
      <q-card flat bordered class="mission-card creation-card">
        <q-form @submit.prevent="createMission">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-flag-outline" />Detalhes da missão</h2>
            <p class="description">Defina o objetivo e sua recompensa.</p>
            <q-input
              v-model.trim="title"
              dark
              outlined
              label="Título da missão"
              maxlength="100"
              :rules="[(value) => !!value || 'Informe o título da missão.']"
              ><template #prepend><q-icon name="mdi-feather" /></template
            ></q-input>
            <q-input
              v-model.trim="description"
              dark
              outlined
              type="textarea"
              label="Descrição"
              maxlength="500"
              :rules="[(value) => !!value || 'Informe a descrição da missão.']"
              ><template #prepend><q-icon name="mdi-text-box-outline" /></template
            ></q-input>
            <div class="q-mb-lg">
              <div class="q-mb-sm quest-eyebrow">Tipo de missão</div>
              <q-option-group
                v-model="type"
                dark
                inline
                color="secondary"
                :options="[
                  { label: 'Principal', value: 'principal' },
                  { label: 'Secundária', value: 'secundaria' },
                ]"
              />
            </div>
            <div class="reward-toggle">
              <div>
                <strong>Recompensa</strong>
                <div class="description">Adicionar uma recompensa para esta missão.</div>
              </div>
              <q-toggle v-model="hasReward" color="secondary" aria-label="Adicionar recompensa" />
            </div>
            <q-input
              v-if="hasReward"
              v-model.trim="reward"
              dark
              outlined
              label="Recompensa"
              maxlength="200"
              :rules="[(value) => !!value || 'Informe a recompensa.']"
              ><template #prepend><q-icon name="mdi-treasure-chest" /></template
            ></q-input>
            <p v-if="error" role="alert" class="text-negative">{{ error }}</p>
          </q-card-section>
          <q-card-actions align="right" class="actions"
            ><q-btn flat no-caps label="Cancelar" to="/missoes" /><q-btn
              unelevated
              no-caps
              color="quest-gold"
              icon="check_circle_outline"
              label="Criar missão"
              type="submit"
          /></q-card-actions>
        </q-form>
      </q-card>
    </div>
  </q-page>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { saveMission } from '@/data/missions.js'
const router = useRouter()
const title = ref('')
const description = ref('')
const type = ref('principal')
const hasReward = ref(false)
const reward = ref('')
const error = ref('')
function createMission() {
  try {
    saveMission({
      id: crypto.randomUUID(),
      title: title.value,
      description: description.value,
      type: type.value,
      reward: hasReward.value ? reward.value : '',
      status: 'andamento',
    })
    router.push('/missoes')
  } catch {
    error.value = 'Não foi possível salvar a missão neste navegador.'
  }
}
</script>
<style scoped lang="scss" src="./missoes.scss"></style>
