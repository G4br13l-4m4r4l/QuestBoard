<template>
  <main class="login-page">
    <section class="login-art" aria-label="Mascote do QuestBoard">
      <div class="art-frame">
        <p class="art-kicker">SUA PRÓXIMA AVENTURA COMEÇA AQUI <span>✦</span></p>
        <div class="hero-orbit">
          <span class="orbit-ring" aria-hidden="true">
            <span class="orbit-light"></span>
          </span>
          <img :src="logo" class="hero-image" alt="Mago em forma de dado com espada e cajado" />
        </div>
        <p class="art-caption">✦ &nbsp; Reúna sua party. Escreva sua história. &nbsp; ✦</p>
      </div>
    </section>

    <section class="login-panel">
      <div class="login-content">
        <q-icon class="crest" name="mdi-dice-d20-outline" aria-hidden="true" />
        <div class="brand-mark" aria-hidden="true">✦ <span>QuestBoard</span> ✦</div>
        <p class="section-label">PORTAL DO AVENTUREIRO</p>
        <h1>Bem-vindo de volta</h1>
        <p class="intro">Sua próxima jornada está à sua espera.</p>

        <form class="login-form" @submit.prevent="login">
          <label for="login-email">E-mail</label>
          <q-input
            for="login-email"
            v-model="email"
            dark
            class="login-input"
            outlined
            type="email"
            placeholder="seu@email.com"
            autocomplete="email"
            hide-bottom-space
            :rules="[(val) => !!val || 'Informe seu e-mail']"
          >
            <template #prepend><q-icon name="mdi-email-outline" /></template>
          </q-input>

          <label for="login-password">Senha</label>
          <q-input
            for="login-password"
            v-model="password"
            dark
            class="login-input"
            outlined
            :type="isPwd ? 'password' : 'text'"
            placeholder="Sua senha"
            autocomplete="current-password"
          >
            <template #prepend><q-icon name="mdi-lock-outline" /></template>
            <template #append>
              <q-btn
                type="button"
                flat
                round
                dense
                :icon="isPwd ? 'visibility_off' : 'visibility'"
                class="password-toggle"
                :aria-label="isPwd ? 'Mostrar senha' : 'Ocultar senha'"
                @click="isPwd = !isPwd"
              />
            </template>
          </q-input>

          <q-btn
            type="submit"
            color="quest-gold"
            class="login-button"
            unelevated
            no-caps
            :loading="loading"
            :disable="!canLogin"
          >
            Entrar na aventura <span class="button-arrow" aria-hidden="true">→</span>
          </q-btn>
        </form>
        <div class="panel-footer" aria-hidden="true"><span></span> ✦ <span></span></div>
      </div>
    </section>
  </main>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import Logo from '../../assets/logo_quest_2.jpg'

export default defineComponent({
  name: 'LoginPage',
  setup() {
    const $q = useQuasar()
    const router = useRouter()
    const email = ref('')
    const password = ref('')
    const loading = ref(false)
    const isPwd = ref(true)
    const canLogin = computed(() => email.value.length > 0 && password.value.length > 0)

    const login = () => {
      if (!canLogin.value || loading.value) return
      try {
        loading.value = true
        localStorage.setItem('email', email.value)
        localStorage.setItem('login', 'true')
        router.push('/')
      } catch (ex) {
        console.error(ex)
        $q.notify({ type: 'warning', message: 'Algo deu errado!' })
      } finally {
        loading.value = false
      }
    }

    return { email, password, loading, logo: Logo, isPwd, canLogin, login }
  },
})
</script>

