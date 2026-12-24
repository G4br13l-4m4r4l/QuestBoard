<template>
  <q-card class="quest-dialog text-dialog">
    <q-form @submit.prevent="apply">
      <q-card-section>
        <h2>
          {{ item ? 'Editar' : 'Inserir' }} {{ draft.type === 'note' ? 'anotação' : 'texto' }}
        </h2>
        <q-input
          dark
          outlined
          autofocus
          v-model="draft.text"
          type="textarea"
          rows="4"
          counter
          maxlength="400"
          :label="draft.type === 'note' ? 'Anotação' : 'Texto'"
          :rules="[(v) => !!v.trim() || 'Digite o conteúdo.']"
        />
        <p class="q-mb-sm">Cor da escrita</p>
        <div class="row q-gutter-sm">
          <q-btn
            v-for="(style, index) in textStyles"
            :key="style.label"
            no-caps
            flat
            :style="{ background: style.outline, color: style.color }"
            :label="style.label"
            :aria-pressed="draft.style === index"
            @click="draft.style = index"
          />
        </div>
        <p v-if="draft.type === 'note'" class="q-mt-md q-mb-none">
          No menu Exportar, você pode ocultar as anotações e manter os textos.
        </p>
        <p role="alert" class="text-negative" v-if="error">{{ error }}</p>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat no-caps label="Cancelar" v-close-popup />
        <q-btn
          unelevated
          color="quest-gold"
          no-caps
          type="submit"
          :label="item ? 'Aplicar' : 'Inserir'"
        />
      </q-card-actions>
    </q-form>
  </q-card>
</template>
<script setup>
import { reactive, ref } from 'vue'
import { makeText, textStyles } from './mapText.js'
const props = defineProps({ item: Object, type: String, map: Object, center: Function })
const emit = defineEmits(['apply'])
const error = ref('')
const draft = reactive({
  text: props.item?.text ?? '',
  type: props.type,
  style: props.item?.style ?? (props.type === 'note' ? 1 : 0),
})
function apply() {
  try {
    emit('apply', makeText({ ...draft }, props.item, props.item ?? props.center(), props.map))
  } catch (e) {
    error.value = e instanceof RangeError ? e.message : 'Não foi possível desenhar o texto.'
  }
}
</script>
<style scoped>
.text-dialog {
  width: 490px;
  max-width: 94vw;
  color: #f8f4fb;
}
[aria-pressed='true'] {
  outline: 2px solid #edca83;
  outline-offset: 2px;
}
</style>
