import { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Info,
} from 'lucide-react';
import { DayWorkloadScore } from '../services/workloadAnalyticsEngine';
import { AcademicTask, StudyPlanItem, Subject } from '../types';

interface CalendarViewProps {
  tasks: AcademicTask[];
  subjects: Subject[];
  studyPlan: StudyPlanItem[];
  dailyScores: DayWorkloadScore[];
}

export function CalendarView({
  tasks,
  subjects,
  studyPlan,
  dailyScores,
}: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  // Build 14-day timeline view starting from current date
  const timelineDays = dailyScores.slice(0, 14);

  // Group tasks by dueDate
  const tasksByDate: Record<string, AcademicTask[]> = {};
  tasks.forEach((t) => {
    if (!tasksByDate[t.dueDate]) tasksByDate[t.dueDate] = [];
    tasksByDate[t.dueDate].push(t);
  });

  // Group study plan items by date
  const planByDate: Record<string, StudyPlanItem[]> = {};
  studyPlan.forEach((p) => {
    if (!planByDate[p.date]) planByDate[p.date] = [];
    planByDate[p.date].push(p);
  });

  const selectedDayTasks = tasksByDate[selectedDate] || [];
  const selectedDaySessions = planByDate[selectedDate] || [];
  const selectedDayScore = dailyScores.find((d) => d.date === selectedDate);

  const selectedDateObj = new Date(selectedDate + 'T00:00:00');
  const selectedDateFormatted = selectedDateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header */}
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
            Academic Calendar & Timeline
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Integrated horizon of assessment deadlines and daily workload scores.
          </p>
        </div>

        <span className="badge badge-primary">Current Academic Semester</span>
      </div>

      {/* 14-Day Timeline Ribbon */}
      <div className="surface-panel" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 className="panel-title">
            <CalendarIcon size={16} color="var(--primary)" /> 14-Day Workload Horizon
          </h3>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Select a day to view scheduled work</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
            gap: '0.55rem',
          }}
        >
          {timelineDays.map((d) => {
            const dateTasks = tasksByDate[d.date] || [];
            const isSelected = d.date === selectedDate;
            const isToday = d.date === new Date().toISOString().split('T')[0];

            const intensityColor =
              d.level === 'Extreme'
                ? 'var(--danger)'
                : d.level === 'Heavy'
                  ? 'var(--warning)'
                  : d.level === 'Moderate'
                    ? 'var(--primary)'
                    : 'var(--success)';

            return (
              <div
                key={d.date}
                onClick={() => setSelectedDate(d.date)}
                style={{
                  border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '0.65rem 0.6rem',
                  cursor: 'pointer',
                  background: isSelected ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                  transition: 'all var(--transition-fast)',
                  boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isSelected ? 'var(--primary)' : 'var(--text-primary)' }}>
                    {d.dayName} {d.date.slice(8)}
                  </span>
                  {isToday && (
                    <span
                      style={{
                        fontSize: '0.6rem',
                        fontWeight: 800,
                        background: 'var(--primary)',
                        color: '#fff',
                        padding: '0.05rem 0.35rem',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      Today
                    </span>
                  )}
                </div>

                {/* Intensity badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: intensityColor }} />
                  <span style={{ color: intensityColor, fontWeight: 700 }}>
                    Load: {d.weightedScore}
                  </span>
                </div>

                {/* Deadlines count on this date */}
                {dateTasks.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginTop: '0.15rem' }}>
                    {dateTasks.map((t) => (
                      <span
                        key={t.id}
                        className="badge badge-warning"
                        style={{
                          fontSize: '0.6rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: 'block',
                          textTransform: 'uppercase',
                          padding: '0.1rem 0.3rem',
                        }}
                        title={t.title}
                      >
                        {t.type}: {t.title}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.66rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>
                    No deadlines
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Panel */}
      <div className="surface-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <CalendarIcon size={17} color="var(--primary)" />
            <h3 className="panel-title">
              Day Breakdown: {selectedDateFormatted} ({selectedDate})
            </h3>
            {selectedDayScore && (
              <span
                className={`badge ${
                  selectedDayScore.level === 'Extreme'
                    ? 'badge-danger'
                    : selectedDayScore.level === 'Heavy'
                      ? 'badge-warning'
                      : 'badge-primary'
                }`}
              >
                {selectedDayScore.level} Workload (Score: {selectedDayScore.weightedScore})
              </span>
            )}
          </div>
        </div>

        <div className="grid-2">
          {/* Deadlines Due on this Day */}
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Academic Deadlines Due ({selectedDayTasks.length})
            </h4>
            {selectedDayTasks.length === 0 ? (
              <div
                style={{
                  padding: '1.5rem',
                  textAlign: 'center',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  color: 'var(--text-dim)',
                  fontSize: '0.78rem',
                }}
              >
                No task submissions or exams due on this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {selectedDayTasks.map((t) => {
                  const sub = subjectMap.get(t.subjectId);
                  return (
                    <div
                      key={t.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.75rem',
                        background: 'var(--bg-surface)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, wordBreak: 'break-word' }}>{t.title}</span>
                        <span className="badge badge-primary" style={{ textTransform: 'uppercase', fontSize: '0.64rem', flexShrink: 0 }}>
                          {t.type}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {sub?.code} - {sub?.name} | Weightage: {t.weightage}% | Est: {(t.estimatedEffortMinutes / 60).toFixed(1)}h
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Planned Study Sessions on this Day */}
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Planned Adaptive Sessions ({selectedDaySessions.length})
            </h4>
            {selectedDaySessions.length === 0 ? (
              <div
                style={{
                  padding: '1.5rem',
                  textAlign: 'center',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  color: 'var(--text-dim)',
                  fontSize: '0.78rem',
                }}
              >
                No study sessions scheduled for this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {selectedDaySessions.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, wordBreak: 'break-word' }}>{s.taskTitle}</span>
                      <span className="num-tabular" style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 700, flexShrink: 0 }}>
                        {s.plannedStart}–{s.plannedEnd} ({s.durationMinutes}m)
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      <Info size={12} color="var(--primary)" />
                      <span>{s.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
