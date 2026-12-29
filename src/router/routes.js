import { Platform } from 'quasar'
import { mobileRoutes } from './mobileRoutes.js'

const sectionPage = () => import('../pages/SectionPage.vue')

const routes = [
  mobileRoutes,
  { path: '/login', component: () => import('../pages/login/Login.vue') },
  {
    path: '/',
    component: () => import('../pages/index.vue'),
    children: [
      { path: 'sessoes', component: sectionPage, props: { section: 'sessoes' } },
      { path: 'sessoes/nova', component: () => import('../pages/sessoes/NovaSessao.vue') },
      { path: 'campanhas', component: sectionPage, props: { section: 'campanhas' } },
      { path: 'campanhas/nova', component: () => import('../pages/campanhas/NovaCampanha.vue') },
      {
        path: 'campanhas/personagens/novo',
        component: () => import('../pages/campanhas/FichaPersonagem.vue'),
      },
      {
        path: 'campanhas/personagens/:id',
        component: () => import('../pages/campanhas/DetalhePersonagem.vue'),
        props: true,
      },
      {
        path: 'campanhas/personagens/:id/combate',
        component: () => import('../pages/campanhas/CombatePersonagem.vue'),
        props: (route) => ({ id: route.params.id, desktop: true, key: route.params.id }),
      },
      {
        path: 'campanhas/personagens/:id/editar',
        component: () => import('../pages/campanhas/FichaPersonagem.vue'),
        props: (route) => ({ id: route.params.id, desktopEdit: true }),
      },
      { path: 'biblioteca', component: sectionPage, props: { section: 'biblioteca' } },
      {
        path: 'biblioteca/grimorios',
        component: () => import('../pages/biblioteca/Grimorios.vue'),
      },
      { path: 'missoes', component: sectionPage, props: { section: 'missoes' } },
      { path: 'missoes/nova', component: () => import('../pages/missoes/NovaMissao.vue') },
      {
        path: 'missoes/:source/:id',
        component: () => import('../pages/missoes/DetalheMissao.vue'),
      },
      { path: 'votacoes', component: sectionPage, props: { section: 'votacoes' } },
      { path: 'votacoes/nova', component: () => import('../pages/votacoes/NovaVotacao.vue') },
      {
        path: 'votacoes/:source/:id',
        component: () => import('../pages/votacoes/DetalheVotacao.vue'),
      },
      { path: 'ferramentas', component: sectionPage, props: { section: 'ferramentas' } },
      {
        path: 'ferramentas/temporizador',
        component: () => import('../pages/ferramentas/Temporizador.vue'),
      },
      {
        path: 'ferramentas/mapas',
        beforeEnter: () => (Platform.is.mobile ? '/ferramentas' : true),
        component: () => import('../pages/ferramentas/mapas/EditorMapa.vue'),
      },
      {
        path: 'ferramentas/rolador',
        component: () => import('../pages/ferramentas/RoladorDados.vue'),
      },
      {
        path: 'ferramentas/iniciativa',
        component: () => import('../pages/ferramentas/ControleIniciativa.vue'),
      },
      { path: 'config', component: () => import('../pages/config/config.vue') },
    ],
  },
  { path: '/:pathMatch(.*)*', component: () => import('../pages/[...path].vue') },
]

export default routes
