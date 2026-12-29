import test from 'node:test'
import assert from 'node:assert/strict'
import {
  durationMs,
  formatTime,
  timerState,
  elapsedAt,
  formatElapsed,
  stopwatchState,
} from '../src/composables/useTimer.js'

test('cronômetro preserva o tempo anterior e desconsidera a pausa', () => {
  const saved = { startedAt: 5000, accumulated: 2200, laps: [1500, 4000] }
  const clock = stopwatchState(saved, 8000)
  assert.equal(elapsedAt(clock, 8000), 5200)
  assert.deepEqual(clock.laps, [1500, 4000])
  const paused = stopwatchState({ ...clock, startedAt: null, accumulated: 5200 }, 99000)
  assert.equal(elapsedAt(paused, 120000), 5200)
  assert.equal(elapsedAt({ ...paused, startedAt: 120000 }, 121000), 6200)
  assert.deepEqual(stopwatchState(null, 0), { startedAt: null, accumulated: 0, laps: [] })
})
test('cronômetro exibe centésimos e horas sem arredondar o segundo seguinte', () => {
  assert.equal(formatElapsed(999), '00:00,99')
  assert.equal(formatElapsed(60000), '01:00,00')
  assert.equal(formatElapsed(3600010), '01:00:00,01')
  assert.equal(formatElapsed(3600999, false), '01:00:00')
})

test('valida minutos e segundos e arredonda a exibição para cima', () => {
  assert.equal(durationMs(99, 59), 5999000)
  for (const args of [
    [100, 0],
    [0, 60],
    [-1, 2],
    [1.5, 0],
    [0, 0],
    ['', 5],
  ])
    assert.equal(durationMs(...args), 0)
  assert.equal(formatTime(60001), '01:01')
  assert.equal(formatTime(1), '00:01')
  assert.equal(formatTime(0), '00:00')
})
test('restaura o prazo da contagem, o término e a pausa', () => {
  const saved = { duration: 60000, status: 'running', end: 80000, sound: false }
  assert.equal(timerState(saved, 35000).remaining, 45000)
  assert.equal(timerState(saved, 80000).status, 'finished')
  assert.equal(timerState(saved, 82000).remaining, 0)
  const paused = timerState({ ...saved, status: 'paused', remaining: 12345 }, 100000)
  assert.equal(paused.remaining, 12345)
  assert.equal(paused.sound, false)
  assert.equal(timerState(null, 0).status, 'ready')
})
