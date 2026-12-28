<template>
  <router-link class="quest-link" :to="to">
    <q-avatar v-if="image" size="46px"><img :src="image" alt="" /></q-avatar>
    <q-icon v-else :name="icon" size="26px" />
    <div>
      <strong>{{ title }}</strong
      ><small>{{ subtitle }}</small>
    </div>
    <q-icon name="chevron_right" size="20px" />
  </router-link>
</template>
<script setup>
defineProps({ to: String, title: String, subtitle: String, icon: String, image: String })
</script>
<style scoped>
.quest-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  margin-bottom: 12px;
  border-radius: 15px;
  background: linear-gradient(115deg, #392151, #231532);
  border: 1px solid #634672;
  color: #edca83;
  text-decoration: none;
}
.quest-link:active {
  border-color: #edca83;
}
.quest-link > div:not(.q-avatar) {
  flex: 1;
  min-width: 0;
}
strong {
  font:
    normal 19px Georgia,
    serif;
  color: #fff1d6;
}
small {
  display: block;
  color: #cbbad8;
  font-size: 13px;
  margin-top: 4px;
}
</style>
