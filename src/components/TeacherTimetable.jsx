import React, { useState } from 'react'
import { useStore } from '../store'
import { exportToPNG, exportToPDF } from '../utils/export'

export default function TeacherTimetable() {
  const { teachers, classes, subjects, days, periodsPerDay, timetable, selectedTeacher, setSelectedTeacher } = useStore()
  const [exporting, setExporting] = useState(false)

  if (!timetable || teachers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-ink-500">
        <div className="text-5xl opacity-30">👨‍🏫</div>
        <p className="text-sm">No timetable generated yet.</p>
      </div>
    )
  }

  const activeTeacher = (selectedTeacher ? teachers.find((t) => t.id === selectedTeacher) : teachers[0]) || teachers[0]

  // Build teacher grid: [dayIdx][periodIdx] = { classId, subjectId }
  const teacherGrid = days.map((_, di) =>
    Array.from({ length: periodsPerDay }, (_, pi) => {
      for (const cls of classes) {
        const cell = timetable[cls.id]?.[di]?.[pi]
        if (cell && cell.teacherId === activeTeacher.id) {
          return { classId: cls.id, subjectId: cell.subjectId }
        }
      }
      return null
    })
  )

  const totalPeriods = teacherGrid.flat().filter(Boolean).length

  const handleExport = async (type) => {
    setExporting(true)
    try {
      const id = 'teacher-timetable-export'
      const filename = `timetable-${activeTeacher.name.replace(/\s+/g, '-').toLowerCase()}`
      if (type === 'png') await exportToPNG(id, filename)
      else await exportToPDF(id, filename, `${activeTeacher.name} — Teaching Schedule`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {teachers.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTeacher(t.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                (selectedTeacher ? selectedTeacher === t.id : t.id === teachers[0]?.id)
                  ? 'bg-sky-500 text-white'
                  : 'bg-ink-800 text-ink-300 hover:bg-ink-700'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-ink-600 text-xs flex items-center justify-center">
                {t.name[0]}
              </span>
              {t.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('png')} disabled={exporting} className="btn-secondary flex items-center gap-1.5">
            <span>🖼</span> PNG
          </button>
          <button onClick={() => handleExport('pdf')} disabled={exporting} className="btn-secondary flex items-center gap-1.5">
            <span>📄</span> PDF
          </button>
        </div>
      </div>

      <div id="teacher-timetable-export" className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="flex items-center gap-3 mb-3 p-3 glass rounded-lg">
            <div className="w-8 h-8 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
              {activeTeacher.name[0]}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink-50">{activeTeacher.name}</h2>
              <p className="text-xs text-ink-400">{totalPeriods} periods/week</p>
            </div>
          </div>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-ink-500 font-mono w-24 border border-ink-800 bg-ink-900/50">Period</th>
                {days.map((day) => (
                  <th key={day} className="p-2 text-center text-ink-300 font-medium border border-ink-800 bg-ink-900/50 min-w-[110px]">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: periodsPerDay }, (_, pi) => (
                <tr key={pi}>
                  <td className="p-2 text-ink-500 font-mono border border-ink-800 bg-ink-900/30 text-center">P{pi + 1}</td>
                  {days.map((_, di) => {
                    const cell = teacherGrid[di]?.[pi]
                    const subject = cell ? subjects.find((s) => s.id === cell.subjectId) : null
                    const cls = cell ? classes.find((c) => c.id === cell.classId) : null
                    return (
                      <td key={di} className="timetable-cell p-1">
                        {cell && subject ? (
                          <div
                            className="rounded-md px-2 py-1.5 min-h-[48px] flex flex-col justify-center"
                            style={{ backgroundColor: `${subject.color}18`, borderLeft: `3px solid ${subject.color}` }}
                          >
                            <span className="font-medium truncate text-[11px]" style={{ color: subject.color }}>{subject.name}</span>
                            {cls && <span className="text-[10px] text-ink-400 mt-0.5">{cls.name}</span>}
                          </div>
                        ) : (
                          <div className="min-h-[48px] flex items-center justify-center text-ink-700">—</div>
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
