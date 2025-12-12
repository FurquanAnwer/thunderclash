"use client"

import { useEffect, useRef, useCallback } from "react"
import { useGameStore, BOSSES } from "@/store/game-store"
import { useSound } from "@/hooks/use-sound"
import HealthBar from "./health-bar"
import GameControls from "./game-controls"
import GameOverModal from "./game-over-modal"
import LevelCompleteModal from "./level-complete-modal"
import { v4 as uuidv4 } from "uuid"

interface GameCanvasProps {
  onExit: () => void
}

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 450
const PLAYER_WIDTH = 60
const PLAYER_HEIGHT = 80
const ENEMY_WIDTH = 80
const ENEMY_HEIGHT = 100
const GROUND_Y = 320
const MOVE_SPEED = 6
const SPECIAL_COOLDOWN = 2000
const GRAVITY = 0.8
const PLAYER_JUMP_FORCE = -16
const ENEMY_JUMP_FORCE = -14
const ENEMY_MELEE_RANGE = 90
const ENEMY_CHASE_RANGE = 400

export default function GameCanvas({ onExit }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keysPressed = useRef<Set<string>>(new Set())
  const lastEnemyAttack = useRef<number>(0)
  const lastEnemyJump = useRef<number>(0)
  const lastEnemyMelee = useRef<number>(0)
  const animationFrameId = useRef<number>(0)
  const enemyBehaviorPhase = useRef<number>(0)

  const { playSound } = useSound()

  const {
    currentLevel,
    currentBoss,
    playerHP,
    maxPlayerHP,
    enemyHP,
    maxEnemyHP,
    playerX,
    playerY,
    enemyX,
    enemyY,
    playerVelocityY,
    enemyVelocityY,
    isPlayerGrounded,
    isEnemyGrounded,
    isPlayerAttacking,
    isEnemyAttacking,
    isEnemyMeleeAttacking,
    isEnemyEnraged,
    playerFacing,
    specialCooldown,
    gameOver,
    victory,
    showLevelComplete,
    projectiles,
    particles,
    setPlayerPosition,
    setPlayerFacing,
    setPlayerAttacking,
    setEnemyAttacking,
    setEnemyMeleeAttacking,
    setEnemyPosition,
    setPlayerVelocityY,
    setEnemyVelocityY,
    setPlayerGrounded,
    setEnemyGrounded,
    reducePlayerHP,
    reduceEnemyHP,
    setSpecialCooldown,
    addProjectile,
    removeProjectile,
    addParticle,
    updateParticles,
    resetGame,
    nextLevel,
  } = useGameStore()

  const createParticles = useCallback(
    (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        addParticle({
          id: uuidv4(),
          x,
          y,
          velocityX: (Math.random() - 0.5) * 8,
          velocityY: (Math.random() - 0.5) * 8,
          size: Math.random() * 6 + 2,
          color,
          life: 30,
          maxLife: 30,
        })
      }
    },
    [addParticle],
  )

  const playerJump = useCallback(() => {
    if (!isPlayerGrounded) return
    setPlayerVelocityY(PLAYER_JUMP_FORCE)
    setPlayerGrounded(false)
    playSound("playerAttack")
  }, [isPlayerGrounded, setPlayerVelocityY, setPlayerGrounded, playSound])

  const playerAttack = useCallback(() => {
    if (isPlayerAttacking) return
    setPlayerAttacking(true)
    playSound("playerAttack")

    const attackRange = 100
    const distance = Math.abs(playerX - enemyX)
    const verticalDistance = Math.abs(playerY - enemyY)
    if (distance < attackRange && verticalDistance < 60) {
      reduceEnemyHP(15)
      createParticles(enemyX, enemyY + 40, currentBoss.theme.accent, 10)
      playSound("enemyHit")
    }

    setTimeout(() => setPlayerAttacking(false), 300)
  }, [
    isPlayerAttacking,
    playerX,
    playerY,
    enemyX,
    enemyY,
    setPlayerAttacking,
    reduceEnemyHP,
    createParticles,
    playSound,
    currentBoss,
  ])

  const lightningStrike = useCallback(() => {
    if (specialCooldown > 0) return
    setSpecialCooldown(SPECIAL_COOLDOWN)
    playSound("lightningStrike")

    addProjectile({
      id: uuidv4(),
      x: playerX + PLAYER_WIDTH / 2,
      y: playerY,
      width: 30,
      height: 200,
      velocityX: playerFacing === "right" ? 15 : -15,
      velocityY: 0,
      type: "lightning",
      damage: 35,
    })

    createParticles(playerX + PLAYER_WIDTH / 2, playerY + 40, "#00ffff", 15)
  }, [specialCooldown, playerX, playerY, playerFacing, setSpecialCooldown, addProjectile, createParticles, playSound])

  const enemyAttack = useCallback(() => {
    const now = Date.now()
    const attackInterval = isEnemyEnraged ? 600 : 1200 - (currentLevel - 1) * 200
    if (now - lastEnemyAttack.current < attackInterval) return

    lastEnemyAttack.current = now
    setEnemyAttacking(true)

    const attackPattern = enemyBehaviorPhase.current % (isEnemyEnraged ? 6 : 4)
    enemyBehaviorPhase.current++

    const directionX = playerX < enemyX ? -1 : 1

    if (currentLevel === 1) {
      // Grimlock - Ice attacks
      if (attackPattern === 0 || attackPattern === 2) {
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: enemyX,
          y: enemyY + 40,
          width: 25,
          height: 25,
          velocityX: directionX * 7,
          velocityY: 0,
          type: "ice",
          damage: currentBoss.damage,
        })
      } else if (attackPattern === 1) {
        // Ice spike barrage
        playSound("enemyMeteor")
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            addProjectile({
              id: uuidv4(),
              x: playerX + (Math.random() - 0.5) * 100,
              y: -20,
              width: 20,
              height: 40,
              velocityX: 0,
              velocityY: 6,
              type: "ice",
              damage: currentBoss.damage - 2,
            })
          }, i * 200)
        }
      } else if (attackPattern === 3 && isEnemyEnraged) {
        // Freeze wave
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: enemyX - 100,
          y: GROUND_Y + 60,
          width: 200,
          height: 30,
          velocityX: directionX * 10,
          velocityY: 0,
          type: "shockwave",
          damage: currentBoss.damage + 5,
        })
      }
    } else if (currentLevel === 2) {
      // Titanus - Cosmic attacks (existing behavior)
      if (attackPattern === 0) {
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: enemyX,
          y: enemyY + 40,
          width: 20,
          height: 20,
          velocityX: directionX * 8,
          velocityY: 0,
          type: "blast",
          damage: currentBoss.damage,
        })
      } else if (attackPattern === 1) {
        playSound("enemyMeteor")
        const meteorCount = isEnemyEnraged ? 4 : 2
        for (let i = 0; i < meteorCount; i++) {
          setTimeout(() => {
            addProjectile({
              id: uuidv4(),
              x: playerX + (Math.random() - 0.5) * 150,
              y: -30,
              width: 35,
              height: 35,
              velocityX: (Math.random() - 0.5) * 2,
              velocityY: 7 + Math.random() * 3,
              type: "meteor",
              damage: currentBoss.damage + 3,
            })
          }, i * 250)
        }
      } else if (attackPattern === 2 && isEnemyEnraged) {
        // Triple rapid blast
        playSound("enemyBlast")
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            addProjectile({
              id: uuidv4(),
              x: enemyX,
              y: enemyY + 30 + i * 15,
              width: 18,
              height: 18,
              velocityX: directionX * 10,
              velocityY: (i - 1) * 2,
              type: "blast",
              damage: currentBoss.damage - 2,
            })
          }, i * 100)
        }
      } else if (attackPattern === 3) {
        // Beam attack
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: directionX > 0 ? enemyX + ENEMY_WIDTH : enemyX - 300,
          y: enemyY + 35,
          width: 300,
          height: 20,
          velocityX: 0,
          velocityY: 0,
          type: "beam",
          damage: currentBoss.damage + 8,
        })
        setTimeout(() => {
          removeProjectile
        }, 500)
      }
    } else if (currentLevel === 3) {
      // Infernox - Fire attacks (most aggressive)
      if (attackPattern === 0 || attackPattern === 4) {
        // Fire blast
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: enemyX,
          y: enemyY + 40,
          width: 30,
          height: 30,
          velocityX: directionX * 10,
          velocityY: 0,
          type: "fire",
          damage: currentBoss.damage,
        })
      } else if (attackPattern === 1 || attackPattern === 5) {
        // Meteor shower
        playSound("enemyMeteor")
        const meteorCount = isEnemyEnraged ? 6 : 4
        for (let i = 0; i < meteorCount; i++) {
          setTimeout(() => {
            addProjectile({
              id: uuidv4(),
              x: Math.random() * CANVAS_WIDTH,
              y: -30,
              width: 40,
              height: 40,
              velocityX: (Math.random() - 0.5) * 3,
              velocityY: 9 + Math.random() * 3,
              type: "fire",
              damage: currentBoss.damage,
            })
          }, i * 150)
        }
      } else if (attackPattern === 2) {
        // Flame wave
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: enemyX - 50,
          y: GROUND_Y + 50,
          width: 150,
          height: 40,
          velocityX: directionX * 12,
          velocityY: 0,
          type: "shockwave",
          damage: currentBoss.damage + 5,
        })
      } else if (attackPattern === 3 && isEnemyEnraged) {
        // Inferno beam
        playSound("enemyBlast")
        addProjectile({
          id: uuidv4(),
          x: directionX > 0 ? enemyX + ENEMY_WIDTH : enemyX - 400,
          y: enemyY + 30,
          width: 400,
          height: 35,
          velocityX: 0,
          velocityY: 0,
          type: "beam",
          damage: currentBoss.damage + 12,
        })
      }
    }

    setTimeout(() => setEnemyAttacking(false), 400)
  }, [
    enemyX,
    enemyY,
    playerX,
    isEnemyEnraged,
    currentLevel,
    currentBoss,
    setEnemyAttacking,
    addProjectile,
    playSound,
    removeProjectile,
  ])

  const enemyMeleeAttack = useCallback(() => {
    const now = Date.now()
    const meleeInterval = isEnemyEnraged ? 400 : 800 - (currentLevel - 1) * 100
    if (now - lastEnemyMelee.current < meleeInterval) return

    const distance = Math.abs(playerX - enemyX)
    const verticalDistance = Math.abs(playerY - enemyY)
    if (distance < ENEMY_MELEE_RANGE && verticalDistance < 60) {
      lastEnemyMelee.current = now
      setEnemyMeleeAttacking(true)
      playSound("playerHit")

      const meleeDamage = isEnemyEnraged ? currentBoss.damage + 8 : currentBoss.damage + 2
      reducePlayerHP(meleeDamage)
      createParticles(playerX + PLAYER_WIDTH / 2, playerY + 30, currentBoss.theme.glow, 8)

      setTimeout(() => setEnemyMeleeAttacking(false), 300)
    }
  }, [
    playerX,
    playerY,
    enemyX,
    enemyY,
    isEnemyEnraged,
    currentLevel,
    currentBoss,
    setEnemyMeleeAttacking,
    reducePlayerHP,
    createParticles,
    playSound,
  ])

  const enemyJump = useCallback(() => {
    const now = Date.now()
    const jumpInterval = isEnemyEnraged ? 2000 : 4000 - (currentLevel - 1) * 500
    if (now - lastEnemyJump.current < jumpInterval || !isEnemyGrounded) return

    if (Math.random() < 0.4 || !isPlayerGrounded) {
      lastEnemyJump.current = now
      setEnemyVelocityY(ENEMY_JUMP_FORCE - (currentLevel - 1) * 2)
      setEnemyGrounded(false)
    }
  }, [isEnemyGrounded, isPlayerGrounded, isEnemyEnraged, currentLevel, setEnemyVelocityY, setEnemyGrounded])

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Background based on current boss theme
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
      const bgColors = isEnemyEnraged ? currentBoss.theme.enragedBackground : currentBoss.theme.background
      gradient.addColorStop(0, bgColors[0])
      gradient.addColorStop(0.5, bgColors[1])
      gradient.addColorStop(1, bgColors[2])
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Ground with theme color
      const groundColor = isEnemyEnraged ? currentBoss.theme.enragedBackground[1] : currentBoss.theme.background[1]
      ctx.fillStyle = groundColor
      ctx.fillRect(0, GROUND_Y + PLAYER_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y - PLAYER_HEIGHT)

      ctx.fillStyle = currentBoss.theme.accent
      ctx.font = "bold 16px sans-serif"
      ctx.textAlign = "left"
      ctx.fillText(`LEVEL ${currentLevel}`, 20, 30)
      ctx.fillStyle = "#ffffff"
      ctx.font = "14px sans-serif"
      ctx.fillText(currentBoss.name, 20, 50)

      // Particles
      particles.forEach((p) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.life / p.maxLife
        ctx.fill()
        ctx.globalAlpha = 1
      })

      // Projectiles with level-specific colors
      projectiles.forEach((p) => {
        ctx.save()
        if (p.type === "lightning") {
          ctx.strokeStyle = "#00ffff"
          ctx.lineWidth = 4
          ctx.shadowColor = "#00ffff"
          ctx.shadowBlur = 20
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          for (let i = 0; i < 10; i++) {
            ctx.lineTo(p.x + (Math.random() - 0.5) * 30, p.y + i * 20)
          }
          ctx.stroke()
        } else if (p.type === "ice") {
          // Ice projectile - blue/cyan
          ctx.fillStyle = "#00ccff"
          ctx.shadowColor = "#00aaff"
          ctx.shadowBlur = 15
          ctx.beginPath()
          ctx.moveTo(p.x, p.y - p.height / 2)
          ctx.lineTo(p.x + p.width / 2, p.y)
          ctx.lineTo(p.x, p.y + p.height / 2)
          ctx.lineTo(p.x - p.width / 2, p.y)
          ctx.closePath()
          ctx.fill()
        } else if (p.type === "fire") {
          // Fire projectile - orange/red
          ctx.fillStyle = "#ff6600"
          ctx.shadowColor = "#ff3300"
          ctx.shadowBlur = 20
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = "#ffcc00"
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.width / 4, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.type === "blast") {
          ctx.fillStyle = currentBoss.theme.glow
          ctx.shadowColor = currentBoss.theme.glow
          ctx.shadowBlur = 15
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.type === "meteor") {
          const meteorGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.width / 2)
          meteorGradient.addColorStop(0, currentBoss.theme.accent)
          meteorGradient.addColorStop(1, currentBoss.theme.glow)
          ctx.fillStyle = meteorGradient
          ctx.shadowColor = currentBoss.theme.glow
          ctx.shadowBlur = 25
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.type === "shockwave") {
          const shockwaveColor =
            currentLevel === 1 ? "#00ccff" : currentLevel === 3 ? "#ff6600" : currentBoss.theme.glow
          ctx.fillStyle = shockwaveColor
          ctx.shadowColor = shockwaveColor
          ctx.shadowBlur = 20
          ctx.globalAlpha = 0.7
          ctx.fillRect(p.x, p.y - p.height / 2, p.width, p.height)
          ctx.globalAlpha = 1
        } else if (p.type === "beam") {
          const beamColor = currentLevel === 3 ? "#ff3300" : currentBoss.theme.glow
          ctx.fillStyle = beamColor
          ctx.shadowColor = beamColor
          ctx.shadowBlur = 30
          ctx.globalAlpha = 0.8
          ctx.fillRect(p.x, p.y - p.height / 2, p.width, p.height)
          ctx.globalAlpha = 1
        }
        ctx.restore()
      })

      // Draw Player (Thunder Warrior) - same as before
      ctx.save()
      if (playerFacing === "left") {
        ctx.translate(playerX + PLAYER_WIDTH, 0)
        ctx.scale(-1, 1)
        ctx.translate(-playerX, 0)
      }

      ctx.fillStyle = "#1e3a5f"
      ctx.fillRect(playerX + 15, playerY + 25, 30, 40)

      ctx.fillStyle = "#2a5a8f"
      ctx.fillRect(playerX + 10, playerY + 25, 40, 8)

      ctx.fillStyle = "#ffcc99"
      ctx.beginPath()
      ctx.arc(playerX + 30, playerY + 15, 12, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = "#4a4a4a"
      ctx.beginPath()
      ctx.ellipse(playerX + 30, playerY + 8, 14, 8, 0, Math.PI, 2 * Math.PI)
      ctx.fill()

      ctx.fillStyle = isPlayerAttacking ? "#ff0000" : "#00ffff"
      ctx.shadowColor = isPlayerAttacking ? "#ff0000" : "#00ffff"
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(playerX + 26, playerY + 13, 2, 0, Math.PI * 2)
      ctx.arc(playerX + 34, playerY + 13, 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      ctx.fillStyle = "#8b0000"
      ctx.beginPath()
      ctx.moveTo(playerX + 45, playerY + 25)
      ctx.quadraticCurveTo(playerX + 70, playerY + 35, playerX + 55, playerY + 55)
      ctx.quadraticCurveTo(playerX + 45, playerY + 45, playerX + 45, playerY + 35)
      ctx.fill()

      const hammerRotation = isPlayerAttacking ? -0.8 : 0
      ctx.save()
      ctx.translate(playerX + 45, playerY + 40)
      ctx.rotate(hammerRotation)

      ctx.fillStyle = "#8b4513"
      ctx.fillRect(-3, 0, 6, 35)

      ctx.fillStyle = "#4a4a6a"
      ctx.shadowColor = "#00ffff"
      ctx.shadowBlur = isPlayerAttacking ? 20 : 8
      ctx.fillRect(-12, 30, 24, 15)

      if (isPlayerAttacking) {
        ctx.fillStyle = "#00ffff"
        ctx.beginPath()
        ctx.arc(0, 37, 20, 0, Math.PI * 2)
        ctx.globalAlpha = 0.3
        ctx.fill()
        ctx.globalAlpha = 1
      }
      ctx.shadowBlur = 0
      ctx.restore()

      ctx.fillStyle = "#1e3a5f"
      ctx.fillRect(playerX + 15, playerY + 65, 10, 15)
      ctx.fillRect(playerX + 35, playerY + 65, 10, 15)

      ctx.fillStyle = "#3a3a3a"
      ctx.fillRect(playerX + 13, playerY + 77, 14, 5)
      ctx.fillRect(playerX + 33, playerY + 77, 14, 5)

      ctx.restore()

      const enemyBodyColor = isEnemyEnraged ? currentBoss.theme.glow : currentBoss.theme.primary
      const enemyArmorColor = isEnemyEnraged ? currentBoss.theme.accent : currentBoss.theme.secondary
      const enemyFacingLeft = playerX < enemyX

      ctx.save()
      if (!enemyFacingLeft) {
        ctx.translate(enemyX + ENEMY_WIDTH, 0)
        ctx.scale(-1, 1)
        ctx.translate(-enemyX - ENEMY_WIDTH, 0)
      }

      // Body
      ctx.fillStyle = enemyBodyColor
      ctx.fillRect(enemyX + 15, enemyY + 30, 50, 55)

      // Shoulder armor
      ctx.fillStyle = enemyArmorColor
      ctx.fillRect(enemyX + 10, enemyY + 30, 60, 10)
      ctx.fillStyle = currentBoss.theme.accent
      ctx.fillRect(enemyX + 35, enemyY + 32, 10, 6)

      // Head
      ctx.fillStyle = isEnemyEnraged ? currentBoss.theme.glow : currentBoss.theme.secondary
      ctx.beginPath()
      ctx.arc(enemyX + 40, enemyY + 20, isEnemyEnraged ? 22 : 20, 0, Math.PI * 2)
      ctx.fill()

      // Level-specific head features
      if (currentLevel === 1) {
        // Grimlock - ice crown
        ctx.fillStyle = "#00ccff"
        ctx.beginPath()
        ctx.moveTo(enemyX + 25, enemyY + 5)
        ctx.lineTo(enemyX + 30, enemyY - 10)
        ctx.lineTo(enemyX + 35, enemyY + 5)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(enemyX + 35, enemyY + 3)
        ctx.lineTo(enemyX + 40, enemyY - 15)
        ctx.lineTo(enemyX + 45, enemyY + 3)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(enemyX + 45, enemyY + 5)
        ctx.lineTo(enemyX + 50, enemyY - 10)
        ctx.lineTo(enemyX + 55, enemyY + 5)
        ctx.fill()
      } else if (currentLevel === 2) {
        // Titanus - chin guard
        ctx.fillStyle = isEnemyEnraged ? "#8a2059" : "#6a4089"
        ctx.beginPath()
        ctx.moveTo(enemyX + 25, enemyY + 28)
        ctx.lineTo(enemyX + 40, enemyY + 45)
        ctx.lineTo(enemyX + 55, enemyY + 28)
        ctx.fill()
      } else if (currentLevel === 3) {
        // Infernox - flame horns
        ctx.fillStyle = "#ff6600"
        ctx.shadowColor = "#ff3300"
        ctx.shadowBlur = 15
        ctx.beginPath()
        ctx.moveTo(enemyX + 20, enemyY + 10)
        ctx.quadraticCurveTo(enemyX + 15, enemyY - 20, enemyX + 25, enemyY - 15)
        ctx.lineTo(enemyX + 30, enemyY + 5)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(enemyX + 60, enemyY + 10)
        ctx.quadraticCurveTo(enemyX + 65, enemyY - 20, enemyX + 55, enemyY - 15)
        ctx.lineTo(enemyX + 50, enemyY + 5)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Enraged aura
      if (isEnemyEnraged) {
        ctx.shadowColor = currentBoss.theme.glow
        ctx.shadowBlur = 40
        ctx.strokeStyle = currentBoss.theme.glow
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(enemyX + 40, enemyY + 50, 60, 0, Math.PI * 2)
        ctx.stroke()
        ctx.shadowBlur = 0
      }

      // Eyes
      ctx.fillStyle = isEnemyEnraged
        ? "#ff0000"
        : isEnemyAttacking || isEnemyMeleeAttacking
          ? "#ff0000"
          : currentBoss.theme.accent
      ctx.shadowColor = isEnemyEnraged ? "#ff0000" : currentBoss.theme.accent
      ctx.shadowBlur = isEnemyEnraged ? 25 : isEnemyAttacking || isEnemyMeleeAttacking ? 15 : 5
      ctx.beginPath()
      ctx.arc(enemyX + 32, enemyY + 18, isEnemyEnraged ? 5 : 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(enemyX + 48, enemyY + 18, isEnemyEnraged ? 5 : 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      // Weapon arm (gauntlet/claw based on level)
      const punchOffset = isEnemyMeleeAttacking ? -35 : 0
      ctx.fillStyle = currentBoss.theme.accent
      ctx.shadowColor = currentBoss.theme.glow
      ctx.shadowBlur = isEnemyEnraged ? 20 : 10
      ctx.fillRect(enemyX - 5 + punchOffset, enemyY + 40, 20, 30)
      ctx.shadowBlur = 0

      if (isEnemyMeleeAttacking) {
        ctx.shadowColor = currentBoss.theme.glow
        ctx.shadowBlur = 30
        ctx.fillStyle = `${currentBoss.theme.glow}80`
        ctx.beginPath()
        ctx.arc(enemyX - 5 + punchOffset, enemyY + 55, 25, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Level-specific weapon details
      if (currentLevel === 1) {
        // Grimlock - ice crystals on gauntlet
        ctx.fillStyle = "#00ccff"
        ctx.shadowColor = "#00aaff"
        ctx.shadowBlur = 8
        for (let i = 0; i < 4; i++) {
          ctx.beginPath()
          ctx.arc(enemyX + punchOffset + (i % 2) * 10, enemyY + 45 + Math.floor(i / 2) * 12, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (currentLevel === 2) {
        // Titanus - infinity stones
        const stoneColors = ["#ff0066", "#00ffff", "#ff6600", "#00ff66", "#9933ff", "#ffff00"]
        stoneColors.forEach((color, i) => {
          ctx.fillStyle = color
          ctx.shadowColor = color
          ctx.shadowBlur = isEnemyEnraged || isEnemyMeleeAttacking ? 15 : 8
          ctx.beginPath()
          ctx.arc(
            enemyX + 2 + punchOffset + (i % 2) * 8,
            enemyY + 48 + Math.floor(i / 2) * 8,
            isEnemyEnraged ? 4 : 3,
            0,
            Math.PI * 2,
          )
          ctx.fill()
        })
      } else if (currentLevel === 3) {
        // Infernox - flame claws
        ctx.fillStyle = "#ff3300"
        ctx.shadowColor = "#ff6600"
        ctx.shadowBlur = 15
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(enemyX - 10 + punchOffset + i * 8, enemyY + 70)
          ctx.lineTo(enemyX - 15 + punchOffset + i * 8, enemyY + 85)
          ctx.lineTo(enemyX - 5 + punchOffset + i * 8, enemyY + 70)
          ctx.fill()
        }
      }
      ctx.shadowBlur = 0

      // Other arm
      ctx.fillStyle = enemyBodyColor
      ctx.fillRect(enemyX + 65, enemyY + 40, 15, 35)

      // Legs
      ctx.fillStyle = isEnemyEnraged ? currentBoss.theme.primary : `${currentBoss.theme.primary}cc`
      ctx.fillRect(enemyX + 20, enemyY + 85, 15, 20)
      ctx.fillRect(enemyX + 45, enemyY + 85, 15, 20)

      // Feet
      ctx.fillStyle = currentBoss.theme.accent
      ctx.fillRect(enemyX + 18, enemyY + 100, 19, 5)
      ctx.fillRect(enemyX + 43, enemyY + 100, 19, 5)

      ctx.restore()

      // Enraged label
      if (isEnemyEnraged) {
        ctx.fillStyle = currentBoss.theme.glow
        ctx.shadowColor = currentBoss.theme.glow
        ctx.shadowBlur = 10
        ctx.font = "bold 14px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText("ENRAGED!", enemyX + 40, enemyY - 15)
        ctx.shadowBlur = 0
      }
    },
    [
      playerX,
      playerY,
      enemyX,
      enemyY,
      playerFacing,
      isPlayerAttacking,
      isEnemyAttacking,
      isEnemyMeleeAttacking,
      isEnemyEnraged,
      projectiles,
      particles,
      currentLevel,
      currentBoss,
    ],
  )

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const gameLoop = () => {
      if (gameOver || victory || showLevelComplete) {
        draw(ctx)
        return
      }

      // Player movement
      let newPlayerX = playerX
      let newPlayerY = playerY
      let newPlayerVelocityY = playerVelocityY

      if (keysPressed.current.has("ArrowLeft") || keysPressed.current.has("a")) {
        newPlayerX = Math.max(0, playerX - MOVE_SPEED)
        setPlayerFacing("left")
      }
      if (keysPressed.current.has("ArrowRight") || keysPressed.current.has("d")) {
        newPlayerX = Math.min(CANVAS_WIDTH - PLAYER_WIDTH, playerX + MOVE_SPEED)
        setPlayerFacing("right")
      }

      // Player gravity
      if (!isPlayerGrounded) {
        newPlayerVelocityY += GRAVITY
        newPlayerY += newPlayerVelocityY

        if (newPlayerY >= GROUND_Y) {
          newPlayerY = GROUND_Y
          newPlayerVelocityY = 0
          setPlayerGrounded(true)
        }
        setPlayerVelocityY(newPlayerVelocityY)
      }

      setPlayerPosition(newPlayerX, newPlayerY)

      // Enemy AI - chase and attack (speed based on boss config)
      let newEnemyX = enemyX
      let newEnemyY = enemyY
      let newEnemyVelocityY = enemyVelocityY
      const distanceToPlayer = Math.abs(playerX - enemyX)

      // Chase player with boss-specific speed
      const chaseSpeed = isEnemyEnraged ? currentBoss.speed * 1.8 : currentBoss.speed
      if (distanceToPlayer < ENEMY_CHASE_RANGE && distanceToPlayer > ENEMY_MELEE_RANGE) {
        if (playerX < enemyX) {
          newEnemyX = Math.max(0, enemyX - chaseSpeed)
        } else {
          newEnemyX = Math.min(CANVAS_WIDTH - ENEMY_WIDTH, enemyX + chaseSpeed)
        }
      }

      // Enemy gravity
      if (!isEnemyGrounded) {
        newEnemyVelocityY += GRAVITY
        newEnemyY += newEnemyVelocityY

        if (newEnemyY >= GROUND_Y - 20) {
          newEnemyY = GROUND_Y - 20
          newEnemyVelocityY = 0
          setEnemyGrounded(true)

          // Ground pound when enraged
          if (isEnemyEnraged && Math.random() < 0.5) {
            playSound("enemyBlast")
            addProjectile({
              id: uuidv4(),
              x: newEnemyX - 50,
              y: GROUND_Y + 60,
              width: ENEMY_WIDTH + 100,
              height: 30,
              velocityX: 0,
              velocityY: 0,
              type: "shockwave",
              damage: currentBoss.damage + 5,
            })
            setTimeout(() => {
              useGameStore.getState().removeProjectile
            }, 800)
          }
        }
        setEnemyVelocityY(newEnemyVelocityY)
      }

      setEnemyPosition(newEnemyX, newEnemyY)

      // Enemy behaviors
      enemyAttack()
      enemyMeleeAttack()
      enemyJump()

      // Update projectiles and check collisions
      const updatedProjectiles = projectiles
        .map((p) => ({
          ...p,
          x: p.x + p.velocityX,
          y: p.y + p.velocityY,
        }))
        .filter((p) => {
          // Remove off-screen projectiles
          if (p.x < -50 || p.x > CANVAS_WIDTH + 50 || p.y > CANVAS_HEIGHT + 50) {
            return false
          }

          // Check collision with enemy (lightning)
          if (p.type === "lightning") {
            const hitEnemy =
              p.x > enemyX && p.x < enemyX + ENEMY_WIDTH && p.y < enemyY + ENEMY_HEIGHT && p.y + p.height > enemyY

            if (hitEnemy) {
              reduceEnemyHP(p.damage)
              createParticles(enemyX + ENEMY_WIDTH / 2, enemyY + 40, "#00ffff", 20)
              playSound("enemyHit")
              return false
            }
          }

          // Check collision with player (enemy projectiles)
          if (["blast", "meteor", "shockwave", "beam", "ice", "fire"].includes(p.type)) {
            const hitPlayer =
              p.x < playerX + PLAYER_WIDTH &&
              p.x + p.width > playerX &&
              p.y < playerY + PLAYER_HEIGHT &&
              p.y + p.height > playerY

            if (hitPlayer) {
              reducePlayerHP(p.damage)
              const particleColor =
                p.type === "ice" ? "#00ccff" : p.type === "fire" ? "#ff6600" : currentBoss.theme.glow
              createParticles(playerX + PLAYER_WIDTH / 2, playerY + 40, particleColor, 10)
              playSound("playerHit")
              return false
            }
          }

          return true
        })

      // Update store with filtered projectiles
      updatedProjectiles.forEach((p) => {
        const existing = projectiles.find((ep) => ep.id === p.id)
        if (existing && (existing.x !== p.x || existing.y !== p.y)) {
          removeProjectile(p.id)
          addProjectile(p)
        }
      })

      // Remove projectiles that were filtered out
      projectiles.forEach((p) => {
        if (!updatedProjectiles.find((up) => up.id === p.id)) {
          removeProjectile(p.id)
        }
      })

      updateParticles()
      draw(ctx)

      animationFrameId.current = requestAnimationFrame(gameLoop)
    }

    animationFrameId.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current)
      }
    }
  }, [
    playerX,
    playerY,
    enemyX,
    enemyY,
    playerVelocityY,
    enemyVelocityY,
    isPlayerGrounded,
    isEnemyGrounded,
    gameOver,
    victory,
    showLevelComplete,
    projectiles,
    particles,
    isEnemyEnraged,
    currentBoss,
    setPlayerPosition,
    setPlayerFacing,
    setEnemyPosition,
    setPlayerVelocityY,
    setEnemyVelocityY,
    setPlayerGrounded,
    setEnemyGrounded,
    reducePlayerHP,
    reduceEnemyHP,
    removeProjectile,
    addProjectile,
    updateParticles,
    draw,
    enemyAttack,
    enemyMeleeAttack,
    enemyJump,
    createParticles,
    playSound,
  ])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase())

      if (e.key === " " || e.key === "Space") {
        e.preventDefault()
        playerAttack()
      }
      if (e.key.toLowerCase() === "e") {
        lightningStrike()
      }
      if (e.key.toLowerCase() === "w" || e.key === "ArrowUp") {
        playerJump()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase())
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [playerAttack, lightningStrike, playerJump])

  // Cooldown timer
  useEffect(() => {
    if (specialCooldown > 0) {
      const timer = setTimeout(() => {
        setSpecialCooldown(Math.max(0, specialCooldown - 100))
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [specialCooldown, setSpecialCooldown])

  // Sound effects for game end
  useEffect(() => {
    if (victory) {
      playSound("victory")
    } else if (gameOver) {
      playSound("gameOver")
    } else if (showLevelComplete) {
      playSound("victory")
    }
  }, [victory, gameOver, showLevelComplete, playSound])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      {/* Health Bars */}
      <div className="w-full max-w-[800px] flex justify-between items-center mb-4 px-4">
        <HealthBar current={playerHP} max={maxPlayerHP} label="Thunder Warrior" color="cyan" />
        <HealthBar
          current={enemyHP}
          max={maxEnemyHP}
          label={currentBoss.name}
          color={currentLevel === 1 ? "blue" : currentLevel === 3 ? "orange" : "purple"}
          isEnemy
        />
      </div>

      {/* Game Canvas */}
      <div className="relative rounded-lg overflow-hidden border-4 border-slate-700 shadow-2xl">
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="bg-slate-900" />

        {/* Special Cooldown Indicator */}
        {specialCooldown > 0 && (
          <div className="absolute top-4 left-4 bg-black/70 px-3 py-1 rounded-full">
            <span className="text-purple-400 text-sm font-bold">Lightning: {(specialCooldown / 1000).toFixed(1)}s</span>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <GameControls
        onMoveLeft={() => keysPressed.current.add("arrowleft")}
        onMoveRight={() => keysPressed.current.add("arrowright")}
        onStopMove={() => {
          keysPressed.current.delete("arrowleft")
          keysPressed.current.delete("arrowright")
        }}
        onAttack={playerAttack}
        onSpecial={lightningStrike}
        onJump={playerJump}
        specialCooldown={specialCooldown}
      />

      {/* Level Complete Modal */}
      {showLevelComplete && (
        <LevelCompleteModal
          level={currentLevel}
          bossName={currentBoss.name}
          nextBossName={BOSSES[currentLevel]?.name || ""}
          onContinue={nextLevel}
          onExit={onExit}
        />
      )}

      {/* Game Over / Victory Modal */}
      {(gameOver || victory) && <GameOverModal victory={victory} onRestart={resetGame} onExit={onExit} />}
    </div>
  )
}
