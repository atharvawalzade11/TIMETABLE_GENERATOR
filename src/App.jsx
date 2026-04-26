import React, { useState } from 'react'
import { useStore } from './store'
import InputPanel from './components/InputPanel'
import GenerationPanel from './components/GenerationPanel'
import ClassTimetable from './components/ClassTimetable'
import TeacherTimetable from './components/TeacherTimetable'
import SubjectDistribution from './components/SubjectDistribution'
import Notification from './components/Notification'

const VIEWS = [
  { key: 'class', label: 'Class View', icon: '🏫' },
  { key: 'teacher', label: 'Teacher View', icon: '👨‍🏫' },
  { key: 'subject', label: 'Distribution', icon: '📊' },
]

export default function App() {
  const { activeView, setActiveView, timetable, conflicts } = useStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen overflow-hidden bg-[#0d1117]">
      <Notification />

      {/* Sidebar */}
      <aside
        className={`flex-shrink-0 border-r border-ink-800 transition-all duration-300 overflow-hidden ${
          sidebarOpen ? 'w-72' : 'w-0'
        }`}
      >
        <div className="w-72 h-full overflow-y-auto glass">
          <InputPanel />
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 border-b border-ink-800 glass">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="btn-ghost p-2"
            title="Toggle sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* View tabs */}
          <div className="flex gap-1 bg-ink-900 rounded-lg p-1">
            {VIEWS.map((v) => (
              <button
                key={v.key}
                onClick={() => setActiveView(v.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  activeView === v.key
                    ? 'bg-ink-700 text-ink-100 shadow-sm'
                    : 'text-ink-500 hover:text-ink-300'
                }`}
              >
                <span>{v.icon}</span>
                {v.label}
              </button>
            ))}
          </div>

          {/* Conflict indicator */}
          {timetable && conflicts.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse-soft" />
              <span className="text-xs text-rose-400 font-medium">
                {conflicts.length} conflict{conflicts.length > 1 ? 's' : ''} detected
              </span>
            </div>
          )}
          {timetable && conflicts.length === 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-emerald-400 font-medium">No conflicts</span>
            </div>
          )}

          {/* Brand */}
          <div className="ml-auto hidden sm:flex items-center gap-2 text-ink-600 text-xs">
            <span className="text-amber-500">⊞</span>
            <span>Smart Timetable Generator Pro</span>
          </div>
        </header>

        {/* Generation panel */}
        <GenerationPanel />

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto animate-slide-in">
            {activeView === 'class' && <ClassTimetable />}
            {activeView === 'teacher' && <TeacherTimetable />}
            {activeView === 'subject' && <SubjectDistribution />}
          </div>
        </main>
      </div>
    </div>
  )
}
