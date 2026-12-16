/**
 * Core numeric tuning, difficulty presets, speed progression curves,
 * combo mechanics, and tactical battle formulas for /web.
 */

export const GAME_CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundY: 462,
  gravity: 2150,
  jumpVelocity: -740,
  doubleJumpVelocity: -660,
  pixelsPerMeter: 16,
  catchOffset: 42,
  finishDistance: 750,
  transitionDuration: 1.9,
  playerDefaultX: 320,
  playerMinX: 115,
  playerMaxX: 540,
  highScoreStorageKey: 'nau80yal_web_runner_best',
}

export const DIFFICULTY_PRESETS = {
  chill: {
    id: 'chill',
    speedScale: 0.88,
    demonCreepScale: 0.72,
    bossHpScale: 0.9,
    bossDmgScale: 0.8,
    scoreMultiplier: 0.85,
  },
  senior: {
    id: 'senior',
    speedScale: 1.0,
    demonCreepScale: 1.0,
    bossHpScale: 1.0,
    bossDmgScale: 1.0,
    scoreMultiplier: 1.0,
  },
  crunch: {
    id: 'crunch',
    speedScale: 1.18,
    demonCreepScale: 1.32,
    bossHpScale: 1.22,
    bossDmgScale: 1.2,
    scoreMultiplier: 1.35,
  },
}

export const COMBO_CONFIG = {
  windowSec: 2.8,
  strengthPerMaxCombo: 2,
  scoreBonusPerStep: 25,
}

export const SPEED_CURVE_CONFIG = {
  baseSpeed: 275,
  warmupSpeedGain: 65,
  rushThreshold: 0.65,
  rushSurgeGain: 175,
  maxBaseSpeed: 520,
  boostMultiplier: 1.22,
  boostSpeedCap: 610,
  demonBaseCreep: 9,
  demonRushMultiplier: 1.45,
}

export const BATTLE_CONFIG = {
  basePlayerHp: 115,
  hpPerProjectRelic: 15,
  minBossHp: 560,
  baseBossHp: 340,
  bossHpPerStrength: 2.35,
  weaknessDamageMultiplier: 1.45,
  nonWeaknessMultiplier: 0.78,
  weaknessStunCounterScale: 0.72,
  chargedAttackMultiplier: 1.55,
  enrageThreshold: 0.45,
  enrageDamageMultiplier: 1.25,
  startingHealCharges: 3,
  healAmount: 55,
  healStrengthBuff: 14,
  victoryBonusScore: 1000,
  turnResolveDelayMs: 950,
  bossRecoveryDelayMs: 1400,
  victoryOverlayDelayMs: 1400,
}

export function computeRunnerSpeed(distance, boostActive, difficultyId = 'senior') {
  const preset = DIFFICULTY_PRESETS[difficultyId] || DIFFICULTY_PRESETS.senior
  const progress = Math.max(0, Math.min(1, distance / GAME_CONFIG.finishDistance))
  const {
    baseSpeed,
    warmupSpeedGain,
    rushThreshold,
    rushSurgeGain,
    maxBaseSpeed,
    boostMultiplier,
    boostSpeedCap,
  } = SPEED_CURVE_CONFIG

  const isBossNear = progress >= rushThreshold
  let targetSpeed

  if (!isBossNear) {
    const preRatio = progress / Math.max(0.01, rushThreshold)
    targetSpeed = baseSpeed + preRatio * warmupSpeedGain
  } else {
    const rushRatio = (progress - rushThreshold) / Math.max(0.01, 1 - rushThreshold)
    const curvedSurge = Math.pow(rushRatio, 1.35) * rushSurgeGain
    targetSpeed = baseSpeed + warmupSpeedGain + curvedSurge
  }

  targetSpeed = Math.min(maxBaseSpeed, targetSpeed) * preset.speedScale
  const finalSpeed = boostActive
    ? Math.min(boostSpeedCap, targetSpeed * boostMultiplier)
    : targetSpeed

  return {
    speed: finalSpeed,
    progress,
    isBossNear,
    speedMultiplier: Number((finalSpeed / baseSpeed).toFixed(1)),
  }
}
