import { COMBO_CONFIG, GAME_CONFIG } from './config'
import { BOSS_PROFILE, PLAYER_PROFILE, UI_COPY } from './content'

export function drawPillTag(
  ctx,
  cx,
  cy,
  text,
  bg,
  border,
  textColor = '#f0f0f0',
  font = '600 12px "IBM Plex Mono", monospace',
  padX = 8,
  height = 20
) {
  ctx.save()
  ctx.font = font
  const w = ctx.measureText(text).width + padX * 2
  ctx.fillStyle = bg
  ctx.strokeStyle = border
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.roundRect(cx - w / 2, cy - height / 2, w, height, 4)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = textColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, cx, cy + 0.5)
  ctx.restore()
}

export function drawPlayer(ctx, player, boostActive, strength) {
  const { x, y, w, h, onGround, runFrame, invulnTimer, scaleX = 1, scaleY = 1 } = player
  if (invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0) return

  ctx.save()

  const pivotX = x + w / 2
  const pivotY = y + h
  ctx.translate(pivotX, pivotY)
  ctx.scale(scaleX, scaleY)
  ctx.translate(-pivotX, -pivotY)

  const legSwing = onGround ? Math.sin(runFrame * 14) * 5 : 4

  ctx.fillStyle = '#262626'
  ctx.fillRect(x + 7, y + h - 15 + (onGround ? Math.max(0, legSwing) * 0.4 : -2), 8, 15)
  ctx.fillRect(x + 21, y + h - 15 + (onGround ? Math.max(0, -legSwing) * 0.4 : 2), 8, 15)

  ctx.fillStyle = '#00A8FF'
  ctx.fillRect(x + 6, y + h - 4 + (onGround ? Math.max(0, legSwing) * 0.4 : -2), 10, 4)
  ctx.fillRect(x + 20, y + h - 4 + (onGround ? Math.max(0, -legSwing) * 0.4 : 2), 10, 4)

  ctx.fillStyle = boostActive ? '#00A8FF' : '#09090b'
  ctx.strokeStyle = boostActive ? '#ffffff' : '#00A8FF'
  ctx.lineWidth = 1.75
  ctx.beginPath()
  ctx.roundRect(x + 3, y + 18, w - 6, 19, 3)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = boostActive ? '#000000' : '#00A8FF'
  ctx.font = 'bold 10px "IBM Plex Mono", monospace'
  ctx.fillText('>_', x + 10, y + 31)

  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(x + 5, y + 2, w - 10, 16, 3)
  ctx.fill()

  ctx.fillStyle = '#00A8FF'
  ctx.fillRect(x + 4, y, w - 7, 5)
  ctx.fillRect(x + w - 7, y + 3, 7, 3)

  ctx.fillStyle = '#000000'
  ctx.fillRect(x + w - 11, y + 9, 3.5, 4)

  drawPillTag(
    ctx,
    x + w / 2,
    y - 14,
    `${PLAYER_PROFILE.badgeName} · ${strength}`,
    '#000000',
    '#00A8FF',
    '#ffffff',
    'bold 11px "IBM Plex Mono", monospace',
    7,
    18
  )

  ctx.restore()
}

