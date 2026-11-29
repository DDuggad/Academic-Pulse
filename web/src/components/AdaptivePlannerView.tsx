import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Compass,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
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
    setTimeout(() => setIsRegenerating(false), 450);
  };

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Adaptive Study Plan
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            3-factor planning engine: Academic Priority, Workload Cost, and Available Capacity.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
            <Sparkles size={13} color="var(--primary)" />
            <span>Mood Modifier</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleRegenerate} disabled={isRegenerating}>
            <RefreshCw
              size={13}
              style={{
                transition: 'transform 0.4s ease',
                transform: isRegenerating ? 'rotate(180deg)' : 'none',
              }}
            />
            <span>{isRegenerating ? 'Pacing...' : 'Regenerate Plan'}</span>
          </button>
        </div>
      </div>

      {/* Model Factors Strip */}
      <div className="surface-panel" style={{ padding: '0.9rem 1.15rem' }}>
        <div className="grid-3" style={{ gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.68rem', fontWeight: 750, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.2rem' }}>
              Factor A: Priority
            </span>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              CIEs and exams take strict precedence; assignments paced before upcoming milestones.
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', fontWeight: 750, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.2rem' }}>
              Factor B: Workload Cost
            </span>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Splits multi-hour tasks into achievable 30–45m subtask blocks to eliminate overwhelm.
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', fontWeight: 750, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.2rem' }}>
              Factor C: Capacity & Mood
            </span>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {latestMood ? (
                <>
                  Paced for <strong>{latestMood.moodState}</strong> state ({sentimentResult?.perceivedPressureLevel || 'Moderate'} pressure): 30m focus slots.
                </>
              ) : (
                'Standard 45m focused blocks with 10m recovery pauses. Strictly obeys daily study hours.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div style={{ background: 'var(--warning-subtle)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
          <AlertTriangle size={15} color="var(--warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--warning)', display: 'block' }}>
              Pacing Advisories:
            </span>
            <ul style={{ margin: '0.2rem 0 0 1rem', fontSize: '0.75rem', color: 'var(--text-primary)' }}>
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Metrics & Day Filter Strip */}
      <div className="surface-panel" style={{ padding: '0.75rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                Allocated
              </span>
              <span className="num-tabular" style={{ fontSize: '1rem', fontWeight: 800 }}>
                {(totalPlannedMinutes / 60).toFixed(1)}h ({totalSessions} sessions)
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                Completed
              </span>
              <span className="num-tabular" style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--success)' }}>
                {completedSessions} / {totalSessions}
              </span>
            </div>
          </div>

          <div className="segmented-control">
            <button className={`segmented-item ${selectedDateFilter === 'all' ? 'active' : ''}`} onClick={() => setSelectedDateFilter('all')}>
              All Days ({uniqueDates.length})
            </button>
            {uniqueDates.map((date) => {
              const dObj = new Date(date + 'T00:00:00');
              const dStr = dObj.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
              return (
                <button key={date} className={`segmented-item ${selectedDateFilter === date ? 'active' : ''}`} onClick={() => setSelectedDateFilter(date)}>
                  {dStr}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Days Agenda */}
      {filteredDates.length === 0 ? (
        <div className="surface-panel" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
          <Compass size={32} style={{ margin: '0 auto 0.6rem', opacity: 0.2 }} />
          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
            No sessions planned
          </p>
          <p style={{ fontSize: '0.78rem', marginBottom: '1rem' }}>
            Click "Regenerate Plan" to balance and pace your academic workload.
          </p>
          <button className="btn btn-primary btn-sm" onClick={handleRegenerate}>
            Generate Schedule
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
              <div key={date} className="surface-panel" style={{ padding: '1rem 1.15rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Calendar size={14} color="var(--primary)" />
                    <span style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {dayFormatted}
                    </span>
                    <span className="badge badge-neutral num-tabular" style={{ fontSize: '0.65rem' }}>{date}</span>
                  </div>
                  <span className="num-tabular" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {(dayMinutes / 60).toFixed(1)}h · {daySessions.length} sessions
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {daySessions.map((session) => (
                    <div
                      key={session.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.75rem 0.85rem',
                        background: session.completed ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                        opacity: session.completed ? 0.6 : 1,
                        transition: 'opacity var(--transition-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', minWidth: 0, flex: 1 }}>
                          <input
                            type="checkbox"
                            checked={session.completed}
                            onChange={() => onTogglePlanItemComplete(session.id)}
                            style={{ width: '15px', height: '15px', marginTop: '2px', cursor: 'pointer', accentColor: 'var(--primary)', flexShrink: 0 }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', textDecoration: session.completed ? 'line-through' : 'none', wordBreak: 'break-word', display: 'block', lineHeight: 1.35 }}>
                              {session.taskTitle}
                            </span>
                            {session.subtaskTitle && (
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-subtle)', padding: '0.1rem 0.35rem', borderRadius: 'var(--radius-xs)', display: 'inline-block', marginTop: '0.2rem' }}>
                                Subtask: {session.subtaskTitle}
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: session.subjectColor }}>
                            {session.subjectName}
                          </span>
                          <span className="badge badge-neutral" style={{ textTransform: 'uppercase', fontSize: '0.62rem' }}>
                            {session.taskType}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                        <span className="num-tabular" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={11} /> {session.plannedStart}–{session.plannedEnd} ({session.durationMinutes}m)
                        </span>
                        <span className="num-tabular">Priority: {session.priorityScore}</span>
                      </div>

                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', padding: '0.35rem 0.55rem', borderRadius: 'var(--radius-xs)', display: 'flex', alignItems: 'flex-start', gap: '0.35rem', lineHeight: 1.35 }}>
                        <Info size={12} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span><strong>Why:</strong> {session.reason}</span>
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
