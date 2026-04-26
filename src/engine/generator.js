/**
 * Smart Timetable Generator Engine
 * Constraint-based generation with scoring
 */

export function generateTimetable({ classes, teachers, subjects, assignments, days, periodsPerDay }) {
  const MAX_ATTEMPTS = 50
  let bestTimetable = null
  let bestScore = -Infinity

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const result = attemptGeneration({ classes, teachers, subjects, assignments, days, periodsPerDay })
    if (result && result.score > bestScore) {
      bestScore = result.score
      bestTimetable = result.timetable
    }
    if (bestScore >= 95) break
  }

  if (!bestTimetable) {
    // Fallback: generate partial
    const fallback = attemptGeneration({ classes, teachers, subjects, assignments, days, periodsPerDay }, true)
    return fallback
  }

  return { timetable: bestTimetable, score: Math.round(bestScore) }
}

function attemptGeneration({ classes, teachers, subjects, assignments, days, periodsPerDay }, lenient = false) {
  // timetable[classId][dayIdx][periodIdx] = { subjectId, teacherId } | null
  const timetable = {}
  classes.forEach((cls) => {
    timetable[cls.id] = days.map(() => Array(periodsPerDay).fill(null))
  })

  // Build assignment lookup: classId -> [{ subjectId, teacherId, periodsPerWeek }]
  const classAssignments = {}
  classes.forEach((cls) => {
    classAssignments[cls.id] = assignments
      .filter((a) => a.classId === cls.id)
      .map((a) => {
        const subj = subjects.find((s) => s.id === a.subjectId)
        return {
          subjectId: a.subjectId,
          teacherId: a.teacherId,
          periodsLeft: subj ? subj.periodsPerWeek : 3,
          totalPeriods: subj ? subj.periodsPerWeek : 3,
        }
      })
  })

  // Slot occupation tracking
  // teacherSlots[teacherId][day][period] = classId or null
  const teacherSlots = {}
  teachers.forEach((t) => {
    teacherSlots[t.id] = days.map(() => Array(periodsPerDay).fill(null))
  })

  // Generate all slots in random order
  const allSlots = []
  classes.forEach((cls) => {
    days.forEach((_, di) => {
      for (let pi = 0; pi < periodsPerDay; pi++) {
        allSlots.push({ classId: cls.id, dayIdx: di, periodIdx: pi })
      }
    })
  })

  // Shuffle slots
  shuffle(allSlots)

  // Assign subjects to slots
  for (const slot of allSlots) {
    const { classId, dayIdx, periodIdx } = slot
    const pending = classAssignments[classId].filter((a) => a.periodsLeft > 0)
    if (pending.length === 0) continue

    // Score each pending assignment for this slot (soft constraints)
    const scored = pending.map((a) => {
      let score = Math.random() * 10 // randomness for variety
      // Prefer not placing same subject consecutively
      if (periodIdx > 0) {
        const prev = timetable[classId][dayIdx][periodIdx - 1]
        if (prev && prev.subjectId === a.subjectId) score -= 30
      }
      // Prefer balanced distribution
      const placed = days.flatMap((_, di) =>
        timetable[classId][di].filter((c) => c && c.subjectId === a.subjectId)
      ).length
      const expectedPerDay = a.totalPeriods / days.length
      const placedThisDay = timetable[classId][dayIdx].filter((c) => c && c.subjectId === a.subjectId).length
      if (placedThisDay >= Math.ceil(expectedPerDay)) score -= 20

      // Prefer filling early periods first
      score += (periodsPerDay - periodIdx) * 0.5

      return { ...a, score }
    })

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score)

    // Try each candidate
    let placed = false
    for (const candidate of scored) {
      // Hard constraint: teacher not already booked
      if (teacherSlots[candidate.teacherId][dayIdx][periodIdx] !== null) continue

      // Place it
      timetable[classId][dayIdx][periodIdx] = {
        subjectId: candidate.subjectId,
        teacherId: candidate.teacherId,
      }
      teacherSlots[candidate.teacherId][dayIdx][periodIdx] = classId
      candidate.periodsLeft--
      placed = true
      break
    }
    // If not placed, slot remains null (free period)
  }

  // Calculate score
  const score = scoreTimetable({ timetable, classAssignments, classes, days, periodsPerDay, subjects })
  return { timetable, score }
}

function scoreTimetable({ timetable, classAssignments, classes, days, periodsPerDay, subjects }) {
  let score = 100
  let totalRequired = 0
  let totalPlaced = 0

  classes.forEach((cls) => {
    const assignments = classAssignments[cls.id]
    assignments.forEach((a) => {
      totalRequired += a.totalPeriods
      let placed = 0
      days.forEach((_, di) => {
        for (let pi = 0; pi < periodsPerDay; pi++) {
          const cell = timetable[cls.id][di][pi]
          if (cell && cell.subjectId === a.subjectId) placed++
        }
      })
      totalPlaced += placed

      // Penalty for missing periods
      const missing = a.totalPeriods - placed
      score -= missing * 5

      // Penalty for consecutive same subject
      days.forEach((_, di) => {
        for (let pi = 1; pi < periodsPerDay; pi++) {
          const curr = timetable[cls.id][di][pi]
          const prev = timetable[cls.id][di][pi - 1]
          if (curr && prev && curr.subjectId === prev.subjectId) {
            score -= 3
          }
        }
      })
    })
  })

  // Reward for completion
  if (totalRequired > 0) {
    score = Math.max(0, Math.min(100, score * (totalPlaced / totalRequired)))
  }

  return score
}

export function detectConflicts({ timetable, classes, days, periodsPerDay, teachers }) {
  const conflicts = []

  // Teacher conflict detection
  const teacherSlots = {}
  teachers.forEach((t) => { teacherSlots[t.id] = {} })

  classes.forEach((cls) => {
    days.forEach((day, di) => {
      for (let pi = 0; pi < periodsPerDay; pi++) {
        const cell = timetable[cls.id]?.[di]?.[pi]
        if (!cell) continue

        const key = `${di}-${pi}`
        if (!teacherSlots[cell.teacherId]) teacherSlots[cell.teacherId] = {}

        if (teacherSlots[cell.teacherId][key]) {
          conflicts.push({
            type: 'teacher',
            teacherId: cell.teacherId,
            dayIdx: di,
            periodIdx: pi,
            classA: teacherSlots[cell.teacherId][key],
            classB: cls.id,
            reason: `Teacher conflict: assigned to multiple classes at ${day} Period ${pi + 1}`,
          })
        } else {
          teacherSlots[cell.teacherId][key] = cls.id
        }
      }
    })
  })

  return conflicts
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
}
