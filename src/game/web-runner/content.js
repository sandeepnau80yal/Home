/**
 * Customizable names, dialogue lines, collectibles, difficulty labels,
 * boss stances, achievements, and UI copy for /web.
 */

export const PLAYER_PROFILE = {
  heroName: 'SANDEEP',
  heroDisplay: 'Sandeep',
  badgeName: 'DEV',
  battleTitle: 'SANDEEP / DEV',
  level: 25,
  startingStrength: 15,
  defaultBuildLabel: 'Generalist',
}

export const BOSS_PROFILE = {
  name: 'UNEMPLOYMENT',
  demonNameplate: 'UNEMPLOYMENT',
  battleRoleTag: 'LV.99',
  finishBanner: 'FINISH LINE · BOSS GATE',
  encounterBanner: 'A WILD UNEMPLOYMENT APPEARED.',
}

export const DIFFICULTY_OPTIONS = [
  {
    id: 'chill',
    label: 'Chill',
    badge: '0.9×',
    hint: 'Relaxed pace and slower pursuit',
  },
  {
    id: 'senior',
    label: 'Standard',
    badge: '1.0×',
    hint: 'Balanced run and boss encounter',
  },
  {
    id: 'crunch',
    label: 'Crunch',
    badge: '1.2×',
    hint: 'Faster sprint and tougher boss',
  },
]

export const BUILD_ARCHETYPES = {
  systems: {
    id: 'systems',
    label: 'Systems',
    skills: ['C++', 'LINUX'],
    color: '#f0f0f0',
  },
  frontend: {
    id: 'frontend',
    label: 'Frontend',
    skills: ['JS', 'REACT', 'NODE'],
    color: '#00A8FF',
  },
  cloud: {
    id: 'cloud',
    label: 'Cloud',
    skills: ['AWS', 'GCP', 'PYTHON'],
    color: '#00A8FF',
  },
  fullstack: {
    id: 'fullstack',
    label: 'Full-Stack',
    skills: [],
    color: '#a0a0a0',
  },
}

export const UI_COPY = {
  backButton: 'Back to portfolio',
  stageBadgeRun: '04 / SECRET STAGE',
  stageBadgeBattle: '04 / BOSS BATTLE',
  rushBadgeText: 'BOSS NEAR',
  rushPopupText: 'FINAL SPRINT · SPEED UP',
  ready: {
    eyebrow: '04 / SECRET STAGE · /WEB',
    titleLead: 'Escape ',
    titleAccent: 'Unemployment.',
    subtitle:
      'Stack skills and shipped relics to build STRENGTH, outrun the backlog, and win the final duel.',
    startButton: 'Start Run',
  },
  paused: {
    eyebrow: 'Paused',
    title: 'Run on hold.',
    resumeButton: 'Resume',
    restartButton: 'Restart',
  },
  victory: {
    badge: 'Offer Letter Unlocked',
    titleLead: 'Unemployment ',
    titleAccent: 'defeated.',
    summaryTemplate: ({ heroDisplay, strength, projectsCount, buildLabel }) =>
      `${heroDisplay} (${buildLabel} Build) cleared the boss encounter with ${strength} STR and ${projectsCount} shipped relics.`,
    playAgainButton: 'Play Again',
  },
  gameOver: {
    newBestBadge: 'New High Score',
    title: 'Caught by Unemployment.',
    playAgainButton: 'Play Again',
  },
  battle: {
    turnPrompt: ({ bossName, stance, heroName, enraged }) => {
      const prefix = enraged ? `${bossName} is ENRAGED` : bossName
      return stance?.chargeNext
        ? [`${prefix} is charging ${stance.label}!`, `What will ${heroName} do?`]
        : [`${prefix} holds stance: ${stance?.label || 'READY'}.`, `What will ${heroName} do?`]
    },
    victoryDialogue: ({ heroDisplay, bossName, bonusScore }) => [
      `${bossName} fainted!`,
      `${heroDisplay} unlocked an offer letter (+${bonusScore} pts).`,
    ],
  },
  footerByState: {
    ready: 'SPACE / ENTER start · ← → difficulty · M mute · ESC exit',
    runner: 'SPACE ×2 jump · ← → steer · P pause · M mute · ESC exit',
    battle: '1–4 / ↑↓ select · ENTER confirm · M mute · ESC exit',
    end: 'SPACE / ENTER replay · M mute · ESC exit',
  },
}

