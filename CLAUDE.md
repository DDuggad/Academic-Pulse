# AGENTS.md

# AcademicPulse Project Instructions

## 1. Project Identity

**Project:** AcademicPulse

**Formal title:** An Intelligent Academic Workload Analytics and Adaptive Planning System

**Repository:** https://github.com/DDuggad/Academic-Pulse

**Primary platform:** Native Android application

**Secondary platform:** Web application for feature testing, development validation, and broader usability testing

**Project type:** CSE mini project focused on academic task management, workload analytics, intelligent scheduling, historical academic tracking, and lightweight sentiment-aware planning.

**Core principle:** AcademicPulse is primarily an academic workload management and planning application. Sentiment/mood analysis is a secondary enhancement that makes the system stand out. The core product must remain useful even when the user never provides mood input.

---

## 2. Mandatory Instruction-File Synchronisation

This repository must contain both:

- `AGENTS.md`
- `CLAUDE.md`

These two files must always be **exact replicas of one another**.

### Synchronisation rules

1. Never intentionally maintain different instructions in `AGENTS.md` and `CLAUDE.md`.
2. Any change made to one instruction file must be copied verbatim to the other immediately.
3. After any meaningful project change, review the `Current Project State` section below and update it in **both files** if the implementation, architecture, feature status, or project scope has changed.
4. Keep both files byte-for-byte identical whenever practical.
5. Do not create a second project instruction file with conflicting rules.
6. When an agent is asked to modify project instructions, update both files in the same change.

### Replication requirement

At repository setup time, create `CLAUDE.md` as an exact copy of `AGENTS.md`. Thereafter, treat the pair as one logical instruction file.

---

## 3. Product Vision

AcademicPulse helps students manage **all academic work in one place** and turn a collection of deadlines into an actionable plan.

The system should allow a student to track:

- Assignments and submission deadlines
- Examinations
- Internal tests
- Quizzes
- AATs
- CIEs
- Projects
- Presentations
- Practical/lab evaluations
- Other academic activities
- Syllabus/chapter coverage
- Work remaining inside a task
- Marks/results of completed academic activities
- Historical completed work

The application should answer four practical questions:

1. **What academic work do I have?**
2. **What needs to be done next?**
3. **What should I prioritise given deadlines, academic importance, effort, and available time?**
4. **How have I performed and managed my workload historically?**

---

## 4. Primary Product Goals

### 4.1 Academic Task Management

Provide a central place to create, edit, complete, postpone, and review academic tasks.

Each task should support, where relevant:

- Subject
- Task type
- Title
- Description
- Due date
- Due time, if applicable
- Academic weightage / importance
- Estimated effort
- Difficulty
- Remaining work
- Progress percentage or checklist
- Optional notes
- Status
- Completion/submission date
- Marks obtained
- Maximum marks
- Attachments/links where appropriate

Task types should include at minimum:

- Assignment
- Exam
- Quiz
- AAT
- CIE
- Project
- Presentation
- Lab/Practical
- Other

### 4.2 Work Breakdown

Do not treat every academic item as a single opaque task.

Allow the user to record what actually needs to be done. Examples:

- Assignment: "Finish Q4-Q8, verify references, format report, submit PDF"
- Quiz: "Study Chapters 3-5 and revise formulas"
- Project: "Complete database schema, API integration, testing, documentation"
- Exam: "Revise Units 1-4, solve previous papers, revise weak topics"

A task may contain subtasks/checklist items and progress should be computed from those items when available.

---

## 5. Adaptive Scheduling and Prioritisation

Adaptive scheduling is a **core feature**.

The app should generate or recommend a practical study/task schedule from the user's academic workload.

### The scheduler must consider at least

1. **Deadline urgency**
2. **Academic weightage / importance**
3. **Estimated effort / remaining work**
4. **Task difficulty**
5. **Available study time**
6. **Current progress**
7. **Dependencies or sequencing constraints**, when present
8. **Optional mood/sentiment input** as a soft modifier only

### Priority hierarchy

The scheduler must never treat mood as the strongest factor by default.

The general priority order is:

