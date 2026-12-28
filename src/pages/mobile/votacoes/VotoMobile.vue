<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <q-btn flat no-caps icon="arrow_back" label="Votações" to="/m/votacoes" class="q-mb-md" />
      <template v-if="poll">
        <h1>{{ poll.title }}</h1>
        <p>{{ poll.description }}</p>
        <p v-if="poll.endDate">Encerramento em {{ poll.endDate.split('-').reverse().join('/') }}</p>
        <q-card flat>
          <p v-if="closed(poll)">
            Votação encerrada. {{ answer ? 'Sua resposta: ' + answer : '' }}
          </p>
          <q-form v-else @submit="save">
            <q-input
              v-if="poll.responseType === 'free' || !poll.options?.length"
              v-model="answer"
              dark
              outlined
              label="Sua resposta"
              type="textarea"
              maxlength="500"
            />
            <q-radio
              v-for="option in poll.options"
              v-else
              :key="option"
              v-model="answer"
              class="full-width q-py-xs"
              :val="option"
              :label="option"
              dark
              color="secondary"
            />
            <p class="hint q-mt-md">A resposta fica neste navegador e não é enviada ao grupo.</p>
            <q-btn
              type="submit"
              unelevated
              no-caps
              color="quest-gold"
              label="Salvar resposta"
              :disable="!answer.trim()"
            />
            <p v-if="message" class="q-mt-md" role="status">{{ message }}</p>
          </q-form>
        </q-card>
      </template>
      <p v-else role="alert">Votação não encontrada neste navegador.</p>
    </div></q-page
  >
</template>
<script setup>
import { ref, watch } from 'vue'
import { answerKey, closed, loadPolls } from './polls.js'
const props = defineProps({ source: String, id: String })
const poll = loadPolls().find((item) => item.source === props.source && item.id === props.id)
const answer = ref(poll ? localStorage.getItem(answerKey(poll)) || '' : '')
const message = ref('')
watch(answer, () => (message.value = ''))
function save() {
  if (closed(poll)) {
    message.value = 'Votação encerrada.'
    return
  }
  if (!answer.value.trim()) return
  try {
    localStorage.setItem(answerKey(poll), answer.value.trim())
    message.value = 'Resposta salva neste navegador.'
  } catch {
    message.value = 'Não foi possível salvar a resposta.'
  }
}
</script>
