# Smart Timetable Generator Pro

A modern, constraint-based school timetable generator built with React + Vite + Tailwind CSS.

## Features

- **Constraint-based generation** with hard & soft constraints
- **50-attempt retry engine** with best-score selection
- **Class-wise & Teacher-wise timetable views**
- **Subject distribution analytics**
- **Drag & drop manual editing**
- **Real-time conflict detection** with visual highlights
- **Export to PNG & PDF**
- **Local storage persistence**
- **Demo mode** with pre-filled sample data

## Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

### Build for production

```bash
npm run build
npm run preview
```

## Usage

1. **Load Demo Data** — Click "Load Demo Data" in the sidebar to get started instantly with 3 classes, 5 teachers, and 6 subjects.

2. **Configure manually:**
   - **Classes tab**: Add your school classes (e.g. Class 10A)
   - **Teachers tab**: Add teachers
   - **Subjects tab**: Add subjects with periods/week and color
   - **Assign tab**: Assign teachers to subject+class combinations
   - **Schedule tab**: Configure days and periods per day

3. **Generate** — Click "⚡ Generate Timetable" to run the engine

4. **View results:**
   - **Class View**: See timetable for each class
   - **Teacher View**: See schedule for each teacher  
   - **Distribution**: Analytics and subject placement matrix

5. **Edit**: Drag & drop cells in Class View to rearrange. Conflicts are highlighted in red.

6. **Export**: Click PNG or PDF buttons to download.

## Architecture

```
src/
├── components/
│   ├── InputPanel.jsx        # Sidebar with all input tabs
│   ├── GenerationPanel.jsx   # Generate button + score display
│   ├── ClassTimetable.jsx    # Class-wise grid view
│   ├── TeacherTimetable.jsx  # Teacher-wise grid view
│   ├── SubjectDistribution.jsx # Analytics view
│   ├── TimetableCell.jsx     # Individual draggable cell
│   └── Notification.jsx      # Toast notifications
├── engine/
│   └── generator.js          # Constraint-based generation engine
├── store/
│   └── index.js              # Zustand state management
├── utils/
│   └── export.js             # PNG/PDF export utilities
├── App.jsx
├── main.jsx
└── index.css
```

## Engine Details

The generation engine runs up to 50 attempts and picks the best-scoring result:

**Hard Constraints:**
- No teacher assigned to two classes at the same time
- Subject periods-per-week quota respected

**Soft Constraints (scoring):**
- Avoid consecutive same subjects (-30 per violation)
- Balanced day distribution (-20 per overloaded day)
- Completion rate (scales final score)

**Score**: 0–100. Green ≥ 90, Amber ≥ 70, Red < 70.
