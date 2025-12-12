"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ChevronUp, Swords, Zap } from "lucide-react"

interface GameControlsProps {
  onMoveLeft: () => void
  onMoveRight: () => void
  onStopMove: () => void
  onAttack: () => void
  onSpecial: () => void
  onJump: () => void // Added jump handler
  specialCooldown: number
}

export default function GameControls({
  onMoveLeft,
  onMoveRight,
  onStopMove,
  onAttack,
  onSpecial,
  onJump,
  specialCooldown,
}: GameControlsProps) {
  return (
    <div className="md:hidden mt-6 w-full max-w-[800px] flex justify-between items-center px-4">
      {/* Movement buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 bg-slate-800/80 border-slate-700 text-cyan-400 active:bg-cyan-900/50"
          onTouchStart={onMoveLeft}
          onTouchEnd={onStopMove}
          onMouseDown={onMoveLeft}
          onMouseUp={onStopMove}
          onMouseLeave={onStopMove}
        >
          <ChevronLeft className="w-8 h-8" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 bg-slate-800/80 border-green-700 text-green-400 active:bg-green-900/50"
          onTouchStart={onJump}
          onClick={onJump}
        >
          <ChevronUp className="w-8 h-8" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 bg-slate-800/80 border-slate-700 text-cyan-400 active:bg-cyan-900/50"
          onTouchStart={onMoveRight}
          onTouchEnd={onStopMove}
          onMouseDown={onMoveRight}
          onMouseUp={onStopMove}
          onMouseLeave={onStopMove}
        >
          <ChevronRight className="w-8 h-8" />
        </Button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 bg-slate-800/80 border-cyan-700 text-cyan-400 active:bg-cyan-900/50"
          onTouchStart={onAttack}
          onClick={onAttack}
        >
          <Swords className="w-8 h-8" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          className={`w-16 h-16 bg-slate-800/80 border-purple-700 text-purple-400 active:bg-purple-900/50 ${
            specialCooldown > 0 ? "opacity-50" : ""
          }`}
          onTouchStart={onSpecial}
          onClick={onSpecial}
          disabled={specialCooldown > 0}
        >
          <Zap className="w-8 h-8" />
        </Button>
      </div>
    </div>
  )
}