export function drawUnemploymentDemon(ctx, demon, playerX, elapsed, rushActive) {
  const dist = Math.max(0, playerX - (demon.x + GAME_CONFIG.catchOffset))
  const danger = dist < 130 || rushActive
  const bob = Math.sin(elapsed * (rushActive ? 7.5 : 5.2)) * 6
  const cx = demon.x
  const cy = demon.y + bob

  ctx.save()

  const grad = ctx.createRadialGradient(cx + 28, cy + 38, 6, cx + 28, cy + 38, danger ? 72 : 52)
  grad.addColorStop(0, danger ? 'rgba(157, 78, 221, 0.28)' : 'rgba(157, 78, 221, 0.14)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(cx + 28, cy + 38, danger ? 72 : 52, 0, Math.PI * 2)
  ctx.fill()

  const wingFlap = Math.sin(elapsed * (rushActive ? 18 : 12)) * 9
  ctx.fillStyle = '#180a26'
  ctx.strokeStyle = '#9D4EDD'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx + 12, cy + 28)
  ctx.lineTo(cx - 24, cy + 8 + wingFlap)
  ctx.lineTo(cx - 12, cy + 36 + wingFlap * 0.4)
  ctx.lineTo(cx - 22, cy + 50)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#09050e'
  ctx.strokeStyle = danger ? '#ffffff' : '#9D4EDD'
  ctx.lineWidth = 1.75
  ctx.beginPath()
  ctx.moveTo(cx + 6, cy + 20)
  ctx.lineTo(cx + 50, cy + 20)
  ctx.lineTo(cx + 56, cy + 76)
  ctx.lineTo(cx + 42, cy + 68)
  ctx.lineTo(cx + 28, cy + 78)
  ctx.lineTo(cx + 14, cy + 68)
  ctx.lineTo(cx, cy + 76)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#1f0d33'
  ctx.strokeStyle = '#9D4EDD'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(cx + 10, cy + 8, 36, 28, 6)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#f0f0f0'
  ctx.beginPath()
  ctx.moveTo(cx + 12, cy + 10)
  ctx.lineTo(cx + 2, cy - 10)
  ctx.lineTo(cx + 20, cy + 8)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + 44, cy + 10)
  ctx.lineTo(cx + 54, cy - 10)
  ctx.lineTo(cx + 36, cy + 8)
  ctx.fill()

  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(cx + 22, cy + 17, 6, 4.5)
  ctx.fillRect(cx + 35, cy + 17, 6, 4.5)

  ctx.fillStyle = '#9D4EDD'
  ctx.fillRect(cx + 22, cy + 27, 19, 3.5)

  ctx.strokeStyle = danger ? '#f0f0f0' : '#9D4EDD'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx + 46, cy + 44)
  ctx.lineTo(cx + 76, cy + 28)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx + 72, cy + 22)
  ctx.lineTo(cx + 82, cy + 25)
  ctx.moveTo(cx + 76, cy + 28)
  ctx.lineTo(cx + 85, cy + 24)
  ctx.moveTo(cx + 75, cy + 33)
  ctx.lineTo(cx + 83, cy + 31)
  ctx.stroke()

  drawPillTag(
    ctx,
    cx + 28,
    cy - 22,
    BOSS_PROFILE.demonNameplate,
    '#000000',
    danger ? '#ffffff' : '#9D4EDD',
    '#ffffff',
    'bold 12px "IBM Plex Mono", monospace',
    8,
    21
  )

  ctx.restore()
}

export function drawPokemonBattleTransition(ctx, progress, elapsed) {
  const { canvasWidth, canvasHeight } = GAME_CONFIG
  ctx.save()

  if (progress < 0.35) {
    const flash = Math.floor(progress * 26) % 2 === 0
    ctx.fillStyle = flash ? 'rgba(255, 255, 255, 0.78)' : 'rgba(157, 78, 221, 0.32)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
  } else {
    const wipe = Math.min(1, (progress - 0.35) / 0.55)
    const rows = 12
    const rowH = canvasHeight / rows
    for (let i = 0; i < rows; i++) {
      const w = canvasWidth * wipe
      ctx.fillStyle = i % 2 === 0 ? '#000000' : '#0a0a0c'
      if (i % 2 === 0) {
        ctx.fillRect(0, i * rowH, w, rowH + 1)
      } else {
        ctx.fillRect(canvasWidth - w, i * rowH, w, rowH + 1)
      }
    }

    ctx.translate(canvasWidth / 2, canvasHeight / 2)
    ctx.rotate(elapsed * 7)
    ctx.strokeStyle = '#505050'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, 44, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = '#9D4EDD'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 44, 0, Math.PI * 0.75)
    ctx.stroke()
    ctx.fillStyle = '#00A8FF'
    ctx.beginPath()
    ctx.arc(0, 0, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.rotate(-elapsed * 7)

    drawPillTag(
      ctx,
      0,
      78,
      BOSS_PROFILE.encounterBanner,
      '#000000',
      '#9D4EDD',
      '#ffffff',
      'bold 14px "IBM Plex Mono", monospace',
      16,
      32
    )
  }

  ctx.restore()
}