**Hard academic constraints > deadline urgency > academic weightage > remaining effort/difficulty > available capacity > mood/sentiment preference.**

Example:

- A high-weightage CIE is tomorrow.
- A low-weightage assignment is due next week.
- The user reports being highly stressed.

The system must still prioritise the CIE because the deadline and academic importance dominate. Mood can influence how the remaining time is structured, but it must not override critical academic constraints.

### Mood-aware scheduling behaviour

When the student reports:

- **High stress / low mood:** Prefer smaller, achievable work blocks where possible, break large tasks into subtasks, reduce unnecessary context switching, and use lighter tasks around unavoidable high-priority work.
- **Neutral/normal mood:** Use standard priority and workload balancing.
- **Positive/high-energy mood:** The scheduler may place heavier or cognitively demanding tasks into available high-capacity blocks.

These are scheduling preferences, not medical or psychological conclusions.

The app must never diagnose depression, anxiety, burnout, or any other mental-health condition.

---

## 6. Mood and Sentiment Analysis

Mood/sentiment analysis is a **secondary differentiating feature**, not the foundation of the application.

### Required functionality

The app should allow the student to periodically record:

- Mood state
- Optional short text describing how they feel about their academic workload
- Optional reason/context

Sentiment can be classified into simple states such as:

- Positive
- Neutral
- Negative

More useful internal states may include:

- Comfortable
- Neutral
- Overwhelmed

Do not overcomplicate the first implementation.

### Sentiment history

Store the user's own mood/sentiment check-ins locally and allow them to see trends over time.

Example insights:

- "Your workload was highest during weeks 6 and 8."
- "You frequently reported negative workload sentiment before CIE weeks."
- "Your perceived workload increased even when the number of tasks stayed similar."

Do not imply causal conclusions unless the data actually supports them.

### Tips

When the user reports high stress/negative sentiment, the app may provide practical, non-clinical tips such as:

- Break a large task into smaller steps.
- Start with the nearest high-priority deadline.
- Use a shorter focused work block.
- Complete a quick low-effort task between demanding blocks.
- Avoid unnecessary context switching.
- Review tomorrow's deadlines before ending the day.

Never present these as medical advice.

---

## 7. Three-Factor Planning Model

AcademicPulse's most distinctive planning concept is that the schedule should balance three major dimensions:

### A. Academic Priority

Based on:

- Deadline proximity
- Assessment type
- Academic weightage
- Importance selected by the user

### B. Workload Cost

Based on:

- Estimated effort
- Remaining work
- Difficulty
- Number of subtasks
- Available time

### C. Current User Capacity

Based on:

- Available study hours
- Existing workload on the day
- Optional mood/sentiment state

The final scheduling decision must be a weighted combination of these factors with hard constraints respected first.

Do not hard-code a single arbitrary formula forever. Keep the scoring/weighting logic modular so it can be tuned and evaluated.

---

## 8. Historical Academic Data

Historical academic data is a major feature, not just a storage layer.

The app should retain locally:

- Completed tasks
- Completion/submission dates
- Deadline adherence
- Marks obtained
- Maximum marks
- Exam/test history
- Assignment history
- Quiz/AAT/CIE history
- Project completion history
- Estimated effort vs actual effort, where available
- Historical workload scores
- Mood/sentiment check-ins

### Useful historical insights

- Average marks by subject
- Best/worst assessment types
- Upcoming vs completed workload
- On-time submission percentage
- Estimated vs actual effort
- Workload by week/month/semester
- Historical high-load periods
- Subject-specific performance trends

Historical insights should be actionable and understandable. Avoid meaningless charts just to increase visual complexity.

---

## 9. Subject-Wise Analysis

Provide a dedicated **Subject Analysis** screen.

Selecting a subject should show:

### Historical data

- Past marks
- Assessment history
- Average marks
- Highest/lowest marks
- Completed assignments/projects
- Previous workload patterns, where available

### Upcoming data

- Upcoming assignments
- Upcoming quizzes/AATs/CIEs
- Exam schedule
- Project deadlines
- Remaining syllabus

### Syllabus

Allow the user to maintain subject-wise syllabus coverage, including:

