<template>
  <div class="tools">
    <router-link to="/m/ferramentas/rolador"
      ><q-icon name="mdi-dice-d20-outline" />Rolador de dados</router-link
    >
    <router-link to="/m/ferramentas/iniciativa"
      ><q-icon name="mdi-sword-cross" />Iniciativa</router-link
    >
  </div>
</template>
<style scoped>
.tools {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
a {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 9px;
  background: radial-gradient(ellipse at top, #513060, #261537);
  border: 1px solid #634672;
  border-radius: 15px;
  text-decoration: none;
  color: #fff1d6;
  padding: 18px 6px;
  font:
    17px Georgia,
    serif;
}
.q-icon {
  font-size: 32px;
  color: #edca83;
}
</style>