<style lang="scss" scoped>
.login-page {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(400px, 0.9fr);
  min-height: 100vh;
  min-height: 100dvh;
  color: #fff1d6;
  background: radial-gradient(ellipse at 25% 44%, #482360, transparent 55%), #190b28;
}
.login-art {
  display: grid;
  padding: clamp(20px, 3vw, 48px);
}
.art-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: clamp(24px, 5vh, 56px) 24px;
  border: 1px solid #dbb86f66;
  border-radius: 16px;
  background: radial-gradient(ellipse at center, #73359255, transparent 70%);
  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 42px;
    height: 42px;
    border: solid var(--gold);
  }
  &::before {
    top: 12px;
    left: 12px;
    border-width: 2px 0 0 2px;
    border-radius: 7px 0 0;
  }
  &::after {
    bottom: 12px;
    right: 12px;
    border-width: 0 2px 2px 0;
    border-radius: 0 0 7px;
  }
}
.art-kicker,
.section-label {
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.21em;
  text-align: center;
  margin: 0;
}
.art-kicker span {
  display: block;
  margin-top: 8px;
  font-size: 18px;
}
.art-caption {
  margin: 0;
  text-align: center;
  font:
    italic clamp(15px, 1.3vw, 19px) Georgia,
    serif;
}
.hero-orbit {
  position: relative;
  display: grid;
  place-items: center;
  width: min(92%, 56vh, 590px);
  aspect-ratio: 1;
}
// Animate the ring separately so the mascot can blend with the page throughout its entrance.
.orbit-ring {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid #edca8370;
  outline: 1px solid #edca8344;
  outline-offset: 8px;
  box-shadow:
    0 0 60px #ba85ec35,
    inset 0 0 60px #ba85ec26;
  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    background: var(--gold);
    box-shadow: 0 0 10px #edca8388;
  }
  &::before {
    left: -5px;
  }
  &::after {
    right: -5px;
  }
}
.hero-image {
  position: absolute;
  width: 112%;
  max-width: none;
  height: 98%;
  object-fit: contain;
  mix-blend-mode: lighten;
}
.login-panel {
  display: grid;
  grid-template-columns: minmax(0, 460px);
  place-content: center;
  padding: 60px clamp(24px, 4vw, 80px) 40px;
}
.login-content {
  position: relative;
  text-align: center;
  padding: 48px clamp(24px, 3vw, 42px) 26px;
  .crest {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    width: 54px;
    height: 54px;
    font-size: 30px;
    &::before {
      line-height: 1;
    }
  }
}
.brand-mark {
  color: var(--gold);
  font:
    16px Georgia,
    serif;
  span {
    margin: 0 8px;
    font-size: 25px;
    letter-spacing: 0.08em;
    font-weight: 700;
  }
}
.section-label {
  margin: 24px 0 8px;
  font-size: 10px;
}
h1 {
  margin: 0;
  font:
    normal clamp(30px, 2.7vw, 38px)/1.15 Georgia,
    serif;
}
.intro {
  color: #cbbad8;
  margin: 10px 0 0;
}
.login-form {
  margin-top: 28px;
  text-align: left;
  label {
    display: block;
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 600;
  }
}
.login-input {
  margin-bottom: 20px;
  :deep(.q-field__native) {
    font-size: 16px;
  }
  :deep(.q-field__native::placeholder) {
    color: #bba9cc;
    opacity: 1;
  }
}
.password-toggle:focus-visible {
  outline: 2px solid var(--gold);
  border-radius: 4px;
}
.login-button {
  width: 100%;
  min-height: 52px;
  margin-top: 6px;
  font-size: 15px;
}
.button-arrow {
  margin-left: 12px;
  font-size: 21px;
  font-weight: 400;
}
.panel-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 22px;
  color: var(--gold);
  span {
    width: 24%;
    height: 1px;
    background: linear-gradient(90deg, transparent, #ad845d);
  }
  span:last-child {
    transform: rotate(180deg);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .login-page {
    --entrance-ease: cubic-bezier(0.2, 0.75, 0.25, 1);
  }
  .orbit-ring {
    animation: summon 720ms var(--entrance-ease);
  }
  .orbit-light {
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    background: conic-gradient(transparent 30%, #ffe5a5 49%, transparent 50%);
    mask: radial-gradient(closest-side, transparent calc(100% - 3px), black calc(100% - 2px));
    opacity: 0;
    animation: orbit-flash 1.1s ease-in-out;
  }
  .hero-image {
    animation: arrive 680ms var(--entrance-ease) 100ms backwards;
  }
  .login-content {
    animation: arrive 520ms var(--entrance-ease);
  }
  .brand-mark,
  .art-caption {
    animation: gild 900ms ease-out 180ms;
  }
  .panel-footer {
    animation: unfold 600ms var(--entrance-ease) 220ms backwards;
  }
}
@keyframes summon {
  from {
    opacity: 0;
    transform: scale(0.78);
  }
  65% {
    opacity: 1;
    transform: scale(1.025);
  }
}
@keyframes orbit-flash {
  0% {
    transform: rotate(-135deg);
  }
  40%,
  65% {
    opacity: 1;
  }
  100% {
    transform: rotate(225deg);
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(clamp(5px, 6vh - 16px, 24px)) scale(0.97);
  }
}
@keyframes gild {
  35% {
    text-shadow: 0 0 16px #ffd58fb3;
  }
}
@keyframes unfold {
  from {
    opacity: 0;
    transform: scaleX(0.2);
  }
}
@media (max-width: 900px) {
  .login-page {
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    background: radial-gradient(ellipse at 50% 12%, #482360, transparent 60%), #190b28;
  }
  .login-art {
    padding: max(22px, env(safe-area-inset-top)) 0 0;
  }
  .art-frame {
    border: 0;
    padding: 0;
    background: none;
  }
  .art-frame::before,
  .art-frame::after,
  .art-kicker,
  .art-caption,
  .login-content .crest,
  .section-label,
  .intro {
    display: none;
  }
  .hero-orbit {
    width: clamp(116px, 22dvh, 210px);
  }
  .login-panel {
    padding: 28px max(16px, env(safe-area-inset-right)) max(22px, env(safe-area-inset-bottom))
      max(16px, env(safe-area-inset-left));
  }
  .login-content {
    padding: 26px clamp(18px, 5vw, 36px) 20px;
  }
  h1 {
    margin-top: 14px;
    font-size: clamp(25px, 7vw, 34px);
  }
  .login-form {
    margin-top: 22px;
  }
}
@media (max-height: 690px) {
  .login-input {
    margin-bottom: 14px;
  }
  .login-input :deep(.q-field__control),
  .login-input :deep(.q-field__marginal) {
    height: 48px;
  }
  .login-form {
    margin-top: 16px;
  }
  .panel-footer,
  .intro,
  .section-label {
    display: none;
  }
  .login-content {
    padding-block: 38px 20px;
  }
  .brand-mark span {
    font-size: 21px;
  }
  h1 {
    margin-top: 8px;
  }
  .login-panel {
    padding-block: 44px 18px;
  }
}
@media (max-width: 900px) and (max-height: 690px) {
  .login-panel {
    padding-block: 20px max(12px, env(safe-area-inset-bottom));
  }
  .login-content {
    padding-block: 18px;
  }
  .hero-orbit {
    width: 17dvh;
  }
}
@media (max-height: 520px) {
  .login-page {
    grid-template-columns: minmax(0, 1fr);
  }
  .login-art,
  .login-content .crest,
  .panel-footer {
    display: none;
  }
  .login-panel {
    padding-block: 6px;
  }
  .login-content {
    padding-block: 16px;
  }
  h1 {
    font-size: 24px;
  }
  .login-form {
    margin-top: 12px;
  }
  .login-form label {
    margin-bottom: 4px;
  }
  .login-input {
    margin-bottom: 10px;
  }
}
</style>
