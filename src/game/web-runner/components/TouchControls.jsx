/**
 * Monochrome touch controls matching the portfolio aesthetic during runner play on mobile.
 */
export function TouchControls({ onMoveLeftChange, onMoveRightChange, onJumpStart, onJumpEnd }) {
  const hold = (onPress, onRelease) => ({
    onPointerDown(event) {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      onPress()
    },
    onLostPointerCapture: onRelease,
    onKeyDown(event) {
      if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault()
        onPress()
      }
    },
    onKeyUp(event) {
      if (event.key === ' ' || event.key === 'Enter') onRelease()
    },
    onBlur(event) {
      if (event.target.matches(':focus-visible')) onRelease()
    },
    onContextMenu: (event) => event.preventDefault(),
  })

  return (
    <div className="runner-controls mt-3 flex touch-none select-none items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...hold(() => onMoveLeftChange(true), () => onMoveLeftChange(false))}
          className="w-14 h-12 rounded-lg border border-[#505050]/60 bg-[#050505] text-[#f0f0f0] mono text-base font-bold active:bg-[#ffffff] active:text-[#000000]"
          aria-label="Move left"
        >
          ←
        </button>
        <button
          type="button"
          {...hold(() => onMoveRightChange(true), () => onMoveRightChange(false))}
          className="w-14 h-12 rounded-lg border border-[#505050]/60 bg-[#050505] text-[#f0f0f0] mono text-base font-bold active:bg-[#ffffff] active:text-[#000000]"
          aria-label="Move right"
        >
          →
        </button>
      </div>

      <button
        type="button"
        {...hold(onJumpStart, onJumpEnd)}
        className="flex-1 max-w-[10rem] h-12 rounded-lg border border-[#00A8FF] bg-[#00A8FF]/15 text-[#ffffff] mono text-xs uppercase tracking-[0.1em] font-semibold active:bg-[#00A8FF] active:text-[#000000]"
      >
        Jump ×2
      </button>
    </div>
  )
}
