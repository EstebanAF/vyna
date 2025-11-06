// Centralized API helpers for rooms and video-call URL

const BASE_URL = 'https://api-react-vyna.vercel.app'

export async function fetchRoomJoinUrl(roomId) {
  const endpoint = `${BASE_URL}/video-call/${encodeURIComponent(roomId)}`
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch join URL (${response.status})`)
  }

  const data = await response.json()
  return data?.url ?? null
}

export async function fetchRoomsUrls(limit) {
  const query = typeof limit === 'number' ? `?limit=${limit}` : ''
  const endpoint = `${BASE_URL}/rooms/urls${query}`

  const response = await fetch(endpoint, { method: 'GET' })
  if (!response.ok) {
    throw new Error(`Failed to list rooms (${response.status})`)
  }
  const data = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('Rooms response is not an array')
  }
  return data
}

export async function deleteRoomByName(roomName) {
  const endpoint = `${BASE_URL}/rooms/${encodeURIComponent(roomName)}`
  const response = await fetch(endpoint, { method: 'DELETE' })
  if (response.status === 404) {
    // Daily semantics: may return deleted: true for expired rooms
    try {
      const json = await response.json()
      return json
    } catch (e) {
      return { deleted: false, name: roomName }
    }
  }
  if (!response.ok) {
    throw new Error(`Failed to delete room (${response.status})`)
  }
  return await response.json()
}

export function deriveRoomNameFromUrl(roomUrl) {
  try {
    const parsed = new URL(String(roomUrl))
    const parts = parsed.pathname.split('/').filter(Boolean)
    return parts[parts.length - 1] || ''
  } catch (e) {
    // Fallback: try to split by '/'
    const parts = String(roomUrl).split('/').filter(Boolean)
    return parts[parts.length - 1] || ''
  }
}
