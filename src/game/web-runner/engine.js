import {
  COMBO_CONFIG,
  DIFFICULTY_PRESETS,
  GAME_CONFIG,
  SPEED_CURVE_CONFIG,
  computeRunnerSpeed,
} from './config.js'
import {
  ABYSS_DEATH_QUIP,
  DEATH_QUIPS,
  PLAYER_PROFILE,
  PROJECT_RELICS,
  SKILL_ITEMS,
  UI_COPY,
  WORLD_LABELS,
} from './content.js'

export function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function addParticles(state, x, y, color, count = 10, spread = 180) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 40 + Math.random() * spread
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.4 + Math.random() * 0.3,
      maxLife: 0.7,
      size: 3 + Math.random() * 4,
      color,
    })
  }
}

export function addPopup(state, x, y, text, color = '#ffffff') {
  state.popups.push({
    x,
    y,
    text,
    color,
    life: 1.05,
    maxLife: 1.05,
  })
}

function getDifficultyPreset(state) {
  return DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.senior
}

function registerComboChain(state, playSfx) {
  const preset = getDifficultyPreset(state)
  state.combo += 1
  state.comboTimer = COMBO_CONFIG.windowSec
  state.maxCombo = Math.max(state.maxCombo, state.combo)

  if (state.combo >= 2) {
    state.score += state.combo * COMBO_CONFIG.scoreBonusPerStep * preset.scoreMultiplier
    playSfx('combo', state.combo)
  }
}

function applyHazardHit(state, knockbackVy, label, playSfx) {
  const { player, demon } = state
  player.invulnTimer = 1.05
  player.onGround = false
  player.coyoteTimer = 0
  player.canCutJump = false
  player.vy = knockbackVy
  player.scaleX = 1.24
  player.scaleY = 0.78
  demon.x += 64
  state.hitsTaken += 1
  state.combo = 0
  state.comboTimer = 0
  state.shakeTime = 0.26
  state.hitstopTimer = 0.045
  playSfx('hit')
  addParticles(state, player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 14, 170)
  addPopup(state, player.x + player.w / 2, player.y - 14, label, '#ef4444')
}

export function createInitialState(bestScore, difficulty = 'senior') {
  const preset = DIFFICULTY_PRESETS[difficulty] || DIFFICULTY_PRESETS.senior
  const { groundY, playerDefaultX } = GAME_CONFIG
  const state = {
    difficulty: preset.id,
    worldOffset: 0,
    score: 0,
    best: bestScore,
    distance: 0,
    strength: PLAYER_PROFILE.startingStrength,
    skillsMap: {},
    projectsCount: 0,
    bugsSquashed: 0,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    hitsTaken: 0,
    hitstopTimer: 0,
    scrollSpeed: SPEED_CURVE_CONFIG.baseSpeed * preset.speedScale,
    speedMultiplier: Number(preset.speedScale.toFixed(1)),
    rushActive: false,
    rushAnnounced: false,
    elapsed: 0,
    shakeTime: 0,
    finishSpawned: false,
    transitionTimer: 0,
    relicIndex: 0,
    coinIndex: 0,
    chunkCursor: 980,
    chunkCounter: 0,
    player: {
      x: playerDefaultX,
      y: groundY - 50,
      w: 36,
      h: 50,
      vy: 0,
      onGround: true,
      jumpsUsed: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      canCutJump: false,
      invulnTimer: 0,
      boostTimer: 0,
      runFrame: 0,
      scaleX: 1,
      scaleY: 1,
    },
    demon: {
      x: 78,
      y: groundY - 86,
      lungeTimer: 0,
    },
    grounds: [{ x: -120, w: 1220 }],
    platforms: [],
    blocks: [],
    collectibles: [],
    enemies: [],
    spikes: [],
    finishLine: null,
    particles: [],
    popups: [],
    speedLines: [],
  }

  spawnNextChunk(state)
  spawnNextChunk(state)
  return state
}

