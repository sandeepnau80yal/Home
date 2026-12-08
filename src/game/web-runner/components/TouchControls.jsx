/**
 * Monochrome touch controls matching the portfolio aesthetic during runner play on mobile.
 */
export function TouchControls({ onMoveLeftChange, onMoveRightChange, onJumpStart, onJumpEnd }) {
  return (
    <div className="mt-3 flex sm:hidden items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onPointerDown={() => onMoveLeftChange(true)}
          onPointerUp={() => onMoveLeftChange(false)}
          onPointerLeave={() => onMoveLeftChange(false)}
          className="w-14 h-12 rounded-lg border border-[#505050]/60 bg-[#050505] text-[#f0f0f0] mono text-base font-bold active:bg-[#ffffff] active:text-[#000000]"
          aria-label="Move left"
        >
          ←
        </button>
        <button
          type="button"
          onPointerDown={() => onMoveRightChange(true)}
          onPointerUp={() => onMoveRightChange(false)}
          onPointerLeave={() => onMoveRightChange(false)}
          className="w-14 h-12 rounded-lg border border-[#505050]/60 bg-[#050505] text-[#f0f0f0] mono text-base font-bold active:bg-[#ffffff] active:text-[#000000]"
          aria-label="Move right"
        >
          →
        </button>
      </div>

      <button
        type="button"
        onPointerDown={onJumpStart}
        onPointerUp={onJumpEnd}
        className="flex-1 max-w-[10rem] h-12 rounded-lg border border-[#00A8FF] bg-[#00A8FF]/15 text-[#ffffff] mono text-xs uppercase tracking-[0.1em] font-semibold active:bg-[#00A8FF] active:text-[#000000]"
      >
        Jump ×2
      </button>
    </div>
  )
}
