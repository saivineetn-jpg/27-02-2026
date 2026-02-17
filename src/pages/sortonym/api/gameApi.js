import { httpJson } from './http.js'

export async function startGame({ level, excludeWords }) {
  const body = { level: level || 'MEDIUM' }
  if (excludeWords && excludeWords.length > 0) {
    body.excludeWords = excludeWords
  }

  return await httpJson('/api/game/start', {
    method: 'POST',
    body
  })
}

export async function submitGame({ roundId, synonyms, antonyms, timeTaken }) {
  return await httpJson('/api/game/submit', {
    method: 'POST',
    body: {
      roundId,
      synonyms,
      antonyms,
      timeTaken,
      level: 'MEDIUM'
    },
  })
}
