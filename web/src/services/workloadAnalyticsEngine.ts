import { AcademicTask, MoodCheckIn, SentimentType, TaskDifficulty, TaskType } from '../types';
import { addDays, getDaysDifference } from './schedulingEngine';

export interface SentimentAnalysisResult {
  sentiment: SentimentType;
  score: number; // -1.0 (very negative) to +1.0 (very positive)
  perceivedPressureLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  highlightedKeywords: string[];
  explanation: string;
}

export interface DayWorkloadScore {
  date: string;
  dayName: string;
  totalEffortMinutes: number;
  weightedScore: number; // 0 - 100+ workload intensity scale
  level: 'Light' | 'Moderate' | 'Heavy' | 'Extreme';
  taskCount: number;
  urgentTasks: string[];
}

export interface WeekWorkloadScore {
  weekLabel: string;
  startDate: string;
  endDate: string;
  totalEffortHours: number;
  averageDailyScore: number;
  peakDay: string;
  peakScore: number;
  status: 'Manageable' | 'Challenging' | 'High Stress / Overloaded';
}

export interface WorkloadPatternInsight {
  type: 'heavy_day' | 'heavy_week' | 'deadline_cluster' | 'effort_vs_actual' | 'capacity_exceeded';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'alert';
}

export interface HighPressureAlert {
  id: string;
  dateRange: string;
  pressureLevel: 'Moderate' | 'High' | 'Critical';
  message: string;
  recommendations: string[];
  affectedTasks: { id: string; title: string; dueDate: string; weightage: number }[];
}

export interface AnalyticsSummary {
  dailyScores: DayWorkloadScore[];
  weeklyScores: WeekWorkloadScore[];
  sentimentHistory: (MoodCheckIn & { analysis: SentimentAnalysisResult })[];
  currentPressureLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  patterns: WorkloadPatternInsight[];
  alerts: HighPressureAlert[];
  overallWorkloadScore: number; // 0-100 gauge for current week
}

/**
 * Academic Sentiment Lexicon for offline-first local NLP analysis
 */
const SENTIMENT_LEXICON: Record<string, { weight: number; pressure: number }> = {
  // Heavy stress / Overwhelmed words
  overwhelmed: { weight: -0.9, pressure: 0.95 },
  overwhelming: { weight: -0.9, pressure: 0.95 },
  stressed: { weight: -0.8, pressure: 0.85 },
  stress: { weight: -0.7, pressure: 0.8 },
  drowning: { weight: -0.95, pressure: 1.0 },
  impossible: { weight: -0.85, pressure: 0.9 },
  panic: { weight: -0.9, pressure: 0.95 },
  exhausted: { weight: -0.8, pressure: 0.85 },
  burnt: { weight: -0.85, pressure: 0.9 },
  burnout: { weight: -0.9, pressure: 0.95 },
  anxious: { weight: -0.75, pressure: 0.8 },
  unprepared: { weight: -0.7, pressure: 0.75 },
  struggling: { weight: -0.7, pressure: 0.75 },
  too: { weight: -0.2, pressure: 0.3 },
  much: { weight: -0.2, pressure: 0.3 },
  hard: { weight: -0.5, pressure: 0.6 },
  difficult: { weight: -0.5, pressure: 0.6 },
  heavy: { weight: -0.6, pressure: 0.7 },
  tired: { weight: -0.5, pressure: 0.6 },
  rushed: { weight: -0.6, pressure: 0.7 },
  behind: { weight: -0.65, pressure: 0.75 },

  // Positive / Energized words
  confident: { weight: 0.8, pressure: -0.7 },
  prepared: { weight: 0.85, pressure: -0.8 },
  good: { weight: 0.6, pressure: -0.5 },
  great: { weight: 0.8, pressure: -0.7 },
  energized: { weight: 0.9, pressure: -0.8 },
  manageable: { weight: 0.6, pressure: -0.5 },
  comfortable: { weight: 0.7, pressure: -0.6 },
  ready: { weight: 0.75, pressure: -0.7 },
  excited: { weight: 0.75, pressure: -0.6 },
  relaxed: { weight: 0.8, pressure: -0.75 },
  easy: { weight: 0.6, pressure: -0.5 },
  clear: { weight: 0.5, pressure: -0.4 },
  productive: { weight: 0.85, pressure: -0.7 },
  focused: { weight: 0.8, pressure: -0.6 },
  smooth: { weight: 0.7, pressure: -0.6 },
  balanced: { weight: 0.75, pressure: -0.65 },
};

