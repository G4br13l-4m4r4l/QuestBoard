import { defineRouter } from '#q-app'
import routes from './routes.js'
import { Platform } from 'quasar'
import { mobileDestination } from './mobileRoutes.js'

import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter((/* { store, ssrContext } */) => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })
  Router.beforeEach(async (to, from) => {
    const login = localStorage.getItem('login')

    if (to.path === '/login') return true

    if (login == null || login == '' || login == 'false') {
      return '/login'
    }
    if (!to.meta.mobile && (Platform.is.mobile || from.meta.mobile)) {
      return mobileDestination(to.path)
    }
    return true
  })
  // enable HMR for it

  return Router
})