export function spawnNextChunk(state) {
  const { groundY, pixelsPerMeter, finishDistance, playerDefaultX } = GAME_CONFIG
  const startX = state.chunkCursor
  // Anchor the gate to the player's leading edge at the start of the run.
  const gateX = playerDefaultX + state.player.w + finishDistance * pixelsPerMeter - state.worldOffset

  const pushGroundSegment = (x, w) => {
    const last = state.grounds[state.grounds.length - 1]
    if (last && Math.abs(last.x + last.w - x) < 2) {
      last.w += w
    } else {
      state.grounds.push({ x, w })
    }
  }

  // Leave room for the final pickups before the next terrain chunk.
  if (!state.finishSpawned && gateX - startX < 800) {
    state.finishSpawned = true
    const runwayWidth = gateX - startX + 600
    pushGroundSegment(startX, runwayWidth)
    state.collectibles.push({
      x: startX + 70,
      y: groundY - 62,
      w: 50,
      h: 30,
      kind: 'skill',
      skill: SKILL_ITEMS[0],
      taken: false,
    })
    state.collectibles.push({
      x: startX + 150,
      y: groundY - 62,
      w: 44,
      h: 30,
      kind: 'skill',
      skill: SKILL_ITEMS[1] || SKILL_ITEMS[0],
      taken: false,
    })
    state.finishLine = {
      x: gateX,
      y: groundY - 220,
      w: 36,
      h: 220,
      crossed: false,
    }
    state.chunkCursor = startX + runwayWidth
    return
  }

  if (state.finishSpawned) {
    pushGroundSegment(startX, 600)
    state.chunkCursor = startX + 600
    return
  }

  const type = state.chunkCounter % 6
  state.chunkCounter += 1

  const nextSkill = () => {
    const skill = SKILL_ITEMS[state.coinIndex % SKILL_ITEMS.length]
    state.coinIndex += 1
    return skill
  }

  const nextRelic = () => {
    const relic = PROJECT_RELICS[state.relicIndex % PROJECT_RELICS.length]
    state.relicIndex += 1
    return relic
  }

  let width
  const { platforms, enemies, spikes } = WORLD_LABELS

  if (type === 0) {
    pushGroundSegment(startX, 560)
    state.platforms.push({ x: startX + 85, y: groundY - 98, w: 138, h: 26, style: 'server', label: platforms.socket })
    state.platforms.push({ x: startX + 265, y: groundY - 172, w: 142, h: 26, style: 'server', label: platforms.react })
    state.blocks.push({ x: startX + 132, y: groundY - 208, w: 40, h: 40, hit: false, bumpY: 0, reward: 'boost' })
    state.collectibles.push({ x: startX + 318, y: groundY - 224, w: 36, h: 36, kind: 'relic', relic: nextRelic(), taken: false })
    state.enemies.push({ x: startX + 320, y: groundY - 32, w: 36, h: 32, vx: -58, minX: startX + 170, maxX: startX + 490, dead: false, label: enemies.bug })
    width = 560
  } else if (type === 1) {
    pushGroundSegment(startX, 175)
    const gapWidth = 128
    state.platforms.push({ x: startX + 170, y: groundY - 108, w: 165, h: 26, style: 'ec2', label: platforms.ec2 })
    state.collectibles.push({ x: startX + 160, y: groundY - 156, w: 50, h: 30, kind: 'skill', skill: nextSkill(), taken: false })
    state.collectibles.push({ x: startX + 225, y: groundY - 156, w: 50, h: 30, kind: 'skill', skill: nextSkill(), taken: false })
    state.collectibles.push({ x: startX + 290, y: groundY - 156, w: 50, h: 30, kind: 'skill', skill: nextSkill(), taken: false })
    pushGroundSegment(startX + 175 + gapWidth, 275)
    state.collectibles.push({ x: startX + 445, y: groundY - 62, w: 36, h: 36, kind: 'relic', relic: nextRelic(), taken: false })
    width = 175 + gapWidth + 275
  } else if (type === 2) {
    pushGroundSegment(startX, 580)
    state.spikes.push({ x: startX + 140, y: groundY - 30, w: 38, h: 30, label: spikes.segfault })
    state.blocks.push({ x: startX + 270, y: groundY - 130, w: 40, h: 40, hit: false, bumpY: 0, reward: 'skill', skill: nextSkill() })
    state.platforms.push({ x: startX + 365, y: groundY - 120, w: 140, h: 26, style: 'raycast', label: platforms.raycast })
    state.collectibles.push({ x: startX + 416, y: groundY - 172, w: 36, h: 36, kind: 'relic', relic: nextRelic(), taken: false })
    state.spikes.push({ x: startX + 420, y: groundY - 30, w: 38, h: 30, label: spikes.notFound })
    width = 580
  } else if (type === 3) {
    pushGroundSegment(startX, 560)
    state.enemies.push({ x: startX + 175, y: groundY - 32, w: 36, h: 32, vx: -62, minX: startX + 80, maxX: startX + 270, dead: false, label: enemies.nullptr })
    state.enemies.push({ x: startX + 390, y: groundY - 32, w: 36, h: 32, vx: -68, minX: startX + 290, maxX: startX + 495, dead: false, label: enemies.bug })
    for (let i = 0; i < 3; i++) {
      const arcY = groundY - 118 - Math.sin((i / 2) * Math.PI) * 52
      state.collectibles.push({ x: startX + 165 + i * 95, y: arcY, w: 50, h: 30, kind: 'skill', skill: nextSkill(), taken: false })
    }
    width = 560
  } else if (type === 4) {
    pushGroundSegment(startX, 150)
    state.platforms.push({ x: startX + 150, y: groundY - 102, w: 155, h: 26, style: 'epub', label: platforms.epub })
    state.collectibles.push({ x: startX + 210, y: groundY - 154, w: 36, h: 36, kind: 'relic', relic: nextRelic(), taken: false })
    pushGroundSegment(startX + 275, 300)
    state.blocks.push({ x: startX + 380, y: groundY - 130, w: 40, h: 40, hit: false, bumpY: 0, reward: 'boost' })
    state.enemies.push({ x: startX + 445, y: groundY - 32, w: 36, h: 32, vx: -52, minX: startX + 335, maxX: startX + 530, dead: false, label: enemies.memleak })
    width = 575
  } else {
    pushGroundSegment(startX, 530)
    state.platforms.push({ x: startX + 115, y: groundY - 104, w: 128, h: 26, style: 'server', label: platforms.linux })
    state.platforms.push({ x: startX + 285, y: groundY - 168, w: 136, h: 26, style: 'ec2', label: platforms.docker })
    state.collectibles.push({ x: startX + 154, y: groundY - 150, w: 50, h: 30, kind: 'skill', skill: nextSkill(), taken: false })
    state.collectibles.push({ x: startX + 335, y: groundY - 220, w: 36, h: 36, kind: 'relic', relic: nextRelic(), taken: false })
    state.spikes.push({ x: startX + 330, y: groundY - 30, w: 38, h: 30, label: spikes.cors })
    width = 530
  }

  state.chunkCursor = startX + width
}

