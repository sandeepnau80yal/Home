import { Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GAME_CONFIG } from '../config'
import { DIFFICULTY_OPTIONS, PLAYER_PROFILE, UI_COPY } from '../content'

/**
 * Start screen (vertically centered hero inside the grid stage) and overlays
 * for paused, victory, and gameover states.
 */
export function GameOverlays({
  phase,
  hud,
  battle,
  difficulty,
  onSelectDifficulty,
  onStartOrRestart,
  onRematchBoss,
  onTogglePause,
  onBack,
}) {
  if (phase === 'ready') {
    return (
      <div className="relative w-full h-full bg-[#000000]/80 backdrop-blur-[4px] flex flex-col items-center justify-center p-6 sm:p-8 text-center">
        <p className="mono text-[0.75rem] tracking-[0.16em] text-[#00A8FF] uppercase font-medium mb-3">
          {UI_COPY.ready.eyebrow}
        </p>

        <h1 className="m-0 font-bold tracking-[-0.06em] text-[#ffffff] text-[clamp(1.25rem,6.7vw,3.6rem)] leading-[1.02]">
          {UI_COPY.ready.titleLead}
          <span className="text-[#9D4EDD]">{UI_COPY.ready.titleAccent}</span>
        </h1>

        <p className="mt-4 max-w-2xl text-[#a0a0a0] text-sm sm:text-[0.98rem] leading-relaxed">
          {UI_COPY.ready.subtitle}
        </p>

        {/* Segmented difficulty pill toggle */}
        <div
          className="inline-flex flex-wrap items-center justify-center rounded-lg border border-[#505050]/60 bg-[#050505] p-1 mt-6"
          role="group"
          aria-label="Difficulty mode"
        >
          {DIFFICULTY_OPTIONS.map((opt) => {
            const active = difficulty === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectDifficulty(opt.id)}
                data-cursor-hover
                title={opt.hint}
                className={`mono text-xs px-3.5 py-1.5 rounded-md transition-colors duration-150 outline-none ${
                  active
                    ? 'bg-[#ffffff] text-[#000000] font-semibold'
                    : 'text-[#a0a0a0] hover:text-[#ffffff]'
                }`}
              >
                {opt.label} · {opt.badge}
              </button>
            )
          })}
        </div>

        <div className="mt-6">
          <Button
            type="button"
            size="lg"
            onClick={onStartOrRestart}
            data-cursor-hover
            data-cursor-text="START"
            className="bg-[#00A8FF] text-[#000000] hover:bg-[#ffffff] hover:text-[#000000] font-semibold px-8 py-2.5 h-auto"
          >
            <Play className="w-4 h-4 mr-2 fill-current" />
            {UI_COPY.ready.startButton}
          </Button>
        </div>

        <p className="game-keys mt-5 mono text-xs text-[#a0a0a0] tracking-[0.06em]">
          SPACE ×2 JUMP · ← → STEER · BOSS AT {GAME_CONFIG.finishDistance}M
        </p>
        <p className="touch-hints hidden mt-5 mono text-xs text-[#a0a0a0]">
          TAP TO JUMP · HOLD TO JUMP HIGHER · TAP AGAIN TO DOUBLE JUMP
        </p>
      </div>
    )
  }

  if (phase === 'paused') {
    return (
      <div className="relative w-full h-full bg-[#000000]/86 backdrop-blur-[6px] flex flex-col items-center justify-center p-2 sm:p-4 text-center">
        <p className="mono text-[0.72rem] tracking-[0.14em] text-[#00A8FF] uppercase font-medium mb-2">
          {UI_COPY.paused.eyebrow}
        </p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#ffffff] tracking-[-0.05em] mb-3 lg:mb-6">
          {UI_COPY.paused.title}
        </h2>
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            type="button"
            size="lg"
            onClick={onTogglePause}
            className="px-3 sm:px-6 lg:px-8 bg-[#00A8FF] text-[#000000] hover:bg-[#ffffff] font-semibold"
          >
            <Play className="w-4 h-4 mr-1.5" />
            {UI_COPY.paused.resumeButton}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={onStartOrRestart}
            className="px-3 sm:px-6 lg:px-8 border-[#505050] bg-[#000000] text-[#f0f0f0] hover:bg-[#ffffff]/10"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            {UI_COPY.paused.restartButton}
          </Button>
        </div>
      </div>
    )
  }

  if (phase === 'victory') {
    const achievements = hud.achievements || []
    return (
      <div className="relative w-full h-full bg-[#000000]/90 backdrop-blur-[6px] flex flex-col items-center justify-center p-6 sm:p-8 text-center">
        <p className="mono text-[0.72rem] tracking-[0.14em] text-[#00A8FF] uppercase font-medium mb-2">
          {UI_COPY.victory.badge}
        </p>
        <h2 className="m-0 font-bold tracking-[-0.06em] text-[#ffffff] text-[clamp(1.25rem,6.5vw,3.1rem)] leading-[1.03]">
          {UI_COPY.victory.titleLead}
          <span className="text-[#00A8FF]">{UI_COPY.victory.titleAccent}</span>
        </h2>
        <p className="mt-3 max-w-lg text-[#a0a0a0] text-sm sm:text-[0.98rem] leading-relaxed">
          {UI_COPY.victory.summaryTemplate({
            heroDisplay: PLAYER_PROFILE.heroDisplay,
            strength: battle?.strength || hud.strength,
            projectsCount: hud.projects,
            buildLabel: battle?.build?.label || PLAYER_PROFILE.defaultBuildLabel,
          })}
        </p>

        {achievements.length > 0 && (
          <p className="mt-3 mono text-xs text-[#f0f0f0] tracking-[0.06em]">
            {achievements.map((a) => a.label).join(' · ')}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 my-5 mono text-sm text-[#f0f0f0] border-y border-[#505050]/40 py-2.5 px-4">
          <span>
            SCORE <b className="text-[#ffffff]">{hud.score}</b>
          </span>
          <span>
            BEST <b className="text-[#00A8FF]">{hud.best}</b>
          </span>
          <span>
            MAX COMBO <b className="text-[#ffffff]">{hud.maxCombo}×</b>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            onClick={onStartOrRestart}
            data-cursor-hover
            data-cursor-text="REPLAY"
            className="bg-[#00A8FF] text-[#000000] hover:bg-[#ffffff] font-semibold px-6"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            {UI_COPY.victory.playAgainButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onBack}
            className="border-[#505050] bg-[#000000] text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000]"
          >
            {UI_COPY.backButton}
          </Button>
        </div>
      </div>
    )
  }

  if (phase === 'gameover') {
    return (
      <div className="relative w-full h-full bg-[#000000]/88 backdrop-blur-[6px] flex flex-col items-center justify-center p-6 text-center">
        {hud.isNewBest && (
          <p className="mono text-[0.72rem] tracking-[0.14em] text-[#00A8FF] uppercase font-medium mb-2">
            {UI_COPY.gameOver.newBestBadge}
          </p>
        )}
        <h2 className="m-0 font-bold tracking-[-0.06em] text-[#ffffff] text-[clamp(1.25rem,6.5vw,2.9rem)] leading-[1.03]">
          {UI_COPY.gameOver.title}
        </h2>
        <p className="mt-3 max-w-md text-[#a0a0a0] text-sm sm:text-base leading-relaxed">{hud.quip}</p>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 my-5 mono text-sm text-[#f0f0f0] border-y border-[#505050]/40 py-2.5 px-4">
          <span>
            SCORE <b className="text-[#ffffff]">{hud.score}</b>
          </span>
          <span>
            STR <b className="text-[#00A8FF]">{hud.strength}</b>
          </span>
          <span>
            DIST <b className="text-[#ffffff]">{hud.distance}m</b>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {hud.wasInBattle && onRematchBoss && (
            <Button
              type="button"
              size="lg"
              onClick={onRematchBoss}
              data-cursor-hover
              data-cursor-text="REMATCH"
              className="bg-[#9D4EDD] text-[#ffffff] hover:bg-[#ffffff] hover:text-[#000000] font-semibold px-6"
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              Rematch Boss
            </Button>
          )}
          <Button
            type="button"
            size="lg"
            variant={hud.wasInBattle ? 'outline' : 'default'}
            onClick={onStartOrRestart}
            data-cursor-hover
            data-cursor-text="RETRY"
            className={
              hud.wasInBattle
                ? 'border-[#505050] bg-[#000000] text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000] px-6'
                : 'bg-[#00A8FF] text-[#000000] hover:bg-[#ffffff] font-semibold px-6'
            }
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            {UI_COPY.gameOver.playAgainButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onBack}
            className="border-[#505050] bg-[#000000] text-[#f0f0f0] hover:bg-[#ffffff] hover:text-[#000000]"
          >
            {UI_COPY.backButton}
          </Button>
        </div>
      </div>
    )
  }

  return null
}
