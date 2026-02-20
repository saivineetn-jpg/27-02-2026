const WORD_GAMES = {
  wordGrid: {
    envKey: 'VITE_WORD_GRID_API_BASE_URL',
    label: 'Word Grid',
  },
  sortonym: {
    envKey: 'VITE_SORTONYM_API_BASE_URL',
    label: 'Sortonym',
  },
  oddOneOut: {
    envKey: 'VITE_ODD_ONE_OUT_API_BASE_URL',
    label: 'Odd One Out',
  },
  magrana: {
    envKey: 'VITE_MAGRANA_API_BASE_URL',
    label: 'Magrana',
  },
  bullsAndBears: {
    envKey: 'VITE_BULLS_AND_BEARS_API_BASE_URL',
    label: 'Bulls and Bears',
  },
  hangman: {
    envKey: 'VITE_HANGMAN_API_BASE_URL',
    label: 'Hangman',
  },
  crossword: {
    envKey: 'VITE_CROSSWORD_API_BASE_URL',
    label: 'Crossword',
  },
  yellAndSpell: {
    envKey: 'VITE_YELL_AND_SPELL_API_BASE_URL',
    label: 'Yell and Spell',
  },
}

export function getWordGameBaseUrl(gameKey) {
  const meta = WORD_GAMES[gameKey]
  if (!meta) {
    throw new Error(`Unknown word game key: ${gameKey}`)
  }

  const raw = import.meta?.env?.[meta.envKey]
  if (!raw) {
    throw new Error(`${meta.envKey} is required to call the ${meta.label} API`)
  }

  const trimmed = String(raw).trim()
  return trimmed.replace(/\/+$/, '')
}

export const wordGameConfig = WORD_GAMES
