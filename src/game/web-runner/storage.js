import { GAME_CONFIG } from './config'

/**
 * Reads persisted high score safely from localStorage.
 */
export function getInitialBest() {
  try {
    const saved = Number(localStorage.getItem(GAME_CONFIG.highScoreStorageKey) || 0)
    return Number.isFinite(saved) ? saved : 0
  } catch {
    return 0
  }
}

/**
 * Persists high score safely to localStorage.
 */
export function saveBest(score) {
  try {
    localStorage.setItem(GAME_CONFIG.highScoreStorageKey, String(score))
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
