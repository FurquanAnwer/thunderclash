import { create } from "zustand"

export interface Projectile {
  id: string
  x: number
  y: number
  width: number
  height: number
  velocityX: number
  velocityY: number
  type: "lightning" | "blast" | "meteor" | "shockwave" | "beam" | "ice" | "fire"
  damage: number
}

export interface Particle {
  id: string
  x: number
  y: number
  velocityX: number
  velocityY: number
  size: number
  color: string
  life: number
  maxLife: number
}

export interface BossConfig {
  name: string
  level: number
  maxHP: number
  damage: number
  speed: number
  enrageThreshold: number
  theme: {
    primary: string
    secondary: string
    accent: string
    glow: string
    background: string[]
    enragedBackground: string[]
  }
  attacks: string[]
}

export const BOSSES: BossConfig[] = [
  {
    name: "GRIMLOCK",
    level: 1,
    maxHP: 150,
    damage: 8,
    speed: 2,
    enrageThreshold: 0.35,
    theme: {
      primary: "#2a4a6a",
      secondary: "#4a8ab0",
      accent: "#00ccff",
      glow: "#00aaff",
      background: ["#0a1520", "#102030", "#0a1520"],
      enragedBackground: ["#0a1525", "#152535", "#0a1525"],
    },
    attacks: ["ice_blast", "ice_spike", "freeze_wave"],
  },
  {
    name: "TITANUS",
    level: 2,
    maxHP: 200,
    damage: 10,
    speed: 3,
    enrageThreshold: 0.4,
    theme: {
      primary: "#4a2866",
      secondary: "#6633aa",
      accent: "#ffcc00",
      glow: "#ff0066",
      background: ["#0a0a1a", "#1a0a2e", "#0a0a1a"],
      enragedBackground: ["#1a0505", "#2a0a1e", "#1a0505"],
    },
    attacks: ["blast", "meteor", "beam", "triple_blast"],
  },
  {
    name: "INFERNOX",
    level: 3,
    maxHP: 250,
    damage: 15,
    speed: 4.5,
    enrageThreshold: 0.45,
    theme: {
      primary: "#6a2020",
      secondary: "#aa4422",
      accent: "#ff6600",
      glow: "#ff3300",
      background: ["#1a0a05", "#2a1005", "#1a0a05"],
      enragedBackground: ["#2a0505", "#3a1010", "#2a0505"],
    },
    attacks: ["fire_blast", "meteor_shower", "flame_wave", "inferno_beam"],
  },
]

interface GameState {
  currentLevel: number
  currentBoss: BossConfig

  // Health
  playerHP: number
  maxPlayerHP: number
  enemyHP: number
  maxEnemyHP: number

  // Positions
  playerX: number
  playerY: number
  enemyX: number
  enemyY: number

  playerVelocityY: number
  enemyVelocityY: number
  isPlayerGrounded: boolean
  isEnemyGrounded: boolean

  // States
  isPlayerAttacking: boolean
  isEnemyAttacking: boolean
  isEnemyMeleeAttacking: boolean
  playerFacing: "left" | "right"
  specialCooldown: number
  gameOver: boolean
  victory: boolean
  isPaused: boolean
  showLevelComplete: boolean

  isEnemyEnraged: boolean

  // Projectiles & Effects
  projectiles: Projectile[]
  particles: Particle[]

  // Actions
  setPlayerPosition: (x: number, y: number) => void
  setPlayerFacing: (facing: "left" | "right") => void
  setPlayerAttacking: (attacking: boolean) => void
  setEnemyAttacking: (attacking: boolean) => void
  setEnemyMeleeAttacking: (attacking: boolean) => void
  setEnemyPosition: (x: number, y: number) => void
  setPlayerVelocityY: (velocity: number) => void
  setEnemyVelocityY: (velocity: number) => void
  setPlayerGrounded: (grounded: boolean) => void
  setEnemyGrounded: (grounded: boolean) => void
  setEnemyEnraged: (enraged: boolean) => void
  reducePlayerHP: (amount: number) => void
  reduceEnemyHP: (amount: number) => void
  setSpecialCooldown: (cooldown: number) => void
  addProjectile: (projectile: Projectile) => void
  removeProjectile: (id: string) => void
  addParticle: (particle: Particle) => void
  updateParticles: () => void
  setGameOver: (gameOver: boolean) => void
  setVictory: (victory: boolean) => void
  setPaused: (paused: boolean) => void
  setShowLevelComplete: (show: boolean) => void
  nextLevel: () => void
  resetGame: () => void
  resetToLevel: (level: number) => void
}

