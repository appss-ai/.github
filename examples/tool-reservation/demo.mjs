import assert from 'node:assert/strict'
import { workshop } from './fixture.mjs'
import { inspect, cancel } from './reservation.mjs'

const id = 'R-17'
const { manager, desk, viewer } = workshop()
const open = await inspect(manager, id)
assert.deepEqual(open.actions, ['$cancel'])
console.log(id, open.row.tool, open.row.$state, '→', open.actions.join())

const denied = await cancel(viewer, open)
assert.equal(denied.status, 403)
assert.equal(denied.current.row.$state, '$register')
console.log('Viewer using manager snapshot:', denied.status, denied.current.row.$state)

await desk.action('reservation', id, 'collect', {})
const stale = await cancel(manager, open)
assert.equal(stale.status, 400)
assert.equal(stale.current.row.$state, '$finish')
assert.deepEqual(stale.current.actions, [])
console.log('Cancel after collection:', stale.status, stale.current.row.$state)

const fresh = workshop().manager
const ok = await cancel(fresh, await inspect(fresh, id))
assert.equal(ok.outcome, 'accepted')
assert.deepEqual(ok.current.row.$states, ['$cancel'])
assert.deepEqual(ok.current.actions, [])
console.log('Cancel before collection:', ok.outcome, ok.current.row.$state)
