import {
  AcademicTask,
  AssessmentResult,
  MoodCheckIn,
  StudyPlanItem,
  Subject,
  UserCapacitySettings,
} from '../types';

const STORAGE_KEYS = {
  SUBJECTS: 'academicpulse_subjects_v1',
  TASKS: 'academicpulse_tasks_v1',
  MOODS: 'academicpulse_moods_v1',
  CAPACITY: 'academicpulse_capacity_v1',
  STUDY_PLAN: 'academicpulse_studyplan_v1',
  ASSESSMENTS: 'academicpulse_assessments_v1',
  INITIALIZED: 'academicpulse_initialized_v1',
};

export const DEFAULT_CAPACITY: UserCapacitySettings = {
  dailyAvailableHours: {
    monday: 3.5,
    tuesday: 4.0,
    wednesday: 3.0,
    thursday: 4.0,
    friday: 3.0,
    saturday: 5.5,
    sunday: 5.0,
  },
  preferredSlotDurationMinutes: 45,
  preferredStartTime: '17:30',
  maxDailyStudyHours: 6,
};

export const INITIAL_SAMPLE_SUBJECTS: Subject[] = [
  {
    id: 'sub-cs301',
    name: 'Operating Systems',
    code: 'CS301',
    color: '#3b82f6', // blue
    credits: 4,
    syllabusUnits: [
      {
        id: 'u-1',
        unitNumber: 1,
        title: 'Processes, Threads & CPU Scheduling',
        topics: [
          { id: 't-1', title: 'Process State & PCB', completed: true },
          { id: 't-2', title: 'CPU Scheduling Algorithms (FCFS, SJF, RR)', completed: true },
          { id: 't-3', title: 'Multithreading Models & Thread Libraries', completed: true },
        ],
      },
      {
        id: 'u-2',
        unitNumber: 2,
        title: 'Synchronization & Deadlocks',
        topics: [
          { id: 't-4', title: 'Critical Section & Peterson Solution', completed: true },
          { id: 't-5', title: 'Semaphores & Classical Sync Problems', completed: false },
          { id: 't-6', title: 'Deadlock Characterization & Bankers Algorithm', completed: false },
        ],
      },
      {
        id: 'u-3',
        unitNumber: 3,
        title: 'Memory Management & Virtual Memory',
        topics: [
          { id: 't-7', title: 'Paging & Segmentation', completed: false },
          { id: 't-8', title: 'Page Replacement Algorithms (LRU, FIFO)', completed: false },
        ],
      },
    ],
  },
  {
    id: 'sub-cs302',
    name: 'Computer Networks',
    code: 'CS302',
    color: '#10b981', // emerald
    credits: 4,
    syllabusUnits: [
      {
        id: 'u-4',
        unitNumber: 1,
        title: 'Physical & Data Link Layer',
        topics: [
          { id: 't-9', title: 'OSI vs TCP/IP Models', completed: true },
          { id: 't-10', title: 'Error Detection: CRC & Parity', completed: true },
          { id: 't-11', title: 'Sliding Window Protocols', completed: true },
        ],
      },
      {
        id: 'u-5',
        unitNumber: 2,
        title: 'Network Layer & Routing',
        topics: [
          { id: 't-12', title: 'IPv4 Addressing & Subnetting', completed: true },
          { id: 't-13', title: 'Dijkstra & Distance Vector Routing', completed: false },
        ],
      },
      {
        id: 'u-6',
        unitNumber: 3,
        title: 'Transport Layer & Congestion Control',
        topics: [
          { id: 't-14', title: 'TCP 3-Way Handshake & Flow Control', completed: false },
          { id: 't-15', title: 'UDP vs TCP Sockets', completed: false },
        ],
      },
    ],
  },
  {
    id: 'sub-cs303',
    name: 'Database Management Systems',
    code: 'CS303',
    color: '#8b5cf6', // purple
    credits: 4,
    syllabusUnits: [
      {
        id: 'u-7',
        unitNumber: 1,
        title: 'Relational Model & Normalization',
        topics: [
          { id: 't-16', title: 'ER Diagrams to Schema Mapping', completed: true },
          { id: 't-17', title: 'Functional Dependencies & BCNF/3NF', completed: false },
        ],
      },
      {
        id: 'u-8',
        unitNumber: 2,
        title: 'Transactions & Concurrency Control',
        topics: [
          { id: 't-18', title: 'ACID Properties & Serializability', completed: false },
          { id: 't-19', title: 'Two-Phase Locking (2PL) Protocol', completed: false },
        ],
      },
    ],
  },
  {
    id: 'sub-cs304',
    name: 'Design & Analysis of Algorithms',
    code: 'CS304',
    color: '#f59e0b', // amber
    credits: 4,
    syllabusUnits: [
      {
        id: 'u-9',
        unitNumber: 1,
        title: 'Divide & Conquer and Greedy Methods',
        topics: [
          { id: 't-20', title: 'Master Theorem & Recurrence Relations', completed: true },
          { id: 't-21', title: 'Huffman Coding & Fractional Knapsack', completed: true },
        ],
      },
      {
        id: 'u-10',
        unitNumber: 2,
        title: 'Dynamic Programming',
        topics: [
          { id: 't-22', title: 'Longest Common Subsequence (LCS)', completed: false },
          { id: 't-23', title: '0/1 Knapsack Problem', completed: false },
        ],
      },
    ],
  },
];

