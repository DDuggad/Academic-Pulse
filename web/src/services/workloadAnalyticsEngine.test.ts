import { describe, expect, it } from 'vitest';
import { AcademicTask } from '../types';
import {
  analyzeStudentSentiment,
  calculateDailyWorkloadScores,
  calculateWeeklyWorkloadScores,
  generateWorkloadPatternsAndAlerts,
} from './workloadAnalyticsEngine';

describe('Workload Analytics & Sentiment Engine', () => {
  it('analyzes free-text feedback and produces score, sentiment, and perceived pressure level', () => {
    const stressFeedback = 'This week is overwhelming, I feel stressed and behind on my projects.';
    const stressResult = analyzeStudentSentiment(stressFeedback, 4);

    expect(stressResult.sentiment).toBe('negative');
    expect(stressResult.score).toBeLessThan(0);
    expect(['High', 'Critical']).toContain(stressResult.perceivedPressureLevel);
    expect(stressResult.highlightedKeywords).toContain('overwhelming');
    expect(stressResult.highlightedKeywords).toContain('stressed');
    expect(stressResult.highlightedKeywords).toContain('behind');

    const positiveFeedback = 'Feeling confident and prepared for the upcoming quiz, ready to work!';
    const positiveResult = analyzeStudentSentiment(positiveFeedback, 1);

    expect(positiveResult.sentiment).toBe('positive');
    expect(positiveResult.score).toBeGreaterThan(0);
    expect(positiveResult.perceivedPressureLevel).toBe('Low');
    expect(positiveResult.highlightedKeywords).toContain('confident');
    expect(positiveResult.highlightedKeywords).toContain('prepared');
    expect(positiveResult.highlightedKeywords).toContain('ready');
  });

  it('calculates daily workload score from effort, deadlines, difficulty, and weightage', () => {
    const today = '2026-11-29';
    const urgentHardTask: AcademicTask = {
      id: 'task-1',
      subjectId: 'sub-1',
      type: 'cie',
      title: 'Operating Systems CIE',
      description: 'CIE test',
      dueDate: today,
      weightage: 25,
      difficulty: 'very_high',
      estimatedEffortMinutes: 180,
      remainingEffortMinutes: 180,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const dailyScores = calculateDailyWorkloadScores([urgentHardTask], today, 7);

    expect(dailyScores.length).toBe(7);
    const todayScore = dailyScores[0];
    expect(todayScore.weightedScore).toBeGreaterThan(50); // Hard CIE due today creates high score
    expect(['Heavy', 'Extreme']).toContain(todayScore.level);
    expect(todayScore.urgentTasks).toContain('Operating Systems CIE');
  });

  it('aggregates daily scores into weekly workload scores and identifies peak days', () => {
    const today = '2026-11-29';
    const task: AcademicTask = {
      id: 'task-1',
      subjectId: 'sub-1',
      type: 'project',
      title: 'Compiler Design Lab',
      description: 'Grammar Parser',
      dueDate: '2026-11-30',
      weightage: 20,
      difficulty: 'high',
      estimatedEffortMinutes: 120,
      remainingEffortMinutes: 120,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const dailyScores = calculateDailyWorkloadScores([task], today, 14);
    const weeklyScores = calculateWeeklyWorkloadScores(dailyScores);

    expect(weeklyScores.length).toBe(2);
    expect(weeklyScores[0].weekLabel).toBe('Week 1');
    expect(weeklyScores[0].peakScore).toBeGreaterThanOrEqual(0);
    expect(weeklyScores[0].peakDay).toBeDefined();
  });

  it('generates high-pressure alerts when multiple deadlines cluster together', () => {
    const today = '2026-11-29';
    const clusterDate = '2026-12-01';

    const tasks: AcademicTask[] = [
      {
        id: 'c-1',
        subjectId: 'sub-1',
        type: 'cie',
        title: 'CIE 1',
        description: '',
        dueDate: clusterDate,
        weightage: 20,
        difficulty: 'high',
        estimatedEffortMinutes: 120,
        remainingEffortMinutes: 120,
        progress: 0,
        status: 'pending',
        subtasks: [],
      },
      {
        id: 'c-2',
        subjectId: 'sub-2',
        type: 'assignment',
        title: 'Assignment 2',
        description: '',
        dueDate: clusterDate,
        weightage: 10,
        difficulty: 'medium',
        estimatedEffortMinutes: 90,
        remainingEffortMinutes: 90,
        progress: 0,
        status: 'pending',
        subtasks: [],
      },
      {
        id: 'c-3',
        subjectId: 'sub-3',
        type: 'project',
        title: 'Project Milestone 1',
        description: '',
        dueDate: clusterDate,
        weightage: 15,
        difficulty: 'high',
        estimatedEffortMinutes: 150,
        remainingEffortMinutes: 150,
        progress: 0,
        status: 'pending',
        subtasks: [],
      },
    ];

    const dailyScores = calculateDailyWorkloadScores(tasks, today, 7);
    const weeklyScores = calculateWeeklyWorkloadScores(dailyScores);
    const { alerts } = generateWorkloadPatternsAndAlerts(tasks, dailyScores, weeklyScores);

    const clusterAlert = alerts.find((a) => a.dateRange === clusterDate);
    expect(clusterAlert).toBeDefined();
    expect(clusterAlert?.pressureLevel).toBe('Critical');
    expect(clusterAlert?.affectedTasks.length).toBe(3);
    expect(clusterAlert?.recommendations.length).toBeGreaterThan(0);
  });
});