/**
 * Analyzes student free-text comments and optional rating to produce:
 * 1. Sentiment: positive, neutral or negative
 * 2. Sentiment score (-1.0 to +1.0)
 * 3. Perceived pressure level derived from the sentiment
 */
export function analyzeStudentSentiment(
  commentText?: string,
  userStressRating?: number // Optional 1 to 5 (1 = low stress, 5 = critical)
): SentimentAnalysisResult {
  const text = (commentText || '').toLowerCase().trim();
  const words = text.split(/[\s,.;:!?()"]+/).filter((w) => w.length > 1);

  let totalWeight = 0;
  let totalPressure = 0;
  let matchesCount = 0;
  const highlightedKeywords: string[] = [];

  words.forEach((word) => {
    if (SENTIMENT_LEXICON[word]) {
      const entry = SENTIMENT_LEXICON[word];
      totalWeight += entry.weight;
      totalPressure += entry.pressure;
      matchesCount++;
      highlightedKeywords.push(word);
    }
  });

  // Calculate base score from text
  let rawScore = matchesCount > 0 ? totalWeight / matchesCount : 0.0;
  let rawPressure = matchesCount > 0 ? totalPressure / matchesCount : 0.0;

  // Integrate optional stress rating if provided (1 to 5)
  if (userStressRating !== undefined && userStressRating >= 1 && userStressRating <= 5) {
    // Map 1-5 to score: 1 -> +0.8, 3 -> 0.0, 5 -> -0.8
    const ratingScore = (3 - userStressRating) * 0.4;
    // Map 1-5 to pressure: 1 -> 0.1, 5 -> 0.95
    const ratingPressure = (userStressRating - 1) * 0.22 + 0.1;

    if (matchesCount > 0) {
      rawScore = rawScore * 0.6 + ratingScore * 0.4;
      rawPressure = rawPressure * 0.6 + ratingPressure * 0.4;
    } else {
      rawScore = ratingScore;
      rawPressure = ratingPressure;
    }
  }

  // Clamp values
  const score = Math.max(-1.0, Math.min(1.0, Number(rawScore.toFixed(2))));
  const pressureValue = Math.max(0, Math.min(1.0, rawPressure));

  // Determine sentiment type
  let sentiment: SentimentType = 'neutral';
  if (score > 0.2) {
    sentiment = 'positive';
  } else if (score < -0.2) {
    sentiment = 'negative';
  }

  // Derive perceived pressure level
  let perceivedPressureLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  if (pressureValue >= 0.75 || score <= -0.6) {
    perceivedPressureLevel = 'Critical';
  } else if (pressureValue >= 0.5 || score <= -0.25) {
    perceivedPressureLevel = 'High';
  } else if (pressureValue >= 0.25 || score <= 0.1) {
    perceivedPressureLevel = 'Moderate';
  } else {
    perceivedPressureLevel = 'Low';
  }

  // Human-readable explanation
  let explanation = '';
  if (sentiment === 'negative') {
    explanation = `Feedback reflects feelings of academic strain (score: ${score}). Perceived pressure is ${perceivedPressureLevel}.`;
  } else if (sentiment === 'positive') {
    explanation = `Feedback indicates positive academic engagement and confidence (score: +${score}). Perceived pressure is ${perceivedPressureLevel}.`;
  } else {
    explanation = `Feedback suggests a steady, neutral state (score: ${score}). Perceived pressure is ${perceivedPressureLevel}.`;
  }

  return {
    sentiment,
    score,
    perceivedPressureLevel,
    highlightedKeywords: Array.from(new Set(highlightedKeywords)),
    explanation,
  };
}

/**
 * Calculates academic workload score for each day
 * Workload score combines:
 * - Remaining effort (hours needed)
 * - Deadline urgency (proximity factor)
 * - Difficulty multiplier (low: 1.0, medium: 1.25, high: 1.5, very_high: 1.8)
 * - Academic weightage (marks or percentage)
 */
export function calculateDailyWorkloadScores(
  tasks: AcademicTask[],
  startDate: string,
  numDays = 14
): DayWorkloadScore[] {
  const days: DayWorkloadScore[] = [];

  const difficultyFactor: Record<TaskDifficulty, number> = {
    low: 1.0,
    medium: 1.25,
    high: 1.5,
    very_high: 1.8,
  };

  const typeFactor: Record<TaskType, number> = {
    exam: 2.5,
    cie: 2.2,
    project: 1.8,
    presentation: 1.5,
    aat: 1.4,
    quiz: 1.3,
    assignment: 1.1,
    lab: 1.2,
    other: 1.0,
  };

  for (let i = 0; i < numDays; i++) {
    const curDate = addDays(startDate, i);
    const dateObj = new Date(curDate + 'T00:00:00');
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

    let totalEffortMinutes = 0;
    let weightedScore = 0;
    let taskCount = 0;
    const urgentTasks: string[] = [];

    tasks.forEach((task) => {
      if (task.status === 'completed') return;

      const daysDiff = getDaysDifference(task.dueDate, curDate);
      const remainingEffort = task.remainingEffortMinutes > 0 ? task.remainingEffortMinutes : task.estimatedEffortMinutes;

      // Active workload influences days up to and including the deadline
      if (daysDiff >= 0 && daysDiff <= 5) {
        taskCount++;
        totalEffortMinutes += Math.round(remainingEffort / (daysDiff + 1));

        // Urgency curve: tasks due today or tomorrow have heavy pressure contribution
        let urgencyMultiplier = 1.0;
        if (daysDiff === 0) {
          urgencyMultiplier = 3.5;
          urgentTasks.push(task.title);
        } else if (daysDiff === 1) {
          urgencyMultiplier = 2.5;
          urgentTasks.push(task.title);
        } else if (daysDiff <= 3) {
          urgencyMultiplier = 1.6;
        }

        const diffMult = difficultyFactor[task.difficulty] || 1.2;
        const typeMult = typeFactor[task.type] || 1.0;
        const weightScore = Math.max(1, task.weightage);

        // Core workload formula
        const taskDayContribution =
          (remainingEffort / 60) * 12 * diffMult * typeMult * (weightScore / 20) * urgencyMultiplier;

        weightedScore += taskDayContribution;
      }
    });

    const normalizedScore = Math.min(100, Math.round(weightedScore));

    let level: DayWorkloadScore['level'] = 'Light';
    if (normalizedScore >= 75) level = 'Extreme';
    else if (normalizedScore >= 50) level = 'Heavy';
    else if (normalizedScore >= 25) level = 'Moderate';

    days.push({
      date: curDate,
      dayName,
      totalEffortMinutes,
      weightedScore: normalizedScore,
      level,
      taskCount,
      urgentTasks,
    });
  }

  return days;
}

/**
 * Groups daily workload scores into weekly analytical summaries
 */
export function calculateWeeklyWorkloadScores(dailyScores: DayWorkloadScore[]): WeekWorkloadScore[] {
  const weeks: WeekWorkloadScore[] = [];

  for (let i = 0; i < dailyScores.length; i += 7) {
    const weekDays = dailyScores.slice(i, i + 7);
    if (weekDays.length === 0) break;

    const startDate = weekDays[0].date;
    const endDate = weekDays[weekDays.length - 1].date;
    const weekNumber = Math.floor(i / 7) + 1;

    const totalEffortMinutes = weekDays.reduce((acc, d) => acc + d.totalEffortMinutes, 0);
    const avgScore = Math.round(weekDays.reduce((acc, d) => acc + d.weightedScore, 0) / weekDays.length);

    let peakDay = weekDays[0].date;
    let peakScore = -1;

    weekDays.forEach((d) => {
      if (d.weightedScore > peakScore) {
        peakScore = d.weightedScore;
        peakDay = `${d.dayName} (${d.date})`;
      }
    });

    let status: WeekWorkloadScore['status'] = 'Manageable';
    if (avgScore >= 60 || peakScore >= 80) {
      status = 'High Stress / Overloaded';
    } else if (avgScore >= 35 || peakScore >= 50) {
      status = 'Challenging';
    }

    weeks.push({
      weekLabel: `Week ${weekNumber}`,
      startDate,
      endDate,
      totalEffortHours: Number((totalEffortMinutes / 60).toFixed(1)),
      averageDailyScore: avgScore,
      peakDay,
      peakScore,
      status,
    });
  }

  return weeks;
}

/**
 * Detects workload patterns and generates alerts for upcoming high-pressure periods
 */
export function generateWorkloadPatternsAndAlerts(
  tasks: AcademicTask[],
  dailyScores: DayWorkloadScore[],
  weeklyScores: WeekWorkloadScore[],
  latestSentiment?: SentimentAnalysisResult
): { patterns: WorkloadPatternInsight[]; alerts: HighPressureAlert[] } {
  const patterns: WorkloadPatternInsight[] = [];
  const alerts: HighPressureAlert[] = [];

  // Pattern 1: Consistently heavy days
  const heavyDays = dailyScores.filter((d) => d.level === 'Heavy' || d.level === 'Extreme');
  if (heavyDays.length >= 2) {
    const dayNames = Array.from(new Set(heavyDays.map((d) => d.dayName))).join(', ');
    patterns.push({
      type: 'heavy_day',
      title: 'Consistently Heavy Days Detected',
      description: `Academic workload peaks noticeably on ${dayNames}. Plan ahead by completing reading or drafts earlier.`,
      severity: 'warning',
    });
  }

  // Pattern 2: Heavy weeks identification
  const heavyWeeks = weeklyScores.filter((w) => w.status === 'High Stress / Overloaded');
  if (heavyWeeks.length > 0) {
    heavyWeeks.forEach((w) => {
      patterns.push({
        type: 'heavy_week',
        title: `${w.weekLabel} High Load Warning`,
        description: `${w.weekLabel} (${w.startDate} to ${w.endDate}) requires ~${w.totalEffortHours}h total effort with peak on ${w.peakDay}.`,
        severity: 'alert',
      });
    });
  }

  // Alert: Deadline clusters (multiple high-weightage tasks due close together)
  const activeTasks = tasks.filter((t) => t.status !== 'completed');
  const dateTaskMap: Record<string, AcademicTask[]> = {};

  activeTasks.forEach((t) => {
    if (!dateTaskMap[t.dueDate]) dateTaskMap[t.dueDate] = [];
    dateTaskMap[t.dueDate].push(t);
  });

  Object.entries(dateTaskMap).forEach(([date, dayTasks]) => {
    if (dayTasks.length >= 2) {
      const highWeightCount = dayTasks.filter((t) => t.weightage >= 15 || t.type === 'cie' || t.type === 'exam').length;
      if (highWeightCount >= 1 || dayTasks.length >= 3) {
        alerts.push({
          id: `alert-cluster-${date}`,
          dateRange: date,
          pressureLevel: highWeightCount >= 2 ? 'Critical' : 'High',
          message: `High-pressure cluster on ${date}: ${dayTasks.length} deadlines coincide (${dayTasks.map((t) => t.title).join(', ')}).`,
          recommendations: [
            'Start the highest weightage assessment first.',
            'Break down assignments into 30-minute subtasks today to avoid last-minute rush.',
            'Use the adaptive study plan to allocate time across preceding days.',
          ],
          affectedTasks: dayTasks.map((t) => ({
            id: t.id,
            title: t.title,
            dueDate: t.dueDate,
            weightage: t.weightage,
          })),
        });
      }
    }
  });

  // Alert: High sentiment pressure combined with heavy workload
  if (latestSentiment && (latestSentiment.perceivedPressureLevel === 'High' || latestSentiment.perceivedPressureLevel === 'Critical')) {
    alerts.push({
      id: 'alert-sentiment-pressure',
      dateRange: 'Current Period',
      pressureLevel: latestSentiment.perceivedPressureLevel,
      message: `Student feedback indicates ${latestSentiment.perceivedPressureLevel} perceived pressure (${latestSentiment.explanation}).`,
      recommendations: [
        'The adaptive scheduler has reduced study slot lengths to shorter, focused blocks to prevent burnout.',
        'Prioritize high-impact CIEs and exams first; defer non-urgent reading.',
        'Take regular 10-minute pauses between study sessions.',
      ],
      affectedTasks: activeTasks.slice(0, 3).map((t) => ({
        id: t.id,
        title: t.title,
        dueDate: t.dueDate,
        weightage: t.weightage,
      })),
    });
  }

  return { patterns, alerts };
}
