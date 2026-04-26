import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEMO_DATA = {
  classes: [
    { id: 'c1', name: 'Class 10A' },
    { id: 'c2', name: 'Class 10B' },
    { id: 'c3', name: 'Class 11A' },
  ],
  teachers: [
    { id: 't1', name: 'Mr. Sharma', availability: {} },
    { id: 't2', name: 'Ms. Patel', availability: {} },
    { id: 't3', name: 'Mr. Kumar', availability: {} },
    { id: 't4', name: 'Ms. Singh', availability: {} },
    { id: 't5', name: 'Mr. Verma', availability: {} },
  ],
  subjects: [
    { id: 's1', name: 'Mathematics', color: '#f59e0b', periodsPerWeek: 5 },
    { id: 's2', name: 'Science', color: '#10b981', periodsPerWeek: 4 },
    { id: 's3', name: 'English', color: '#0ea5e9', periodsPerWeek: 4 },
    { id: 's4', name: 'History', color: '#a78bfa', periodsPerWeek: 3 },
    { id: 's5', name: 'Geography', color: '#fb7185', periodsPerWeek: 3 },
    { id: 's6', name: 'Physics', color: '#f97316', periodsPerWeek: 4 },
  ],
  assignments: [
    { classId: 'c1', subjectId: 's1', teacherId: 't1' },
    { classId: 'c1', subjectId: 's2', teacherId: 't2' },
    { classId: 'c1', subjectId: 's3', teacherId: 't3' },
    { classId: 'c1', subjectId: 's4', teacherId: 't4' },
    { classId: 'c1', subjectId: 's5', teacherId: 't5' },
    { classId: 'c2', subjectId: 's1', teacherId: 't1' },
    { classId: 'c2', subjectId: 's2', teacherId: 't2' },
    { classId: 'c2', subjectId: 's3', teacherId: 't3' },
    { classId: 'c2', subjectId: 's4', teacherId: 't4' },
    { classId: 'c2', subjectId: 's5', teacherId: 't5' },
    { classId: 'c3', subjectId: 's1', teacherId: 't1' },
    { classId: 'c3', subjectId: 's6', teacherId: 't2' },
    { classId: 'c3', subjectId: 's3', teacherId: 't3' },
    { classId: 'c3', subjectId: 's4', teacherId: 't4' },
    { classId: 'c3', subjectId: 's5', teacherId: 't5' },
  ],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  periodsPerDay: 6,
}

export const useStore = create(
  persist(
    (set, get) => ({
      // Config
      classes: [],
      teachers: [],
      subjects: [],
      assignments: [],
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      periodsPerDay: 6,

      // Generated timetable
      timetable: null,
      generationScore: null,
      conflicts: [],

      // UI state
      activeView: 'class', // 'class' | 'teacher' | 'subject'
      selectedClass: null,
      selectedTeacher: null,
      isGenerating: false,
      notification: null,

      // Actions
      setClasses: (classes) => set({ classes }),
      setTeachers: (teachers) => set({ teachers }),
      setSubjects: (subjects) => set({ subjects }),
      setAssignments: (assignments) => set({ assignments }),
      setDays: (days) => set({ days }),
      setPeriodsPerDay: (periodsPerDay) => set({ periodsPerDay }),
      setTimetable: (timetable) => set({ timetable }),
      setGenerationScore: (score) => set({ generationScore: score }),
      setConflicts: (conflicts) => set({ conflicts }),
      setActiveView: (view) => set({ activeView: view }),
      setSelectedClass: (id) => set({ selectedClass: id }),
      setSelectedTeacher: (id) => set({ selectedTeacher: id }),
      setIsGenerating: (v) => set({ isGenerating: v }),
      setNotification: (n) => set({ notification: n }),

      loadDemo: () => {
        set({
          classes: DEMO_DATA.classes,
          teachers: DEMO_DATA.teachers,
          subjects: DEMO_DATA.subjects,
          assignments: DEMO_DATA.assignments,
          days: DEMO_DATA.days,
          periodsPerDay: DEMO_DATA.periodsPerDay,
          timetable: null,
          generationScore: null,
          conflicts: [],
        })
      },

      // Update a single cell in timetable
      updateCell: (classId, dayIdx, periodIdx, entry) => {
        const { timetable } = get()
        if (!timetable) return
        const updated = { ...timetable }
        if (!updated[classId]) return
        updated[classId] = updated[classId].map((day, di) =>
          di === dayIdx ? day.map((cell, pi) => (pi === periodIdx ? entry : cell)) : day
        )
        set({ timetable: updated })
      },

      // Swap two cells
      swapCells: (fromClass, fromDay, fromPeriod, toClass, toDay, toPeriod) => {
        const { timetable } = get()
        if (!timetable) return
        const updated = JSON.parse(JSON.stringify(timetable))
        const a = updated[fromClass]?.[fromDay]?.[fromPeriod]
        const b = updated[toClass]?.[toDay]?.[toPeriod]
        if (updated[fromClass]?.[fromDay]) updated[fromClass][fromDay][fromPeriod] = b || null
        if (updated[toClass]?.[toDay]) updated[toClass][toDay][toPeriod] = a || null
        set({ timetable: updated })
      },

      showNotification: (msg, type = 'info') => {
        set({ notification: { msg, type } })
        setTimeout(() => set({ notification: null }), 3000)
      },
    }),
    {
      name: 'smart-timetable-storage',
      partialize: (state) => ({
        classes: state.classes,
        teachers: state.teachers,
        subjects: state.subjects,
        assignments: state.assignments,
        days: state.days,
        periodsPerDay: state.periodsPerDay,
        timetable: state.timetable,
        generationScore: state.generationScore,
      }),
    }
  )
)

export { DEMO_DATA }
