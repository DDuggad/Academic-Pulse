import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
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

  const todaysSessions = studyPlan.filter((p) => p.date === todayStr);
  const completedTodayCount = todaysSessions.filter((s) => s.completed).length;
  const todaysPlannedMinutes = todaysSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const todayScore = dailyScores.find((d) => d.date === todayStr) || dailyScores[0];
  const workloadScore = todayScore ? todayScore.weightedScore : 0;
  const workloadLevel = todayScore?.level || 'Light';

  const upcomingDeadlines = [...activeTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const workloadColor =
    workloadLevel === 'Extreme' ? 'var(--danger)'
    : workloadLevel === 'Heavy' ? 'var(--warning)'
    : workloadLevel === 'Moderate' ? 'var(--primary)'
    : 'var(--success)';

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Page Header: Date + CTA */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>
            {dayName}, {dateStr}
          </p>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            Overview
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {activeTasks.length > 0
              ? `${activeTasks.length} active academic items tracked.`
              : 'Your schedule is clear. Add work to get started.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
            <Sparkles size={12} />
            <span>How are you?</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={onOpenNewTask}>
            + Add Task
          </button>
        </div>
      </div>

      {/* Empty State Welcome Banner for New Accounts */}
      {tasks.length === 0 && (
        <div
          className="surface-panel"
          style={{
            background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--primary-subtle) 100%)',
            border: '1px solid var(--primary-border)',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.78rem', marginBottom: '0.25rem' }}>
              <Sparkles size={14} />
              <span>Private Workspace Ready</span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              Welcome to Your Academic Workspace
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
              Your task horizon is clear. Add your first assignment, CIE test, or course project to let the 3-Factor Adaptive Scheduler balance effort across deadlines and generate your daily study plan.
            </p>
          </div>
          <button className="btn btn-primary" onClick={onOpenNewTask} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>+ Add Your First Task</span>
          </button>
        </div>
      )}

      {/* Integrated Status Overview Strip */}
      <div className="overview-strip">
        {/* Workload */}
        <div className="overview-cell">
          <div className="overview-cell-label">
            Today's Workload
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: workloadColor,
              }}
            />
          </div>
          <div className="overview-cell-value" style={{ color: workloadColor }}>
            <span className="score-val">{workloadScore}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontFamily: 'inherit', fontWeight: 400 }}>/ 100</span>
          </div>
          <div className="overview-cell-sub">
            <span className="badge badge-neutral" style={{ fontSize: '0.66rem', borderRadius: 'var(--radius-xs)' }}>
              {workloadLevel} intensity
            </span>
          </div>
        </div>

        {/* Study Plan */}
        <div className="overview-cell">
          <div className="overview-cell-label">
            Study Plan Today
            <Clock size={11} color="var(--text-dim)" />
          </div>
          <div className="overview-cell-value">
            <span className="score-val">{(todaysPlannedMinutes / 60).toFixed(1)}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontFamily: 'inherit', fontWeight: 400 }}>hours</span>
          </div>
          <div className="overview-cell-sub" style={{ color: 'var(--text-muted)', fontSize: '0.73rem' }}>
            {completedTodayCount} of {todaysSessions.length} sessions done
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="overview-cell">
          <div className="overview-cell-label">
            Active Tasks
            <CheckCircle2 size={11} color="var(--text-dim)" />
          </div>
          <div className="overview-cell-value">
            <span className="score-val">{activeTasks.length}</span>
          </div>
          <div className="overview-cell-sub" style={{ color: 'var(--text-muted)', fontSize: '0.73rem' }}>
            {(activeTasks.reduce((acc, t) => acc + (t.remainingEffortMinutes || t.estimatedEffortMinutes), 0) / 60).toFixed(1)}h remaining effort
          </div>
        </div>

        {/* Sentiment */}
        <div className="overview-cell" onClick={onOpenFeedback} style={{ cursor: 'pointer' }}>
          <div className="overview-cell-label">
            Perceived Pressure
            <Sparkles size={11} color="var(--text-dim)" />
          </div>
          <div
            className="overview-cell-value"
            style={{
              fontSize: '1.15rem',
              color:
                sentimentResult?.perceivedPressureLevel === 'Critical' ? 'var(--danger)'
                : sentimentResult?.perceivedPressureLevel === 'High' ? 'var(--warning)'
                : 'var(--success)',
            }}
          >
            {sentimentResult?.perceivedPressureLevel || 'Not set'}
          </div>
          <div className="overview-cell-sub" style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
            {latestMood ? `Last: ${new Date(latestMood.timestamp).toLocaleDateString()}` : 'Tap to record mood'}
          </div>
        </div>
      </div>

      {/* Critical Alerts (inline, non-intrusive) */}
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
                  borderRadius: 'var(--radius-md)',
                  padding: '0.7rem 1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <AlertTriangle size={14} color={isCritical ? 'var(--danger)' : 'var(--warning)'} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {alert.message}
                    </span>
                  </div>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                    style={{ fontSize: '0.7rem', padding: '0.18rem 0.45rem' }}
                  >
                    {isExpanded ? 'Close' : 'Advice'}
                  </button>
                </div>
                {isExpanded && (
                  <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem', fontSize: '0.77rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    {alert.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid-2">
        {/* Today's Study Sessions */}
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Compass size={16} color="var(--primary)" /> Today's Sessions
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigateToTab('plan')}>
              Full Plan <ArrowRight size={12} />
            </button>
          </div>

          {todaysSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-dim)' }}>
              <Compass size={28} style={{ margin: '0 auto 0.5rem', opacity: 0.25 }} />
              <p style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--text-muted)' }}>
                No sessions for today
              </p>
              <p style={{ fontSize: '0.76rem', marginBottom: '1rem' }}>
                Generate your adaptive study plan from the Planner.
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => onNavigateToTab('plan')}>
                Open Planner
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {todaysSessions.map((session) => (
                <div
                  key={session.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.75rem',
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
                        <span
                          style={{
                            fontSize: '0.86rem',
                            fontWeight: 700,
                            textDecoration: session.completed ? 'line-through' : 'none',
                            color: 'var(--text-primary)',
                            display: 'block',
                            wordBreak: 'break-word',
                            lineHeight: 1.35,
                          }}
                        >
                          {session.taskTitle}
                        </span>
                        {session.subtaskTitle && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'inline-block', marginTop: '0.15rem' }}>
                            Subtask: {session.subtaskTitle}
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        color: session.subjectColor,
                        background: 'var(--bg-subtle)',
                        padding: '0.12rem 0.4rem',
                        borderRadius: 'var(--radius-xs)',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {session.subjectName}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.73rem', color: 'var(--text-muted)', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <span className="num-tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={11} /> {session.plannedStart}–{session.plannedEnd}
                    </span>
                    <span className="num-tabular" style={{ color: 'var(--text-dim)' }}>
                      ({session.durationMinutes}m)
                    </span>
                    <span className="badge badge-neutral" style={{ fontSize: '0.62rem', textTransform: 'uppercase' }}>
                      {session.taskType}
                    </span>
                  </div>

                  {session.reason && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', padding: '0.3rem 0.5rem', borderRadius: 'var(--radius-xs)', lineHeight: 1.35, wordBreak: 'break-word' }}>
                      <strong>Why:</strong> {session.reason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Calendar size={16} color="var(--primary)" /> Upcoming Deadlines
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigateToTab('tasks')}>
              All Tasks <ArrowRight size={12} />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', textAlign: 'center', padding: '2rem 1rem' }}>
              No active tasks. Add academic work to get started.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {upcomingDeadlines.map((task) => {
                const sub = subjectMap.get(task.subjectId);
                const daysUntil = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000);
                return (
                  <div
                    key={task.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.1rem', flexWrap: 'wrap' }}>
                          <span className="badge badge-neutral" style={{ fontSize: '0.62rem', textTransform: 'uppercase' }}>
                            {task.type}
                          </span>
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                            {task.title}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: sub?.color || 'var(--text-muted)', fontWeight: 600 }}>
                          {sub?.code} — {sub?.name}
                        </span>
                      </div>
                      <span
                        className={`badge ${daysUntil <= 2 ? 'badge-danger' : daysUntil <= 5 ? 'badge-warning' : 'badge-neutral'}`}
                        style={{ fontSize: '0.66rem', whiteSpace: 'nowrap' }}
                      >
                        {daysUntil <= 0 ? 'Due today' : daysUntil === 1 ? '1 day' : `${daysUntil}d`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      <span>{task.weightage}% weight</span>
                      <span>{(task.estimatedEffortMinutes / 60).toFixed(1)}h est</span>
                      {task.progress > 0 && (
                        <span style={{ color: 'var(--success)' }}>{task.progress}% done</span>
                      )}
                    </div>

                    {task.progress > 0 && (
                      <div style={{ marginTop: '0.5rem', height: '3px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${task.progress}%`,
                            height: '100%',
                            background: 'var(--primary)',
                            borderRadius: 'var(--radius-full)',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Insights Row */}
      <div className="grid-2">
        {/* Latest Mood */}
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <MessageSquare size={16} color="var(--primary)" /> Workload Sentiment
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
              Update
            </button>
          </div>

          {latestMood ? (
            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                  {new Date(latestMood.timestamp).toLocaleDateString()} at{' '}
                  {new Date(latestMood.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span
                  className={`badge ${
                    latestMood.sentiment === 'positive' ? 'badge-success'
                    : latestMood.sentiment === 'negative' ? 'badge-danger'
                    : 'badge-neutral'
                  }`}
                >
                  {latestMood.sentiment.toUpperCase()}
                </span>
              </div>
              <p style={{ fontSize: '0.84rem', fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '0.3rem', lineHeight: 1.45 }}>
                "{latestMood.optionalText || 'No comment provided'}"
              </p>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Perceived load: <strong>{latestMood.perceivedWorkload.replace('_', ' ')}</strong> · State: <strong>{latestMood.moodState}</strong>
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-dim)' }}>
              <p style={{ fontSize: '0.82rem', marginBottom: '0.75rem' }}>No feedback recorded yet.</p>
              <button className="btn btn-secondary btn-sm" onClick={onOpenFeedback}>
                Record workload feeling
              </button>
            </div>
          )}
        </div>

        {/* Workload Patterns */}
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Zap size={16} color="var(--primary)" /> Workload Patterns
            </h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigateToTab('analytics')}>
              Analytics <ArrowRight size={12} />
            </button>
          </div>

          {patterns.length === 0 ? (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center', padding: '1.5rem' }}>
              Workload is evenly distributed. No heavy cluster periods detected.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {patterns.map((pat, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.65rem 0.8rem',
                    background: pat.severity === 'alert' ? 'var(--danger-subtle)' : 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>
                    {pat.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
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
