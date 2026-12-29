<template>
  <q-btn
    flat
    round
    class="favorite-star"
    :icon="active ? 'star' : 'star_border'"
    :aria-label="'Favorito: ' + name"
    :aria-pressed="active"
    @click="$emit('toggle')"
  >
    <q-tooltip>{{ active ? 'Remover dos favoritos' : 'Destacar na tela inicial' }}</q-tooltip>
  </q-btn>
</template>

<script setup>
defineProps({ name: String, active: Boolean })
defineEmits(['toggle'])
</script>

<style scoped>
.favorite-star {
  color: #edca83;
}
</style>