export function drawRunnerScene(ctx, state, phase, reducedMotion = false) {
  const { canvasWidth, canvasHeight, groundY, transitionDuration } = GAME_CONFIG
  ctx.save()

  if (!reducedMotion && state.shakeTime > 0) {
    const mag = state.shakeTime * 18
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag)
  }

  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  const demonDist = Math.max(0, state.player.x - (state.demon.x + GAME_CONFIG.catchOffset))
  if (demonDist < 130) {
    const alpha = ((130 - demonDist) / 130) * 0.22
    const vig = ctx.createLinearGradient(0, 0, 220, 0)
    vig.addColorStop(0, `rgba(157, 78, 221, ${alpha})`)
    vig.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, 220, canvasHeight)
  }

  const gridSize = 48
  const gridOffset = -(state.worldOffset * 0.35) % gridSize
  ctx.strokeStyle = state.rushActive ? 'rgba(157, 78, 221, 0.2)' : 'rgba(80, 80, 80, 0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let gx = gridOffset; gx < canvasWidth; gx += gridSize) {
    ctx.moveTo(gx, 0)
    ctx.lineTo(gx, groundY)
  }
  for (let gy = gridSize; gy < groundY; gy += gridSize) {
    ctx.moveTo(0, gy)
    ctx.lineTo(canvasWidth, gy)
  }
  ctx.stroke()

  const bgStep = 200
  const bgOffset = -(state.worldOffset * 0.18) % bgStep
  for (let bx = bgOffset - bgStep; bx < canvasWidth + bgStep; bx += bgStep) {
    const idx = Math.abs(Math.round((bx - bgOffset) / bgStep))
    const bh = 68 + (idx % 3) * 38
    ctx.fillStyle = 'rgba(10, 10, 10, 0.9)'
    ctx.strokeStyle = 'rgba(80, 80, 80, 0.25)'
    ctx.fillRect(bx + 20, groundY - bh, 64, bh)
    ctx.strokeRect(bx + 20, groundY - bh, 64, bh)
    ctx.fillStyle = 'rgba(0, 168, 255, 0.35)'
    ctx.fillRect(bx + 30, groundY - bh + 12, 5, 2)
    ctx.fillRect(bx + 40, groundY - bh + 12, 5, 2)
  }

  for (const line of state.speedLines) {
    ctx.strokeStyle = state.rushActive ? 'rgba(157, 78, 221, 0.35)' : 'rgba(0, 168, 255, 0.3)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(line.x, line.y)
    ctx.lineTo(line.x + line.len, line.y)
    ctx.stroke()
  }

  for (const g of state.grounds) {
    ctx.fillStyle = '#050505'
    ctx.fillRect(g.x, groundY, g.w, canvasHeight - groundY)
    ctx.fillStyle = state.rushActive ? '#9D4EDD' : '#00A8FF'
    ctx.fillRect(g.x, groundY, g.w, 2.5)

    ctx.strokeStyle = 'rgba(80, 80, 80, 0.25)'
    ctx.beginPath()
    for (let tx = Math.ceil(g.x / 48) * 48; tx < g.x + g.w; tx += 48) {
      ctx.moveTo(tx, groundY + 3)
      ctx.lineTo(tx, canvasHeight)
    }
    ctx.stroke()
  }

  if (state.finishLine) {
    const fl = state.finishLine
    for (let row = 0; row < 11; row++) {
      ctx.fillStyle = row % 2 === 0 ? '#ffffff' : '#9D4EDD'
      ctx.fillRect(fl.x, fl.y + row * 20, 10, 20)
    }
    drawPillTag(
      ctx,
      fl.x + 5,
      fl.y - 16,
      BOSS_PROFILE.finishBanner,
      '#000000',
      '#9D4EDD',
      '#ffffff',
      'bold 13px "IBM Plex Mono", monospace',
      10,
      26
    )
  }

  for (const p of state.platforms) {
    const isCyan = p.style === 'ec2' || p.style === 'server'
    ctx.fillStyle = '#050505'
    ctx.strokeStyle = isCyan ? 'rgba(0, 168, 255, 0.7)' : 'rgba(160, 160, 160, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(p.x, p.y, p.w, p.h, 4)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#f0f0f0'
    ctx.font = '600 12px "IBM Plex Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(p.label, p.x + p.w / 2, p.y + p.h / 2 + 0.5)
  }
  ctx.textBaseline = 'alphabetic'

  for (const b of state.blocks) {
    const by = b.y + b.bumpY
    ctx.fillStyle = b.hit ? '#0a0a0a' : '#00A8FF'
    ctx.strokeStyle = b.hit ? '#505050' : '#ffffff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(b.x, by, b.w, b.h, 5)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = b.hit ? '#505050' : '#000000'
    ctx.font = 'bold 20px "IBM Plex Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(b.hit ? '—' : '?', b.x + b.w / 2, by + b.h / 2 + 1)
  }
  ctx.textBaseline = 'alphabetic'

  for (const c of state.collectibles) {
    const floatY = Math.sin(state.elapsed * 5 + c.x * 0.04) * 4
    if (c.kind === 'relic') {
      const cx = c.x + c.w / 2
      const cy = c.y + c.h / 2 + floatY
      ctx.fillStyle = '#000000'
      ctx.strokeStyle = '#00A8FF'
      ctx.lineWidth = 1.75
      ctx.beginPath()
      ctx.roundRect(c.x, c.y + floatY, c.w, c.h, 5)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = '#00A8FF'
      ctx.font = 'bold 16px "IBM Plex Mono", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('◆', cx, cy)
      ctx.textBaseline = 'alphabetic'

      drawPillTag(ctx, cx, c.y + floatY - 14, c.relic.label.toUpperCase(), '#000000', '#00A8FF', '#ffffff', '600 11px "IBM Plex Mono", monospace', 6, 18)
    } else if (c.kind === 'skill') {
      const cx = c.x + c.w / 2
      const cy = c.y + c.h / 2 + floatY
      drawPillTag(ctx, cx, cy, c.skill.label, '#000000', c.skill.color, '#ffffff', 'bold 13px "IBM Plex Mono", monospace', 9, 26)
    }
  }

  for (const s of state.spikes) {
    ctx.fillStyle = '#1f0909'
    ctx.strokeStyle = '#f87171'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(s.x, s.y + s.h)
    ctx.lineTo(s.x + s.w * 0.25, s.y + 4)
    ctx.lineTo(s.x + s.w * 0.5, s.y + s.h)
    ctx.lineTo(s.x + s.w * 0.75, s.y + 4)
    ctx.lineTo(s.x + s.w, s.y + s.h)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    drawPillTag(ctx, s.x + s.w / 2, s.y - 13, s.label, '#000000', '#ef4444', '#fca5a5', 'bold 11px "IBM Plex Mono", monospace', 6, 18)
  }

  for (const e of state.enemies) {
    ctx.fillStyle = '#1c0f0a'
    ctx.strokeStyle = '#f97316'
    ctx.lineWidth = 1.75
    ctx.beginPath()
    ctx.roundRect(e.x, e.y + 4, e.w, e.h - 6, 6)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(e.x + 8, e.y + 11, 5, 5)
    ctx.fillRect(e.x + e.w - 13, e.y + 11, 5, 5)

    const legTick = Math.sin(state.elapsed * 20) * 2
    ctx.fillStyle = '#f97316'
    ctx.fillRect(e.x + 6, e.y + e.h - 4 + legTick, 6, 3)
    ctx.fillRect(e.x + e.w - 12, e.y + e.h - 4 - legTick, 6, 3)

    drawPillTag(ctx, e.x + e.w / 2, e.y - 13, e.label, '#000000', '#f97316', '#fed7aa', 'bold 11px "IBM Plex Mono", monospace', 6, 18)
  }

  drawPlayer(ctx, state.player, state.player.boostTimer > 0, state.strength)
  drawUnemploymentDemon(ctx, state.demon, state.player.x, state.elapsed, state.rushActive)

  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
    ctx.fillStyle = p.color === '#00df8f' ? '#00A8FF' : p.color
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
  }
  ctx.globalAlpha = 1

  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife)
    ctx.font = 'bold 14px "IBM Plex Mono", monospace'
    ctx.textAlign = 'center'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#000000'
    ctx.strokeText(pop.text, pop.x, pop.y)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(pop.text, pop.x, pop.y)
  }
  ctx.globalAlpha = 1

  if (phase === 'playing' && state.combo >= 2 && state.comboTimer > 0) {
    drawPillTag(
      ctx,
      74,
      26,
      `COMBO ×${state.combo}`,
      '#000000',
      '#00A8FF',
      '#ffffff',
      '600 12px "IBM Plex Mono", monospace',
      10,
      22
    )
    const barW = 86
    const fillW = barW * Math.min(1, state.comboTimer / COMBO_CONFIG.windowSec)
    ctx.fillStyle = 'rgba(80, 80, 80, 0.35)'
    ctx.fillRect(31, 41, barW, 2)
    ctx.fillStyle = '#00A8FF'
    ctx.fillRect(31, 41, fillW, 2)
  }

  if (state.rushActive && phase === 'playing') {
    drawPillTag(
      ctx,
      canvasWidth - 96,
      26,
      `${UI_COPY.rushBadgeText} · ${state.speedMultiplier}×`,
      '#000000',
      '#9D4EDD',
      '#ffffff',
      '600 12px "IBM Plex Mono", monospace',
      10,
      22
    )
  }

  if (!reducedMotion && phase === 'transition') {
    const progress = Math.min(1, state.transitionTimer / transitionDuration)
    drawPokemonBattleTransition(ctx, progress, state.elapsed)
  }

  ctx.restore()
}
