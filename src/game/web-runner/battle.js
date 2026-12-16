import { BATTLE_CONFIG, COMBO_CONFIG, DIFFICULTY_PRESETS } from './config.js'
import {
  ACHIEVEMENT_DEFS,
  BOSS_ATTACKS,
  BOSS_PROFILE,
  BOSS_STANCES,
  BUILD_ARCHETYPES,
  PLAYER_BATTLE_MOVES,
  PLAYER_PROFILE,
  UI_COPY,
} from './content.js'

function pickNextStance(previousStanceId) {
  const candidates = BOSS_STANCES.filter((s) => s.id !== previousStanceId)
  return candidates[Math.floor(Math.random() * candidates.length)] || BOSS_STANCES[0]
}

export function computeBuildArchetype(skillsMap) {
  const scoreFor = (archetype) =>
    archetype.skills.reduce((sum, label) => sum + (skillsMap[label] || 0), 0)

  const candidates = [BUILD_ARCHETYPES.systems, BUILD_ARCHETYPES.frontend, BUILD_ARCHETYPES.cloud]
  let best = BUILD_ARCHETYPES.fullstack
  let bestCount = 0

  for (const candidate of candidates) {
    const count = scoreFor(candidate)
    if (count > bestCount && count >= 2) {
      bestCount = count
      best = candidate
    }
  }

  return best
}

export function evaluateAchievements(runnerState, battleState) {
  if (!runnerState || !battleState) return []
  return ACHIEVEMENT_DEFS.filter((def) => def.test({ runner: runnerState, battle: battleState }))
}

export function buildTurnPromptLines(stance, enraged = false) {
  return UI_COPY.battle.turnPrompt({
    bossName: BOSS_PROFILE.name,
    stance,
    heroName: PLAYER_PROFILE.heroName,
    enraged,
  })
}

export function createBattleState(runnerState) {
  const preset = DIFFICULTY_PRESETS[runnerState.difficulty] || DIFFICULTY_PRESETS.senior
  const skills = Object.entries(runnerState.skillsMap)
  const totalSkillPower = skills.reduce((sum, [, count]) => sum + count * 5, 0)
  const comboBonusStr = (runnerState.maxCombo || 0) * COMBO_CONFIG.strengthPerMaxCombo
  const strength = runnerState.strength + Math.floor(totalSkillPower * 0.25) + comboBonusStr
  const maxHp = BATTLE_CONFIG.basePlayerHp + runnerState.projectsCount * BATTLE_CONFIG.hpPerProjectRelic
  const rawBossHp = Math.max(
    BATTLE_CONFIG.minBossHp,
    BATTLE_CONFIG.baseBossHp + Math.round(strength * BATTLE_CONFIG.bossHpPerStrength)
  )
  const bossMaxHp = Math.round(rawBossHp * preset.bossHpScale)
  const stance = pickNextStance(null)
  const build = computeBuildArchetype(runnerState.skillsMap)

  return {
    difficulty: preset.id,
    playerHp: maxHp,
    playerMaxHp: maxHp,
    bossHp: bossMaxHp,
    bossMaxHp,
    strength,
    comboBonusStr,
    skills,
    build,
    stance,
    stanceBroken: false,
    shieldedNextTurn: false,
    enraged: false,
    healUses: BATTLE_CONFIG.startingHealCharges,
    turnLock: false,
    dialogueLines: buildTurnPromptLines(stance),
    playerAnim: null,
    bossAnim: null,
    attackEffect: null,
  }
}

