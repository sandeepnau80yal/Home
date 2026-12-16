import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  BATTLE_CONFIG,
  BOSS_PROFILE,
  BattleArena,
  DEATH_QUIPS,
  DIFFICULTY_OPTIONS,
  GAME_CONFIG,
  GameHud,
  GameOverlays,
  PLAYER_BATTLE_MOVES,
  PLAYER_PROFILE,
  TouchControls,
  UI_COPY,
  createBattleState,
  createInitialState,
  createSoundEngine,
  drawRunnerScene,
  evaluateAchievements,
  getInitialBest,
  resolveBossTurn,
  resolvePlayerMove,
  saveBest,
  updateRunnerSimulation,
} from '@/game/web-runner'

const emptyKeys = () => ({ left: false, right: false, jumpHeld: false })
const stepSeconds = 1 / 120

const WebRunnerGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const soundRef = useRef(null)
  const keysRef = useRef(emptyKeys())
  const rafRef = useRef(null)
  const accumulatorRef = useRef(0)
  const lastTimeRef = useRef(0)
  const battleTimersRef = useRef([])
  const battleRef = useRef(null)
  const battleInputReadyAtRef = useRef(0)

  const [difficulty, setDifficulty] = useState('senior')
  const difficultyRef = useRef('senior')
  const [phase, setPhase] = useState('ready') // 'ready' | 'playing' | 'paused' | 'transition' | 'battle' | 'victory' | 'gameover'
  const phaseRef = useRef('ready')
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)
  const [selectedMoveIdx, setSelectedMoveIdx] = useState(0)
  const selectedMoveIdxRef = useRef(0)

  const [hud, setHud] = useState(() => ({
    score: 0,
    best: getInitialBest(),
    distance: 0,
    strength: PLAYER_PROFILE.startingStrength,
    skills: [],
    projects: 0,
    bugs: 0,
    combo: 0,
    maxCombo: 0,
    demonGap: 13,
    boost: false,
    progressPct: 0,
    isBossNear: false,
    speedMultiplier: 1.0,
    achievements: [],
    wasInBattle: false,
    quip: DEATH_QUIPS[0],
    isNewBest: false,
  }))
  const [battle, setBattle] = useState(null)

  const handleSelectDifficulty = useCallback((nextDiff) => {
    difficultyRef.current = nextDiff
    setDifficulty(nextDiff)
  }, [])

  const updateSelectedMove = useCallback((nextIdx) => {
    selectedMoveIdxRef.current = nextIdx
    setSelectedMoveIdx(nextIdx)
  }, [])

  const clearBattleTimers = useCallback(() => {
    battleTimersRef.current.forEach((id) => window.clearTimeout(id))
    battleTimersRef.current = []
  }, [])

  useEffect(() => () => {
    clearBattleTimers()
    soundRef.current?.dispose()
    soundRef.current = null
  }, [clearBattleTimers])

  const setGamePhase = useCallback((nextPhase) => {
    if (nextPhase !== 'playing') keysRef.current = emptyKeys()
    phaseRef.current = nextPhase
    setPhase(nextPhase)
  }, [])

  const getSound = useCallback(() => {
    if (!soundRef.current) {
      soundRef.current = createSoundEngine()
    }
    return soundRef.current
  }, [])

  const playSfx = useCallback(
    (name, arg) => {
      if (mutedRef.current) return
      const sfx = getSound()
      sfx?.[name]?.(arg)
    },
    [getSound]
  )

  const syncHud = useCallback((state, extra = {}) => {
    const gap = Math.max(0, Math.round((state.player.x - (state.demon.x + GAME_CONFIG.catchOffset)) / GAME_CONFIG.pixelsPerMeter))
    const skills = Object.entries(state.skillsMap).map(([name, count]) => ({ name, count }))
    const progressPct = Math.min(100, Math.floor((state.distance / GAME_CONFIG.finishDistance) * 100))

    setHud((prev) => ({
      ...prev,
      score: Math.floor(state.score),
      best: Math.max(prev.best, state.best),
      distance: Math.floor(state.distance),
      strength: state.strength,
      skills,
      projects: state.projectsCount,
      bugs: state.bugsSquashed,
      combo: state.combo,
      maxCombo: state.maxCombo,
      demonGap: gap,
      boost: state.player.boostTimer > 0,
      progressPct,
      isBossNear: Boolean(state.rushActive),
      speedMultiplier: state.speedMultiplier || 1.0,
      ...extra,
    }))
  }, [])

  const commitBestScore = useCallback((state) => {
    const finalScore = Math.floor(state.score)
    const isNewBest = finalScore > state.best
    if (isNewBest) {
      state.best = finalScore
      saveBest(finalScore)
    }
    return { finalScore, best: state.best, isNewBest }
  }, [])

  const startOrRestart = useCallback(() => {
    clearBattleTimers()
    window.scrollTo({ top: 0, behavior: 'instant' })
    const best = Math.max(getInitialBest(), gameRef.current?.best || 0)
    const fresh = createInitialState(best, difficultyRef.current)
    gameRef.current = fresh
    battleRef.current = null
    keysRef.current = emptyKeys()
    accumulatorRef.current = 0
    if (!mutedRef.current) getSound().unlock()
    lastTimeRef.current = performance.now()
    updateSelectedMove(0)
    setBattle(null)
    syncHud(fresh, { isNewBest: false, achievements: [], wasInBattle: false })
    setGamePhase('playing')
  }, [clearBattleTimers, getSound, setGamePhase, syncHud, updateSelectedMove])

  const rematchBoss = useCallback(() => {
    const state = gameRef.current
    if (!state) {
      startOrRestart()
      return
    }
    clearBattleTimers()
    const freshBattle = createBattleState(state)
    battleRef.current = freshBattle
    battleInputReadyAtRef.current = performance.now() + 350
    updateSelectedMove(0)
    setBattle(freshBattle)
    syncHud(state, { wasInBattle: true })
    setGamePhase('battle')
  }, [clearBattleTimers, setGamePhase, startOrRestart, syncHud, updateSelectedMove])

  const triggerJump = useCallback(() => {
    if (phaseRef.current === 'ready' || phaseRef.current === 'gameover' || phaseRef.current === 'victory') {
      startOrRestart()
      return
    }
    if (phaseRef.current !== 'playing') return
    const state = gameRef.current
    if (!state) return
    state.player.jumpBufferTimer = 0.12
    keysRef.current.jumpHeld = true
  }, [startOrRestart])

  const releaseJump = useCallback(() => {
    keysRef.current.jumpHeld = false
  }, [])

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      gameRef.current.player.jumpBufferTimer = 0
      setGamePhase('paused')
    } else if (phaseRef.current === 'paused') {
      lastTimeRef.current = performance.now()
      setGamePhase('playing')
    }
  }, [setGamePhase])

  useEffect(() => {
    const pauseOnBlur = () => {
      if (phaseRef.current === 'playing') togglePause()
    }
    const onVisibilityChange = () => {
      if (document.hidden) pauseOnBlur()
    }
    window.addEventListener('blur', pauseOnBlur)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('blur', pauseOnBlur)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [togglePause])

  const toggleMute = useCallback(() => {
    mutedRef.current = !mutedRef.current
    if (!mutedRef.current) getSound().unlock()
    setMuted(mutedRef.current)
  }, [getSound])

  const executeBattleMove = useCallback(
    (moveId, moveIdx) => {
      if (phaseRef.current !== 'battle') return
      if (typeof moveIdx === 'number') updateSelectedMove(moveIdx)

      const curr = battleRef.current
      if (!curr || curr.turnLock || curr.bossHp <= 0 || curr.playerHp <= 0) return

      const resolved = resolvePlayerMove(curr, moveId)
      if (!resolved) return

      playSfx(resolved.sfx)
      battleRef.current = resolved.nextState
      setBattle(resolved.nextState)

      const t1 = window.setTimeout(() => {
        if (!battleRef.current || phaseRef.current !== 'battle') return

        if (resolved.nextBossHp <= 0) {
          playSfx('victory')
          const state = gameRef.current
          const achievements = evaluateAchievements(state, battleRef.current)
          if (state) {
            state.score += BATTLE_CONFIG.victoryBonusScore
            const { finalScore, best, isNewBest } = commitBestScore(state)
            syncHud(state, { score: finalScore, best, isNewBest, achievements })
          }
          const wonState = {
            ...battleRef.current,
            bossHp: 0,
            turnLock: true,
            playerAnim: null,
            bossAnim: null,
            attackEffect: null,
            dialogueLines: UI_COPY.battle.victoryDialogue({
              heroDisplay: PLAYER_PROFILE.heroDisplay,
              bossName: BOSS_PROFILE.name,
              bonusScore: BATTLE_CONFIG.victoryBonusScore,
            }),
          }
          battleRef.current = wonState
          setBattle(wonState)

          const tWin = window.setTimeout(() => setGamePhase('victory'), BATTLE_CONFIG.victoryOverlayDelayMs)
          battleTimersRef.current.push(tWin)
          return
        }

        const bossOutcome = resolveBossTurn(battleRef.current)
        playSfx('hit')

        const counterState = {
          ...battleRef.current,
          playerHp: bossOutcome.newPlayerHp,
          stance: bossOutcome.nextStance,
          enraged: bossOutcome.enraged,
          stanceBroken: false,
          shieldedNextTurn: false,
          playerAnim: 'hit',
          bossAnim: 'lunge',
          attackEffect: {
            label: `-${bossOutcome.rawDmg} HP · ${bossOutcome.bossMove.name}`,
            color: bossOutcome.bossMove.color,
          },
          dialogueLines: bossOutcome.counterLines,
        }
        battleRef.current = counterState
        setBattle(counterState)

        const t2 = window.setTimeout(() => {
          if (!battleRef.current || phaseRef.current !== 'battle') return
          if (bossOutcome.newPlayerHp <= 0) {
            playSfx('gameOver')
            const state = gameRef.current
            if (state) {
              const { finalScore, best, isNewBest } = commitBestScore(state)
              syncHud(state, {
                score: finalScore,
                best,
                isNewBest,
                wasInBattle: true,
                quip: `Defeated by ${bossOutcome.bossMove.name} in the final battle. Watch the boss stance and try a rematch!`,
              })
            }
            setGamePhase('gameover')
          } else {
            const unlocked = {
              ...battleRef.current,
              turnLock: false,
              playerAnim: null,
              bossAnim: null,
              attackEffect: null,
              dialogueLines: bossOutcome.nextPromptLines,
            }
            battleRef.current = unlocked
            setBattle(unlocked)
          }
        }, BATTLE_CONFIG.bossRecoveryDelayMs)

        battleTimersRef.current.push(t2)
      }, BATTLE_CONFIG.turnResolveDelayMs)

      battleTimersRef.current.push(t1)
    },
    [commitBestScore, playSfx, setGamePhase, syncHud, updateSelectedMove]
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey) return
      const activate = e.key === ' ' || e.key === 'Enter'
      // Keep tabbed controls usable without triggering a second global action.
      if (activate && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible')) {
        return
      }
      if (activate || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }

      if (e.repeat) return

      if (e.key === 'm' || e.key === 'M') {
        toggleMute()
        return
      }

      if (e.key === 'Escape') {
        onBack?.()
        return
      }

      if (phaseRef.current === 'ready') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          const idx = DIFFICULTY_OPTIONS.findIndex((opt) => opt.id === difficultyRef.current)
          const nextIdx = (idx - 1 + DIFFICULTY_OPTIONS.length) % DIFFICULTY_OPTIONS.length
          handleSelectDifficulty(DIFFICULTY_OPTIONS[nextIdx].id)
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          const idx = DIFFICULTY_OPTIONS.findIndex((opt) => opt.id === difficultyRef.current)
          const nextIdx = (idx + 1) % DIFFICULTY_OPTIONS.length
          handleSelectDifficulty(DIFFICULTY_OPTIONS[nextIdx].id)
        } else if (e.key === ' ' || e.key === 'Enter') {
          startOrRestart()
        }
        return
      }

      if (phaseRef.current === 'battle') {
        if ((e.key === 'Enter' || e.key === ' ') && performance.now() < battleInputReadyAtRef.current) {
          return
        }
        const matchedIdx = PLAYER_BATTLE_MOVES.findIndex((m) => m.key === e.key)
        if (matchedIdx !== -1) {
          executeBattleMove(PLAYER_BATTLE_MOVES[matchedIdx].id, matchedIdx)
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          updateSelectedMove(selectedMoveIdxRef.current ^ 1)
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          updateSelectedMove(selectedMoveIdxRef.current ^ 2)
        } else if (e.key === 'Enter' || e.key === ' ') {
          const target = PLAYER_BATTLE_MOVES[selectedMoveIdxRef.current]
          if (target) executeBattleMove(target.id, selectedMoveIdxRef.current)
        }
        return
      }

      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        triggerJump()
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true
      } else if (e.key === 'p' || e.key === 'P') {
        togglePause()
      } else if (
        e.key === 'Enter' &&
        (phaseRef.current === 'gameover' || phaseRef.current === 'victory')
      ) {
        startOrRestart()
      }
    }

    const onKeyUp = (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        releaseJump()
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [
    triggerJump,
    releaseJump,
    togglePause,
    toggleMute,
    startOrRestart,
    onBack,
    executeBattleMove,
    handleSelectDifficulty,
    updateSelectedMove,
  ])

  useEffect(() => {
    if (!gameRef.current) {
      gameRef.current = createInitialState(getInitialBest(), difficultyRef.current)
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let hudTick = 0

    const step = (now) => {
      const canvas = canvasRef.current
      const state = gameRef.current
      const phase = phaseRef.current
      if (canvas && state && ['ready', 'playing', 'transition'].includes(phase)) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const width = Math.round(GAME_CONFIG.canvasWidth * dpr)
        const height = Math.round(GAME_CONFIG.canvasHeight * dpr)
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
        }
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

          const rawDt = (now - lastTimeRef.current) / 1000
          lastTimeRef.current = now
          const dt = Math.min(Math.max(rawDt, 0), 0.1)

          if (phaseRef.current === 'playing') {
            const callbacks = {
              playSfx,
              onFinishCrossed: () => {
                playSfx('encounter')
                syncHud(state)
                setGamePhase('transition')
              },
              onGameOver: (quip) => {
                playSfx('gameOver')
                const { finalScore, best, isNewBest } = commitBestScore(state)
                syncHud(state, { score: finalScore, best, quip, isNewBest })
                setGamePhase('gameover')
              },
            }
            // Keep collisions and jump height consistent across display refresh rates.
            accumulatorRef.current += dt
            while (accumulatorRef.current >= stepSeconds && phaseRef.current === 'playing') {
              updateRunnerSimulation(state, stepSeconds, keysRef.current, callbacks)
              accumulatorRef.current -= stepSeconds
            }

            hudTick += dt
            if (hudTick >= 0.08 && phaseRef.current === 'playing') {
              hudTick = 0
              syncHud(state)
            }
          } else if (phaseRef.current === 'transition') {
            state.elapsed += dt
            state.transitionTimer += dt
            if (motion.matches || state.transitionTimer >= GAME_CONFIG.transitionDuration) {
              const initialBattle = createBattleState(state)
              battleRef.current = initialBattle
              battleInputReadyAtRef.current = performance.now() + 450
              updateSelectedMove(0)
              setBattle(initialBattle)
              setGamePhase('battle')
            }
          } else if (phaseRef.current === 'ready') {
            state.elapsed += dt
          }

          drawRunnerScene(ctx, state, phaseRef.current, motion.matches)
        }
      }

      rafRef.current = requestAnimationFrame(step)
    }

    lastTimeRef.current = performance.now()
    rafRef.current = requestAnimationFrame(step)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [commitBestScore, playSfx, setGamePhase, syncHud, updateSelectedMove])

  const isRunnerStage = phase === 'playing' || phase === 'paused' || phase === 'transition'
  const stageBadge = phase === 'battle' ? UI_COPY.stageBadgeBattle : UI_COPY.stageBadgeRun
  const footerText =
    phase === 'ready'
      ? UI_COPY.footerByState.ready
      : phase === 'battle'
        ? UI_COPY.footerByState.battle
        : isRunnerStage
          ? UI_COPY.footerByState.runner
          : UI_COPY.footerByState.end

  return (
    <div
      data-phase={phase}
      className="game-page min-h-dvh w-full bg-[#000000] text-[#f0f0f0] flex flex-col justify-between py-4 px-4 sm:px-8"
    >
      {/* Shared Minimal Chrome Header */}
      <header className="w-full max-w-[1040px] mx-auto flex flex-wrap items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          data-cursor-hover
          data-cursor-text="BACK"
          className="border-[#505050] bg-[#000000] text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000] hover:border-[#ffffff] text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          {UI_COPY.backButton}
        </Button>

        <div className="flex items-center gap-3">
          <span
            className={`mono text-[0.72rem] tracking-[0.13em] uppercase font-medium transition-colors ${
              phase === 'battle' ? 'text-[#9D4EDD]' : 'text-[#00A8FF]'
            }`}
          >
            {stageBadge}
          </span>

          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={phase === 'paused' ? 'Resume game' : 'Pause game'}
              data-cursor-hover
              className="w-9 h-9 rounded-lg border border-[#505050]/60 bg-[#000000] text-[#a0a0a0] hover:text-[#ffffff] hover:border-[#ffffff] flex items-center justify-center transition-colors outline-none"
            >
              {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
            data-cursor-hover
            className="w-9 h-9 rounded-lg border border-[#505050]/60 bg-[#000000] text-[#a0a0a0] hover:text-[#ffffff] hover:border-[#ffffff] flex items-center justify-center transition-colors outline-none"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#505050]" /> : <Volume2 className="w-4 h-4 text-[#00A8FF]" />}
          </button>
        </div>
      </header>

      {/* Main Arena */}
      <div className="game-arena w-full max-w-[1040px] mx-auto my-auto py-3">
        {isRunnerStage && <GameHud hud={hud} />}

        <div
          className={`relative grid grid-cols-1 items-center w-full rounded-lg overflow-hidden border border-[#505050]/60 bg-[#000000] shadow-[0_12px_40px_rgba(0,0,0,0.6)] ${
            isRunnerStage ? 'aspect-video' : 'min-h-[min(500px,75dvh)] sm:min-h-[min(56vw,585px)]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (phase === 'playing' && (e.button === 0 || e.pointerType !== 'mouse')) {
                e.currentTarget.setPointerCapture(e.pointerId)
                triggerJump()
              }
            }}
            onLostPointerCapture={releaseJump}
            className={`absolute inset-0 w-full h-full touch-none select-none ${
              !isRunnerStage && phase !== 'ready' ? 'hidden' : ''
            } ${phase === 'ready' ? 'hidden sm:block' : ''}`}
          />

          {phase === 'battle' && battle && (
            <BattleArena
              battle={battle}
              selectedMoveIdx={selectedMoveIdx}
              onHoverMove={updateSelectedMove}
              onSelectMove={executeBattleMove}
            />
          )}

          <GameOverlays
            phase={phase}
            hud={hud}
            battle={battle}
            difficulty={difficulty}
            onSelectDifficulty={handleSelectDifficulty}
            onStartOrRestart={startOrRestart}
            onRematchBoss={rematchBoss}
            onTogglePause={togglePause}
            onBack={onBack}
          />
        </div>

        {phase === 'playing' && (
          <TouchControls
            onMoveLeftChange={(pressed) => {
              keysRef.current.left = pressed
            }}
            onMoveRightChange={(pressed) => {
              keysRef.current.right = pressed
            }}
            onJumpStart={triggerJump}
            onJumpEnd={releaseJump}
          />
        )}
      </div>

      {/* Minimal Right-Aligned Context-Aware Keyboard Hints */}
      <footer className="game-keys w-full max-w-[1040px] mx-auto flex justify-end text-[#a0a0a0] mono text-xs">
        <span>{footerText}</span>
      </footer>
    </div>
  )
}

export default WebRunnerGame