export const INITIAL_SAMPLE_TASKS: AcademicTask[] = [
  {
    id: 'task-cie-os',
    subjectId: 'sub-cs301',
    type: 'cie',
    title: 'CIE 2: Synchronization & Deadlocks',
    description: 'Continuous Internal Evaluation (CIE 2) covering Semaphores, Monitors, and Bankers algorithm.',
    dueDate: '2026-12-02',
    dueTime: '10:00',
    weightage: 25,
    difficulty: 'high',
    estimatedEffortMinutes: 180,
    remainingEffortMinutes: 120,
    progress: 33,
    status: 'in_progress',
    subtasks: [
      { id: 'st-os-1', parentTaskId: 'task-cie-os', title: 'Revise Peterson solution & Test-and-Set', completed: true, estimatedEffortMinutes: 45 },
      { id: 'st-os-2', parentTaskId: 'task-cie-os', title: 'Solve 4 Bankers algorithm numericals', completed: false, estimatedEffortMinutes: 60 },
      { id: 'st-os-3', parentTaskId: 'task-cie-os', title: 'Practice Dining Philosophers semaphore code', completed: false, estimatedEffortMinutes: 60 },
    ],
    actualEffortMinutes: 50,
  },
  {
    id: 'task-proj-dbms',
    subjectId: 'sub-cs303',
    type: 'project',
    title: 'Course Management System Database & APIs',
    description: 'Normalized 3NF relational database schema with PostgreSQL stored procedures and Node.js REST API.',
    dueDate: '2026-12-05',
    dueTime: '23:59',
    weightage: 20,
    difficulty: 'high',
    estimatedEffortMinutes: 240,
    remainingEffortMinutes: 150,
    progress: 35,
    status: 'in_progress',
    subtasks: [
      { id: 'st-db-1', parentTaskId: 'task-proj-dbms', title: 'Design ER model and write DDL schema', completed: true, estimatedEffortMinutes: 60 },
      { id: 'st-db-2', parentTaskId: 'task-proj-dbms', title: 'Implement transactional enrollment procedure', completed: false, estimatedEffortMinutes: 90 },
      { id: 'st-db-3', parentTaskId: 'task-proj-dbms', title: 'Write unit tests for SQL queries', completed: false, estimatedEffortMinutes: 60 },
    ],
    actualEffortMinutes: 70,
  },
  {
    id: 'task-asg-cn',
    subjectId: 'sub-cs302',
    type: 'assignment',
    title: 'Subnetting & CIDR Problem Set',
    description: 'Solve VLSM assignment questions from Unit 2 problem sheet.',
    dueDate: '2026-12-03',
    dueTime: '17:00',
    weightage: 10,
    difficulty: 'medium',
    estimatedEffortMinutes: 90,
    remainingEffortMinutes: 60,
    progress: 33,
    status: 'in_progress',
    subtasks: [
      { id: 'st-cn-1', parentTaskId: 'task-asg-cn', title: 'Questions 1 to 5 (Fixed subnetting)', completed: true, estimatedEffortMinutes: 30 },
      { id: 'st-cn-2', parentTaskId: 'task-asg-cn', title: 'Questions 6 to 10 (VLSM address allocation)', completed: false, estimatedEffortMinutes: 60 },
    ],
  },
  {
    id: 'task-quiz-daa',
    subjectId: 'sub-cs304',
    type: 'quiz',
    title: 'Dynamic Programming Online Quiz',
    description: 'Online Moodle quiz on recurrence relations and DP tables.',
    dueDate: '2026-12-04',
    dueTime: '14:00',
    weightage: 10,
    difficulty: 'medium',
    estimatedEffortMinutes: 60,
    remainingEffortMinutes: 60,
    progress: 0,
    status: 'pending',
    subtasks: [
      { id: 'st-daa-1', parentTaskId: 'task-quiz-daa', title: 'Review LCS state transitions', completed: false, estimatedEffortMinutes: 30 },
      { id: 'st-daa-2', parentTaskId: 'task-quiz-daa', title: 'Revise 0/1 Knapsack bottom-up matrix', completed: false, estimatedEffortMinutes: 30 },
    ],
  },
  {
    id: 'task-lab-cn',
    subjectId: 'sub-cs302',
    type: 'lab',
    title: 'Wireshark Packet Analysis Lab Report',
    description: 'Capture TCP handshake and HTTP traffic in Wireshark and write lab record.',
    dueDate: '2026-12-08',
    dueTime: '16:00',
    weightage: 10,
    difficulty: 'low',
    estimatedEffortMinutes: 75,
    remainingEffortMinutes: 75,
    progress: 0,
    status: 'pending',
    subtasks: [],
  },
  // Historical completed tasks
  {
    id: 'task-hist-cie1-os',
    subjectId: 'sub-cs301',
    type: 'cie',
    title: 'CIE 1: Processes & CPU Scheduling',
    description: 'Continuous Internal Evaluation (CIE 1).',
    dueDate: '2026-10-15',
    weightage: 25,
    difficulty: 'medium',
    estimatedEffortMinutes: 150,
    remainingEffortMinutes: 0,
    progress: 100,
    status: 'completed',
    completionDate: '2026-10-14',
    marksObtained: 22,
    maxMarks: 25,
    actualEffortMinutes: 160,
    subtasks: [],
  },
  {
    id: 'task-hist-aat-dbms',
    subjectId: 'sub-cs303',
    type: 'aat',
    title: 'AAT 1: Database Normalization Case Study',
    description: 'Decompose unnormalized hospital database schema into BCNF.',
    dueDate: '2026-10-22',
    weightage: 15,
    difficulty: 'high',
    estimatedEffortMinutes: 120,
    remainingEffortMinutes: 0,
    progress: 100,
    status: 'completed',
    completionDate: '2026-10-22',
    marksObtained: 14,
    maxMarks: 15,
    actualEffortMinutes: 110,
    subtasks: [],
  },
  {
    id: 'task-hist-quiz1-daa',
    subjectId: 'sub-cs304',
    type: 'quiz',
    title: 'Greedy Algorithms Quiz',
    description: 'Quiz on Huffman coding & Kruskals MST.',
    dueDate: '2026-10-28',
    weightage: 10,
    difficulty: 'medium',
    estimatedEffortMinutes: 60,
    remainingEffortMinutes: 0,
    progress: 100,
    status: 'completed',
    completionDate: '2026-10-28',
    marksObtained: 9,
    maxMarks: 10,
    actualEffortMinutes: 65,
    subtasks: [],
  },
];

