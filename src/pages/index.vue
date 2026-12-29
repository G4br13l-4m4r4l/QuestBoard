<template>
  <q-layout view="lHh Lpr lFf" class="app-shell">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-btn
          flat
          round
          class="menu-toggle"
          aria-controls="main-menu"
          :aria-expanded="menuExpanded"
          :aria-label="menuExpanded ? 'Recolher menu' : 'Abrir menu'"
          @click="toggleLeftDrawer"
        >
          <span class="menu-icon" aria-hidden="true"><span /></span>
        </q-btn>
        <q-toolbar-title>
          <router-link to="/" class="toolbar-brand"><span>✦</span> QUESTBOARD</router-link>
        </q-toolbar-title>
        <TimerLink />
        <div>v0.1.2</div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :breakpoint="900"
      :mini="collapsed"
      :mini-width="74"
      no-mini-animation
      class="app-drawer"
      @on-layout="desktop = $event"
    >
      <div id="main-menu" class="drawer-content" :class="{ compact }">
        <div class="drawer-top">
          <q-btn
            flat
            round
            icon="arrow_back"
            class="drawer-close"
            aria-label="Fechar menu"
            @click="leftDrawerOpen = false"
          />
          <router-link to="/" class="drawer-brand" aria-label="QuestBoard">
            <span>✦</span><template v-if="!compact"> QUESTBOARD</template>
          </router-link>
          <p v-if="!compact">Seu mundo de aventuras</p>
        </div>

        <div v-if="!compact" class="drawer-profile">
          <q-avatar><img alt="Foto do perfil" :src="avatarUrl" /></q-avatar>
          <div class="profile-copy">
            <div class="profile-name">
              <strong>{{ displayName }}</strong>
              <q-badge class="dm-badge" label="DM" />
            </div>
            <small>{{ userEmail }}</small>
          </div>
        </div>

        <p v-if="!compact" class="drawer-label">EXPLORAR</p>
        <nav aria-label="Explorar">
          <q-list class="nav-list">
            <EssentialLink
              v-for="link in linksList"
              :key="link.label"
              v-bind="link"
              :compact="compact"
            />
          </q-list>
        </nav>

        <div class="drawer-bottom">
          <q-btn
            flat
            no-caps
            icon="logout"
            aria-label="Sair da aventura"
            :label="compact ? undefined : 'Sair da aventura'"
            @click="logoutUser"
          >
            <q-tooltip v-if="compact" anchor="center right" self="center left" class="menu-tip">
              Sair da aventura
            </q-tooltip>
          </q-btn>
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <HomePage v-if="route.path === '/'" />
      <router-view v-else />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EssentialLink from '@/components/EssentialLink.vue'
import HomePage from '@/pages/index/index.vue'
import TimerLink from '@/components/TimerLink.vue'
import { provideTimer } from '@/composables/useTimer.js'
import { avatarUrl, refreshAvatar } from '@/composables/profileAvatar.js'

const router = useRouter()
provideTimer()
const route = useRoute()
onMounted(refreshAvatar)

const linksList = [
  { label: 'Visão geral', caption: 'Sua jornada', icon: 'dashboard', link: '/' },
  { label: 'Sessões', caption: 'Agenda e registros', icon: 'event', link: '/sessoes' },
  { label: 'Campanhas', caption: 'Heróis e histórias', icon: 'groups', link: '/campanhas' },
  { label: 'Biblioteca', caption: 'Conhecimento do mundo', icon: 'menu_book', link: '/biblioteca' },
  { label: 'Missões', caption: 'Objetivos e recompensas', icon: 'flag', link: '/missoes' },
  { label: 'Votações', caption: 'Decisões do grupo', icon: 'how_to_vote', link: '/votacoes' },
  { label: 'Ferramentas', caption: 'Recursos para a mesa', icon: 'casino', link: '/ferramentas' },
  { label: 'Configurações', caption: 'Perfil e preferências', icon: 'settings', link: '/config' },
]

const leftDrawerOpen = ref(false)
const desktop = ref(false)
const collapsed = ref(false)
const compact = computed(() => desktop.value && collapsed.value)
const menuExpanded = computed(() => leftDrawerOpen.value && !compact.value)
const displayName = computed(() => {
  route.path
  return localStorage.getItem('displayName') || 'Aventureiro'
})
const userEmail = computed(() => {
  route.path
  return localStorage.getItem('email') || 'Sua conta'
})

function toggleLeftDrawer() {
  if (desktop.value) collapsed.value = !collapsed.value
  else leftDrawerOpen.value = !leftDrawerOpen.value
}

async function logoutUser() {
  const failure = await router.push('/login')
  if (failure || route.path !== '/login') return

  localStorage.removeItem('email')
  localStorage.removeItem('login')
}
</script>

