const editor = () => import('../pages/campanhas/FichaPersonagem.vue')

export const mobileRoutes = {
  path: '/m',
  meta: { mobile: true },
  component: () => import('../layouts/MobileLayout.vue'),
  children: [
    { path: '', component: () => import('../pages/mobile/HomeMobile.vue') },
    { path: 'fichas', component: () => import('../pages/mobile/fichas/MinhasFichas.vue') },
    { path: 'fichas/novo', component: editor },
    {
      path: 'fichas/:id',
      props: true,
      component: () => import('../pages/mobile/fichas/FichaMobile.vue'),
    },
    { path: 'fichas/:id/editar', props: true, component: editor },
    {
      path: 'fichas/:id/combate',
      props: true,
      component: () => import('../pages/campanhas/CombatePersonagem.vue'),
    },
    { path: 'ferramentas', component: () => import('../pages/mobile/FerramentasMobile.vue') },
    {
      path: 'ferramentas/temporizador',
      component: () => import('../pages/ferramentas/Temporizador.vue'),
    },
    {
      path: 'ferramentas/rolador',
      component: () => import('../pages/ferramentas/RoladorDados.vue'),
    },
    {
      path: 'ferramentas/iniciativa',
      component: () => import('../pages/ferramentas/ControleIniciativa.vue'),
    },
    { path: 'votacoes', component: () => import('../pages/mobile/votacoes/VotacoesMobile.vue') },
    {
      path: 'votacoes/:source/:id',
      props: true,
      component: () => import('../pages/mobile/votacoes/VotoMobile.vue'),
    },
    { path: 'config', component: () => import('../pages/config/config.vue') },
  ],
}

// Inclui os links de retorno das telas compartilhadas com o desktop.
export function mobileDestination(path) {
  const target = path.replace(/\/$/, '')
  if (target === '/campanhas') return '/m/fichas'
  if (/^\/campanhas\/personagens\/[^/]+(?:\/combate)?$/.test(target))
    return target.replace('/campanhas/personagens/', '/m/fichas/')
  if (
    /^\/(config|ferramentas(\/(rolador|iniciativa|temporizador))?|votacoes(\/(local|exemplo)\/[^/]+)?)$/.test(
      target,
    )
  )
    return '/m' + target
  if (target.startsWith('/ferramentas/')) return '/m/ferramentas'
  return '/m'
}
