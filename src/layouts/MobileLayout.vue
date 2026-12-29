<template>
  <q-layout view="hHh lpR fFf" class="mobile-shell">
    <q-header
      ><q-toolbar>
        <router-link class="brand" to="/m">✦ QUESTBOARD</router-link><q-space />
        <TimerLink />
        <q-btn flat round to="/m/config" aria-label="Meu perfil"
          ><q-avatar size="32px"><img :src="avatarUrl" alt="" /></q-avatar
        ></q-btn>
        <q-btn flat round icon="logout" aria-label="Sair" @click="logout" /> </q-toolbar
    ></q-header>
    <q-page-container><router-view :key="$route.path" /></q-page-container>
    <q-footer>
      <nav
        aria-label="Menu principal"
        :style="{ '--tab-count': tabs.length, '--active-tab': activeTab }"
      >
        <router-link
          v-for="([path, icon, label], index) in tabs"
          :key="path"
          :to="path"
          :class="{ selected: index === activeTab }"
        >
          <q-icon :name="icon" size="23px" />{{ label }}
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>
<script setup>
import { computed } from 'vue'
import TimerLink from '@/components/TimerLink.vue'
import { provideTimer } from '@/composables/useTimer.js'
import { useRoute, useRouter } from 'vue-router'
import { avatarUrl, refreshAvatar } from '@/composables/profileAvatar.js'
provideTimer()
refreshAvatar()
const router = useRouter()
const route = useRoute()
const tabs = [
  ['/m', 'home', 'Início'],
  ['/m/fichas', 'mdi-card-account-details-outline', 'Fichas'],
  ['/m/ferramentas', 'mdi-dice-d20-outline', 'Ferramentas'],
  ['/m/votacoes', 'how_to_vote', 'Votações'],
  ['/m/config', 'settings', 'Ajustes'],
]
const activeTab = computed(() => {
  const section = route.path.split('/')[2]
  return section ? tabs.findIndex(([path]) => path === '/m/' + section) : 0
})

function logout() {
  localStorage.removeItem('email')
  localStorage.removeItem('login')
  router.replace('/login')
}
</script>
<style lang="scss">
.mobile-shell {
  background: #190b28;
  color: #f8f4fb;
  .q-header,
  .q-footer {
    background: linear-gradient(115deg, #311b45, #20102f);
    color: #edca83;
  }
  .q-header {
    padding-top: env(safe-area-inset-top);
    border-bottom: 1px solid #61436a;
  }
  .brand {
    font:
      bold 17px Georgia,
      serif;
    letter-spacing: 0.09em;
    color: #ffdf9e;
    text-decoration: none;
    margin-left: 6px;
  }
  @media (max-width: 380px) {
    .q-toolbar:has(.timer-link) .brand {
      font-size: 13px;
      letter-spacing: 0.03em;
      margin-left: 0;
    }
  }
  .q-footer {
    padding-bottom: env(safe-area-inset-bottom);
    border-top: 1px solid #61436a;
  }
  .q-footer nav {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--tab-count), minmax(0, 1fr));
    max-width: 640px;
    margin: auto;
    &::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: calc(100% / var(--tab-count));
      transform: translateX(calc(100% * var(--active-tab)));
      border-top: 2px solid #edca83;
      background: linear-gradient(#edca831a, transparent);
      pointer-events: none;
    }
    a {
      position: relative;
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 4px;
      text-decoration: none;
      color: #cbbad8;
      font-size: clamp(10px, 2.9vw, 12px);
      min-height: 64px;
      padding-top: 2px;
    }
    .selected {
      color: #ffdf9e;
    }
    @media (prefers-reduced-motion: no-preference) {
      &::before {
        transition: transform 280ms var(--quest-ease);
      }
      a {
        transition: color 180ms ease-out;
      }
    }
  }
  .mobile-content {
    max-width: 680px;
    margin: auto;
    padding: 24px 16px;
    overflow-wrap: anywhere;
    h1,
    h2 {
      font:
        normal 29px/1.18 Georgia,
        serif;
      color: #fff1d6;
      margin: 6px 0 20px;
    }
    h2 {
      font-size: 21px;
      margin: 26px 0 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    h2::after {
      content: '';
      height: 1px;
      background: linear-gradient(90deg, #825f68, transparent);
      flex: 1;
    }
    .hint {
      color: #cbbad8;
    }
    .q-card {
      padding: 18px;
    }
    .q-btn {
      min-height: 44px;
    }
  }
}
</style>