- Chapters/units
- Topic completion status
- Topics remaining
- Optional importance/priority

The subject page should answer: **"Where do I stand in this subject, and what is coming next?"**

---

## 10. Dashboard

The Android home/dashboard should be minimal and immediately useful.

Prioritise:

- Today's important tasks
- Next upcoming deadlines
- High-priority academic work
- Current workload level
- Quick progress summary
- Today's/next available study plan
- Optional mood check-in

Do not overload the home screen with every statistic.

The most important information should be visible within a few seconds.

---

## 11. Calendar and Timeline

Provide a calendar/timeline view that shows academic events across days/weeks.

Use clear distinctions for:

- Assignment deadlines
- Exams
- Quizzes/tests
- Projects
- Presentations
- Other academic events

The user should be able to identify crowded academic periods quickly.

Where possible, combine calendar visibility with workload intensity instead of showing only isolated events.

---

## 12. Offline-First and Privacy Requirements

AcademicPulse must work **offline on the user's device**.

### Mandatory rules

- Core functionality must not depend on an internet connection.
- User academic data must be stored locally on the device.
- User academic data must be processed locally whenever practical.
- Do not introduce a mandatory backend for core task management, scheduling, analytics, or history.
- Do not upload student academic data to third-party AI services by default.
- Do not make external API calls for basic app functionality.
- The app should clearly communicate when an optional online feature is unavailable offline.

### Data ownership

The user owns their academic data.

Prefer:

- Android local database such as Room/SQLite.
- Secure local preferences for settings.
- Local-only storage for mood/sentiment history.

The web version should also operate locally using an appropriate browser storage/database mechanism for testing.

Do not assume cloud sync exists unless explicitly added later.

---

## 13. Android is the Primary Product

The **native Android application is the main deliverable**.

Prioritise Android behaviour, usability, offline performance, navigation, local persistence, notifications, and polished UI before expanding the web version.

### Preferred Android direction

Unless the repository already establishes a different stack, prefer:

- Kotlin
- Jetpack Compose
- Material 3
- Android Architecture Components
- Room for local persistence
- Coroutines / Flow for asynchronous and reactive state
- ViewModel-based state management

Use a clean, maintainable architecture such as MVVM/Clean Architecture where it improves separation of concerns without unnecessary boilerplate.

---

## 14. Web Version

Maintain a web version primarily for:

- Faster development/testing
- Functional verification
- Testing complex schedules and datasets
- Demonstrating the project on desktop
- Cross-checking business logic against Android

The web version is **secondary** and must not cause the Android app to become a web wrapper.

Unless an existing repository structure dictates otherwise, prefer a straightforward TypeScript-based web stack.

Shared product concepts, scheduling rules, data models, and behaviour must remain consistent between Android and web.

---

## 15. UI/UX Requirements

The interface must look like a deliberately designed academic productivity app, not an AI-generated prototype.

### Visual direction

- Minimal
- Modern
- Professional
- Clean hierarchy
- Easy navigation
- Strong typography
- Generous but controlled spacing
- Consistent iconography
- Restrained colour palette
- Accessible contrast
- Clear status indicators

### Explicitly avoid

- Vibe-coded appearance
- Excessive gradients
- Random glassmorphism
- Excessive rounded cards
- Huge decorative headings
- Unnecessary animations
- Emoji-heavy navigation
- Decorative charts with no purpose
- Generic AI dashboard styling
- Cluttered screens
- More buttons than necessary

Use Material 3 principles where appropriate on Android, but customise the visual system enough to feel like a coherent product.

---

## 16. Navigation Expectations

Navigation should remain simple.

A reasonable primary structure is:

- Home
- Tasks / Academic Work
- Calendar
- Plan
- Subjects
- Insights
- Settings

Do not add every screen to top-level navigation. Group related functionality logically.

---

## 17. Notifications and Reminders

Where supported, provide local Android notifications for:

- Upcoming deadlines
- Exams
- Important unfinished tasks
- Planned study sessions
- Overdue academic work

Notifications must be configurable and should not become spammy.

Offline functionality means reminders should work without a server.

---

## 18. Data Model Expectations

