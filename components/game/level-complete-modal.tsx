"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Trophy, ArrowRight, Home } from "lucide-react"

interface LevelCompleteModalProps {
  level: number
  bossName: string
  nextBossName: string
  onContinue: () => void
  onExit: () => void
}

export default function LevelCompleteModal({
  level,
  bossName,
  nextBossName,
  onContinue,
  onExit,
}: LevelCompleteModalProps) {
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
        className="p-8 rounded-2xl border-2 bg-gradient-to-b from-emerald-950 to-slate-950 border-emerald-500/50 text-center max-w-md mx-4"
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ delay: 0.4, type: "spring" }}
          className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center bg-emerald-500/20"
        >
          <Trophy className="w-12 h-12 text-emerald-400" />
        </motion.div>

        {/* Title */}
        <h2 className="text-4xl font-bold mb-2 text-emerald-400">LEVEL {level} COMPLETE!</h2>

        <p className="text-xl text-slate-300 mb-4">{bossName} has been defeated!</p>

        {/* Next Boss Preview */}
        <div className="bg-slate-800/50 rounded-lg p-4 mb-6">
          <p className="text-slate-400 text-sm mb-2">Next Challenge:</p>
          <p className="text-2xl font-bold text-orange-400">{nextBossName}</p>
          <p className="text-slate-500 text-sm mt-1">Level {level + 1}</p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={onContinue} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white">
            <ArrowRight className="w-5 h-5 mr-2" />
            Continue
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
