<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="auto_stories" size="30px" /></div>
        <div>
          <div class="eyebrow">Seu grupo</div>
          <h1>Nova campanha</h1>
          <p>Apresente a aventura e prepare a história do grupo.</p>
        </div>
      </div>
      <q-card flat bordered class="form-card">
        <q-form @submit.prevent="createCampaign">
          <q-card-section class="q-pa-lg q-gutter-y-md">
            <h2><q-icon class="crest" name="mdi-book-open-outline" />Detalhes da campanha</h2>
            <q-input
              v-model.trim="campaign.title"
              dark
              outlined
              hide-bottom-space
              label="Título"
              maxlength="100"
              :rules="[(value) => !!value || 'Informe o título da campanha.']"
            >
              <template #prepend><q-icon name="mdi-feather" /></template>
            </q-input>
            <q-input
              v-model.trim="campaign.description"
              dark
              outlined
              hide-bottom-space
              label="Descrição"
              type="textarea"
              rows="3"
              maxlength="500"
              :rules="[(value) => !!value || 'Informe a descrição da campanha.']"
            />
            <div>
              <div class="row q-col-gutter-md">
                <q-select
                  v-model="campaign.style"
                  class="col-12 col-sm-6"
                  dark
                  outlined
                  hide-bottom-space
                  label="Estilo"
                  :options="styles"
                  :rules="[(value) => !!value || 'Selecione o estilo.']"
                />
                <q-input
                  v-model.number="campaign.participants"
                  class="col-12 col-sm-6"
                  dark
                  outlined
                  hide-bottom-space
                  label="Quantidade de participantes"
                  type="number"
                  min="1"
                  step="1"
                  :rules="[
                    (value) =>
                      (Number.isSafeInteger(value) && value > 0) ||
                      'Informe um número inteiro positivo.',
                  ]"
                >
                  <template #prepend><q-icon name="groups" /></template>
                </q-input>
              </div>
            </div>
          </q-card-section>
          <q-card-section class="q-pa-lg q-pt-none q-gutter-y-md">
            <h2><q-icon class="crest" name="mdi-script-text-outline" />História</h2>
            <p class="text-grey-7">Os campos desta seção são opcionais.</p>
            <q-input
              v-model="campaign.context"
              dark
              outlined
              type="textarea"
              rows="4"
              label="Contexto"
            />
            <q-input v-model.trim="campaign.villain" dark outlined label="Vilão" />
            <q-input v-model="campaign.plot" dark outlined type="textarea" rows="3" label="Plot" />
            <q-input
              v-model="campaign.notes"
              dark
              outlined
              type="textarea"
              rows="4"
              label="Anotações extras"
            />
            <p v-if="error" role="alert" class="text-negative">{{ error }}</p>
          </q-card-section>
          <q-card-actions align="right" class="q-px-lg q-pb-lg">
            <q-btn flat no-caps label="Cancelar" to="/campanhas" />
            <q-btn
              unelevated
              no-caps
              color="quest-gold"
              icon="check_circle_outline"
              label="Criar campanha"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { saveCampaign } from '@/data/campaigns.js'

const router = useRouter()
const styles = [
  'Alta fantasia',
  'Dark fantasy',
  'Baixa fantasia',
  'Fantasia urbana',
  'Espada e feitiçaria',
  'Ficção científica',
  'Terror',
  'Mistério',
  'Outro',
]
const campaign = reactive({
  title: '',
  description: '',
  style: null,
  participants: null,
  context: '',
  villain: '',
  plot: '',
  notes: '',
})
const error = ref('')

function createCampaign() {
  try {
    saveCampaign(campaign)
    router.push('/campanhas')
  } catch {
    error.value = 'Não foi possível salvar a campanha neste navegador.'
  }
}
</script>
