import { BOSS_PROFILE, PLAYER_BATTLE_MOVES, PLAYER_PROFILE } from '../content'
import { BossSpriteSvg, DevHeroSpriteSvg } from '../sprites'

/**
 * Classic Pokémon-inspired Boss Arena with L-bracket nameplates, enlarged
 * diagonal sprites, dynamic turn dialogue, and keyboard/mouse ▶ cursor menu.
 */
export function BattleArena({ battle, selectedMoveIdx, onHoverMove, onSelectMove }) {
  const [line1, line2] = battle.dialogueLines || ['', '']
  const buildLabel = battle.build?.label || PLAYER_PROFILE.defaultBuildLabel

  return (
    <div className="relative w-full h-full bg-[#000000] flex flex-col justify-between p-4 sm:p-7 select-none overflow-y-auto">
      {/* Black architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(80, 80, 80, 0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(80, 80, 80, 0.28) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Diagonal Pokémon Battle Stage */}
      <div className="relative flex-1 grid grid-cols-2 gap-3 sm:gap-8 items-center min-h-fit pb-4">
        {/* Top-Left: Enemy Pokémon L-Bracket Nameplate (bottom + right inner border) */}
        <div className="order-1 self-start sm:self-center max-w-[400px] w-full border-b-2 border-r-2 border-[#505050]/85 rounded-br-md pr-4 pb-3 pt-1 bg-[#000000]/75 backdrop-blur-[4px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="mono font-bold text-[#ffffff] tracking-wide break-words text-[clamp(0.64rem,2.5vw,1rem)]">
              {BOSS_PROFILE.name}
            </span>
            <span className="mono text-xs sm:text-sm font-bold text-[#9D4EDD] shrink-0">
              {BOSS_PROFILE.battleRoleTag}
            </span>
          </div>

          {battle.stance && (
            <div className="mt-1.5 mb-2">
              <span
                className={`inline-block mono text-[11px] tracking-[0.06em] uppercase px-2 py-0.5 rounded border font-medium ${
                  battle.enraged
                    ? 'border-[#ef4444]/75 bg-[#ef4444]/15 text-[#fecaca]'
                    : 'border-[#9D4EDD]/60 bg-[#9D4EDD]/15 text-[#e9d5ff]'
                }`}
              >
                {battle.enraged ? `ENRAGED · ${battle.stance.label}` : battle.stance.statusPill}
              </span>
            </div>
          )}

          <div className="w-full h-2.5 rounded-full bg-[#141414] border border-[#505050]/50 overflow-hidden">
            <div
              className="h-full bg-[#9D4EDD] transition-all duration-300 ease-out"
              style={{ width: `${Math.max(0, (battle.bossHp / battle.bossMaxHp) * 100)}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-end mono text-xs sm:text-sm text-[#f0f0f0]">
            <span className="font-semibold shrink-0 whitespace-nowrap">
              HP {battle.bossHp} / {battle.bossMaxHp}
            </span>
          </div>
        </div>

        {/* Top-Right: Enlarged Enemy Boss Sprite + Platform */}
        <div className="order-2 flex flex-col items-center justify-center relative">
          <div
            className={`relative flex flex-col items-center transition-transform duration-300 ease-out will-change-transform ${
              battle.bossAnim === 'lunge'
                ? '-translate-x-10 translate-y-2 scale-105'
                : battle.bossAnim === 'hit'
                  ? 'translate-x-4 opacity-70'
                  : ''
            }`}
          >
            <BossSpriteSvg className="size-[24vw] sm:size-32 lg:size-40" />
            <div className="w-[26vw] sm:w-36 lg:w-44 h-3.5 -mt-1.5 rounded-full border border-[#9D4EDD]/60 bg-[#9D4EDD]/10" />
          </div>
        </div>

        {/* Bottom-Left: Enlarged Player Sprite + Platform */}
        <div className="order-3 flex flex-col items-center justify-center relative">
          <div
            className={`relative flex flex-col items-center transition-transform duration-300 ease-out will-change-transform ${
              battle.playerAnim === 'lunge'
                ? 'translate-x-10 -translate-y-2 scale-105'
                : battle.playerAnim === 'hit'
                  ? '-translate-x-4 opacity-70'
                  : battle.playerAnim === 'heal'
                    ? '-translate-y-2'
                    : ''
            }`}
          >
            <DevHeroSpriteSvg className="size-[22vw] sm:size-28 lg:size-36" />
            <div className="w-[24vw] sm:w-32 lg:w-40 h-3.5 -mt-1.5 rounded-full border border-[#00A8FF]/60 bg-[#00A8FF]/10" />
          </div>
        </div>

        {/* Bottom-Right: Player Pokémon L-Bracket Nameplate (bottom + left inner border) */}
        <div className="order-4 self-end sm:self-center justify-self-end max-w-[410px] w-full border-b-2 border-l-2 border-[#505050]/85 rounded-bl-md pl-4 pb-3 pt-1 bg-[#000000]/75 backdrop-blur-[4px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <span className="mono font-bold text-[#ffffff] tracking-wide break-words text-[clamp(0.64rem,2.5vw,1rem)]">
              {PLAYER_PROFILE.battleTitle}
            </span>
            <span className="mono text-xs sm:text-sm font-bold text-[#00A8FF] shrink-0">
              LV.{PLAYER_PROFILE.level}
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#141414] border border-[#505050]/50 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ease-out ${
                battle.playerHp / battle.playerMaxHp < 0.3 ? 'bg-[#9D4EDD]' : 'bg-[#00A8FF]'
              }`}
              style={{ width: `${Math.max(0, (battle.playerHp / battle.playerMaxHp) * 100)}%` }}
            />
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mono text-xs sm:text-sm text-[#f0f0f0]">
            <span className="font-semibold shrink-0 whitespace-nowrap">
              HP {battle.playerHp} / {battle.playerMaxHp}
            </span>
            <span className="text-xs text-[#00A8FF]">
              {battle.strength} STR · {buildLabel} Build
              {battle.comboBonusStr > 0 ? ` (+${battle.comboBonusStr} Combo)` : ''}
            </span>
          </div>
        </div>

        {/* Center Floating Impact Indicator */}
        {battle.attackEffect && (
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-max max-w-full z-20 justify-self-center mono text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded border bg-[#000000]/95 shadow-[0_12px_28px_rgba(0,0,0,0.85)]"
            style={{ borderColor: battle.attackEffect.color, color: battle.attackEffect.color }}
          >
            {battle.attackEffect.label}
          </div>
        )}
      </div>

      {/* Classic Pokémon Bottom Command Row: Dialogue Box (Left) + 2x2 Move Box (Right) */}
      <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-3 pt-3 border-t border-[#505050]/40">
        {/* Dynamic Turn Dialogue Box */}
        <div aria-live="polite" className="rounded-lg border border-[#505050]/70 bg-[#050505] px-4 py-3.5 flex flex-col justify-center min-h-[104px]">
          <p className="mono text-sm sm:text-[0.95rem] text-[#ffffff] leading-relaxed font-medium">
            {line1}
          </p>
          {line2 && (
            <p className="mono text-sm text-[#00A8FF] mt-1 font-medium">
              {line2}
            </p>
          )}
        </div>

        {/* 2x2 Pokémon Move Menu with ▶ Cursor & Hover Effectiveness */}
        <div className="grid grid-cols-2 gap-2.5">
          {PLAYER_BATTLE_MOVES.map((move, idx) => {
            const isOutOfHeal = move.kind === 'heal' && battle.healUses <= 0
            const isFocused = selectedMoveIdx === idx && !battle.turnLock && battle.bossHp > 0
            const isWeaknessMatch = battle.stance?.weakMoveId === move.id && battle.bossHp > 0
            const subtitle =
              typeof move.buttonSubtitle === 'function'
                ? move.buttonSubtitle({ healUses: battle.healUses })
                : move.buttonSubtitle

            return (
              <button
                key={move.id}
                type="button"
                disabled={battle.turnLock || isOutOfHeal}
                onMouseEnter={() => onHoverMove(idx)}
                onFocus={() => onHoverMove(idx)}
                onClick={() => onSelectMove(move.id, idx)}
                data-cursor-hover
                className={`rounded-lg border px-1.5 sm:px-3.5 py-2.5 text-left transition-colors duration-150 disabled:opacity-40 outline-none ${
                  isFocused
                    ? 'border-[#00A8FF] bg-[#00A8FF]/10 text-[#ffffff]'
                    : 'border-[#505050]/60 bg-[#050505] text-[#f0f0f0] hover:border-[#00A8FF]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mono text-[0.65rem] sm:text-sm font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`text-[#00A8FF] transition-opacity ${isFocused ? 'opacity-100' : 'opacity-0'}`}
                    >
                      ▶
                    </span>
                    <span>{move.buttonTitle}</span>
                  </span>
                  {isWeaknessMatch && (
                    <span className="text-[9px] sm:text-[10px] tracking-[0.06em] text-[#00A8FF] font-bold">
                      SUPER EFFECTIVE
                    </span>
                  )}
                  {isFocused && !isWeaknessMatch && move.kind !== 'heal' && (
                    <span className="text-[10px] tracking-[0.06em] text-[#a0a0a0] font-medium shrink-0">
                      RESISTED
                    </span>
                  )}
                </div>
                <span className="block pl-4 mono text-xs text-[#a0a0a0] mt-0.5">{subtitle}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