export const SKILL_ITEMS = [
  { label: 'C++', color: '#e5e5e5', power: 6 },
  { label: 'JS', color: '#00A8FF', power: 6 },
  { label: 'PYTHON', color: '#e5e5e5', power: 5 },
  { label: 'REACT', color: '#00A8FF', power: 5 },
  { label: 'AWS', color: '#e5e5e5', power: 6 },
  { label: 'NODE', color: '#00A8FF', power: 5 },
  { label: 'LINUX', color: '#e5e5e5', power: 5 },
  { label: 'GCP', color: '#00A8FF', power: 5 },
]

export const PROJECT_RELICS = [
  { id: 'abyss', label: 'AbyssChat', color: '#00A8FF', strengthBonus: 12 },
  { id: 'ec2', label: 'Minecraft EC2', color: '#00A8FF', strengthBonus: 12 },
  { id: 'saycaster', label: 'SayCaster', color: '#00A8FF', strengthBonus: 12 },
  { id: 'oryn', label: 'OrynReader', color: '#00A8FF', strengthBonus: 12 },
]

export const WORLD_LABELS = {
  platforms: {
    socket: 'SOCKET.IO',
    react: 'REACT',
    ec2: 'AWS EC2',
    raycast: 'PYGAME',
    epub: 'EPUB.JS',
    linux: 'LINUX',
    docker: 'DOCKER',
  },
  enemies: {
    bug: 'BUG',
    nullptr: 'NULLPTR',
    memleak: 'MEMLEAK',
  },
  spikes: {
    segfault: 'SEGFAULT',
    notFound: '404',
    cors: 'CORS',
  },
  popups: {
    caffeineBoost: 'CAFFEINE +6 STR',
    prodBugHit: 'PROD BUG',
  },
}

export const DEATH_QUIPS = [
  'Unemployment caught you mid-PR review.',
  '404: Offer letter not found. Collect more skills next run.',
  'Your EC2 free tier expired mid-flight.',
  'Caught during a live whiteboard inversion of a binary tree.',
  'Ghosting HR struck from behind.',
  'Merged directly to main without tests — Unemployment noticed.',
]

export const ABYSS_DEATH_QUIP = 'Fell straight into an unclosed AbyssChat socket.'

export const BOSS_STANCES = [
  {
    id: 'memory_leak',
    label: 'MEMORY LEAK',
    statusPill: 'STANCE · MEMORY LEAK',
    weakMoveId: 'cpp',
    chargeNext: false,
  },
  {
    id: 'sync_freeze',
    label: 'BLOCKED THREAD',
    statusPill: 'STANCE · BLOCKED THREAD',
    weakMoveId: 'js',
    chargeNext: false,
  },
  {
    id: 'traffic_spike',
    label: 'TRAFFIC SPIKE',
    statusPill: 'CHARGING · TRAFFIC SPIKE',
    weakMoveId: 'aws',
    chargeNext: true,
  },
]

export const PLAYER_BATTLE_MOVES = [
  {
    id: 'cpp',
    key: '1',
    buttonTitle: '[1] C++ SLASH',
    buttonSubtitle: 'Pointer Crit',
    kind: 'attack',
    strengthScale: 0.9,
    baseDamage: 12,
    variance: 10,
    synergyWeights: { 'C++': 9, LINUX: 6 },
    effectColor: '#ffffff',
    formatEffect: ({ dmg, isWeakness }) =>
      isWeakness ? `-${dmg} HP · CRIT` : `-${dmg} HP`,
    formatDialogue: ({ heroDisplay, dmg, hasSynergy, isWeakness }) =>
      isWeakness
        ? [
            `${heroDisplay} used C++ Segfault Slash!`,
            `It's SUPER EFFECTIVE (-${dmg} HP)!`,
          ]
        : hasSynergy
          ? [`${heroDisplay} used C++ Segfault Slash!`, `Skill boost dealt ${dmg} DMG.`]
          : [`${heroDisplay} used C++ Segfault Slash!`, `Dealt ${dmg} DMG.`],
  },
  {
    id: 'js',
    key: '2',
    buttonTitle: '[2] JS SPAM',
    buttonSubtitle: '2–4x Async Hit',
    kind: 'multiHit',
    strengthScale: 0.78,
    minHits: 2,
    maxHits: 4,
    damagePerHit: 6,
    synergyWeights: { JS: 8, REACT: 6, NODE: 6 },
    effectColor: '#00A8FF',
    formatEffect: ({ dmg, hits, isWeakness }) =>
      isWeakness ? `-${dmg} HP · ${hits}× CRIT` : `-${dmg} HP · ${hits}×`,
    formatDialogue: ({ heroDisplay, dmg, hits, isWeakness }) =>
      isWeakness
        ? [`${heroDisplay} unleashed ${hits}× JS Async Spam!`, `It's SUPER EFFECTIVE (-${dmg} HP)!`]
        : [`${heroDisplay} unleashed ${hits}× JS Async Spam!`, `Flooded the loop for ${dmg} DMG.`],
  },
  {
    id: 'aws',
    key: '3',
    buttonTitle: '[3] AWS BEAM',
    buttonSubtitle: 'Cloud Scale DMG',
    kind: 'attack',
    strengthScale: 1.0,
    baseDamage: 16,
    variance: 12,
    synergyWeights: { AWS: 9, GCP: 7, PYTHON: 6 },
    effectColor: '#00A8FF',
    formatEffect: ({ dmg, isWeakness }) =>
      isWeakness ? `-${dmg} HP · CRIT` : `-${dmg} HP`,
    formatDialogue: ({ heroDisplay, dmg, isWeakness }) =>
      isWeakness
        ? [`${heroDisplay} fired AWS Deploy Beam!`, `It's SUPER EFFECTIVE (-${dmg} HP)!`]
        : [`${heroDisplay} fired AWS Deploy Beam!`, `Scaled prod cluster for ${dmg} DMG.`],
  },
  {
    id: 'ship',
    key: '4',
    buttonTitle: '[4] SHIP PROJECT',
    buttonSubtitle: ({ healUses }) => `+55 HP · Brace (${healUses})`,
    kind: 'heal',
    effectColor: '#00A8FF',
    formatEffect: ({ heal, strBuff }) => `+${heal} HP · +${strBuff} STR`,
    formatDialogue: ({ heroDisplay, heal, strBuff }) => [
      `${heroDisplay} shipped a side project!`,
      `+${heal} HP, +${strBuff} STR, and braced for impact.`,
    ],
  },
]