export const INITIAL_SAMPLE_ASSESSMENTS: AssessmentResult[] = [
  {
    id: 'ar-1',
    subjectId: 'sub-cs301',
    assessmentType: 'cie',
    title: 'CIE 1: Processes & Scheduling',
    date: '2026-10-15',
    marksObtained: 22,
    maxMarks: 25,
  },
  {
    id: 'ar-2',
    subjectId: 'sub-cs303',
    assessmentType: 'aat',
    title: 'AAT 1: Normalization Case Study',
    date: '2026-10-22',
    marksObtained: 14,
    maxMarks: 15,
  },
  {
    id: 'ar-3',
    subjectId: 'sub-cs304',
    assessmentType: 'quiz',
    title: 'Greedy Algorithms Quiz',
    date: '2026-10-28',
    marksObtained: 9,
    maxMarks: 10,
  },
];

export const INITIAL_SAMPLE_MOODS: MoodCheckIn[] = [
  {
    id: 'm-1',
    timestamp: '2026-11-20T18:00:00.000Z',
    moodState: 'comfortable',
    sentiment: 'positive',
    perceivedWorkload: 'moderate',
    optionalText: 'Got through the algorithms problem set smoothly. Feeling prepared.',
  },
  {
    id: 'm-2',
    timestamp: '2026-11-25T19:30:00.000Z',
    moodState: 'stressed',
    sentiment: 'negative',
    perceivedWorkload: 'high',
    optionalText: 'Heavy week ahead with OS CIE and DBMS project submission.',
  },
  {
    id: 'm-3',
    timestamp: '2026-11-29T09:15:00.000Z',
    moodState: 'overwhelmed',
    sentiment: 'negative',
    perceivedWorkload: 'very_high',
    optionalText: 'Feeling stressed and behind on Bankers algorithm numericals for upcoming CIE.',
  },
];

