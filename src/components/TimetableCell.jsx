import React, { useRef, useState } from 'react'
import { useStore } from '../store'

export default function TimetableCell({
  cell, classId, dayIdx, periodIdx, conflicts = [], readOnly = false
}) {
  const { subjects, teachers, swapCells, detectConflicts: _dc } = useStore()
  const [isDragOver, setIsDragOver] = useState(false)
  const dragData = useRef(null)

  const subject = cell ? subjects.find((s) => s.id === cell.subjectId) : null
  const teacher = cell ? teachers.find((t) => t.id === cell.teacherId) : null

  const hasConflict = conflicts.some(
    (c) =>
      c.dayIdx === dayIdx &&
      c.periodIdx === periodIdx &&
      (c.classA === classId || c.classB === classId)
  )

  const conflictMsg = conflicts
    .filter((c) => c.dayIdx === dayIdx && c.periodIdx === periodIdx)
    .map((c) => c.reason)
    .join('; ')

  // Drag handlers
  const handleDragStart = (e) => {
    if (readOnly || !cell) return
    dragData.current = { classId, dayIdx, periodIdx }
    e.dataTransfer.setData('text/plain', JSON.stringify({ classId, dayIdx, periodIdx }))
    e.currentTarget.classList.add('dragging-cell')
  }
  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging-cell')
  }
  const handleDragOver = (e) => {
    if (readOnly) return
    e.preventDefault()
    setIsDragOver(true)
  }
  const handleDragLeave = () => setIsDragOver(false)
  const handleDrop = (e) => {
    if (readOnly) return
    e.preventDefault()
    setIsDragOver(false)
    try {
      const from = JSON.parse(e.dataTransfer.getData('text/plain'))
      swapCells(from.classId, from.dayIdx, from.periodIdx, classId, dayIdx, periodIdx)
    } catch {}
  }

  return (
    <td
      className={`timetable-cell p-1 ${hasConflict ? 'conflict-cell' : ''} ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {cell && subject ? (
        <div className="tooltip-container h-full">
          <div
            draggable={!readOnly}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            className="cell-subject h-full flex flex-col justify-center min-h-[48px]"
            style={{
              backgroundColor: `${subject.color}18`,
              borderLeft: `3px solid ${subject.color}`,
              color: subject.color,
            }}
          >
            <span className="font-medium truncate text-[11px] leading-tight">{subject.name}</span>
            {teacher && (
              <span className="text-[10px] opacity-60 truncate mt-0.5">{teacher.name}</span>
            )}
          </div>
          {/* Tooltip */}
          <div className="tooltip-content">
            <div className="font-medium">{subject.name}</div>
            {teacher && <div className="opacity-70">{teacher.name}</div>}
            {hasConflict && (
              <div className="text-rose-400 mt-1">⚠ {conflictMsg}</div>
            )}
          </div>
        </div>
      ) : (
        <div className={`h-full min-h-[48px] flex items-center justify-center text-ink-700 text-xs ${isDragOver ? 'text-amber-500' : ''}`}>
          {isDragOver ? '↓ Drop' : '—'}
        </div>
      )}
    </td>
  )
}
