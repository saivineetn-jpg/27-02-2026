import { magranaApi } from './index'

const IDENTITY_STORAGE_KEY = 'magrana_identity'

export function loadIdentity() {
  try {
    const raw = localStorage.getItem(IDENTITY_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveIdentity(identity) {
  localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(identity))
}

export async function upsertIdentity(payload, opts) {
  return magranaApi.postJson('/magrana/upsertidentity', payload, opts)
}

export async function startGame(payload, opts) {
  return magranaApi.postJson('/magrana/startgame', payload, opts)
}

export async function submitRound(payload, opts) {
  return magranaApi.postJson('/magrana/roundresult', payload, opts)
}

export async function leaderboard(payload, opts) {
  return magranaApi.postJson('/magrana/leaderboard', payload, opts)
}

export async function overallScoreboard(payload, opts) {
  return magranaApi.postJson('/magrana/scoreboard', payload, opts)
}
