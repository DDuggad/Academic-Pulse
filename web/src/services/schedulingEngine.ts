import {
  AcademicTask,
  MoodCheckIn,
  SchedulingOptions,
  SchedulingResult,
  StudyPlanItem,
  Subject,
  TaskDifficulty,
  TaskType,
} from '../types';

/**
 * Multipliers for assessment types reflecting academic consequence
 */
const ASSESSMENT_TYPE_WEIGHTS: Record<TaskType, number> = {
  exam: 2.5,
  cie: 2.2, // Continuous Internal Evaluation
  project: 1.8,
  presentation: 1.5,
  aat: 1.4, // Alternate Assessment Tool
  quiz: 1.3,
  assignment: 1.1,
  lab: 1.2,
  other: 1.0,
};

const DIFFICULTY_MULTIPLIERS: Record<TaskDifficulty, number> = {
  low: 1.0,
  medium: 1.25,
  high: 1.5,
  very_high: 1.8,
};

/**
 * Calculates days difference between targetDate and referenceDate (YYYY-MM-DD)
 */
export function getDaysDifference(targetDate: string, referenceDate: string): number {
  const target = new Date(targetDate + 'T00:00:00');
  const ref = new Date(referenceDate + 'T00:00:00');
  const diffTime = target.getTime() - ref.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Factor A: Academic Priority Score
 * Combines deadline proximity, assessment type weight, academic weightage (%)
 */
export function calculateAcademicPriority(
  task: AcademicTask,
  currentDate: string
): { priorityScore: number; reasonDetails: string } {
  const daysUntilDue = getDaysDifference(task.dueDate, currentDate);
  const typeWeight = ASSESSMENT_TYPE_WEIGHTS[task.type] || 1.0;
  const weightageScore = Math.max(1, task.weightage);

  // Proximity urgency factor (as days decrease, urgency increases sharply)
  let urgencyMultiplier = 1.0;
  let urgencyDesc = '';

  if (daysUntilDue < 0) {
    urgencyMultiplier = 5.0; // Overdue task needs immediate resolution
    urgencyDesc = 'overdue';
  } else if (daysUntilDue === 0) {
    urgencyMultiplier = 4.0; // Due today
    urgencyDesc = 'due today';
  } else if (daysUntilDue === 1) {
    urgencyMultiplier = 3.2; // Due tomorrow
    urgencyDesc = 'due tomorrow';
  } else if (daysUntilDue <= 3) {
    urgencyMultiplier = 2.4; // Due within 3 days
    urgencyDesc = `due in ${daysUntilDue} days`;
  } else if (daysUntilDue <= 7) {
    urgencyMultiplier = 1.6; // Due within a week
    urgencyDesc = `due in ${daysUntilDue} days`;
  } else {
    urgencyMultiplier = Math.max(0.5, 1.0 - (daysUntilDue - 7) * 0.05);
    urgencyDesc = `due in ${daysUntilDue} days`;
  }

  // Raw priority combines urgency, type consequence, and syllabus/grading weightage
  const priorityScore = (typeWeight * 20 + weightageScore * 1.5) * urgencyMultiplier;

  const reasonDetails = `${task.type.toUpperCase()} (${urgencyDesc}, weightage: ${task.weightage}%)`;

  return { priorityScore, reasonDetails };
}

/**
 * Factor B: Workload Cost
 * Effort remaining, difficulty scaling, subtask complexity
 */
export function calculateWorkloadCost(task: AcademicTask): number {
  const diffMult = DIFFICULTY_MULTIPLIERS[task.difficulty] || 1.25;
  const remainingEffort = task.remainingEffortMinutes > 0 ? task.remainingEffortMinutes : task.estimatedEffortMinutes;
  const incompleteSubtasks = task.subtasks.filter((s) => !s.completed).length;

  return remainingEffort * diffMult + incompleteSubtasks * 10;
}

/**
 * Factor C: Determine recommended session block length based on mood and capacity
 * Mood is a soft modifier:
 * - High stress / overwhelmed: smaller blocks (25-30 min), prevents burnout
 * - Energized: larger deep-work blocks (60 min)
 * - Neutral: standard blocks (40-45 min)
 */
export function getRecommendedSlotDuration(
  latestMood?: MoodCheckIn,
  baseDuration = 45
): { slotDuration: number; moodNote: string } {
  if (!latestMood) {
    return { slotDuration: baseDuration, moodNote: 'standard pacing' };
  }

  if (latestMood.moodState === 'overwhelmed' || latestMood.moodState === 'stressed') {
    return {
      slotDuration: Math.max(25, Math.min(30, baseDuration)),
      moodNote: 'adjusted to shorter focused blocks to mitigate high stress',
    };
  }

  if (latestMood.moodState === 'energized') {
    return {
      slotDuration: Math.max(baseDuration, 60),
      moodNote: 'high-energy state allows extended deep-work blocks',
    };
  }

  return { slotDuration: baseDuration, moodNote: 'balanced capacity pacing' };
}

/**
 * Helper to get day of week name in lowercase (e.g. 'monday')
 */
export function getDayOfWeekName(dateStr: string): keyof SchedulingOptions['capacity']['dailyAvailableHours'] {
  const date = new Date(dateStr + 'T00:00:00');
  const days: (keyof SchedulingOptions['capacity']['dailyAvailableHours'])[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return days[date.getDay()];
}

/**
 * Formats minutes from midnight to HH:mm
 */
export function minutesToTimeString(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Parses "HH:mm" to minutes from midnight
 */
export function timeStringToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

/**
 * Adds days to a date string YYYY-MM-DD
 */
export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Three-Factor Adaptive Scheduling Engine
 *
 * Implements:
 * 1. Hard academic constraints (deadlines, availability)
 * 2. Academic priority ranking
 * 3. Workload cost distribution & session splitting
 * 4. User capacity & soft mood adjustments
 * 5. Full explainability for each scheduled session
 */
export function generateAdaptiveSchedule(
  tasks: AcademicTask[],
  subjects: Subject[],
  options: SchedulingOptions
): SchedulingResult {
  const warnings: string[] = [];
  const plan: StudyPlanItem[] = [];
  const workloadByDate: Record<string, number> = {};

  // Map subjects for fast lookup
  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  // Filter tasks eligible for scheduling (pending or in_progress, with remaining effort > 0)
  const activeTasks = tasks.filter(
    (t) => t.status !== 'completed' && (t.remainingEffortMinutes > 0 || t.estimatedEffortMinutes > 0)
  );

  if (activeTasks.length === 0) {
    return {
      plan: [],
      warnings: ['No active academic tasks with remaining effort found.'],
      metrics: {
        totalAllocatedMinutes: 0,
        tasksScheduledCount: 0,
        unmetDemandMinutes: 0,
        deadlineRiskTasks: [],
        workloadByDate: {},
      },
    };
  }

  // Determine slot sizing based on mood
  const { slotDuration, moodNote } = getRecommendedSlotDuration(
    options.latestMood,
    options.capacity.preferredSlotDurationMinutes
  );

  // Calculate Priority Score for each task
  interface PrioritizedTask {
    task: AcademicTask;
    priorityScore: number;
    reasonDetails: string;
    workloadCost: number;
    remainingEffortToSchedule: number;
  }

  const prioritizedTasks: PrioritizedTask[] = activeTasks
    .map((task) => {
      const remaining = task.remainingEffortMinutes > 0 ? task.remainingEffortMinutes : task.estimatedEffortMinutes;
      const { priorityScore, reasonDetails } = calculateAcademicPriority(task, options.startDate);
      const workloadCost = calculateWorkloadCost(task);
      return {
        task,
        priorityScore,
        reasonDetails,
        workloadCost,
        remainingEffortToSchedule: remaining,
      };
    })
    // Sort strictly: Overdue / nearest deadlines first, then highest priority score
    .sort((a, b) => {
      const daysA = getDaysDifference(a.task.dueDate, options.startDate);
      const daysB = getDaysDifference(b.task.dueDate, options.startDate);

      // Deadlines occurring within 2 days take strict precedence
      if (daysA <= 2 && daysB > 2) return -1;
      if (daysB <= 2 && daysA > 2) return 1;

      // Otherwise compare priority score
      return b.priorityScore - a.priorityScore;
    });

  // Track daily time budget and current time pointer for slot allocation
  interface DayAllocation {
    date: string;
    totalAvailableMinutes: number;
    usedMinutes: number;
    currentPointerMinutes: number;
  }

  const dayAllocations: DayAllocation[] = [];
  const baseStartMinutes = timeStringToMinutes(options.capacity.preferredStartTime || '17:00');

  for (let i = 0; i < options.horizonDays; i++) {
    const curDate = addDays(options.startDate, i);
    const dayName = getDayOfWeekName(curDate);
    const availableHours = options.capacity.dailyAvailableHours[dayName] ?? 3;
    const maxAvailableMinutes = Math.min(availableHours, options.capacity.maxDailyStudyHours) * 60;

    dayAllocations.push({
      date: curDate,
      totalAvailableMinutes: maxAvailableMinutes,
      usedMinutes: 0,
      currentPointerMinutes: baseStartMinutes,
    });
    workloadByDate[curDate] = 0;
  }

  // Iterate through prioritized tasks and allocate study slots before their due dates
  for (const item of prioritizedTasks) {
    const { task } = item;
    const daysUntilDue = getDaysDifference(task.dueDate, options.startDate);

    // Get incomplete subtasks if any
    const pendingSubtasks = task.subtasks.filter((s) => !s.completed);
    let subtaskIndex = 0;

    // We can schedule on days between day 0 and min(daysUntilDue, horizonDays - 1)
    const lastPossibleDayIndex = Math.min(Math.max(0, daysUntilDue), options.horizonDays - 1);

    while (item.remainingEffortToSchedule > 0) {
      // Find the best available day before deadline with capacity remaining
      let allocatedThisPass = false;

      for (let dayIdx = 0; dayIdx <= lastPossibleDayIndex; dayIdx++) {
        const day = dayAllocations[dayIdx];
        const capacityRemaining = day.totalAvailableMinutes - day.usedMinutes;

        if (capacityRemaining >= 20) {
          // Determine chunk size for this session
          const sessionMinutes = Math.min(item.remainingEffortToSchedule, slotDuration, capacityRemaining);

          // Get subtask to link if available
          let targetSubtask = undefined;
          if (pendingSubtasks.length > 0 && subtaskIndex < pendingSubtasks.length) {
            targetSubtask = pendingSubtasks[subtaskIndex];
          }

          const subject = subjectMap.get(task.subjectId);
          const startTimeStr = minutesToTimeString(day.currentPointerMinutes);
          const endTimeStr = minutesToTimeString(day.currentPointerMinutes + sessionMinutes);

          // Formulate explainable reason
          const daysFromStart = getDaysDifference(task.dueDate, day.date);
          const urgencyPhrase =
            daysFromStart <= 0
              ? 'due today'
              : daysFromStart === 1
                ? 'due tomorrow'
                : `due in ${daysFromStart} days`;

          let explanation = `Scheduled ${sessionMinutes}m for ${task.title} (${item.reasonDetails}). Prioritised because it is ${urgencyPhrase}.`;
          if (options.latestMood) {
            explanation += ` Pacing: ${moodNote}.`;
          }

          plan.push({
            id: `plan-${task.id}-${day.date}-${startTimeStr}`,
            taskId: task.id,
            taskTitle: task.title,
            subjectId: task.subjectId,
            subjectName: subject ? subject.name : 'General',
            subjectColor: subject ? subject.color : '#475569',
            taskType: task.type,
            date: day.date,
            plannedStart: startTimeStr,
            plannedEnd: endTimeStr,
            durationMinutes: sessionMinutes,
            subtaskId: targetSubtask?.id,
            subtaskTitle: targetSubtask?.title,
            reason: explanation,
            priorityScore: Math.round(item.priorityScore),
            completed: false,
          });

          // Update pointers
          day.usedMinutes += sessionMinutes;
          // Add a 10 min break buffer if day still has room
          day.currentPointerMinutes += sessionMinutes + 10;
          workloadByDate[day.date] = (workloadByDate[day.date] || 0) + sessionMinutes;
          item.remainingEffortToSchedule -= sessionMinutes;
          allocatedThisPass = true;

          // If current subtask effort satisfied or progressed
          if (targetSubtask) {
            subtaskIndex++;
          }

          if (item.remainingEffortToSchedule <= 0) {
            break;
          }
        }
      }

      // If we couldn't allocate any time on any eligible day before deadline, break
      if (!allocatedThisPass) {
        break;
      }
    }
  }

  // Assess any deadline deficits (tasks that couldn't be fully scheduled before due date)
  const deadlineRiskTasks: { taskId: string; taskTitle: string; deficitMinutes: number }[] = [];
  let totalAllocatedMinutes = 0;
  let unmetDemandMinutes = 0;

  prioritizedTasks.forEach((item) => {
    if (item.remainingEffortToSchedule > 0) {
      deadlineRiskTasks.push({
        taskId: item.task.id,
        taskTitle: item.task.title,
        deficitMinutes: item.remainingEffortToSchedule,
      });
      unmetDemandMinutes += item.remainingEffortToSchedule;
      warnings.push(
        `Insufficient study capacity to complete "${item.task.title}" before ${item.task.dueDate} (deficit: ${item.remainingEffortToSchedule} mins). Consider expanding available daily study hours or reprioritizing.`
      );
    }
  });

  plan.forEach((p) => {
    totalAllocatedMinutes += p.durationMinutes;
  });

  const scheduledTaskIds = new Set(plan.map((p) => p.taskId));

  return {
    plan,
    warnings,
    metrics: {
      totalAllocatedMinutes,
      tasksScheduledCount: scheduledTaskIds.size,
      unmetDemandMinutes,
      deadlineRiskTasks,
      workloadByDate,
    },
  };
}
