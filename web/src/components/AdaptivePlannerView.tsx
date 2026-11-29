import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  DayWorkloadScore,
  SentimentAnalysisResult,
} from '../services/workloadAnalyticsEngine';
import {
  AcademicTask,
  MoodCheckIn,
  SchedulingResult,
  StudyPlanItem,
  Subject,
  UserCapacitySettings,
} from '../types';

interface AdaptivePlannerViewProps {
  tasks: AcademicTask[];
  subjects: Subject[];
  studyPlan: StudyPlanItem[];
  capacitySettings: UserCapacitySettings;
  latestMood?: MoodCheckIn;
  sentimentResult?: SentimentAnalysisResult;
  schedulingMetrics?: SchedulingResult['metrics'];
  warnings: string[];
  onGeneratePlan: () => void;
  onTogglePlanItemComplete: (id: string) => void;
  onOpenFeedback: () => void;
}

export function AdaptivePlannerView({
  tasks,
  subjects,
  studyPlan,
  capacitySettings,
  latestMood,
  sentimentResult,
  schedulingMetrics,
  warnings,
  onGeneratePlan,
  onTogglePlanItemComplete,
  onOpenFeedback,
}: AdaptivePlannerViewProps) {
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('all');
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Group study plan items by date
  const groupedPlan: Record<string, StudyPlanItem[]> = {};
  studyPlan.forEach((item) => {
    if (!groupedPlan[item.date]) {
      groupedPlan[item.date] = [];
    }
    groupedPlan[item.date].push(item);
  });

  const uniqueDates = Object.keys(groupedPlan).sort();

  const filteredDates =
    selectedDateFilter === 'all'
      ? uniqueDates
      : uniqueDates.filter((d) => d === selectedDateFilter);

  const totalSessions = studyPlan.length;
  const completedSessions = studyPlan.filter((s) => s.completed).length;
  const totalPlannedMinutes = studyPlan.reduce((acc, s) => acc + s.durationMinutes, 0);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    onGeneratePlan();
    setTimeout(() => setIsRegenerating(false), 500);
  };

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Main Action */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
            Adaptive Study Planner
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Three-Factor Planning Engine balancing Academic Priority, Workload Cost & Capacity.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
            <Sparkles size={14} color="var(--primary)" />
            <span>Mood Modifier</span>
          </button>
          <button
            className="btn btn-primary"
            onClick={handleRegenerate}
            disabled={isRegenerating}
          >
            <RefreshCw
              size={14}
              style={{
                transition: 'transform 0.4s ease',
                transform: isRegenerating ? 'rotate(180deg)' : 'none',
              }}
            />
            <span>{isRegenerating ? 'Optimizing...' : 'Regenerate Plan'}</span>
          </button>
        </div>
      </div>

      {/* Model Overview Summary Pill */}
      <div className="card" style={{ padding: '0.85rem 1.15rem' }}>
        <div className="grid-3" style={{ gap: '0.75rem' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 800, color: 'var(--primary)', display: 'block', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.15rem' }}>
              Academic Priority
            </span>
            Hard deadlines & weightages dictate session order. Urgent CIEs and exams take strict precedence.
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 800, color: 'var(--success)', display: 'block', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.15rem' }}>
              Workload Cost
            </span>
            Divides multi-hour projects and assignments into bite-sized subtask blocks across available days.
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 800, color: 'var(--warning)', display: 'block', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.15rem' }}>
              Pacing Capacity
            </span>
            {latestMood ? (
              <>
                Paced for <strong>{latestMood.moodState}</strong> state ({sentimentResult?.perceivedPressureLevel || 'Moderate'} pressure):{' '}
                {latestMood.moodState === 'stressed' || latestMood.moodState === 'overwhelmed' ? '30m' : '45m'} slots.
              </>
            ) : (
              'Standard 45m blocks with 10m recovery pauses. Respects daily study limits.'
            )}
          </div>
        </div>
      </div>

      {/* Capacity & Deadline Advisories */}
      {warnings.length > 0 && (
        <div
          style={{
            background: 'var(--warning-subtle)',
            border: '1px solid var(--warning-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
          }}
        >
          <AlertTriangle size={18} color="var(--warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--warning)', display: 'block' }}>
              Capacity & Deadline Advisories:
            </span>
            <ul style={{ margin: '0.2rem 0 0 1rem', fontSize: '0.76rem', color: 'var(--text-primary)' }}>
              {warnings.map((w, idx) => (
                <li key={idx} style={{ marginTop: '0.15rem' }}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Schedule Metrics Bar & Day Filter Ribbon */}
      <div className="card" style={{ padding: '0.85rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                Allocated Time
              </span>
              <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                {(totalPlannedMinutes / 60).toFixed(1)}h ({totalSessions} sessions)
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                Completed
              </span>
              <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--success)' }}>
                {completedSessions} / {totalSessions}
              </span>
            </div>
          </div>

          {/* Segmented Day Filter */}
          <div className="segmented-control">
            <button
              className={`segmented-item ${selectedDateFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedDateFilter('all')}
            >
              All Days ({uniqueDates.length})
            </button>
            {uniqueDates.map((date) => {
              const dObj = new Date(date + 'T00:00:00');
              const dStr = dObj.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
              return (
                <button
                  key={date}
                  className={`segmented-item ${selectedDateFilter === date ? 'active' : ''}`}
                  onClick={() => setSelectedDateFilter(date)}
                >
                  {dStr}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scheduled Days Cards */}
      {filteredDates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
          <Compass size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.3 }} />
          <h4 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
            No sessions scheduled
          </h4>
          <p style={{ fontSize: '0.78rem', marginBottom: '1rem' }}>
            Click "Regenerate Plan" to balance and pace your academic workload.
          </p>
          <button className="btn btn-primary btn-sm" onClick={handleRegenerate}>
            Generate Schedule Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredDates.map((date) => {
            const daySessions = groupedPlan[date] || [];
            const dayDate = new Date(date + 'T00:00:00');
            const dayFormatted = dayDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            });
            const dayMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

            return (
              <div key={date} className="card" style={{ padding: '1rem' }}>
                {/* Day Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={16} color="var(--primary)" />
                    <span style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {dayFormatted}
                    </span>
                    <span className="badge badge-neutral">{date}</span>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {(dayMinutes / 60).toFixed(1)}h planned ({daySessions.length} sessions)
                  </span>
                </div>

                {/* Day Sessions List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {daySessions.map((session) => (
                    <div
                      key={session.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderLeft: `4px solid ${session.subjectColor}`,
                        borderRadius: 'var(--radius-lg)',
                        padding: '0.75rem 0.85rem',
                        background: session.completed ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                        opacity: session.completed ? 0.65 : 1,
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          marginBottom: '0.3rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                          <input
                            type="checkbox"
                            checked={session.completed}
                            onChange={() => onTogglePlanItemComplete(session.id)}
                            style={{
                              width: '16px',
                              height: '16px',
                              cursor: 'pointer',
                              accentColor: 'var(--primary)',
                            }}
                          />
                          <span
                            style={{
                              fontSize: '0.88rem',
                              fontWeight: 700,
                              color: 'var(--text-primary)',
                              textDecoration: session.completed ? 'line-through' : 'none',
                            }}
                          >
                            {session.taskTitle}
                          </span>
                          {session.subtaskTitle && (
                            <span
                              style={{
                                fontSize: '0.72rem',
                                color: 'var(--text-muted)',
                                background: 'var(--bg-subtle)',
                                padding: '0.1rem 0.4rem',
                                borderRadius: '3px',
                              }}
                            >
                              Subtask: {session.subtaskTitle}
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              color: session.subjectColor,
                              background: 'var(--bg-subtle)',
                              padding: '0.12rem 0.45rem',
                              borderRadius: 'var(--radius-sm)',
                            }}
                          >
                            {session.subjectName}
                          </span>
                          <span className="badge badge-neutral" style={{ textTransform: 'uppercase', fontSize: '0.64rem' }}>
                            {session.taskType}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.85rem',
                          fontSize: '0.76rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.35rem',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={12} /> {session.plannedStart} - {session.plannedEnd} ({session.durationMinutes}m)
                        </span>
                        <span>Priority Score: {session.priorityScore}</span>
                      </div>

                      {/* Explainability Callout */}
                      <div
                        style={{
                          fontSize: '0.73rem',
                          color: 'var(--text-secondary)',
                          background: 'var(--bg-subtle)',
                          padding: '0.35rem 0.55rem',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.35rem',
                          lineHeight: 1.35,
                        }}
                      >
                        <Info size={13} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>
                          <strong>Why recommended:</strong> {session.reason}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
