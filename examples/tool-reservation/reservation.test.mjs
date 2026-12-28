import { test } from 'node:test'
import assert from 'node:assert/strict'
import { workshop } from './fixture.mjs'
import { inspect, cancel } from './reservation.mjs'
const id = 'R-17'

test('the same row exposes different actions to each caller', async () => {
  const { viewer, manager, desk } = workshop()
  assert.deepEqual((await inspect(viewer, id)).actions, [])
  assert.deepEqual((await inspect(manager, id)).actions, ['$cancel'])
  assert.deepEqual((await inspect(desk, id)).actions, ['collect'])
})

test('a reader cannot reuse a manager’s snapshot', async () => {
  const { manager, viewer } = workshop()
  const result = await cancel(viewer, await inspect(manager, id))
  assert.equal(result.status, 403)
  assert.equal(result.current.row.$cancelled, false)
})

test('collection wins over a stale cancel request', async () => {
  const { manager, desk } = workshop()
  const before = await inspect(manager, id)
  await desk.action('reservation', id, 'collect', {})
  const result = await cancel(manager, before)
  assert.equal(result.status, 400)
  assert.deepEqual(result.current.row.$states, ['$finish'])
  assert.equal(result.current.row.$cancelled, false)
  assert.deepEqual(result.current.actions, [])
})

test('a cancelled row remains readable and refuses repeat actions', async () => {
  const { manager, desk } = workshop()
  const before = await inspect(manager, id)
  const result = await cancel(manager, before)
  assert.equal(result.outcome, 'accepted')
  assert.equal(result.current.row.$cancelled, true)
  assert.deepEqual(result.current.row.$states, ['$cancel'])
  assert.deepEqual(result.current.actions, [])
  assert.equal((await cancel(manager, before)).status, 400)
  await assert.rejects(desk.action('reservation', id, 'collect', {}), { status: 400 })
})

test('missing capabilities on a wrapped row never trigger a write', async () => {
  const client = { read: async () => ({ data: { id } }) }
  assert.equal((await cancel(client, await inspect(client, id))).outcome, 'unavailable')
})

test('a write with an unknown outcome is never retried', async () => {
  const snapshot = await inspect(workshop().manager, id)
  let calls = 0
  const client = { async action() { calls++; throw Error('timeout') } }
  await assert.rejects(cancel(client, snapshot), /timeout/)
  assert.equal(calls, 1)
})

test('a failed refresh does not turn an accepted write into a rejected one', async () => {
  const { manager } = workshop()
  const snapshot = await inspect(manager, id)
  const result = await cancel({ ...manager, read: async () => { throw Error('offline') } }, snapshot)
  assert.equal(result.outcome, 'accepted')
  assert.equal(result.refreshError.message, 'offline')
  assert.equal((await inspect(manager, id)).row.$state, '$cancel')
})
