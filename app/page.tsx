"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Zap, Swords, Snowflake, Flame } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import GameCanvas from "@/components/game/game-canvas"
import { BOSSES } from "@/store/game-store"

export default function HomePage() {
  const [gameStarted, setGameStarted] = useState(false)

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950 overflow-hidden">
      <AnimatePresence mode="wait">
        {!gameStarted ? (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen flex flex-col items-center justify-center px-4"
          >
            {/* Animated background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            {/* Title */}
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-center relative z-10"
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <Zap className="w-12 h-12 text-cyan-400 animate-pulse" />
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-purple-400">
                  THUNDER WARRIOR
                </h1>
                <Swords className="w-12 h-12 text-purple-400 animate-pulse" />
              </div>
              <p className="text-2xl md:text-3xl text-purple-300 font-semibold tracking-wider">BOSS GAUNTLET</p>
              <p className="mt-4 text-slate-400 text-lg max-w-md mx-auto">
                Face three legendary titans in an epic gauntlet. Defeat them all to become the ultimate champion!
              </p>
            </motion.div>

            {/* Boss Preview */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="mt-8 flex flex-wrap justify-center gap-4 relative z-10"
            >
              {BOSSES.map((boss, index) => (
                <div
                  key={boss.name}
                  className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 w-40 text-center"
                >
                  <div
                    className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${boss.theme.primary}40` }}
                  >
                    {index === 0 && <Snowflake className="w-6 h-6" style={{ color: boss.theme.accent }} />}
                    {index === 1 && <Zap className="w-6 h-6" style={{ color: boss.theme.accent }} />}
                    {index === 2 && <Flame className="w-6 h-6" style={{ color: boss.theme.accent }} />}
                  </div>
                  <p className="text-xs text-slate-500 mb-1">Level {boss.level}</p>
                  <p className="font-bold" style={{ color: boss.theme.accent }}>
                    {boss.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">HP: {boss.maxHP}</p>
                </div>
              ))}
            </motion.div>

            {/* Start Button */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-10 relative z-10"
            >
              <Button
                onClick={() => setGameStarted(true)}
                size="lg"
                className="px-12 py-8 text-2xl font-bold bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/25 transition-all hover:scale-105 hover:shadow-cyan-500/50"
              >
                <Zap className="w-8 h-8 mr-3" />
                START GAUNTLET
              </Button>
            </motion.div>

            {/* Controls Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="mt-12 text-center relative z-10"
            >
              <p className="text-slate-500 mb-4 text-sm uppercase tracking-wider">Controls</p>
              <div className="flex flex-wrap justify-center gap-6 text-slate-400">
                <div className="flex items-center gap-2">
                  <kbd className="px-3 py-1 bg-slate-800 rounded border border-slate-700 text-cyan-400">A/D</kbd>
                  <span>Move</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-3 py-1 bg-slate-800 rounded border border-slate-700 text-cyan-400">W</kbd>
                  <span>Jump</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-3 py-1 bg-slate-800 rounded border border-slate-700 text-cyan-400">Space</kbd>
                  <span>Attack</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-3 py-1 bg-slate-800 rounded border border-slate-700 text-purple-400">E</kbd>
                  <span>Lightning Strike</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen"
          >
            <GameCanvas onExit={() => setGameStarted(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