/**
 * Advances one simulation step of the runner including hit-stop micro-freezes,
 * squash/stretch game feel, combo chains, boss-near speed rush, and finish triggers.
 */
export function updateRunnerSimulation(state, dt, keys, callbacks) {
  const { playSfx, onFinishCrossed, onGameOver } = callbacks
  const preset = getDifficultyPreset(state)
  const {
    canvasWidth,
    canvasHeight,
    groundY,
    gravity,
    jumpVelocity,
    doubleJumpVelocity,
    pixelsPerMeter,
    playerDefaultX,
    playerMinX,
    playerMaxX,
  } = GAME_CONFIG

  state.elapsed += dt
  if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt)

  // Brief impact hitstop for punchy Mario stomps and hits
  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt)
    return
  }

  const { player, demon } = state
  const boostActive = player.boostTimer > 0
  if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt)
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt)

  if (state.comboTimer > 0) {
    state.comboTimer = Math.max(0, state.comboTimer - dt)
    if (state.comboTimer === 0) state.combo = 0
  }

  // Ease squash & stretch cleanly back to 1.0
  player.scaleX += (1 - player.scaleX) * Math.min(1, 14 * dt)
  player.scaleY += (1 - player.scaleY) * Math.min(1, 14 * dt)

  const speedInfo = computeRunnerSpeed(state.distance, boostActive, state.difficulty)
  state.scrollSpeed = speedInfo.speed
  state.speedMultiplier = speedInfo.speedMultiplier
  state.rushActive = speedInfo.isBossNear

  if (speedInfo.isBossNear && !state.rushAnnounced) {
    state.rushAnnounced = true
    state.shakeTime = 0.22
    playSfx('rush')
    addPopup(state, player.x + 20, player.y - 42, UI_COPY.rushPopupText, '#f59e0b')
  }

  const worldMove = state.scrollSpeed * dt
  state.worldOffset += worldMove
  state.score += worldMove * 0.08 * preset.scoreMultiplier

  for (const g of state.grounds) g.x -= worldMove
  for (const p of state.platforms) p.x -= worldMove
  for (const b of state.blocks) {
    b.x -= worldMove
    if (b.bumpY < 0) b.bumpY = Math.min(0, b.bumpY + 60 * dt)
  }
  for (const c of state.collectibles) c.x -= worldMove
  for (const s of state.spikes) s.x -= worldMove
  if (state.finishLine) state.finishLine.x -= worldMove
  for (const e of state.enemies) {
    e.x -= worldMove
    e.minX -= worldMove
    e.maxX -= worldMove
    if (!e.dead) {
      e.x += e.vx * dt
      if (e.x < e.minX) {
        e.x = e.minX
        e.vx = Math.abs(e.vx)
      } else if (e.x + e.w > e.maxX) {
        e.x = e.maxX - e.w
        e.vx = -Math.abs(e.vx)
      }
    }
  }

  state.grounds = state.grounds.filter((g) => g.x + g.w > -220)
  state.platforms = state.platforms.filter((p) => p.x + p.w > -180)
  state.blocks = state.blocks.filter((b) => b.x + b.w > -180)
  state.collectibles = state.collectibles.filter((c) => !c.taken && c.x + c.w > -120)
  state.enemies = state.enemies.filter((e) => !e.dead && e.x + e.w > -160)
  state.spikes = state.spikes.filter((s) => s.x + s.w > -160)
  state.chunkCursor -= worldMove

  const spawnHorizon = speedInfo.isBossNear ? canvasWidth + 560 : canvasWidth + 420
  while (state.chunkCursor < spawnHorizon) {
    spawnNextChunk(state)
  }

  if (keys.right) {
    player.x += 180 * dt
  } else if (keys.left) {
    player.x -= 200 * dt
  } else {
    player.x += (playerDefaultX - player.x) * Math.min(1, 1.5 * dt)
  }
  player.x = Math.max(playerMinX, Math.min(playerMaxX, player.x))

  state.distance = Math.min(
    GAME_CONFIG.finishDistance,
    (state.worldOffset + player.x - playerDefaultX) / pixelsPerMeter
  )

  if (player.onGround) {
    player.coyoteTimer = 0.1
    player.jumpsUsed = 0
    player.runFrame += dt * (state.scrollSpeed / SPEED_CURVE_CONFIG.baseSpeed)
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt)
  }

  if (player.jumpBufferTimer > 0) {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt)
    if (player.coyoteTimer > 0) {
      player.vy = jumpVelocity
      player.onGround = false
      player.coyoteTimer = 0
      player.jumpBufferTimer = 0
      player.canCutJump = true
      player.jumpsUsed = 1
      player.scaleX = 0.84
      player.scaleY = 1.18
      playSfx('jump', false)
      addParticles(state, player.x + player.w / 2, player.y + player.h, '#0092cc', 7, 90)
    } else if (player.jumpsUsed < 2) {
      player.vy = doubleJumpVelocity
      player.jumpBufferTimer = 0
      player.canCutJump = true
      player.jumpsUsed = 2
      player.scaleX = 0.86
      player.scaleY = 1.16
      playSfx('jump', true)
      addParticles(state, player.x + player.w / 2, player.y + player.h, '#a855f7', 11, 140)
    }
  }

  // A quick tap can start and end between two simulation steps.
  if (player.canCutJump && (!keys.jumpHeld || player.vy >= -240)) {
    if (player.vy < -240) player.vy *= 0.62
    player.canCutJump = false
  }

  const prevBottom = player.y + player.h
  const prevTop = player.y
  const wasAirborne = !player.onGround
  player.vy = Math.min(1100, player.vy + gravity * dt)
  player.y += player.vy * dt
  player.onGround = false

  const landOnSurface = (surfaceY) => {
    player.y = surfaceY - player.h
    player.vy = 0
    player.onGround = true
    if (wasAirborne) {
      player.scaleX = 1.22
      player.scaleY = 0.8
    }
  }

  for (const g of state.grounds) {
    if (player.x + player.w - 4 > g.x && player.x + 4 < g.x + g.w) {
      if (player.vy >= 0 && prevBottom <= groundY + 12 && player.y + player.h >= groundY) {
        landOnSurface(groundY)
      }
    }
  }

  for (const p of state.platforms) {
    if (player.x + player.w - 5 > p.x && player.x + 5 < p.x + p.w) {
      if (player.vy >= 0 && prevBottom <= p.y + 14 && player.y + player.h >= p.y) {
        landOnSurface(p.y)
      }
    }
  }

  for (const b of state.blocks) {
    if (player.x + player.w - 4 > b.x && player.x + 4 < b.x + b.w) {
      if (player.vy >= 0 && prevBottom <= b.y + 12 && player.y + player.h >= b.y) {
        landOnSurface(b.y)
      } else if (player.vy < 0 && prevTop >= b.y + b.h - 14 && player.y <= b.y + b.h) {
        player.y = b.y + b.h
        player.vy = 90
        if (!b.hit) {
          b.hit = true
          b.bumpY = -10
          state.hitstopTimer = 0.025
          playSfx('block')
          registerComboChain(state, playSfx)
          if (b.reward === 'boost') {
            player.boostTimer = 4.0
            state.strength += 6
            state.score += 150 * preset.scoreMultiplier
            demon.x = Math.max(42, demon.x - 56)
            addParticles(state, b.x + b.w / 2, b.y, '#00df8f', 16, 200)
            addPopup(state, b.x + b.w / 2, b.y - 16, WORLD_LABELS.popups.caffeineBoost, '#00df8f')
          } else {
            const picked = b.skill || SKILL_ITEMS[Math.floor(Math.random() * SKILL_ITEMS.length)]
            state.skillsMap[picked.label] = (state.skillsMap[picked.label] || 0) + 1
            state.strength += picked.power
            state.score += 120 * preset.scoreMultiplier
            demon.x = Math.max(42, demon.x - 32)
            addParticles(state, b.x + b.w / 2, b.y, picked.color, 14, 170)
            addPopup(state, b.x + b.w / 2, b.y - 16, `${picked.label} +${picked.power} STR!`, picked.color)
          }
        }
      }
    }
  }

  for (const c of state.collectibles) {
    if (c.taken) continue
    if (aabbOverlap(player, c)) {
      c.taken = true
      registerComboChain(state, playSfx)
      if (c.kind === 'relic') {
        const bonus = c.relic.strengthBonus || 12
        state.score += 220 * preset.scoreMultiplier
        state.projectsCount += 1
        state.strength += bonus
        demon.x = Math.max(40, demon.x - 45)
        playSfx('relic')
        addParticles(state, c.x + c.w / 2, c.y + c.h / 2, c.relic.color, 18, 210)
        addPopup(state, c.x + c.w / 2, c.y - 12, `${c.relic.label} +${bonus} STR!`, c.relic.color)
      } else if (c.kind === 'skill') {
        state.score += 80 * preset.scoreMultiplier
        state.strength += c.skill.power
        state.skillsMap[c.skill.label] = (state.skillsMap[c.skill.label] || 0) + 1
        demon.x = Math.max(40, demon.x - 20)
        playSfx('coin')
        addParticles(state, c.x + c.w / 2, c.y + c.h / 2, c.skill.color, 10, 140)
        const comboSuffix = state.combo >= 3 ? ` ×${state.combo}` : ''
        addPopup(state, c.x + c.w / 2, c.y - 12, `${c.skill.label} +${c.skill.power} STR${comboSuffix}`, c.skill.color)
      }
    }
  }

  if (state.finishLine && !state.finishLine.crossed && player.x + player.w >= state.finishLine.x) {
    state.distance = GAME_CONFIG.finishDistance
    state.finishLine.crossed = true
    state.transitionTimer = 0
    onFinishCrossed()
    return
  }

  for (const e of state.enemies) {
    if (e.dead) continue
    if (aabbOverlap(player, e)) {
      const isStomp = player.vy > 0 && prevBottom <= e.y + 18
      if (isStomp || boostActive) {
        e.dead = true
        state.bugsSquashed += 1
        state.strength += 3
        state.score += 120 * preset.scoreMultiplier
        state.hitstopTimer = 0.032
        demon.x = Math.max(40, demon.x - 28)
        registerComboChain(state, playSfx)
        if (isStomp) {
          player.vy = -530
          player.scaleX = 0.85
          player.scaleY = 1.15
        }
        playSfx('stomp')
        addParticles(state, e.x + e.w / 2, e.y + e.h / 2, '#f97316', 14, 180)
        addPopup(state, e.x + e.w / 2, e.y - 12, `FIXED ${e.label}! +3 STR`, '#f97316')
      } else if (player.invulnTimer <= 0) {
        applyHazardHit(state, -340, WORLD_LABELS.popups.prodBugHit, playSfx)
      }
    }
  }

  for (const s of state.spikes) {
    const spikeBox = { x: s.x + 6, y: s.y + 6, w: s.w - 12, h: s.h - 6 }
    if (aabbOverlap(player, spikeBox)) {
      if (boostActive) {
        addParticles(state, s.x + s.w / 2, s.y + 8, '#00df8f', 4, 80)
      } else if (player.invulnTimer <= 0) {
        applyHazardHit(state, -360, `${s.label}!`, playSfx)
      }
    }
  }

  if (!boostActive) {
    const baseCreep =
      (SPEED_CURVE_CONFIG.demonBaseCreep + Math.min(16, state.distance * 0.008)) * preset.demonCreepScale
    const creepRate = speedInfo.isBossNear ? baseCreep * SPEED_CURVE_CONFIG.demonRushMultiplier : baseCreep
    demon.x += creepRate * dt
  } else {
    demon.x = Math.max(42, demon.x - 15 * dt)
  }

  if (Math.random() < (speedInfo.isBossNear ? 0.5 : 0.35)) {
    state.particles.push({
      x: demon.x + 12 + Math.random() * 28,
      y: demon.y + 20 + Math.random() * 45,
      vx: -40 - Math.random() * 50,
      vy: (Math.random() - 0.5) * 40,
      life: 0.35,
      maxLife: 0.35,
      size: 2.5,
      color: Math.random() < 0.5 ? '#a855f7' : '#ef4444',
    })
  }

  if ((speedInfo.isBossNear || boostActive) && state.speedLines.length < 22 && Math.random() < 0.55) {
    state.speedLines.push({
      x: canvasWidth + 40,
      y: 26 + Math.random() * (groundY - 56),
      len: 42 + Math.random() * 75,
      speed: state.scrollSpeed * (1.3 + Math.random() * 0.5),
      color: boostActive ? 'rgba(0, 223, 143, 0.35)' : 'rgba(192, 132, 252, 0.35)',
    })
  }

  for (const line of state.speedLines) {
    line.x -= line.speed * dt
  }
  state.speedLines = state.speedLines.filter((line) => line.x + line.len > -20)

  for (const p of state.particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 320 * dt
    p.life -= dt
  }
  state.particles = state.particles.filter((p) => p.life > 0)

  for (const pop of state.popups) {
    pop.y -= 42 * dt
    pop.life -= dt
  }
  state.popups = state.popups.filter((pop) => pop.life > 0)

  const caughtByDemon = !boostActive && demon.x + GAME_CONFIG.catchOffset >= player.x
  const fellInAbyss = player.y > canvasHeight + 30
  if (caughtByDemon || fellInAbyss) {
    const quip = fellInAbyss
      ? ABYSS_DEATH_QUIP
      : DEATH_QUIPS[Math.floor(Math.random() * DEATH_QUIPS.length)]
    onGameOver(quip)
  }
}