<style lang="scss" scoped>
.app-shell {
  background: #190b28;
  color: #f8f4fb;
}
.app-header {
  background: #211030;
  border-bottom: 1px solid rgba(219, 184, 111, 0.23);
  box-shadow: none;
}
.app-toolbar {
  min-height: 68px;
  padding: 0 28px;
  gap: 14px;
}
.menu-toggle,
.drawer-close {
  color: #dbb86f;
}
.menu-icon {
  display: grid;
  gap: 4px;

  &::before,
  &::after,
  span {
    content: '';
    width: 20px;
    height: 2px;
    border-radius: 2px;
    background: currentColor;
    transform-origin: left center;

    @media (prefers-reduced-motion: no-preference) {
      transition: transform 240ms var(--quest-ease);
    }
  }
}
.menu-toggle[aria-expanded='true'] .menu-icon {
  &::before {
    transform: translate(1px, 6px) rotate(-45deg) scaleX(0.55);
  }
  &::after {
    transform: translate(1px, -6px) rotate(45deg) scaleX(0.55);
  }
}
.drawer-close {
  display: none;
}
:global(.app-shell .q-drawer--mobile .drawer-close) {
  display: inline-flex;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
}
.toolbar-brand,
.drawer-brand {
  color: #f8f4fb;
  text-decoration: none;
  font-family: Georgia, 'Times New Roman', serif;
  font-weight: 700;
}
.toolbar-brand span,
.drawer-brand span {
  color: #dbb86f;
}
.toolbar-brand {
  font-size: 20px;
  letter-spacing: 0.06em;
}
.drawer-profile :deep(.q-avatar) {
  background: linear-gradient(#342248, #8965ae);
  border: 1px solid #e8c585;
  box-shadow:
    0 0 0 2px #211433,
    0 0 0 3px #aa825b;
  font-size: var(--drawer-avatar-size);
}
.drawer-content {
  overflow-x: clip;
  white-space: nowrap;
  display: flex;
  flex-direction: column;
  min-height: 100%;
}
.drawer-top {
  position: relative;
  padding: 30px 24px 24px;
  border-bottom: 1px solid rgba(219, 184, 111, 0.13);
}
.drawer-brand {
  font-size: 19px;
  letter-spacing: 0.06em;
}
.drawer-brand span {
  margin-right: 6px;
}
.drawer-top p {
  margin: 7px 0 0 23px;
  color: #b9a9c4;
  font-size: 12px;
}
.drawer-profile {
  --drawer-avatar-size: 46px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 16px 26px;
  padding: 13px;
  background: #30203f;
  border: 1px solid #534066;
  border-radius: 12px;
}
.profile-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.profile-copy strong {
  font-size: 13px;
}
.profile-name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.profile-name strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dm-badge {
  color: #190b28;
  background: #dbb86f;
  font-weight: 700;
}
.profile-copy small {
  overflow: hidden;
  color: #b9a9c4;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.drawer-label {
  margin: 0 24px 10px;
  color: #dbb86f;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.22em;
}
.nav-list {
  padding: 0 12px 18px;
}
.drawer-bottom {
  margin-top: auto;
  padding: 14px 20px;
  border-top: 1px solid rgba(219, 184, 111, 0.13);
}
.drawer-bottom :deep(.q-btn) {
  width: 100%;
  justify-content: flex-start;
  color: #cbbbd5;
}
@media (max-height: 820px) {
  .drawer-top {
    padding-block: 14px;
  }
  .drawer-top p {
    margin-top: 3px;
  }
  .drawer-profile {
    --drawer-avatar-size: 36px;
    margin-block: 10px 12px;
    padding: 6px 10px;
  }
  .drawer-label {
    margin-bottom: 6px;
  }
  .nav-list {
    padding-bottom: 8px;
  }
  .nav-list :deep(.nav-link) {
    min-height: 48px;
    margin-block: 2px;
    padding-block: 4px;
  }
  .drawer-bottom {
    padding-block: 5px;
  }
}
@media (max-height: 640px) {
  .drawer-top p,
  .nav-list :deep(.q-item__label--caption) {
    display: none;
  }
  .nav-list :deep(.nav-link) {
    min-height: 44px;
    margin-block: 0;
  }
}
@media (max-height: 560px) {
  .nav-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3px;
  }
  .nav-list :deep(.nav-link) {
    padding-inline: 6px;
  }
  .nav-list :deep(.q-item__section--avatar) {
    min-width: 24px;
    padding-right: 4px;
  }
  .nav-list :deep(.q-icon) {
    font-size: 18px;
  }
}
@media (max-height: 400px) {
  .drawer-top {
    padding-block: 6px;
  }
  .drawer-label {
    display: none;
  }
  .drawer-profile {
    margin-block: 4px;
  }
}
@media (max-height: 350px) {
  .drawer-profile {
    display: none;
  }
}
@media (max-height: 290px) {
  .drawer-top {
    display: none;
  }
}
@media (max-width: 700px) {
  .app-toolbar {
    padding: 0 14px;
  }
}
.compact {
  .drawer-top {
    padding: 14px 0;
    text-align: center;
  }
  .drawer-brand span {
    margin: 0;
    font-size: 26px;
  }
  .nav-list {
    display: block;
    padding: 10px;
  }
  .drawer-bottom {
    padding-inline: 10px;
  }
  .drawer-bottom :deep(.q-btn) {
    justify-content: center;
    color: #dbb86f;
  }
}
:global(.q-tooltip.menu-tip) {
  padding: 7px 12px;
  background: #38214c;
  color: #f8f4fb;
  border: 1px solid rgba(219, 184, 111, 0.4);
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
}
</style>