const getInitialState = (level = 1) => {
  const boss = BOSSES[level - 1] || BOSSES[0]
  return {
    currentLevel: level,
    currentBoss: boss,
    playerHP: 100,
    maxPlayerHP: 100,
    enemyHP: boss.maxHP,
    maxEnemyHP: boss.maxHP,
    playerX: 150,
    playerY: 300,
    enemyX: 600,
    enemyY: 280,
    playerVelocityY: 0,
    enemyVelocityY: 0,
    isPlayerGrounded: true,
    isEnemyGrounded: true,
    isPlayerAttacking: false,
    isEnemyAttacking: false,
    isEnemyMeleeAttacking: false,
    playerFacing: "right" as const,
    specialCooldown: 0,
    gameOver: false,
    victory: false,
    isPaused: false,
    showLevelComplete: false,
    isEnemyEnraged: false,
    projectiles: [],
    particles: [],
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  ...getInitialState(1),

  setPlayerPosition: (x, y) => set({ playerX: x, playerY: y }),
  setPlayerFacing: (facing) => set({ playerFacing: facing }),
  setPlayerAttacking: (attacking) => set({ isPlayerAttacking: attacking }),
  setEnemyAttacking: (attacking) => set({ isEnemyAttacking: attacking }),
  setEnemyMeleeAttacking: (attacking) => set({ isEnemyMeleeAttacking: attacking }),
  setEnemyPosition: (x, y) => set({ enemyX: x, enemyY: y }),
  setPlayerVelocityY: (velocity) => set({ playerVelocityY: velocity }),
  setEnemyVelocityY: (velocity) => set({ enemyVelocityY: velocity }),
  setPlayerGrounded: (grounded) => set({ isPlayerGrounded: grounded }),
  setEnemyGrounded: (grounded) => set({ isEnemyGrounded: grounded }),
  setEnemyEnraged: (enraged) => set({ isEnemyEnraged: enraged }),

  reducePlayerHP: (amount) =>
    set((state) => {
      const newHP = Math.max(0, state.playerHP - amount)
      return {
        playerHP: newHP,
        gameOver: newHP <= 0,
      }
    }),

  reduceEnemyHP: (amount) =>
    set((state) => {
      const newHP = Math.max(0, state.enemyHP - amount)
      const shouldEnrage = newHP < state.maxEnemyHP * state.currentBoss.enrageThreshold && !state.isEnemyEnraged

      if (newHP <= 0) {
        const isLastLevel = state.currentLevel >= BOSSES.length
        return {
          enemyHP: 0,
          victory: isLastLevel,
          showLevelComplete: !isLastLevel,
          isEnemyEnraged: shouldEnrage ? true : state.isEnemyEnraged,
        }
      }

      return {
        enemyHP: newHP,
        isEnemyEnraged: shouldEnrage ? true : state.isEnemyEnraged,
      }
    }),

  setSpecialCooldown: (cooldown) => set({ specialCooldown: cooldown }),

  addProjectile: (projectile) =>
    set((state) => ({
      projectiles: [...state.projectiles, projectile],
    })),

  removeProjectile: (id) =>
    set((state) => ({
      projectiles: state.projectiles.filter((p) => p.id !== id),
    })),

  addParticle: (particle) =>
    set((state) => ({
      particles: [...state.particles, particle],
    })),

  updateParticles: () =>
    set((state) => ({
      particles: state.particles
        .map((p) => ({
          ...p,
          x: p.x + p.velocityX,
          y: p.y + p.velocityY,
          life: p.life - 1,
        }))
        .filter((p) => p.life > 0),
    })),

  setGameOver: (gameOver) => set({ gameOver }),
  setVictory: (victory) => set({ victory }),
  setPaused: (paused) => set({ isPaused: paused }),
  setShowLevelComplete: (show) => set({ showLevelComplete: show }),

  nextLevel: () => {
    const state = get()
    const nextLevelNum = state.currentLevel + 1
    if (nextLevelNum <= BOSSES.length) {
      const boss = BOSSES[nextLevelNum - 1]
      set({
        currentLevel: nextLevelNum,
        currentBoss: boss,
        enemyHP: boss.maxHP,
        maxEnemyHP: boss.maxHP,
        playerHP: Math.min(state.playerHP + 30, state.maxPlayerHP), // Restore some HP
        playerX: 150,
        playerY: 300,
        enemyX: 600,
        enemyY: 280,
        playerVelocityY: 0,
        enemyVelocityY: 0,
        isPlayerGrounded: true,
        isEnemyGrounded: true,
        isPlayerAttacking: false,
        isEnemyAttacking: false,
        isEnemyMeleeAttacking: false,
        isEnemyEnraged: false,
        projectiles: [],
        particles: [],
        showLevelComplete: false,
        victory: false,
        gameOver: false,
      })
    }
  },

  resetGame: () => set(getInitialState(1)),

  resetToLevel: (level: number) => set(getInitialState(level)),
}))
