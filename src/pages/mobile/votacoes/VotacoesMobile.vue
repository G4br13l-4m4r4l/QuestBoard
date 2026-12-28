<template>
  <q-page class="quest-page"
    ><div class="mobile-content">
      <div class="quest-eyebrow">✦ Decisões do grupo</div>
      <h1>Votações</h1>
      <p class="hint">As respostas ficam salvas apenas neste navegador.</p>
      <QuestLink
        v-for="poll in polls"
        :key="poll.source + poll.id"
        :to="'/m/votacoes/' + poll.source + '/' + encodeURIComponent(poll.id)"
        :title="poll.title"
        :subtitle="status(poll)"
        :icon="poll.icon || 'how_to_vote'"
      /></div
  ></q-page>
</template>
<script setup>
import QuestLink from '@/components/mobile/QuestLink.vue'
import { answerKey, closed, loadPolls } from './polls.js'
const polls = loadPolls()
function status(poll) {
  const prefix = poll.source === 'exemplo' ? 'Exemplo · ' : ''
  if (closed(poll)) return 'Encerrada'
  return prefix + (localStorage.getItem(answerKey(poll)) ? 'Respondida' : 'Aberta')
}
</script>
