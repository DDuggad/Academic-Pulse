import { describe, expect, it } from 'vitest';
import { AcademicTask, Subject, UserCapacitySettings } from '../types';
import { generateAdaptiveSchedule } from './schedulingEngine';
import {
  analyzeStudentSentiment,
  calculateDailyWorkloadScores,
  calculateWeeklyWorkloadScores,
  generateWorkloadPatternsAndAlerts,
} from './workloadAnalyticsEngine';

describe('AcademicPulse End-to-End Analytics & Planning Integration', () => {
  const sampleCapacity: UserCapacitySettings = {
    dailyAvailableHours: {
      monday: 3,
      tuesday: 3,
      wednesday: 3,
      thursday: 4,
      friday: 3,
      saturday: 5,
      sunday: 5,
    },
    preferredSlotDurationMinutes: 45,
    preferredStartTime: '18:00',
    maxDailyStudyHours: 5,
  };

  const subjects: Subject[] = [
    {
      id: 'sub-os',
      name: 'Operating Systems',
      code: 'CS301',
      color: '#3b82f6',
      syllabusUnits: [
        {
          id: 'u-1',
          unitNumber: 1,
          title: 'Processes',
          topics: [
            { id: 't-1', title: 'PCB', completed: true },
            { id: 't-2', title: 'Threads', completed: false },
          ],
        },
      ],
    },
  ];

  it('runs complete flow: student inputs feedback -> sentiment evaluated -> schedule adapts pacing', () => {
    const feedback = 'Exhausted and overwhelmed with upcoming CIE 2 test tomorrow!';
    const sentiment = analyzeStudentSentiment(feedback, 5);

    expect(sentiment.sentiment).toBe('negative');
    expect(sentiment.perceivedPressureLevel).toBe('Critical');
    expect(sentiment.score).toBeLessThan(-0.5);

    const urgentCIE: AcademicTask = {
      id: 'task-cie',
      subjectId: 'sub-os',
      type: 'cie',
      title: 'CIE 2 Synchronization',
      description: 'Test on Semaphores',
      dueDate: '2026-11-30',
      weightage: 25,
      difficulty: 'high',
      estimatedEffortMinutes: 90,
      remainingEffortMinutes: 90,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const schedule = generateAdaptiveSchedule([urgentCIE], subjects, {
      startDate: '2026-11-29',
      horizonDays: 7,
      capacity: sampleCapacity,
      latestMood: {
        id: 'm-1',
        timestamp: '2026-11-29T10:00:00Z',
        moodState: 'overwhelmed',
        sentiment: 'negative',
        perceivedWorkload: 'very_high',
        optionalText: feedback,
      },
    });

    // Pacing adapts to shorter focused blocks (<= 30 min) to mitigate overwhelm
    expect(schedule.plan.length).toBeGreaterThanOrEqual(3);
    schedule.plan.forEach((session) => {
      expect(session.durationMinutes).toBeLessThanOrEqual(30);
      expect(session.reason).toContain('shorter focused blocks');
    });

    // Daily workload score reflects heavy load
    const dailyScores = calculateDailyWorkloadScores([urgentCIE], '2026-11-29', 7);
    expect(dailyScores[0].weightedScore).toBeGreaterThan(40);
    expect(['Heavy', 'Extreme', 'Moderate']).toContain(dailyScores[0].level);
  });
});
