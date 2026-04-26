import React, { useState } from 'react'
import { useStore } from '../store'
import { generateTimetable, detectConflicts } from '../engine/generator'

export default function GenerationPanel() {
  const {
    classes, teachers, subjects, assignments, days, periodsPerDay,
    setTimetable, setGenerationScore, setConflicts,
    setIsGenerating, isGenerating,
    timetable, generationScore,
    showNotification,
  } = useStore()

  const [attempts, setAttempts] = useState(0)

  const handleGenerate = async () => {
    if (classes.length === 0 || subjects.length === 0 || assignments.length === 0) {
      showNotification('Please add classes, subjects, and assignments first.', 'error')
      return
    }
    setIsGenerating(true)
    setAttempts(0)

    // Use setTimeout to let UI update
    await new Promise((r) => setTimeout(r, 50))

    let count = 0
    const interval = setInterval(() => { count++; setAttempts(count) }, 80)

    // Run in next tick
    setTimeout(() => {
      const result = generateTimetable({ classes, teachers, subjects, assignments, days, periodsPerDay })
      clearInterval(interval)

      if (result) {
        setTimetable(result.timetable)
        setGenerationScore(result.score)

        const detected = detectConflicts({
          timetable: result.timetable,
          classes, days, periodsPerDay, teachers,
        })
        setConflicts(detected)
        showNotification(
          `Timetable generated! Score: ${result.score}/100. ${detected.length} conflicts.`,
          detected.length === 0 ? 'success' : 'warning'
        )
      } else {
        showNotification('Generation failed. Please check your data.', 'error')
      }

      setIsGenerating(false)
    }, 100)
  }

  const scoreColor = generationScore >= 90 ? 'text-emerald-400' :
    generationScore >= 70 ? 'text-amber-400' : 'text-rose-400'

  const scoreBarColor = generationScore >= 90 ? 'bg-emerald-500' :
    generationScore >= 70 ? 'bg-amber-500' : 'bg-rose-500'

  return (
    <div className="flex items-center gap-4 px-6 py-3 border-b border-ink-800 glass">
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-sm transition-all ${
          isGenerating
            ? 'bg-ink-700 text-ink-400 cursor-not-allowed'
            : 'bg-amber-500 hover:bg-amber-400 text-ink-900 shadow-lg shadow-amber-900/30'
        }`}
      >
        {isGenerating ? (
          <>
            <svg className="w-4 h-4 spin-ring" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Generating...
          </>
        ) : (
          <>⚡ Generate Timetable</>
        )}
      </button>

      {isGenerating && (
        <div className="flex items-center gap-2 text-xs text-ink-400">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <span>Attempt {attempts}...</span>
        </div>
      )}

      {generationScore !== null && !isGenerating && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-400">Score</span>
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-ink-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full score-bar transition-all ${scoreBarColor}`}
                  style={{ width: `${generationScore}%` }}
                />
              </div>
              <span className={`font-mono font-bold text-sm ${scoreColor}`}>{generationScore}/100</span>
            </div>
          </div>
          <ConflictsBadge />
        </div>
      )}

      <div className="ml-auto flex items-center gap-2 text-xs text-ink-500">
        {classes.length > 0 && (
          <><span className="tag bg-ink-800 text-ink-300">{classes.length} classes</span></>
        )}
        {subjects.length > 0 && (
          <span className="tag bg-ink-800 text-ink-300">{subjects.length} subjects</span>
        )}
        {days.length > 0 && (
          <span className="tag bg-ink-800 text-ink-300">{days.length} days × {periodsPerDay} periods</span>
        )}
      </div>
    </div>
  )
}

function ConflictsBadge() {
  const { conflicts } = useStore()
  if (conflicts.length === 0) {
    return <span className="tag bg-emerald-500/15 text-emerald-400">✓ No conflicts</span>
  }
  return (
    <span className="tag bg-rose-500/15 text-rose-400">
      ⚠ {conflicts.length} conflict{conflicts.length > 1 ? 's' : ''}
    </span>
  )
}