export function resolvePlayerMove(curr, moveId) {
  const move = PLAYER_BATTLE_MOVES.find((item) => item.id === moveId)
  if (!move) return null
  if (move.kind === 'heal' && curr.healUses <= 0) return null

  if (move.kind === 'heal') {
    const heal = Math.min(BATTLE_CONFIG.healAmount, curr.playerMaxHp - curr.playerHp)
    const strBuff = BATTLE_CONFIG.healStrengthBuff
    const nextPlayerHp = Math.min(curr.playerMaxHp, curr.playerHp + heal)
    const nextStrength = curr.strength + strBuff
    const nextHealUses = curr.healUses - 1

    return {
      sfx: 'heal',
      nextBossHp: curr.bossHp,
      nextPlayerHp,
      nextState: {
        ...curr,
        playerHp: nextPlayerHp,
        strength: nextStrength,
        healUses: nextHealUses,
        shieldedNextTurn: true,
        turnLock: true,
        playerAnim: 'heal',
        bossAnim: null,
        attackEffect: { label: move.formatEffect({ heal, strBuff }), color: move.effectColor },
        dialogueLines: move.formatDialogue({
          heroDisplay: PLAYER_PROFILE.heroDisplay,
          heal,
          strBuff,
        }),
      },
    }
  }

  const skillCount = (name) => curr.skills.find(([s]) => s === name)?.[1] || 0
  const synergyBonus = Object.entries(move.synergyWeights || {}).reduce(
    (sum, [skillName, weight]) => sum + skillCount(skillName) * weight,
    0
  )

  const hits =
    move.kind === 'multiHit'
      ? move.minHits + Math.floor(Math.random() * (move.maxHits - move.minHits + 1))
      : 1
  const rawDmg =
    move.kind === 'multiHit'
      ? curr.strength * move.strengthScale + synergyBonus + hits * move.damagePerHit
      : curr.strength * move.strengthScale +
        synergyBonus +
        move.baseDamage +
        Math.random() * move.variance

  const isWeakness = curr.stance?.weakMoveId === move.id
  const dmgMultiplier = isWeakness
    ? BATTLE_CONFIG.weaknessDamageMultiplier
    : BATTLE_CONFIG.nonWeaknessMultiplier
  const dmg = Math.round(rawDmg * dmgMultiplier)
  const nextBossHp = Math.max(0, curr.bossHp - dmg)
  const enraged =
    curr.enraged ||
    (nextBossHp > 0 && nextBossHp <= curr.bossMaxHp * BATTLE_CONFIG.enrageThreshold)

  const context = {
    heroDisplay: PLAYER_PROFILE.heroDisplay,
    bossName: BOSS_PROFILE.name,
    dmg,
    hits,
    hasSynergy: synergyBonus > 0,
    isWeakness,
  }

  return {
    sfx: isWeakness ? 'crit' : 'attack',
    nextBossHp,
    nextPlayerHp: curr.playerHp,
    nextState: {
      ...curr,
      bossHp: nextBossHp,
      enraged,
      stanceBroken: isWeakness,
      shieldedNextTurn: false,
      turnLock: true,
      playerAnim: 'lunge',
      bossAnim: 'hit',
      attackEffect: {
        label: move.formatEffect(context),
        color: move.effectColor,
      },
      dialogueLines: move.formatDialogue(context),
    },
  }
}

export function resolveBossTurn(battleState) {
  const preset = DIFFICULTY_PRESETS[battleState.difficulty] || DIFFICULTY_PRESETS.senior
  const bossMove = BOSS_ATTACKS[Math.floor(Math.random() * BOSS_ATTACKS.length)]
  const baseDmg = bossMove.minDmg + Math.floor(Math.random() * (bossMove.maxDmg - bossMove.minDmg + 1))

  const isEnraged =
    battleState.enraged ||
    battleState.bossHp <= battleState.bossMaxHp * BATTLE_CONFIG.enrageThreshold
  let scale = preset.bossDmgScale * (isEnraged ? BATTLE_CONFIG.enrageDamageMultiplier : 1)
  if (battleState.stance?.chargeNext && !battleState.stanceBroken && !battleState.shieldedNextTurn) {
    scale *= BATTLE_CONFIG.chargedAttackMultiplier
  }
  if (battleState.stanceBroken) {
    scale *= BATTLE_CONFIG.weaknessStunCounterScale
  }
  if (battleState.shieldedNextTurn) {
    scale *= 0.55
  }

  const rawDmg = Math.max(8, Math.round(baseDmg * scale))
  const newPlayerHp = Math.max(0, battleState.playerHp - rawDmg)
  const nextStance = pickNextStance(battleState.stance?.id)
  const suffix = battleState.stanceBroken
    ? ' (DAZED)'
    : battleState.shieldedNextTurn
      ? ' (BLOCKED)'
      : ''

  return {
    bossMove,
    rawDmg,
    newPlayerHp,
    nextStance,
    enraged: isEnraged,
    counterLines: [bossMove.line1, `${bossMove.line2}${suffix}`],
    nextPromptLines: buildTurnPromptLines(nextStance, isEnraged),
  }
}
