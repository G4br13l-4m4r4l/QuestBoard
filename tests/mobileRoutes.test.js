import test from 'node:test'
import assert from 'node:assert/strict'
import { mobileDestination, mobileRoutes } from '../src/router/mobileRoutes.js'
import { createRouter, createMemoryHistory } from 'vue-router'
const router = createRouter({ history: createMemoryHistory(), routes: [mobileRoutes] })
test('mobile mantém os links disponíveis e limita os demais', () => {
  for (const [path, expected] of Object.entries({
    '/': '/m',
    '/campanhas': '/m/fichas',
    '/campanhas/personagens/abc': '/m/fichas/abc',
    '/campanhas/personagens/abc/combate': '/m/fichas/abc/combate',
    '/campanhas/personagens/novo': '/m/fichas/novo',
    '/ferramentas/mapas': '/m/ferramentas',
    '/ferramentas/rolador': '/m/ferramentas/rolador',
    '/ferramentas/iniciativa': '/m/ferramentas/iniciativa',
    '/ferramentas/temporizador': '/m/ferramentas/temporizador',
    '/votacoes/local/123': '/m/votacoes/local/123',
    '/votacoes/nova': '/m',
    '/config': '/m/config',
    '/sessoes': '/m',
    '/missoes': '/m',
  })) {
    assert.equal(mobileDestination(path), expected)
    assert.equal(router.resolve(expected).meta.mobile, true)
  }
})
