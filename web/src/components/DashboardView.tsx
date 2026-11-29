import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Info,
  MessageSquare,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  DayWorkloadScore,
  HighPressureAlert,
  SentimentAnalysisResult,
  WorkloadPatternInsight,
} from '../services/workloadAnalyticsEngine';
import { AcademicTask, MoodCheckIn, StudyPlanItem, Subject } from '../types';

interface DashboardViewProps {
  tasks: AcademicTask[];
  subjects: Subject[];
  studyPlan: StudyPlanItem[];
  dailyScores: DayWorkloadScore[];
  sentimentResult?: SentimentAnalysisResult;
  latestMood?: MoodCheckIn;
  alerts: HighPressureAlert[];
  patterns: WorkloadPatternInsight[];
  onNavigateToTab: (tab: any) => void;
  onOpenNewTask: () => void;
  onOpenFeedback: () => void;
  onTogglePlanItemComplete: (id: string) => void;
}

export function DashboardView({
  tasks,
  subjects,
  studyPlan,
  dailyScores,
  sentimentResult,
  latestMood,
  alerts,
  patterns,
  onNavigateToTab,
  onOpenNewTask,
  onOpenFeedback,
  onTogglePlanItemComplete,
}: DashboardViewProps) {
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);
  const todayStr = new Date().toISOString().split('T')[0];
  const activeTasks = tasks.filter((t) => t.status !== 'completed');

  // Today's scheduled sessions
  const todaysSessions = studyPlan.filter((p) => p.date === todayStr);
  const completedTodayCount = todaysSessions.filter((s) => s.completed).length;
  const todaysPlannedMinutes = todaysSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  // Today's workload score
  const todayScore = dailyScores.find((d) => d.date === todayStr) || dailyScores[0];
  const workloadScore = todayScore ? todayScore.weightedScore : 45;

  // Upcoming deadlines sorted
  const upcomingDeadlines = [...activeTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  // Date display
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Welcome & Quick Pacing Bar */}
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
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {currentDateFormatted}
          </span>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
            Academic Overview
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={onOpenFeedback}
          >
            <Sparkles size={13} color="var(--primary)" />
            <span>How are you feeling?</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid-4">
        {/* 1. Workload Score */}
        <div className="card card-interactive">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Workload Score
            </span>
            <Flame
              size={17}
              color={
                workloadScore >= 75
                  ? 'var(--danger)'
                  : workloadScore >= 50
                    ? 'var(--warning)'
                    : 'var(--primary)'
              }
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
              {workloadScore}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>/ 100</span>
          </div>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              className={`badge ${
                todayScore?.level === 'Extreme'
                  ? 'badge-danger'
                  : todayScore?.level === 'Heavy'
                    ? 'badge-warning'
                    : todayScore?.level === 'Moderate'
                      ? 'badge-primary'
                      : 'badge-success'
              }`}
            >
              {todayScore?.level || 'Moderate'} Intensity
            </span>
          </div>
        </div>

        {/* 2. Sentiment & Pressure */}
        <div className="card card-interactive">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Student Pressure
            </span>
            <Sparkles size={17} color="var(--primary)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span
              style={{
                fontSize: '1.35rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
                color:
                  sentimentResult?.perceivedPressureLevel === 'Critical'
                    ? 'var(--danger)'
                    : sentimentResult?.perceivedPressureLevel === 'High'
                      ? 'var(--warning)'
                      : 'var(--success)',
              }}
            >
              {sentimentResult?.perceivedPressureLevel || 'Moderate'}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Pressure</span>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <span
              className={`badge ${
                sentimentResult?.sentiment === 'positive'
                  ? 'badge-success'
                  : sentimentResult?.sentiment === 'negative'
                    ? 'badge-danger'
                    : 'badge-neutral'
              }`}
            >
              {sentimentResult?.sentiment ? sentimentResult.sentiment.toUpperCase() : 'NEUTRAL'} ({sentimentResult?.score ?? 0})
            </span>
          </div>
        </div>

        {/* 3. Study Sessions Today */}
        <div className="card card-interactive">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Study Plan Today
            </span>
            <Clock size={17} color="var(--primary)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
              {(todaysPlannedMinutes / 60).toFixed(1)}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>hours planned</span>
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            <strong>{completedTodayCount}</strong> of <strong>{todaysSessions.length}</strong> sessions completed
          </div>
        </div>

        {/* 4. Active Tasks */}
        <div className="card card-interactive">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
              Pending Tasks
            </span>
            <CheckCircle2 size={17} color="var(--success)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
              {activeTasks.length}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>academic items</span>
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {(activeTasks.reduce((acc, t) => acc + (t.remainingEffortMinutes || t.estimatedEffortMinutes), 0) / 60).toFixed(1)}h total remaining
          </div>
        </div>
      </div>

      {/* High-Pressure Period Alerts (Compact & Expandable) */}
      {alerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {alerts.map((alert) => {
            const isExpanded = expandedAlert === alert.id;
            const isCritical = alert.pressureLevel === 'Critical';

            return (
              <div
                key={alert.id}
                style={{
                  background: isCritical ? 'var(--danger-subtle)' : 'var(--warning-subtle)',
                  border: `1px solid ${isCritical ? 'var(--danger-border)' : 'var(--warning-border)'}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <AlertTriangle
                      size={18}
                      color={isCritical ? 'var(--danger)' : 'var(--warning)'}
                      style={{ flexShrink: 0 }}
                    />
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {alert.message}
                    </span>
                  </div>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                    style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                  >
                    {isExpanded ? 'Hide Advice' : 'View Advice'}
                  </button>
                </div>

                {isExpanded && (
                  <div
                    style={{
                      marginTop: '0.35rem',
                      paddingTop: '0.5rem',
                      borderTop: `1px solid ${isCritical ? 'var(--danger-border)' : 'var(--warning-border)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.3rem',
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                      RECOMMENDED ACTION PLAN:
                    </span>
                    {alert.recommendations.map((rec, i) => (
                      <span key={i} style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        • {rec}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Grid: Today's Adaptive Plan & Upcoming Deadlines */}
      <div className="grid-2">
        {/* Today's Adaptive Plan */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Compass size={17} color="var(--primary)" /> Today's Adaptive Study Plan
            </h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateToTab('plan')}
            >
              <span>Full Schedule</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {todaysSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-dim)' }}>
              <Compass size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.3 }} />
              <p style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                No study sessions scheduled for today.
              </p>
              <p style={{ fontSize: '0.78rem', marginBottom: '1rem' }}>
                Generate your adaptive study plan to distribute your academic workload.
              </p>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onNavigateToTab('plan')}
              >
                Open Adaptive Planner
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {todaysSessions.map((session) => (
                <div
                  key={session.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderLeft: `4px solid ${session.subjectColor}`,
                    borderRadius: 'var(--radius-lg)',
                    padding: '0.8rem',
                    background: session.completed ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                    opacity: session.completed ? 0.65 : 1,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem' }}>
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
                          textDecoration: session.completed ? 'line-through' : 'none',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {session.taskTitle}
                      </span>
                    </div>

                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: session.subjectColor,
                        background: 'var(--bg-subtle)',
                        padding: '0.15rem 0.45rem',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      {session.subjectName}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={12} /> {session.plannedStart} - {session.plannedEnd} ({session.durationMinutes}m)
                    </span>
                    <span className="badge badge-neutral" style={{ textTransform: 'uppercase', fontSize: '0.64rem' }}>
                      {session.taskType}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '0.73rem',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-subtle)',
                      padding: '0.35rem 0.55rem',
                      borderRadius: 'var(--radius-sm)',
                      lineHeight: 1.35,
                    }}
                  >
                    <strong>Why:</strong> {session.reason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Immediate Upcoming Deadlines */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Calendar size={17} color="var(--primary)" /> Next Deadlines & Tests
            </h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateToTab('tasks')}
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {upcomingDeadlines.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', textAlign: 'center', padding: '2rem 1rem' }}>
                No active tasks found. Click "+ New Activity" to add one.
              </p>
            ) : (
              upcomingDeadlines.map((task) => {
                const sub = subjectMap.get(task.subjectId);
                return (
                  <div
                    key={task.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '0.8rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <span className="badge badge-primary" style={{ textTransform: 'uppercase', fontSize: '0.65rem' }}>
                            {task.type}
                          </span>
                          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {task.title}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.74rem', color: sub?.color || 'var(--text-muted)', fontWeight: 600 }}>
                          {sub?.code} - {sub?.name}
                        </span>
                      </div>
                      <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                        Due {task.dueDate}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      <span>Weightage: <strong>{task.weightage}%</strong></span>
                      <span>Difficulty: <strong>{task.difficulty}</strong></span>
                      <span>Est: <strong>{(task.estimatedEffortMinutes / 60).toFixed(1)}h</strong></span>
                    </div>

                    {/* Progress Bar */}
                    <div
                      style={{
                        width: '100%',
                        height: '5px',
                        background: 'var(--bg-subtle)',
                        borderRadius: '3px',
                        overflow: 'hidden',
                        marginTop: '0.15rem',
                      }}
                    >
                      <div
                        style={{
                          width: `${task.progress}%`,
                          height: '100%',
                          background: 'var(--primary)',
                          borderRadius: '3px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Insights Section */}
      <div className="grid-2">
        {/* Latest Feedback Insight */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <MessageSquare size={17} color="var(--primary)" /> Student Workload Sentiment
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
              + Update
            </button>
          </div>

          {latestMood ? (
            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                  {new Date(latestMood.timestamp).toLocaleDateString()} at {new Date(latestMood.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span
                  className={`badge ${
                    latestMood.sentiment === 'positive'
                      ? 'badge-success'
                      : latestMood.sentiment === 'negative'
                        ? 'badge-danger'
                        : 'badge-neutral'
                  }`}
                >
                  {latestMood.sentiment.toUpperCase()}
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '0.4rem', lineHeight: 1.4 }}>
                "{latestMood.optionalText || 'No comment text provided'}"
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Perceived Workload: <strong>{latestMood.perceivedWorkload.replace('_', ' ')}</strong> | State: <strong>{latestMood.moodState}</strong>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-dim)' }}>
              <p style={{ fontSize: '0.82rem', marginBottom: '0.5rem' }}>No feedback recorded yet.</p>
              <button className="btn btn-primary btn-sm" onClick={onOpenFeedback}>
                Share your workload state
              </button>
            </div>
          )}
        </div>

        {/* Workload Pattern Summary */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Zap size={17} color="var(--primary)" /> Workload Pattern Insights
            </h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateToTab('analytics')}
            >
              <span>Full Analytics</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {patterns.length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', textAlign: 'center', padding: '1.5rem' }}>
              Workload is currently evenly distributed with no heavy cluster bottlenecks detected.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {patterns.map((pat, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '0.7rem 0.85rem',
                    background: pat.severity === 'alert' ? 'var(--danger-subtle)' : 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>
                    {pat.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                    {pat.description}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
