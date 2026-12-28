// Takes an authenticated IafClient or the in-memory client used by demo.mjs.
export async function inspect(client, id) {
  const response = await client.read('reservation', id, {
    details: true, include: 'actionCapabilities'
  })
  const row = response?.data ?? response
  if (row?.id !== id) throw new Error('Unexpected reservation response')
  const actions = row._capabilities?.actions
  return { row, actions: Array.isArray(actions) ? actions : [] }
}

export async function cancel(client, snapshot) {
  if (!snapshot.actions.includes('$cancel')) return { outcome: 'unavailable' }
  const { id } = snapshot.row
  try {
    await client.action('reservation', id, '$cancel', {})
  } catch (error) {
    // A denied or stale command is not a reason to retry a write.
    if (error.kind !== 'http' || ![400, 403].includes(error.status)) throw error
    return { outcome: 'refused', status: error.status, current: await inspect(client, id) }
  }
  // The write succeeded. Distinguish a failed refresh from a rejected write.
  try {
    return { outcome: 'accepted', current: await inspect(client, id) }
  } catch (error) {
    return { outcome: 'accepted', refreshError: error }
  }
}
