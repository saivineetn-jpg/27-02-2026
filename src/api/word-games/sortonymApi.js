import { sortonymApi } from './index'

export async function startGame({ level, excludeWords } = {}) {
    const body = { level: level || 'MEDIUM' }
    if (excludeWords && excludeWords.length > 0) {
        body.excludeWords = excludeWords
    }

    return sortonymApi.postJson('/api/game/start', body)
}

export async function submitGame({ roundId, synonyms, antonyms, timeTaken, rider_id, whichapp }) {
    const body = {
        round_id: roundId,
        synonyms: synonyms || [],
        antonyms: antonyms || [],
        time_taken: timeTaken,
        rider_id: rider_id || '',
        whichapp: whichapp || '',
        level: 'MEDIUM'
    }

    return sortonymApi.postJson('/api/game/submit', body)
}

export { sortonymApi }
export default sortonymApi
