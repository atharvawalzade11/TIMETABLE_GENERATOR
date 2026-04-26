import React, { useState } from 'react'
import { useStore } from '../store'

const SUBJECT_COLORS = [
  '#f59e0b', '#10b981', '#0ea5e9', '#a78bfa',
  '#fb7185', '#f97316', '#06b6d4', '#84cc16',
]

function genId() {
  return Math.random().toString(36).slice(2, 8)
}

export default function InputPanel() {
  const {
    classes, teachers, subjects, assignments,
    days, periodsPerDay,
    setClasses, setTeachers, setSubjects, setAssignments,
    setDays, setPeriodsPerDay, loadDemo,
  } = useStore()

  const [tab, setTab] = useState('classes')

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-ink-800">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-amber-500 text-lg">⊞</span>
          <h1 className="font-display text-lg text-ink-50 font-bold">Timetable Pro</h1>
        </div>
        <p className="text-xs text-ink-400">Smart schedule generator</p>
        <button
          onClick={loadDemo}
          className="mt-3 w-full btn-secondary flex items-center justify-center gap-2"
        >
          <span>🎯</span> Load Demo Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ink-800 text-xs">
        {[
          { key: 'classes', label: 'Classes' },
          { key: 'teachers', label: 'Teachers' },
          { key: 'subjects', label: 'Subjects' },
          { key: 'assign', label: 'Assign' },
          { key: 'schedule', label: 'Schedule' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 font-medium transition-colors ${
              tab === t.key
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-ink-400 hover:text-ink-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'classes' && (
          <ClassesTab classes={classes} setClasses={setClasses} />
        )}
        {tab === 'teachers' && (
          <TeachersTab teachers={teachers} setTeachers={setTeachers} />
        )}
        {tab === 'subjects' && (
          <SubjectsTab subjects={subjects} setSubjects={setSubjects} />
        )}
        {tab === 'assign' && (
          <AssignTab
            classes={classes} teachers={teachers} subjects={subjects}
            assignments={assignments} setAssignments={setAssignments}
          />
        )}
        {tab === 'schedule' && (
          <ScheduleTab
            days={days} periodsPerDay={periodsPerDay}
            setDays={setDays} setPeriodsPerDay={setPeriodsPerDay}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Classes Tab ─────────────────────────────────────────── */
function ClassesTab({ classes, setClasses }) {
  const [name, setName] = useState('')

  const add = () => {
    if (!name.trim()) return
    setClasses([...classes, { id: genId(), name: name.trim() }])
    setName('')
  }
  const remove = (id) => setClasses(classes.filter((c) => c.id !== id))

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider">Classes</h3>
      <div className="flex gap-2">
        <input
          className="input-field flex-1"
          placeholder="e.g. Class 10A"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button onClick={add} className="btn-primary">Add</button>
      </div>
      <div className="space-y-1.5">
        {classes.map((cls) => (
          <div key={cls.id} className="flex items-center justify-between glass rounded-lg px-3 py-2">
            <span className="text-sm text-ink-100">{cls.name}</span>
            <button onClick={() => remove(cls.id)} className="text-ink-500 hover:text-rose-400 text-xs transition-colors">✕</button>
          </div>
        ))}
        {classes.length === 0 && <p className="text-xs text-ink-500 text-center py-4">No classes yet</p>}
      </div>
    </div>
  )
}

/* ─── Teachers Tab ─────────────────────────────────────────── */
function TeachersTab({ teachers, setTeachers }) {
  const [name, setName] = useState('')

  const add = () => {
    if (!name.trim()) return
    setTeachers([...teachers, { id: genId(), name: name.trim(), availability: {} }])
    setName('')
  }
  const remove = (id) => setTeachers(teachers.filter((t) => t.id !== id))

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider">Teachers</h3>
      <div className="flex gap-2">
        <input
          className="input-field flex-1"
          placeholder="e.g. Mr. Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button onClick={add} className="btn-primary">Add</button>
      </div>
      <div className="space-y-1.5">
        {teachers.map((t) => (
          <div key={t.id} className="flex items-center justify-between glass rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-ink-700 text-xs flex items-center justify-center text-ink-300">
                {t.name[0]}
              </span>
              <span className="text-sm text-ink-100">{t.name}</span>
            </div>
            <button onClick={() => remove(t.id)} className="text-ink-500 hover:text-rose-400 text-xs transition-colors">✕</button>
          </div>
        ))}
        {teachers.length === 0 && <p className="text-xs text-ink-500 text-center py-4">No teachers yet</p>}
      </div>
    </div>
  )
}

/* ─── Subjects Tab ─────────────────────────────────────────── */
function SubjectsTab({ subjects, setSubjects }) {
  const [name, setName] = useState('')
  const [periods, setPeriods] = useState(4)
  const [colorIdx, setColorIdx] = useState(0)

  const add = () => {
    if (!name.trim()) return
    setSubjects([...subjects, {
      id: genId(),
      name: name.trim(),
      periodsPerWeek: Number(periods),
      color: SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length],
    }])
    setName('')
    setColorIdx((i) => i + 1)
  }
  const remove = (id) => setSubjects(subjects.filter((s) => s.id !== id))

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider">Subjects</h3>
      <div className="space-y-2">
        <input
          className="input-field"
          placeholder="Subject name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <div className="flex gap-2 items-center">
          <label className="text-xs text-ink-400 whitespace-nowrap">Periods/week</label>
          <input
            type="number" min="1" max="10"
            className="input-field w-20"
            value={periods}
            onChange={(e) => setPeriods(e.target.value)}
          />
          <div className="flex gap-1 flex-wrap flex-1">
            {SUBJECT_COLORS.map((c, i) => (
              <button
                key={c}
                onClick={() => setColorIdx(i)}
                className={`w-5 h-5 rounded-full transition-transform ${i === colorIdx % SUBJECT_COLORS.length ? 'scale-125 ring-2 ring-white' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <button onClick={add} className="btn-primary w-full">Add Subject</button>
      </div>
      <div className="space-y-1.5">
        {subjects.map((s) => (
          <div key={s.id} className="flex items-center justify-between glass rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-sm text-ink-100">{s.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-400 font-mono">{s.periodsPerWeek}×/wk</span>
              <button onClick={() => remove(s.id)} className="text-ink-500 hover:text-rose-400 text-xs transition-colors">✕</button>
            </div>
          </div>
        ))}
        {subjects.length === 0 && <p className="text-xs text-ink-500 text-center py-4">No subjects yet</p>}
      </div>
    </div>
  )
}

/* ─── Assign Tab ─────────────────────────────────────────── */
function AssignTab({ classes, teachers, subjects, assignments, setAssignments }) {
  const [classId, setClassId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [teacherId, setTeacherId] = useState('')

  const add = () => {
    if (!classId || !subjectId || !teacherId) return
    const exists = assignments.find(
      (a) => a.classId === classId && a.subjectId === subjectId
    )
    if (exists) return
    setAssignments([...assignments, { classId, subjectId, teacherId }])
  }

  const remove = (idx) => setAssignments(assignments.filter((_, i) => i !== idx))

  const getClassName = (id) => classes.find((c) => c.id === id)?.name || id
  const getSubjectName = (id) => subjects.find((s) => s.id === id)?.name || id
  const getTeacherName = (id) => teachers.find((t) => t.id === id)?.name || id
  const getSubjectColor = (id) => subjects.find((s) => s.id === id)?.color || '#627d98'

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider">Assign Teachers</h3>
      <div className="space-y-2">
        <select className="input-field" value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">Select class</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input-field" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          <option value="">Select subject</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input-field" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
          <option value="">Select teacher</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button onClick={add} className="btn-primary w-full">Assign</button>
      </div>

      {/* Group by class */}
      {classes.map((cls) => {
        const clsAssignments = assignments.filter((a) => a.classId === cls.id)
        if (clsAssignments.length === 0) return null
        return (
          <div key={cls.id} className="space-y-1">
            <p className="text-xs font-medium text-ink-300">{cls.name}</p>
            {clsAssignments.map((a, i) => (
              <div key={i} className="flex items-center justify-between glass rounded-lg px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getSubjectColor(a.subjectId) }} />
                  <span className="text-xs text-ink-100">{getSubjectName(a.subjectId)}</span>
                  <span className="text-xs text-ink-500">→</span>
                  <span className="text-xs text-ink-300">{getTeacherName(a.teacherId)}</span>
                </div>
                <button
                  onClick={() => remove(assignments.indexOf(a))}
                  className="text-ink-500 hover:text-rose-400 text-xs"
                >✕</button>
              </div>
            ))}
          </div>
        )
      })}
      {assignments.length === 0 && <p className="text-xs text-ink-500 text-center py-4">No assignments yet</p>}
    </div>
  )
}

/* ─── Schedule Tab ─────────────────────────────────────────── */
function ScheduleTab({ days, periodsPerDay, setDays, setPeriodsPerDay }) {
  const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const toggleDay = (d) => {
    if (days.includes(d)) {
      if (days.length > 1) setDays(days.filter((x) => x !== d))
    } else {
      setDays([...ALL_DAYS.filter((x) => days.includes(x) || x === d)])
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider mb-2">School Days</h3>
        <div className="flex flex-wrap gap-2">
          {ALL_DAYS.map((d) => (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                days.includes(d)
                  ? 'bg-amber-500 text-ink-900'
                  : 'bg-ink-800 text-ink-400 hover:bg-ink-700'
              }`}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-ink-300 uppercase tracking-wider mb-2">Periods Per Day</h3>
        <div className="flex items-center gap-3">
          <input
            type="range" min="4" max="10"
            value={periodsPerDay}
            onChange={(e) => setPeriodsPerDay(Number(e.target.value))}
            className="flex-1 accent-amber-500"
          />
          <span className="font-mono text-amber-400 text-sm w-6 text-center">{periodsPerDay}</span>
        </div>
        <p className="text-xs text-ink-500 mt-1">{periodsPerDay} periods × {days.length} days = {periodsPerDay * days.length} total periods</p>
      </div>
    </div>
  )
}