export const BOSS_ATTACKS = [
  {
    name: 'GHOSTING EMAIL',
    minDmg: 22,
    maxDmg: 31,
    line1: 'UNEMPLOYMENT used GHOSTING EMAIL!',
    line2: '"We\'ll keep your resume on file..."',
    color: '#9D4EDD',
  },
  {
    name: 'LEETCODE HARD',
    minDmg: 26,
    maxDmg: 36,
    line1: 'UNEMPLOYMENT used LEETCODE HARD!',
    line2: '"Optimize this NP-hard DP in 12 mins."',
    color: '#9D4EDD',
  },
  {
    name: 'ENTRY-LEVEL TRAP',
    minDmg: 24,
    maxDmg: 33,
    line1: 'UNEMPLOYMENT used ENTRY-LEVEL TRAP!',
    line2: 'Demands 5+ yrs in a 2-week-old framework.',
    color: '#9D4EDD',
  },
  {
    name: '3 AM AUTO-REJECT',
    minDmg: 24,
    maxDmg: 32,
    line1: 'UNEMPLOYMENT used 3 AM AUTO-REJECT!',
    line2: '"Unfortunately, after careful review..."',
    color: '#9D4EDD',
  },
  {
    name: 'FRIDAY DEPLOY',
    minDmg: 28,
    maxDmg: 38,
    line1: 'UNEMPLOYMENT used FRIDAY 5PM DEPLOY!',
    line2: 'Production caught fire before the weekend.',
    color: '#9D4EDD',
  },
  {
    name: 'UNPAID TAKE-HOME',
    minDmg: 25,
    maxDmg: 34,
    line1: 'UNEMPLOYMENT used UNPAID TAKE-HOME!',
    line2: '"Build a distributed Slack clone by Monday, pls."',
    color: '#9D4EDD',
  },
  {
    name: 'AI BUZZWORD QUIZ',
    minDmg: 23,
    maxDmg: 32,
    line1: 'UNEMPLOYMENT used AI BUZZWORD QUIZ!',
    line2: '"How would you add blockchain agents to this button?"',
    color: '#9D4EDD',
  },
]

export const ACHIEVEMENT_DEFS = [
  {
    id: 'untouchable',
    label: 'Zero Downtime',
    description: 'Cleared the run without taking hazard damage',
    test: ({ runner }) => runner.hitsTaken === 0,
  },
  {
    id: 'combo_king',
    label: 'Combo Streak',
    description: 'Maintained a 5×+ skill or bug-stomp streak',
    test: ({ runner }) => runner.maxCombo >= 5,
  },
  {
    id: 'shipper',
    label: 'Shipper',
    description: 'Collected 3+ portfolio project relics',
    test: ({ runner }) => runner.projectsCount >= 3,
  },
  {
    id: 'crunch_victor',
    label: 'Crunch Cleared',
    description: 'Cleared Boss Unemployment on Crunch mode',
    test: ({ runner }) => runner.difficulty === 'crunch',
  },
  {
    id: 'overclocked',
    label: '150+ STR',
    description: 'Finished encounter with 150+ STR',
    test: ({ battle }) => battle.strength >= 150,
  },
]
