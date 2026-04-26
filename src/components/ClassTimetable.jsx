import React, { useState } from 'react'
import { useStore } from '../store'
import TimetableCell from './TimetableCell'
import { exportToPNG, exportToPDF } from '../utils/export'

export default function ClassTimetable() {
  const { classes, days, periodsPerDay, timetable, conflicts, selectedClass, setSelectedClass } = useStore()
  const [exporting, setExporting] = useState(false)

  const activeClass = selectedClass
    ? classes.find((c) => c.id === selectedClass)
    : classes[0]

  if (!timetable || classes.length === 0) return <EmptyState />

  const cls = activeClass || classes[0]
  const grid = timetable[cls?.id]
  if (!grid) return <EmptyState />

  const handleExport = async (type) => {
    setExporting(true)
    try {
      const id = 'class-timetable-export'
      const filename = `timetable-${cls.name.replace(/\s+/g, '-').toLowerCase()}`
      if (type === 'png') await exportToPNG(id, filename)
      else await exportToPDF(id, filename, `${cls.name} — Weekly Timetable`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Class selector + Export */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {classes.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                (selectedClass ? selectedClass === c.id : c.id === classes[0]?.id)
                  ? 'bg-amber-500 text-ink-900'
                  : 'bg-ink-800 text-ink-300 hover:bg-ink-700'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleExport('png')}
            disabled={exporting}
            className="btn-secondary flex items-center gap-1.5"
          >
            <span>🖼</span> PNG
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            className="btn-secondary flex items-center gap-1.5"
          >
            <span>📄</span> PDF
          </button>
        </div>
      </div>

      {/* Timetable Grid */}
      <div id="class-timetable-export" className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="flex items-center gap-3 mb-3 p-3 glass rounded-lg">
            <h2 className="font-display text-lg font-bold text-ink-50">{cls.name}</h2>
            <span className="text-xs text-ink-400">Weekly Timetable</span>
          </div>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-ink-500 font-mono w-24 border border-ink-800 bg-ink-900/50">Period</th>
                {days.map((day) => (
                  <th key={day} className="p-2 text-center text-ink-300 font-medium border border-ink-800 bg-ink-900/50 min-w-[100px]">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: periodsPerDay }, (_, pi) => (
                <tr key={pi}>
                  <td className="p-2 text-ink-500 font-mono border border-ink-800 bg-ink-900/30 text-center">
                    P{pi + 1}
                  </td>
                  {days.map((_, di) => (
                    <TimetableCell
                      key={di}
                      cell={grid[di]?.[pi]}
                      classId={cls.id}
                      dayIdx={di}
                      periodIdx={pi}
                      conflicts={conflicts}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-ink-600 text-center">Drag & drop cells to rearrange. Conflicts are highlighted in red.</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4 text-ink-500">
      <div className="text-5xl opacity-30">📅</div>
      <p className="text-sm">No timetable generated yet.</p>
      <p className="text-xs">Configure your data and click Generate.</p>
    </div>
  )
}
