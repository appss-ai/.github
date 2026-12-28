// Small, deterministic test fixture for this model only. No network or credentials.
import { readFileSync } from 'node:fs'
const model = JSON.parse(readFileSync(new URL('./reservation.json', import.meta.url)))

// Only the boolean tests used by the example are supported. Never evaluate code.
function matches(condition, row) {
  if (condition === 'false') return false
  return condition.split(' && ').every(term => {
    const match = /^(\$?\w+) (==|!=) true$/.exec(term)
    if (!match || model.properties[match[1]]?.type !== '$boolean') {
      throw new Error('Unsupported condition: ' + term)
    }
    const value = row[match[1]] === true
    return match[2] === '==' ? value : !value
  })
}

function stateOf(row) {
  const states = Object.keys(model.scenario).filter(name =>
    matches(model.scenario[name].condition, row))
  if (states.length !== 1) throw new Error('Expected exactly one matching state')
  return states[0]
}

function reject(status) {
  throw Object.assign(new Error('Command refused'), { kind: 'http', status })
}

export function workshop() {
  let row = { id: 'R-17', tool: 'Cordless drill', collected: false, $cancelled: false }
  function session(grants) {
    function lookup(component, id) {
      if (component !== 'reservation' || row.id !== id) reject(404)
      const state = stateOf(row)
      return { state, actions: model.scenario[state].actions ?? {} }
    }
    return {
      async read(component, id, query) {
        const { state, actions } = lookup(component, id)
        const result = { ...row, $state: state, $states: [state] }
        if (query?.include === 'actionCapabilities') {
          result._capabilities = { actions: Object.keys(actions).filter(a => grants.has(a)) }
        }
        return result
      },
      async action(component, id, name) {
        const { actions } = lookup(component, id)
        if (!grants.has(name)) reject(403)
        if (!Object.hasOwn(actions, name)) reject(400)
        const next = { ...row, ...actions[name].set }
        stateOf(next)
        row = next
        return { id }
      }
    }
  }
  return {
    viewer: session(new Set()),
    desk: session(new Set(['collect'])),
    manager: session(new Set(['$cancel']))
  }
}
