import assert from 'node:assert/strict'
import test from 'node:test'
import { createInitialState, updateRunnerSimulation } from '../src/game/web-runner/engine.js'
import { createBattleState, resolveBossTurn, resolvePlayerMove } from '../src/game/web-runner/battle.js'
import { DIFFICULTY_PRESETS, GAME_CONFIG } from '../src/game/web-runner/config.js'

const callbacks = {
  playSfx() {},
  onFinishCrossed: () => assert.fail('Unexpected finish'),
  onGameOver: (reason) => assert.fail(reason),
}

test('a tap is shorter than a held jump and only one airborne jump is allowed', () => {
  const tap = createInitialState(0)
  const hold = createInitialState(0)
  for (const state of [tap, hold]) {
    state.player.jumpBufferTimer = 0.12
    updateRunnerSimulation(state, 1 / 120, { jumpHeld: state === hold }, callbacks)
  }
  assert.ok(tap.player.vy > hold.player.vy)
  const player = hold.player
  for (let i = 0; i < 2; i++) {
    player.jumpBufferTimer = 0.12
    updateRunnerSimulation(hold, 1 / 120, { jumpHeld: true }, callbacks)
  }
  assert.equal(player.jumpsUsed, 2)
  assert.ok(player.jumpBufferTimer > 0)
})

for (const difficulty of Object.keys(DIFFICULTY_PRESETS)) {
  for (const right of [false, true]) {
    test(`${difficulty} runner reaches the gate at 750 m when ${right ? 'steering right' : 'centered'}`, () => {
      const state = createInitialState(0, difficulty)
      let finished = false
      const events = { ...callbacks, onFinishCrossed: () => { finished = true } }
      for (let i = 0; i < 7200 && !finished; i++) {
        const p = state.player
        if (p.onGround || (p.jumpsUsed === 1 && p.vy >= -200)) p.jumpBufferTimer = 0.12
        updateRunnerSimulation(state, 1 / 120, { right, jumpHeld: true }, events)
        if (!finished) assert.ok(state.distance < GAME_CONFIG.finishDistance)
      }
      assert.ok(finished)
      assert.equal(state.distance, 750)
      const { player, worldOffset } = state
      const travel = worldOffset + player.x - GAME_CONFIG.playerDefaultX
      assert.ok(Math.abs(travel - 750 * GAME_CONFIG.pixelsPerMeter) < 6)
      assert.ok(player.x + player.w >= state.finishLine.x)

      let battle = createBattleState(state)
      for (let i = 0; i < 12 && battle.bossHp > 0; i++) {
        const move = resolvePlayerMove(battle, battle.stance.weakMoveId)
        battle = move.nextState
        assert.ok(battle.stanceBroken)
        if (!battle.bossHp) break
        const turn = resolveBossTurn(battle)
        assert.ok(turn.newPlayerHp > 0)
        battle = { ...battle, playerHp: turn.newPlayerHp, stance: turn.nextStance, turnLock: false }
      }
      assert.equal(battle.bossHp, 0)
    })
  }
}

test('healing respects the HP cap, braces and consumes a charge', () => {
  const battle = createBattleState(createInitialState(0))
  battle.playerHp -= 10
  const { nextState } = resolvePlayerMove(battle, 'ship')
  assert.equal(nextState.playerHp, battle.playerMaxHp)
  assert.match(nextState.attackEffect.label, /\+10 HP/)
  assert.equal(nextState.healUses, battle.healUses - 1)
  assert.ok(nextState.shieldedNextTurn)
  assert.equal(resolvePlayerMove({ ...battle, healUses: 0 }, 'ship'), null)
})
