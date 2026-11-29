import { useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  Clock,
  Flame,
  Lightbulb,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  DayWorkloadScore,
  HighPressureAlert,
  SentimentAnalysisResult,
  WeekWorkloadScore,
  WorkloadPatternInsight,
} from '../services/workloadAnalyticsEngine';
import {
  AcademicTask,
  AssessmentResult,
  MoodCheckIn,
  Subject,
} from '../types';

interface AnalyticsViewProps {
  tasks: AcademicTask[];
  subjects: Subject[];
  dailyScores: DayWorkloadScore[];
  weeklyScores: WeekWorkloadScore[];
  moods: MoodCheckIn[];
  sentimentResult?: SentimentAnalysisResult;
  patterns: WorkloadPatternInsight[];
  alerts: HighPressureAlert[];
  assessmentResults: AssessmentResult[];
  onOpenFeedback: () => void;
}

export function AnalyticsView({
  tasks,
  subjects,
  dailyScores,
  weeklyScores,
  moods,
  sentimentResult,
  patterns,
  alerts,
  assessmentResults,
  onOpenFeedback,
}: AnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<'workload' | 'sentiment' | 'historical' | 'tips'>('workload');
  const [hoveredBar, setHoveredBar] = useState<DayWorkloadScore | null>(null);

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  // Historical performance statistics
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const onTimeCount = completedTasks.filter((t) => {
    if (!t.completionDate) return true;
    return t.completionDate <= t.dueDate;
  }).length;
  const onTimePercentage = completedTasks.length > 0 ? Math.round((onTimeCount / completedTasks.length) * 100) : 100;

  // Subject average marks
  const subjectMarks: Record<string, { totalEarned: number; totalMax: number; count: number }> = {};
  assessmentResults.forEach((ar) => {
    if (!subjectMarks[ar.subjectId]) {
      subjectMarks[ar.subjectId] = { totalEarned: 0, totalMax: 0, count: 0 };
    }
    subjectMarks[ar.subjectId].totalEarned += ar.marksObtained;
    subjectMarks[ar.subjectId].totalMax += ar.maxMarks;
    subjectMarks[ar.subjectId].count++;
  });

  // Estimated vs actual effort
  const tasksWithActuals = completedTasks.filter((t) => t.actualEffortMinutes && t.actualEffortMinutes > 0);
  let totalEstimated = 0;
  let totalActual = 0;
  tasksWithActuals.forEach((t) => {
    totalEstimated += t.estimatedEffortMinutes;
    totalActual += t.actualEffortMinutes || 0;
  });
  const effortVarianceHours = ((totalActual - totalEstimated) / 60).toFixed(1);

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header & Segmented Sub-nav */}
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
            Workload & Sentiment Analytics
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Empirical workload scoring, sentiment pressure tracking, and academic history.
          </p>
        </div>

        <div className="segmented-control">
          <button
            className={`segmented-item ${activeTab === 'workload' ? 'active' : ''}`}
            onClick={() => setActiveTab('workload')}
          >
            Workload Scores
          </button>
          <button
            className={`segmented-item ${activeTab === 'sentiment' ? 'active' : ''}`}
            onClick={() => setActiveTab('sentiment')}
          >
            Sentiment & Pressure
          </button>
          <button
            className={`segmented-item ${activeTab === 'historical' ? 'active' : ''}`}
            onClick={() => setActiveTab('historical')}
          >
            Academic History
          </button>
          <button
            className={`segmented-item ${activeTab === 'tips' ? 'active' : ''}`}
            onClick={() => setActiveTab('tips')}
          >
            Productivity Tips
          </button>
        </div>
      </div>

      {/* TAB 1: WORKLOAD SCORES & PEAKS */}
      {activeTab === 'workload' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Daily Workload Score Bar Chart */}
          <div className="surface-panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">
                  <Flame size={17} color="var(--primary)" /> 14-Day Workload Intensity Trajectory
                </h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Computed deterministically from effort (hours needed), deadlines, difficulty, and academic weightage.
                </p>
              </div>
            </div>

            {/* Visual Bar Graph */}
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '4px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${dailyScores.length}, minmax(32px, 1fr))`,
                  minWidth: '440px',
                  gap: '0.45rem',
                  alignItems: 'flex-end',
                  height: '170px',
                  paddingTop: '20px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid var(--border-light)',
                }}
              >
                {dailyScores.map((score) => {
                  const heightPercent = Math.max(10, Math.min(100, score.weightedScore));
                  const barColor =
                    score.level === 'Extreme'
                      ? 'var(--danger)'
                      : score.level === 'Heavy'
                        ? 'var(--warning)'
                        : score.level === 'Moderate'
                          ? 'var(--primary)'
                          : 'var(--success)';

                  const isHovered = hoveredBar?.date === score.date;

                  return (
                    <div
                      key={score.date}
                      onMouseEnter={() => setHoveredBar(score)}
                      onMouseLeave={() => setHoveredBar(null)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        height: '100%',
                        justifyContent: 'flex-end',
                        cursor: 'pointer',
                        transition: 'transform var(--transition-fast)',
                        transform: isHovered ? 'scaleY(1.04)' : 'none',
                      }}
                    >
                      <span className="num-tabular" style={{ fontSize: '0.66rem', fontWeight: 800, color: barColor, marginBottom: '2px' }}>
                        {score.weightedScore}
                      </span>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '26px',
                          height: `${heightPercent}%`,
                          background: barColor,
                          borderRadius: 'var(--radius-xs) var(--radius-xs) 0 0',
                          transition: 'height 0.3s ease',
                        }}
                      />
                      <span style={{ fontSize: '0.64rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                        {score.dayName}
                      </span>
                      <span className="num-tabular" style={{ fontSize: '0.58rem', color: 'var(--text-dim)' }}>
                        {score.date.slice(8)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Hover Detail */}
            {hoveredBar && (
              <div
                style={{
                  marginTop: '0.65rem',
                  padding: '0.55rem 0.85rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.78rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>
                  <strong>{hoveredBar.dayName} ({hoveredBar.date}):</strong> {hoveredBar.weightedScore}/100 ({hoveredBar.level} Load)
                </span>
                <span>
                  {hoveredBar.urgentTasks.length > 0 ? `Urgent: ${hoveredBar.urgentTasks.join(', ')}` : 'No immediate deadlines'}
                </span>
              </div>
            )}

            {/* Legend */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '0.75rem', fontSize: '0.72rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '2px' }} />
                Light (&lt;25)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '2px' }} />
                Moderate (25–49)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', background: 'var(--warning)', borderRadius: '2px' }} />
                Heavy (50–74)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', background: 'var(--danger)', borderRadius: '2px' }} />
                Extreme (75+)
              </span>
            </div>
          </div>

          {/* Weekly Workload Scores Table */}
          <div className="surface-panel">
            <h3 className="panel-title" style={{ marginBottom: '0.75rem' }}>
              <Calendar size={17} color="var(--primary)" /> Weekly Workload Aggregation & Peaks
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Week</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Date Range</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Total Study Hours</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Avg Daily Score</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Peak Load Day</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyScores.map((wk) => (
                    <tr key={wk.weekLabel} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.65rem 0.5rem', fontWeight: 700 }}>{wk.weekLabel}</td>
                      <td style={{ padding: '0.65rem 0.5rem' }}>
                        {wk.startDate} → {wk.endDate}
                      </td>
                      <td style={{ padding: '0.65rem 0.5rem' }}>{wk.totalEffortHours}h</td>
                      <td style={{ padding: '0.65rem 0.5rem' }}>{wk.averageDailyScore} / 100</td>
                      <td style={{ padding: '0.65rem 0.5rem' }}>
                        <strong>{wk.peakDay}</strong> (Score: {wk.peakScore})
                      </td>
                      <td style={{ padding: '0.65rem 0.5rem' }}>
                        <span
                          className={`badge ${
                            wk.status === 'High Stress / Overloaded'
                              ? 'badge-danger'
                              : wk.status === 'Challenging'
                                ? 'badge-warning'
                                : 'badge-success'
                          }`}
                        >
                          {wk.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SENTIMENT & PRESSURE */}
      {activeTab === 'sentiment' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Current Sentiment Card */}
          <div className="surface-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <Sparkles size={17} color="var(--primary)" /> Student Sentiment & Perceived Pressure Evaluation
              </h3>
              <button className="btn btn-primary btn-sm" onClick={onOpenFeedback}>
                + Record Feedback
              </button>
            </div>

            {sentimentResult && (
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Current Perceived Pressure:</span>
                  <span
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      color:
                        sentimentResult.perceivedPressureLevel === 'Critical'
                          ? 'var(--danger)'
                          : sentimentResult.perceivedPressureLevel === 'High'
                            ? 'var(--warning)'
                            : 'var(--success)',
                    }}
                  >
                    {sentimentResult.perceivedPressureLevel} Pressure
                  </span>
                </div>

                <div style={{ fontSize: '0.82rem', marginBottom: '0.4rem' }}>
                  Classification:{' '}
                  <span
                    className={`badge ${
                      sentimentResult.sentiment === 'positive'
                        ? 'badge-success'
                        : sentimentResult.sentiment === 'negative'
                          ? 'badge-danger'
                          : 'badge-neutral'
                    }`}
                  >
                    {sentimentResult.sentiment.toUpperCase()} (Score: {sentimentResult.score > 0 ? `+${sentimentResult.score}` : sentimentResult.score})
                  </span>
                </div>

                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {sentimentResult.explanation}
                </p>

                {sentimentResult.highlightedKeywords.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Keywords:</span>
                    {sentimentResult.highlightedKeywords.map((kw) => (
                      <span key={kw} className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sentiment History */}
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Feedback History Log ({moods.length} entries)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {moods.map((m) => (
                <div
                  key={m.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      {new Date(m.timestamp).toLocaleDateString()} at {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span
                      className={`badge ${
                        m.sentiment === 'positive'
                          ? 'badge-success'
                          : m.sentiment === 'negative'
                            ? 'badge-danger'
                            : 'badge-neutral'
                      }`}
                    >
                      {m.sentiment.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', fontStyle: 'italic', marginBottom: '0.3rem', lineHeight: 1.35 }}>
                    "{m.optionalText || 'No comment text provided'}"
                  </p>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    State: <strong>{m.moodState}</strong> | Reported Workload: <strong>{m.perceivedWorkload}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORICAL ACADEMIC DATA */}
      {activeTab === 'historical' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Summary KPIs */}
          <div className="grid-3">
            <div className="surface-panel">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                On-Time Deadline Adherence
              </span>
              <div className="num-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--success)', marginTop: '0.2rem' }}>
                {onTimePercentage}%
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                {onTimeCount} of {completedTasks.length} tasks completed on time
              </span>
            </div>

            <div className="surface-panel">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                Estimated vs Actual Effort
              </span>
              <div className="num-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.2rem' }}>
                {Number(effortVarianceHours) >= 0 ? `+${effortVarianceHours}h` : `${effortVarianceHours}h`}
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                Estimated: {(totalEstimated / 60).toFixed(1)}h | Actual: {(totalActual / 60).toFixed(1)}h
              </span>
            </div>

            <div className="surface-panel">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                Completed Assessments
              </span>
              <div className="num-tabular" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.2rem' }}>
                {assessmentResults.length}
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                Across {subjects.length} enrolled subjects
              </span>
            </div>
          </div>

          {/* Subject Average Marks */}
          <div className="surface-panel">
            <h3 className="panel-title" style={{ marginBottom: '0.75rem' }}>
              <Award size={17} color="var(--primary)" /> Subject-Wise Academic Performance
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Subject Code</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Subject Name</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Assessments</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Total Marks</th>
                    <th style={{ padding: '0.55rem 0.5rem' }}>Average Score</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => {
                    const stats = subjectMarks[s.id];
                    const percent = stats && stats.totalMax > 0 ? Math.round((stats.totalEarned / stats.totalMax) * 100) : null;

                    return (
                      <tr key={s.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.65rem 0.5rem', fontWeight: 700, color: s.color }}>{s.code}</td>
                        <td style={{ padding: '0.65rem 0.5rem' }}>{s.name}</td>
                        <td style={{ padding: '0.65rem 0.5rem' }}>{stats?.count || 0}</td>
                        <td style={{ padding: '0.65rem 0.5rem' }}>
                          {stats ? `${stats.totalEarned} / ${stats.totalMax}` : '—'}
                        </td>
                        <td style={{ padding: '0.65rem 0.5rem' }}>
                          {percent !== null ? (
                            <span
                              className={`badge ${
                                percent >= 80 ? 'badge-success' : percent >= 60 ? 'badge-primary' : 'badge-warning'
                              }`}
                            >
                              {percent}%
                            </span>
                          ) : (
                            'No completed marks yet'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRODUCTIVITY TIPS */}
      {activeTab === 'tips' && (
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Lightbulb size={17} color="var(--primary)" /> Evidence-Based Academic Time Management
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
              Non-clinical study strategies
            </span>
          </div>

          <div className="grid-2">
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '0.85rem' }}>
              <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                1. Context Switching Reduction
              </h4>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Grouping study sessions by subject rather than jumping between OS and DBMS every 20 minutes preserves working memory and reduces cognitive fatigue by up to 40%.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '0.85rem' }}>
              <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.3rem' }}>
                2. Subtask Decomposition (25–30m)
              </h4>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                When feeling stressed or overwhelmed, do not face a 4-hour opaque project. Tackle the first 30-minute subtask (e.g., "Draft ER Schema"). Completion creates positive momentum.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '0.85rem' }}>
              <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--warning)', marginBottom: '0.3rem' }}>
                3. High-Weightage CIE Precedence
              </h4>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Always prioritize upcoming CIEs and exams over low-weight assignments, even when feeling anxious. The 3-factor scheduler ensures critical deadlines are protected first.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', padding: '0.85rem' }}>
              <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                4. End-of-Day Schedule Alignment
              </h4>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Spend 2 minutes reviewing tomorrow's scheduled sessions before signing off for the night. Knowing what to start with eliminates decision paralysis in the morning.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
