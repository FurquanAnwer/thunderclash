"use client"

import { motion } from "framer-motion"

interface HealthBarProps {
  label: string
  current: number
  max: number
  color: "cyan" | "purple" | "blue" | "orange"
  isEnemy?: boolean
}

export default function HealthBar({ label, current, max, color, isEnemy }: HealthBarProps) {
  const percentage = (current / max) * 100
  const isLow = percentage < 25

  const colorClasses = {
    cyan: {
      bg: "bg-cyan-500",
      shadow: "shadow-cyan-500/50",
      text: "text-cyan-400",
      glow: isLow ? "animate-pulse" : "",
    },
    purple: {
      bg: "bg-purple-500",
      shadow: "shadow-purple-500/50",
      text: "text-purple-400",
      glow: isLow ? "animate-pulse" : "",
    },
    blue: {
      bg: "bg-blue-500",
      shadow: "shadow-blue-500/50",
      text: "text-blue-400",
      glow: isLow ? "animate-pulse" : "",
    },
    orange: {
      bg: "bg-orange-500",
      shadow: "shadow-orange-500/50",
      text: "text-orange-400",
      glow: isLow ? "animate-pulse" : "",
    },
  }

  const colors = colorClasses[color]

  return (
    <div className={`flex flex-col ${isEnemy ? "items-end" : "items-start"}`}>
      <span className={`text-sm font-semibold mb-1 ${colors.text}`}>{label}</span>
      <div className="w-48 md:w-64 h-6 bg-slate-800 rounded-full overflow-hidden border-2 border-slate-700 relative">
        <motion.div
          className={`h-full ${colors.bg} ${colors.glow} shadow-lg ${colors.shadow}`}
          initial={{ width: "100%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.3 }}
          style={{ originX: isEnemy ? 1 : 0 }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-white drop-shadow-lg">
            {current} / {max}
          </span>
        </div>
      </div>
    </div>
  )
}
