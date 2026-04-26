import React from 'react'
import { useStore } from '../store'

export default function SubjectDistribution() {
  const { classes, subjects, assignments, days, periodsPerDay, timetable } = useStore()

  if (!timetable) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-ink-500">
        <div className="text-5xl opacity-30">📊</div>
        <p className="text-sm">Generate a timetable first.</p>
      </div>
    )
  }

  // Build distribution data
  const data = subjects.map((subj) => {
    const target = assignments
      .filter((a) => a.subjectId === subj.id)
      .reduce((sum) => {
        const s = subjects.find((s) => s.id === subj.id)
        return sum + (s ? s.periodsPerWeek : 0)
      }, 0)

    // Count actual placed
    let placed = 0
    classes.forEach((cls) => {
      days.forEach((_, di) => {
        for (let pi = 0; pi < periodsPerDay; pi++) {
          const cell = timetable[cls.id]?.[di]?.[pi]
          if (cell && cell.subjectId === subj.id) placed++
        }
      })
    })

    // Per-day distribution
    const perDay = days.map((_, di) => {
      let count = 0
      classes.forEach((cls) => {
        for (let pi = 0; pi < periodsPerDay; pi++) {
          const cell = timetable[cls.id]?.[di]?.[pi]
          if (cell && cell.subjectId === subj.id) count++
        }
      })
      return count
    })

    const totalSlots = classes.length * days.length * periodsPerDay
    const pct = totalSlots > 0 ? Math.round((placed / totalSlots) * 100) : 0

    return { ...subj, placed, target, perDay, pct }
  })

  const totalPlaced = data.reduce((s, d) => s + d.placed, 0)
  const totalSlots = classes.length * days.length * periodsPerDay
  const utilization = totalSlots > 0 ? Math.round((totalPlaced / totalSlots) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Slots" value={totalSlots} icon="⊞" />
        <StatCard label="Periods Placed" value={totalPlaced} icon="✓" accent="text-emerald-400" />
        <StatCard label="Utilization" value={`${utilization}%`} icon="◉" accent={utilization >= 80 ? 'text-emerald-400' : 'text-amber-400'} />
      </div>

      {/* Per-subject breakdown */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Subject Breakdown</h3>
        {data.map((subj) => (
          <div key={subj.id} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: subj.color }} />
                <span className="font-medium text-ink-100 text-sm">{subj.name}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-ink-400">Placed: <span className="text-ink-100 font-mono">{subj.placed}</span></span>
                <span className="text-ink-400">
                  {subj.pct}% of slots
                </span>
              </div>
            </div>

            {/* Distribution bar */}
            <div className="flex gap-1 h-6">
              {days.map((day, di) => {
                const count = subj.perDay[di]
                const maxCount = Math.max(...subj.perDay, 1)
                const h = count > 0 ? Math.max(20, (count / maxCount) * 100) : 0
                return (
                  <div key={di} className="flex-1 flex flex-col justify-end group relative">
                    <div
                      className="rounded-sm transition-all"
                      style={{
                        height: `${h}%`,
                        backgroundColor: subj.color,
                        opacity: count > 0 ? 0.8 : 0,
                        minHeight: count > 0 ? '4px' : '0',
                      }}
                    />
                    <div className="tooltip-content" style={{ fontSize: '10px' }}>
                      {day}: {count}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex mt-1">
              {days.map((day, di) => (
                <div key={di} className="flex-1 text-center text-ink-600 text-[9px] font-mono">
                  {day.slice(0, 2)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Class × Subject matrix */}
      <div>
        <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-3">Class × Subject Matrix</h3>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse w-full">
            <thead>
              <tr>
                <th className="p-2 text-ink-500 border border-ink-800 bg-ink-900/50 text-left">Class</th>
                {subjects.map((s) => (
                  <th key={s.id} className="p-2 text-center border border-ink-800 bg-ink-900/50" style={{ color: s.color }}>
                    {s.name.slice(0, 6)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls.id}>
                  <td className="p-2 text-ink-300 font-medium border border-ink-800 bg-ink-900/30">{cls.name}</td>
                  {subjects.map((subj) => {
                    let count = 0
                    days.forEach((_, di) => {
                      for (let pi = 0; pi < periodsPerDay; pi++) {
                        const cell = timetable[cls.id]?.[di]?.[pi]
                        if (cell && cell.subjectId === subj.id) count++
                      }
                    })
                    const target = subjects.find((s) => s.id === subj.id)?.periodsPerWeek || 0
                    const assigned = assignments.some((a) => a.classId === cls.id && a.subjectId === subj.id)
                    return (
                      <td key={subj.id} className="p-2 text-center border border-ink-800">
                        {assigned ? (
                          <span
                            className={`font-mono font-bold ${count >= target ? 'text-emerald-400' : count > 0 ? 'text-amber-400' : 'text-ink-600'}`}
                          >
                            {count}/{target}
                          </span>
                        ) : (
                          <span className="text-ink-800">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, accent = 'text-amber-400' }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className={`text-2xl font-display font-bold ${accent}`}>{value}</div>
      <div className="text-xs text-ink-500 mt-1 flex items-center gap-1">
        <span>{icon}</span>{label}
      </div>
    </div>
  )
}
