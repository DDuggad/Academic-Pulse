export type TaskType =
  | 'assignment'
  | 'exam'
  | 'quiz'
  | 'aat'
  | 'cie'
  | 'project'
  | 'presentation'
  | 'lab'
  | 'other';

export type TaskDifficulty = 'low' | 'medium' | 'high' | 'very_high';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'postponed' | 'overdue';

export type MoodState = 'overwhelmed' | 'stressed' | 'neutral' | 'comfortable' | 'energized';

export type SentimentType = 'negative' | 'neutral' | 'positive';

export interface SubTask {
  id: string;
  parentTaskId: string;
  title: string;
  completed: boolean;
  estimatedEffortMinutes: number;
}

export interface SyllabusTopic {
  id: string;
  title: string;
  completed: boolean;
  estimatedHours?: number;
}

export interface SyllabusUnit {
  id: string;
  unitNumber: number;
  title: string;
  topics: SyllabusTopic[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  credits?: number;
  syllabusUnits: SyllabusUnit[];
}

export interface AcademicTask {
  id: string;
  subjectId: string;
  type: TaskType;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  weightage: number; // Percentage or relative importance (e.g. 5% to 50%)
  difficulty: TaskDifficulty;
  estimatedEffortMinutes: number;
  remainingEffortMinutes: number;
  progress: number; // 0 - 100
  status: TaskStatus;
  completionDate?: string; // YYYY-MM-DD
  marksObtained?: number;
  maxMarks?: number;
  notes?: string;
  subtasks: SubTask[];
  actualEffortMinutes?: number;
}

export interface AssessmentResult {
  id: string;
  subjectId: string;
  taskId?: string;
  assessmentType: TaskType;
  title: string;
  date: string; // YYYY-MM-DD
  marksObtained: number;
  maxMarks: number;
}

export interface MoodCheckIn {
  id: string;
  timestamp: string; // ISO string
  moodState: MoodState;
  sentiment: SentimentType;
  perceivedWorkload: 'very_high' | 'high' | 'moderate' | 'low';
  optionalText?: string;
  academicContext?: string;
}

export interface StudyPlanItem {
  id: string;
  taskId: string;
  taskTitle: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  taskType: TaskType;
  date: string; // YYYY-MM-DD
  plannedStart: string; // HH:mm
  plannedEnd: string; // HH:mm
  durationMinutes: number;
  subtaskId?: string;
  subtaskTitle?: string;
  reason: string;
  priorityScore: number;
  completed: boolean;
}

export interface UserCapacitySettings {
  dailyAvailableHours: {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
    sunday: number;
  };
  preferredSlotDurationMinutes: number; // default: 45
  preferredStartTime: string; // default: "17:00"
  maxDailyStudyHours: number; // default: 6
}

export interface SchedulingOptions {
  startDate: string; // YYYY-MM-DD
  horizonDays: number; // e.g. 7 or 14 days
  capacity: UserCapacitySettings;
  latestMood?: MoodCheckIn;
  respectExistingSchedule?: boolean;
}

export interface SchedulingResult {
  plan: StudyPlanItem[];
  warnings: string[];
  metrics: {
    totalAllocatedMinutes: number;
    tasksScheduledCount: number;
    unmetDemandMinutes: number;
    deadlineRiskTasks: { taskId: string; taskTitle: string; deficitMinutes: number }[];
    workloadByDate: Record<string, number>;
  };
}

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  studentId: string; // e.g., USN "1BM22CS045"
  department: string; // e.g., "Computer Science & Engineering"
  semester: number; // e.g., 5
  targetGpa: number; // e.g., 8.8
  dailyTargetHours: number; // e.g., 3.5
  avatarColor: string;
  role: UserRole;
  createdAt: string;
  phone?: string;
  bio?: string;
}

export interface UserStats {
  userId: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  onTimeRate: number; // 0 - 100 percentage
  currentWorkloadScore: number; // 0 - 100
  workloadLevel: 'Light' | 'Moderate' | 'Heavy' | 'Extreme';
  averageMarks: number; // percentage
  perceivedPressure: 'Low' | 'Moderate' | 'High' | 'Critical';
  totalPlannedHours: number;
  burnoutRiskIndex: number; // 0 - 100 composite risk score
  lastActive: string;
}

export interface StudentProfileData {
  profile: UserProfile;
  stats: UserStats;
  tasks: AcademicTask[];
  moods: MoodCheckIn[];
  assessmentResults: AssessmentResult[];
  capacity: UserCapacitySettings;
  studyPlan: StudyPlanItem[];
}

export interface CohortKPIs {
  totalStudents: number;
  avgWorkloadScore: number;
  atRiskCount: number;
  avgMarks: number;
  avgOnTimeRate: number;
  avgSyllabusProgress: number;
  highPressureCount: number;
}

export interface CohortInference {
  id: string;
  title: string;
  category: 'workload_pressure' | 'subject_vulnerability' | 'early_warning' | 'effort_estimation' | 'scheduling_pattern';
  summary: string;
  detail: string;
  confidence: number; // e.g., 92%
  recommendation: string;
  affectedStudentsCount?: number;
}

export interface SubjectCohortStat {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  avgMarks: number;
  avgWorkloadScore: number;
  stressKeywordMentions: number;
  totalTasks: number;
  riskLevel?: 'high' | 'moderate' | 'low';
  avgEffortHours?: number;
}