At minimum, the domain model should be capable of representing:

### Subject
- id
- name
- code (optional)
- colour/icon reference (optional)
- syllabus units/topics

### AcademicTask
- id
- subjectId
- type
- title
- description
- dueDate
- dueTime (optional)
- weightage
- difficulty
- estimatedEffortMinutes
- remainingEffortMinutes
- progress
- status
- completionDate
- marksObtained (optional)
- maxMarks (optional)
- notes

### SubTask / ChecklistItem
- id
- parentTaskId
- title
- completed
- estimatedEffort

### AssessmentResult
- id
- subjectId
- assessmentType
- title
- date
- marksObtained
- maxMarks

### MoodCheckIn
- id
- timestamp
- moodState
- sentiment
- optionalText

### StudyPlanItem
- id
- taskId
- date
- plannedStart
- plannedEnd
- reason/priority metadata

Adjust the exact schema as implementation evolves. Avoid premature overengineering.

---

## 19. Scheduling Engine Requirements

The scheduling engine should be deterministic and testable.

Given the same inputs, it should produce the same schedule unless randomness is intentionally part of an experiment.

It must:

- Respect hard deadlines.
- Avoid scheduling work outside stated availability.
- Avoid double-booking time slots.
- Split large tasks into smaller sessions when useful.
- Prefer earlier deadlines.
- Respect academic weightage.
- Account for remaining effort.
- Consider task difficulty.
- Use mood/sentiment only as a soft modifier.
- Make the reason for a recommendation understandable.

### Explainability

Every non-trivial recommendation should have a human-readable reason, for example:

> "Scheduled CIE revision first because it is due tomorrow and has high academic weightage."

or:

> "Split the project into two shorter sessions because your available study time is limited today."

Never show opaque numerical priorities without a useful explanation.

---

## 20. Sentiment-Aware Scheduling Rules

Mood should modify scheduling style, not rewrite academic reality.

### Example

User input:
- Mood: stressed
- CIE: tomorrow, high weightage, 4 hours remaining
- Assignment: next week, low weightage, 2 hours remaining

Correct behaviour:
- Prioritise CIE revision.
- Break it into smaller blocks.
- Add short manageable work intervals.
- Do not replace the CIE with the low-weight assignment simply because the user is stressed.

This principle should be reflected in both code and tests.

---

## 21. Testing Requirements

Test business logic separately from UI.

### Minimum coverage areas

- Task creation/edit/delete
- Deadline calculations
- Priority calculations
- Workload scoring
- Scheduling
- Rescheduling
- Mood-aware scheduling
- Historical calculations
- Marks calculations
- Subject analytics
- Syllabus progress
- Offline persistence
- Notifications/reminders

### Important edge cases

- Multiple tasks with the same deadline
- Very high weightage and very short deadline
- Large task with little available time
- No available study time
- Completed task before deadline
- Overdue task
- Rescheduled task
- Missing estimated effort
- Missing marks
- Conflicting hard constraints
- Stress input with urgent high-weightage assessment
- No mood data at all

Never allow mood logic to make the scheduler violate a hard academic constraint.

---

## 22. Evaluation Metrics

The project must be evaluated technically, not only demonstrated visually.

Possible metrics include:

### Scheduling
- Percentage of deadlines met in simulation
- Deadline violations
- Workload imbalance before vs after scheduling
- Idle/unused available time
- Number of context switches

### Estimation
- Estimated vs actual effort error
- Workload peak identification accuracy, using defined ground truth or user-labelled periods

### Sentiment
- Classification accuracy/F1 if a supervised model is used
- Agreement with manually labelled sample data

### Usability
- Task completion time
- User satisfaction survey
- Navigation success rate

Do not claim improvement without comparing against a baseline.

---

## 23. Research Orientation

The project is intended to support a CSE mini-project literature survey and research gap.

The core research areas are:

- Academic workload analytics
- Learning analytics
- Student time management
- Assessment workload
- Task scheduling
- Adaptive planning
- Sentiment analysis
- Personalised recommendation/planning

The project should compare AcademicPulse against existing academic planning/workload tools and research methods.

