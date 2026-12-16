import { GAME_CONFIG } from '../config'

/**
 * Compact ~44px single-row telemetry bar rendered exclusively during Runner play,
 * with a slim integrated progress bar and dynamic inline skills row.
 */
export function GameHud({ hud }) {
  const progressValue = hud.progressPct
  const hasDynamicStrip = hud.skills.length > 0 || hud.combo >= 2 || hud.isBossNear

  return (
    <div className="runner-hud mb-2.5">
      <div className="relative rounded-lg border border-[#505050]/60 bg-[#050505] overflow-hidden">
        <div className="min-h-[44px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mono text-xs sm:text-[0.8rem]">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[#a0a0a0] tracking-[0.08em]">SCORE</span>
            <span className="font-bold text-[#ffffff]">
              {String(hud.score).padStart(5, '0')}
            </span>
            <span className="text-[#505050]">/</span>
            <span className="text-[#a0a0a0]">{String(hud.best).padStart(5, '0')}</span>
          </div>

          <span className="hidden sm:inline text-[#505050]/70">|</span>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[#a0a0a0] tracking-[0.08em]">STRENGTH</span>
            <span className="font-bold text-[#00A8FF]">{hud.strength} STR</span>
          </div>

          <span className="hidden sm:inline text-[#505050]/70">|</span>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[#a0a0a0] tracking-[0.08em]">PROGRESS</span>
            <span className="font-bold text-[#ffffff]">{progressValue}%</span>
            <span className="text-[#a0a0a0]">
              ({Math.min(hud.distance, GAME_CONFIG.finishDistance)}/{GAME_CONFIG.finishDistance}m)
            </span>
            {hud.isBossNear && (
              <span className="font-semibold text-[#9D4EDD] ml-1">
                {hud.speedMultiplier.toFixed(1)}×
              </span>
            )}
          </div>

          <span className="hidden sm:inline text-[#505050]/70">|</span>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[#a0a0a0] tracking-[0.08em]">PURSUIT</span>
            <span
              className={`font-bold ${
                hud.boost
                  ? 'text-[#00A8FF]'
                  : hud.demonGap <= 10 || hud.isBossNear
                    ? 'text-[#9D4EDD]'
                    : 'text-[#ffffff]'
              }`}
            >
              {hud.boost ? 'TURBO' : `${hud.demonGap}m`}
            </span>
          </div>
        </div>

        {/* Slim integrated bottom progress bar */}
        <div className="w-full h-[2.5px] bg-[#505050]/30">
          <div
            className={`h-full transition-all duration-150 ${
              hud.isBossNear ? 'bg-[#9D4EDD]' : 'bg-[#00A8FF]'
            }`}
            style={{ width: `${progressValue}%` }}
          />
        </div>
      </div>

      {/* Dynamic Skills & Streak Row (only rendered when populated) */}
      {hasDynamicStrip && (
        <div className="runner-skills mt-1.5 px-1 flex flex-wrap items-center justify-between gap-2 mono text-xs">
          {hud.skills.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[#a0a0a0] tracking-[0.08em]">SKILLS:</span>
              <span className="text-[#f0f0f0] font-medium">
                {hud.skills
                  .map(({ name, count }) => (count > 1 ? `${name} ×${count}` : name))
                  .join(' · ')}
              </span>
            </div>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-3 ml-auto">
            {hud.combo >= 2 && (
              <span className="text-[#00A8FF] font-semibold">{hud.combo}× COMBO</span>
            )}
            {hud.isBossNear && (
              <span className="text-[#9D4EDD] font-semibold tracking-[0.08em]">FINAL SPRINT</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
