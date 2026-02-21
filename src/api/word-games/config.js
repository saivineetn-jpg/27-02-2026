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

  const injectedEnv = (() => {
    try {
      return globalThis?.__APP_VITE_ENV__
    } catch {
      return null
    }
  })()

  const knownStatic = {
    VITE_BACKEND_URL: import.meta?.env?.VITE_BACKEND_URL,
    VITE_QUIZ_API_BASE_URL: import.meta?.env?.VITE_QUIZ_API_BASE_URL,
    VITE_WORD_GRID_API_BASE_URL: import.meta?.env?.VITE_WORD_GRID_API_BASE_URL,
    VITE_SORTONYM_API_BASE_URL: import.meta?.env?.VITE_SORTONYM_API_BASE_URL,
    VITE_ODD_ONE_OUT_API_BASE_URL: import.meta?.env?.VITE_ODD_ONE_OUT_API_BASE_URL,
    VITE_MAGRANA_API_BASE_URL: import.meta?.env?.VITE_MAGRANA_API_BASE_URL,
    VITE_BULLS_AND_BEARS_API_BASE_URL: import.meta?.env?.VITE_BULLS_AND_BEARS_API_BASE_URL,
    VITE_HANGMAN_API_BASE_URL: import.meta?.env?.VITE_HANGMAN_API_BASE_URL,
    VITE_CROSSWORD_API_BASE_URL: import.meta?.env?.VITE_CROSSWORD_API_BASE_URL,
    VITE_YELL_AND_SPELL_API_BASE_URL: import.meta?.env?.VITE_YELL_AND_SPELL_API_BASE_URL,
  }

  const raw = (injectedEnv && typeof injectedEnv === 'object' && meta.envKey in injectedEnv)
    ? injectedEnv[meta.envKey]
    : knownStatic[meta.envKey]
  if (!raw) {
    const knownEnvKeys = (() => {
      try {
        if (injectedEnv && typeof injectedEnv === 'object') {
          return Object.keys(injectedEnv).filter((k) => k.startsWith('VITE_'))
        }
        return Object.keys(knownStatic).filter((k) => k.startsWith('VITE_'))
      } catch {
        return []
      }
    })()

    const mode = (() => {
      try {
        return import.meta?.env?.MODE
      } catch {
        return ''
      }
    })()

    throw new Error(
      `${meta.envKey} is required to call the ${meta.label} API. `
      + `Current mode: ${mode || 'unknown'}. `
      + `Is key present: ${knownEnvKeys.includes(meta.envKey) ? 'yes' : 'no'}.`
    )
  }

  const trimmed = String(raw).trim()
  return trimmed.replace(/\/+$/, '')
}

export const wordGameConfig = WORD_GAMES