/**
 * Robust Local Storage repository with JSON serialization & sample data initialization
 */
export class LocalStorageRepository {
  private static getItem<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return fallback;
      return JSON.parse(data) as T;
    } catch (err) {
      console.warn(`Failed reading ${key} from localStorage`, err);
      return fallback;
    }
  }

  private static setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`Failed writing ${key} to localStorage`, err);
    }
  }

  public static initializeIfEmpty(): void {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      this.setItem(STORAGE_KEYS.SUBJECTS, INITIAL_SAMPLE_SUBJECTS);
      this.setItem(STORAGE_KEYS.TASKS, INITIAL_SAMPLE_TASKS);
      this.setItem(STORAGE_KEYS.MOODS, INITIAL_SAMPLE_MOODS);
      this.setItem(STORAGE_KEYS.ASSESSMENTS, INITIAL_SAMPLE_ASSESSMENTS);
      this.setItem(STORAGE_KEYS.CAPACITY, DEFAULT_CAPACITY);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  }

  public static resetToSampleData(): void {
    this.setItem(STORAGE_KEYS.SUBJECTS, INITIAL_SAMPLE_SUBJECTS);
    this.setItem(STORAGE_KEYS.TASKS, INITIAL_SAMPLE_TASKS);
    this.setItem(STORAGE_KEYS.MOODS, INITIAL_SAMPLE_MOODS);
    this.setItem(STORAGE_KEYS.ASSESSMENTS, INITIAL_SAMPLE_ASSESSMENTS);
    this.setItem(STORAGE_KEYS.CAPACITY, DEFAULT_CAPACITY);
    this.setItem(STORAGE_KEYS.STUDY_PLAN, []);
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  public static clearAllData(): void {
    this.setItem(STORAGE_KEYS.SUBJECTS, []);
    this.setItem(STORAGE_KEYS.TASKS, []);
    this.setItem(STORAGE_KEYS.MOODS, []);
    this.setItem(STORAGE_KEYS.ASSESSMENTS, []);
    this.setItem(STORAGE_KEYS.CAPACITY, DEFAULT_CAPACITY);
    this.setItem(STORAGE_KEYS.STUDY_PLAN, []);
  }

  // Subjects
  public static getSubjects(): Subject[] {
    return this.getItem<Subject[]>(STORAGE_KEYS.SUBJECTS, INITIAL_SAMPLE_SUBJECTS);
  }

  public static saveSubjects(subjects: Subject[]): void {
    this.setItem(STORAGE_KEYS.SUBJECTS, subjects);
  }

  // Tasks
  public static getTasks(): AcademicTask[] {
    return this.getItem<AcademicTask[]>(STORAGE_KEYS.TASKS, INITIAL_SAMPLE_TASKS);
  }

  public static saveTasks(tasks: AcademicTask[]): void {
    this.setItem(STORAGE_KEYS.TASKS, tasks);
  }

  // Moods
  public static getMoodCheckIns(): MoodCheckIn[] {
    return this.getItem<MoodCheckIn[]>(STORAGE_KEYS.MOODS, INITIAL_SAMPLE_MOODS);
  }

  public static saveMoodCheckIns(moods: MoodCheckIn[]): void {
    this.setItem(STORAGE_KEYS.MOODS, moods);
  }

  public static addMoodCheckIn(mood: MoodCheckIn): MoodCheckIn[] {
    const list = this.getMoodCheckIns();
    const updated = [mood, ...list];
    this.saveMoodCheckIns(updated);
    return updated;
  }

  // Capacity Settings
  public static getCapacitySettings(): UserCapacitySettings {
    return this.getItem<UserCapacitySettings>(STORAGE_KEYS.CAPACITY, DEFAULT_CAPACITY);
  }

  public static saveCapacitySettings(settings: UserCapacitySettings): void {
    this.setItem(STORAGE_KEYS.CAPACITY, settings);
  }

  // Study Plan Items
  public static getStudyPlan(): StudyPlanItem[] {
    return this.getItem<StudyPlanItem[]>(STORAGE_KEYS.STUDY_PLAN, []);
  }

  public static saveStudyPlan(plan: StudyPlanItem[]): void {
    this.setItem(STORAGE_KEYS.STUDY_PLAN, plan);
  }

  // Historical Assessments
  public static getAssessmentResults(): AssessmentResult[] {
    return this.getItem<AssessmentResult[]>(STORAGE_KEYS.ASSESSMENTS, INITIAL_SAMPLE_ASSESSMENTS);
  }

  public static saveAssessmentResults(results: AssessmentResult[]): void {
    this.setItem(STORAGE_KEYS.ASSESSMENTS, results);
  }

  // Backup & Restore
  public static exportFullDataJson(): string {
    const bundle = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      subjects: this.getSubjects(),
      tasks: this.getTasks(),
      moods: this.getMoodCheckIns(),
      assessments: this.getAssessmentResults(),
      capacity: this.getCapacitySettings(),
      studyPlan: this.getStudyPlan(),
    };
    return JSON.stringify(bundle, null, 2);
  }

  public static importFullDataJson(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (Array.isArray(data.subjects)) this.saveSubjects(data.subjects);
      if (Array.isArray(data.tasks)) this.saveTasks(data.tasks);
      if (Array.isArray(data.moods)) this.saveMoodCheckIns(data.moods);
      if (Array.isArray(data.assessments)) this.saveAssessmentResults(data.assessments);
      if (data.capacity) this.saveCapacitySettings(data.capacity);
      if (Array.isArray(data.studyPlan)) this.saveStudyPlan(data.studyPlan);
      return true;
    } catch (e) {
      console.error('Failed to import JSON backup', e);
      return false;
    }
  }
}
