# AcademicPulse

**An Intelligent Academic Workload Analytics and Adaptive Planning System**

AcademicPulse is an offline-first academic workload management and adaptive planning system designed for Computer Science and Engineering students. It turns collections of academic deadlines (CIEs, assignments, exams, quizzes, projects, labs) into an actionable, balanced study plan while analyzing student workload sentiment to pace study sessions realistically.

---

## 🎯 Core Concept & Model

AcademicPulse features a **Three-Factor Planning Model**:

1. **Academic Priority**: Urgency curve based on deadline proximity, assessment consequence (Semester Exam > CIE > Project > Quiz > Assignment), and syllabus weightage.
2. **Workload Cost**: Effort remaining, difficulty multiplier (low 1.0x to very high 1.8x), and subtask complexity. Large items are automatically split into manageable sessions.
3. **User Capacity & Soft Mood Modifier**: Daily available study hours, existing daily workload, and student sentiment.
   - Under high stress / overwhelm: sessions are adjusted to shorter focused blocks (25–30 min) to prevent burnout.
   - Under energized state: deeper work sessions (60 min) are scheduled.
   - **Hard academic constraints dominate**: Mood never postpones urgent, high-weightage assessments over casual tasks.

---

## 📥 Inputs & 📤 Outputs

### **Inputs**
- **Academic Activity Data (Entered by the student)**:
  - Activity type: Assignment, Exam, Quiz, CIE (Internal Test), Project, Presentation, Lab, AAT, Other
  - Due date and optional due time
  - Estimated effort (hours needed)
  - Difficulty level (Low, Medium, High, Very High)
  - Academic weightage (% of grade or marks)
  - Work breakdown / subtask checklists (e.g., "Solve Bankers algorithm numericals")
- **Student Feedback**:
  - Free-text comments about workload (e.g. *"This week is overwhelming with 2 CIEs and project submission"*)
  - Stress/workload rating (1 to 5)

### **Outputs**
- **Analytics Results**:
  - **Workload Score per day or week** (0–100 scale computed deterministically from effort, deadlines, difficulty, and weightage)
  - **Sentiment Result per feedback**: Positive, Neutral, or Negative, with a continuous score (-1.0 to +1.0)
  - **Perceived Pressure Level**: Derived from sentiment and feedback (Low, Moderate, High, Critical)
- **Insights & Recommendations**:
  - **Workload patterns**: Identification of consistently heavy days and peak weeks
  - **Alerts for upcoming high-pressure periods**: Warnings when multiple high-stakes deadlines cluster together
  - **A balanced, personalized task schedule**: Spreads work evenly across days, preventing last-minute cramming
  - **Explainability**: Every planned session includes a human-readable explanation of why it was scheduled

---

## 🛠 Tech Stack & Architecture

- **Web Platform**: React 19 + TypeScript + Vite
- **Styling**: Minimalist, modern academic design system (accessible contrast, restrained color palette, no vibe-coding)
- **Storage**: Offline-first LocalStorageRepository with full JSON export and restore backup capabilities
- **Sentiment Engine**: 100% local, offline NLP lexicon evaluation
- **Testing**: Vitest with unit & integration test coverage for deterministic scheduling, edge cases, and sentiment analysis

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+ recommended)
- npm

### 2. Run Development Server
```bash
cd web
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

### 3. Run Automated Tests
```bash
cd web
npx vitest run
```

### 4. Build for Production
```bash
cd web
npm run build
```

---

## 📂 Project Structure

```
AcademicPulse/
├── AGENTS.md               # Master instructions and synchronization source
├── CLAUDE.md               # Byte-for-byte replica of AGENTS.md
├── README.md               # Project documentation
└── web/                    # Offline-first Web Application
    ├── src/
    │   ├── types/          # Domain models (AcademicTask, Subject, MoodCheckIn, StudyPlanItem)
    │   ├── services/
    │   │   ├── schedulingEngine.ts        # Three-Factor Adaptive Scheduler
    │   │   ├── schedulingEngine.test.ts   # Scheduling tests & edge cases
    │   │   ├── workloadAnalyticsEngine.ts # Workload score & sentiment analysis
    │   │   ├── workloadAnalyticsEngine.test.ts # Analytics & lexicon tests
    │   │   ├── storageService.ts          # Offline persistence & sample data
    │   │   └── integration.test.ts        # End-to-end integration test
    │   ├── components/     # UI Views & Modals
    │   │   ├── Header.tsx                 # Navigation & brand header
    │   │   ├── DashboardView.tsx          # Home dashboard & KPI gauges
    │   │   ├── TasksView.tsx              # Task management & subtasks
    │   │   ├── AdaptivePlannerView.tsx    # Interactive scheduler & timeline
    │   │   ├── AnalyticsView.tsx          # Workload trajectory, sentiment & tips
    │   │   ├── CalendarView.tsx           # 14-day horizon & intensity badges
    │   │   ├── SubjectsView.tsx           # Syllabus units & topic checklists
    │   │   ├── SettingsView.tsx           # Capacity controls & JSON backup
    │   │   ├── TaskModal.tsx              # Activity creation modal
    │   │   └── StudentFeedbackModal.tsx   # Live feedback & sentiment modal
    │   ├── App.tsx         # Root state & view orchestration
    │   └── index.css       # Academic design system styling
    └── package.json
```

---

## 📱 Future Native Android Roadmap

As outlined in `AGENTS.md`, once the web application logic and user workflow are finalized, the domain models and Three-Factor scheduling engine will be ported to native Android using Kotlin, Jetpack Compose, Material 3, and Room SQLite.