Do not claim novelty merely because the app combines familiar features. Clearly define the specific improvement being evaluated, such as:

- workload-aware scheduling,
- integration of workload and student-perceived sentiment,
- comparison of estimated vs actual effort,
- subject-level historical analytics,
- or a particular scheduling strategy.

---

## 24. Recommended Feature Priority

### Must Have

1. Native Android app
2. Offline local storage
3. Academic task management
4. Assignment/deadline tracking
5. Exam/test/project tracking
6. Subtask/work-remaining tracking
7. Calendar/timeline
8. Workload analytics
9. Priority-based scheduling
10. Historical completed work and marks
11. Subject-wise analysis
12. Local reminders/notifications
13. Web version for testing

### Important Enhancement

14. Mood check-ins
15. Sentiment analysis
16. Workload-sentiment trend comparison
17. Mood-aware scheduling modifier
18. Workload-aware tips

### Optional Later

19. Data export/import
20. Backup/restore
21. Advanced predictive models
22. More sophisticated NLP models
23. Optional cloud sync, only if explicitly approved

Do not let optional features delay the core academic planning experience.

---

## 25. Development Rules

Before implementing anything:

1. Inspect the existing repository structure.
2. Identify the current Android and web stacks, if any.
3. Preserve existing working code unless there is a strong reason to refactor.
4. Do not introduce dependencies unnecessarily.
5. Prefer simple, maintainable solutions.
6. Keep business logic independent from UI.
7. Test each significant feature before moving on.
8. Keep Android and web behaviour consistent.
9. Update documentation when architecture or behaviour changes.
10. After meaningful project changes, update the `Current Project State` section in **both** `AGENTS.md` and `CLAUDE.md`.

---

## 26. No Vibe Coding Rule

The implementation must look intentionally engineered.

Do not:

- Generate large amounts of boilerplate without understanding the architecture.
- Add fake functionality merely to fill screens.
- Use placeholder analytics as if they were real.
- Hard-code demo results into production flows.
- Create buttons that do nothing.
- Add visual features that have no product purpose.
- Hide weak logic behind generic AI terminology.

Every visible feature should have a corresponding data model, business rule, or clearly documented reason for existing.

---

## 27. Data Integrity and Privacy

Never fabricate student marks, deadlines, workload history, sentiment history, or completion data.

Demo/sample data must be explicitly labelled as sample data.

Use local-only storage by default.

Avoid collecting unnecessary personal information.

If analytics are shown, clearly distinguish:

- recorded facts,
- estimated values,
- predictions,
- and recommendations.

---

## 28. Current Project State

### Initial state

- Repository: Academic-Pulse
- Initial repository state: greenfield/empty repository at the time these instructions were created.
- Primary platform: Native Android
- Secondary platform: Web
- Backend: Not required for core functionality
- Storage: Local/offline-first
- Core product: Academic workload management and planning
- Secondary differentiator: Sentiment/mood-aware planning

### Current implementation status

Update this section after meaningful project changes. Keep the exact same update in `AGENTS.md` and `CLAUDE.md`.

Suggested format:

