"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Trophy, Skull, RotateCcw, Home, Star } from "lucide-react"
import { useGameStore } from "@/store/game-store"

interface GameOverModalProps {
  victory: boolean
  onRestart: () => void
  onExit: () => void
}

export default function GameOverModal({ victory, onRestart, onExit }: GameOverModalProps) {
  const { currentLevel } = useGameStore()

  const isFullVictory = victory && currentLevel === 3

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
        className={`p-8 rounded-2xl border-2 ${
          victory
            ? isFullVictory
              ? "bg-gradient-to-b from-amber-950 to-slate-950 border-amber-500/50"
              : "bg-gradient-to-b from-cyan-950 to-slate-950 border-cyan-500/50"
            : "bg-gradient-to-b from-red-950 to-slate-950 border-red-500/50"
        } text-center max-w-md mx-4`}
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: victory ? 360 : 0 }}
          transition={{ delay: 0.4, type: "spring" }}
          className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
            victory ? (isFullVictory ? "bg-amber-500/20" : "bg-cyan-500/20") : "bg-red-500/20"
          }`}
        >
          {isFullVictory ? (
            <Star className="w-12 h-12 text-amber-400" />
          ) : victory ? (
            <Trophy className="w-12 h-12 text-cyan-400" />
          ) : (
            <Skull className="w-12 h-12 text-red-400" />
          )}
        </motion.div>

        {/* Title */}
        <h2
          className={`text-4xl font-bold mb-4 ${
            victory ? (isFullVictory ? "text-amber-400" : "text-cyan-400") : "text-red-400"
          }`}
        >
          {isFullVictory ? "CHAMPION!" : victory ? "VICTORY!" : "DEFEATED"}
        </h2>

        {/* Message */}
        <p className="text-slate-400 mb-8">
          {isFullVictory
            ? "The Thunder Warrior has defeated all three titans! You are the ultimate champion of the cosmos!"
            : victory
              ? "The Thunder Warrior has vanquished the titan! The universe is safe once more."
              : `Defeated on Level ${currentLevel}... But the storm will rise again!`}
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={onRestart}
            className={`px-6 py-3 ${
              victory
                ? isFullVictory
                  ? "bg-amber-600 hover:bg-amber-500 text-white"
                  : "bg-cyan-600 hover:bg-cyan-500 text-white"
                : "bg-red-600 hover:bg-red-500 text-white"
            }`}
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            {isFullVictory ? "Play Again" : "Try Again"}
          </Button>
          <Button
            variant="outline"
            onClick={onExit}
            className="px-6 py-3 border-slate-600 text-slate-300 hover:bg-slate-800 bg-transparent"
          >
            <Home className="w-5 h-5 mr-2" />
            Main Menu
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