- Android app: `Deferred until web app is finalized (per user directive)`
- Web app: `Completed (React 19 + TypeScript + Vite, modern clean design system, offline-first)`
- Local database: `Completed (Offline-first LocalStorageRepository with user-scoped isolation and full JSON export/import backup)`
- Authentication & Supabase Integration: `Completed (Configured with Supabase project megpftaoyjwyaziwdhqy, 22 seeded accounts in auth, mandatory 6+ char passwords with GoTrue API verification & offline credentials, clear Google OAuth disabled-provider guidance, clean empty registration defaults)`
- Role-Based Access & Routing: `Completed (Strict post-login routing: independent Workload Analyst routes to Cohort Analytics Console; student routes to private academic cockpit with zero cross-talk)`
- Strict Profile Data Isolation & Clean Workspace: `Completed (Strict per-user data scoping; new registrations start with clean, empty workspaces [0 tasks, 0 study sessions, 0 mood entries, 0 assessments] and welcoming onboarding banners, while benchmark demo student retains testing baseline)`
- Firebase Integration & Custom Claims: `Completed (Firebase Cloud Functions in functions/index.js adding role: authenticated custom claim for Supabase RLS compatibility, backfill script, and deployment guide)`
- Database Migrations & Schemas: `Completed (PostgreSQL schemas in supabase/migrations for profiles, student_cohort, academic_tasks, mood_checkins, and assessment_results with RLS policies)`
- Unauthenticated Visitor Experience: `Completed (Dedicated, high-craft Landing Page with 3-Factor Adaptive Scheduler showcase, live interactive auth box with credential evaluation card, and Researcher Console quick access)`
- Data Privacy & Decoupled Roles: `Completed (Scrubbed all hardcoded personal student information; Admin decoupled from faculty into independent multi-institution Workload Analyst; student cohort data serves as empirical background telemetry without persona selector on open)`
- Seeded Student Cohort: `Completed (20 synthetic CSE 5th sem student profiles representing diverse academic standing, high performers, and at-risk students for researcher analytics)`
- Admin Panel & Cohort Analytics: `Completed (Combined cohort KPIs, 4-tier workload distribution, subject cognitive vulnerability matrix, 4 empirical algorithmic inferences, student directory with 1-click inspection, Supabase cloud sync)`
- Profile Management: `Completed (Private workspace settings, clean registration defaults, live workload pulse stats banner, instant sign-out)`
- Academic task management: `Completed (Assignments, CIEs, Exams, Quizzes, Projects, Presentations, Labs, AATs, Subtasks/Work Breakdown, Effort, Difficulty, Weightage)`
- Calendar: `Completed (14-day workload & deadline horizon with daily intensity badges & day breakdown)`
- Workload engine: `Completed (Daily & weekly workload scores from effort, deadlines, difficulty & weightage)`
- Adaptive scheduler: `Completed (Deterministic 3-Factor engine: Academic Priority, Workload Cost, User Capacity with soft sentiment modifier & explainable reasons)`
- Historical analytics: `Completed (Subject-wise performance, average marks, on-time submission rate, estimated vs actual effort error)`
- Subject analysis: `Completed (Dedicated view with syllabus coverage, units, topic checklists, upcoming tasks, past marks)`
- Mood/sentiment feature: `Completed (Local sentiment NLP lexicon, positive/neutral/negative classification with score, perceived pressure level, non-clinical study tips)`
- Notifications: `Completed (High-pressure cluster alerts, deadline advisories & Sonner toast notification system)`
- UI/UX & Mobile Design: `Completed (Mobile-first responsive architecture, zero horizontal viewport overflow, Emil Kowalski interaction physics, clean editorial design system)`
- Automated tests: `Completed (22 comprehensive unit and integration tests passing in vitest across 5 test suites)`

Replace `Not started` with the real implementation state as development progresses.

---

## 29. Change Synchronisation Protocol

Whenever an agent changes project behaviour or architecture:

1. Update the code.
2. Update tests where necessary.
3. Update any relevant documentation.
4. Update `Current Project State` if the project state changed.
5. Copy the complete resulting `AGENTS.md` contents to `CLAUDE.md`.
6. Verify the two files are identical.

Never leave one instruction file describing an older architecture than the other.

---

## 30. Definition of Done

A feature is not complete merely because it renders a UI.

A feature is complete when:

- The required user flow works.
- Data is persisted correctly.
- Offline behaviour works where required.
- Relevant edge cases are handled.
- Business logic is tested.
- UI states are handled, including empty/loading/error states where appropriate.
- The feature follows the product's visual design system.
- The feature does not break Android or web parity where applicable.
- Documentation/project state is updated.
- `AGENTS.md` and `CLAUDE.md` remain identical.

---

## 31. Final Product Principle

AcademicPulse should feel like a **calm, intelligent academic companion**, not a generic task manager and not an AI demo.

The core experience is:

**Capture academic work -> understand the workload -> prioritise intelligently -> plan realistic work -> complete and record it -> learn from history -> adapt the next plan.**

Mood/sentiment is a supporting signal that helps the planner adapt to the student's current capacity, while deadlines and academic importance remain the primary constraints.
