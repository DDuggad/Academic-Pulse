import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudUpload,
  Database,
  ExternalLink,
  GraduationCap,
  Info,
  Layers,
  Lightbulb,
  Search,
  Shield,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { CohortInference, CohortKPIs, SubjectCohortStat, UserProfile, UserStats } from '../types';
import { CohortService } from '../services/cohortService';

interface AdminPanelViewProps {
  onImpersonateStudent: (profile: UserProfile) => void;
}

export function AdminPanelView({ onImpersonateStudent }: AdminPanelViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'at_risk' | 'high_pressure' | 'high_gpa'>('all');
  const [selectedInference, setSelectedInference] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Load cohort data from CohortService
  const cohort = useMemo(() => CohortService.getCohortData(), []);
  const kpis: CohortKPIs = useMemo(() => CohortService.calculateCohortKPIs(cohort), [cohort]);
  const subjectStats: SubjectCohortStat[] = useMemo(() => CohortService.calculateSubjectCohortStats(cohort), [cohort]);
  const inferences: CohortInference[] = useMemo(() => CohortService.generateCohortInferences(cohort), [cohort]);

  // Filter students in directory
  const filteredStudents = useMemo(() => {
    return cohort.filter(({ profile, stats }) => {
      const matchesSearch =
        profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.email.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      if (filterRole === 'at_risk') return stats.burnoutRiskIndex >= 65;
      if (filterRole === 'high_pressure') return stats.perceivedPressure === 'Critical' || stats.perceivedPressure === 'High';
      if (filterRole === 'high_gpa') return profile.targetGpa >= 9.0;
      return true;
    });
  }, [cohort, searchTerm, filterRole]);

  // Sync cohort records to Supabase
  const handleSyncToSupabase = async () => {
    setIsSyncing(true);
    setSyncStatus('Synchronizing 20 student profiles & records to Supabase...');
    try {
      const result = await CohortService.syncCohortToSupabase();
      setSyncStatus(result.message);
      if (result.success) {
        toast.success(`Cohort records successfully synchronized to Supabase!`);
      } else {
        toast.info(result.message);
      }
    } catch {
      setSyncStatus('Local offline fallback engaged.');
      toast.info('Data persisted in local database repository.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Workload distribution counts
  const workloadDist = useMemo(() => {
    let light = 0;
    let moderate = 0;
    let heavy = 0;
    let extreme = 0;
    cohort.forEach(({ stats }) => {
      if (stats.workloadLevel === 'Light') light++;
      else if (stats.workloadLevel === 'Moderate') moderate++;
      else if (stats.workloadLevel === 'Heavy') heavy++;
      else extreme++;
    });
    return { light, moderate, heavy, extreme, total: cohort.length };
  }, [cohort]);

  return (
    <div className="view-content animate-in">
      {/* Institutional Admin Header */}
      <div
        className="card"
        style={{
          borderLeft: '4px solid #059669',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'var(--success-subtle)',
                  color: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Shield size={16} strokeWidth={2.5} />
              </div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                Cohort Academic Workload & Predictive Inferences
              </h1>
              <span
                style={{
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  background: 'var(--success-subtle)',
                  color: 'var(--success)',
                  border: '1px solid var(--success-border)',
                }}
              >
                ADMIN PANEL
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '720px' }}>
              Real-time multi-student workload telemetry, cognitive vulnerability indexing, and automated curriculum scheduling interventions for CSE 5th Semester.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              className="btn btn-sm btn-primary"
              onClick={handleSyncToSupabase}
              disabled={isSyncing}
              title="Store students data in Supabase database"
            >
              <CloudUpload size={14} />
              <span>{isSyncing ? 'Syncing...' : 'Sync to Supabase'}</span>
            </button>
          </div>
        </div>

        {syncStatus && (
          <div
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              fontSize: '0.74rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Database size={13} color="var(--primary)" />
            <span>{syncStatus}</span>
          </div>
        )}
      </div>

      {/* Primary Cohort KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="card stat-card">
          <div className="stat-label">
            <Users size={14} style={{ marginRight: '0.3rem', color: 'var(--primary)' }} />
            Cohort Size
          </div>
          <div className="stat-value num-tabular">{kpis.totalStudents}</div>
          <div className="stat-sub">CSE 5th Semester · 20 Seeded Profiles</div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <BarChart2 size={14} style={{ marginRight: '0.3rem', color: 'var(--warning)' }} />
            Avg Workload Index
          </div>
          <div className="stat-value num-tabular">
            {kpis.avgWorkloadScore}
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>/100</span>
          </div>
          <div className="stat-sub" style={{ color: 'var(--warning)', fontWeight: 600 }}>
            Moderate-High Aggregate Load
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <AlertTriangle size={14} style={{ marginRight: '0.3rem', color: 'var(--danger)' }} />
            At-Risk Students
          </div>
          <div className="stat-value num-tabular" style={{ color: 'var(--danger)' }}>
            {kpis.atRiskCount}
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)', marginLeft: '4px' }}>
              ({Math.round((kpis.atRiskCount / kpis.totalStudents) * 100)}%)
            </span>
          </div>
          <div className="stat-sub">Burnout Index ≥ 65% Threshold</div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <GraduationCap size={14} style={{ marginRight: '0.3rem', color: 'var(--success)' }} />
            Cohort Avg Marks
          </div>
          <div className="stat-value num-tabular">
            {kpis.avgMarks}%
          </div>
          <div className="stat-sub">Internal CIE Evaluations</div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <CheckCircle2 size={14} style={{ marginRight: '0.3rem', color: 'var(--primary)' }} />
            On-Time Adherence
          </div>
          <div className="stat-value num-tabular">
            {kpis.avgOnTimeRate}%
          </div>
          <div className="stat-sub">Deadline Completion Rate</div>
        </div>
      </div>

      {/* Visual Analytics & Breakdown */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Workload Distribution Across Cohort */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
              Cohort Workload Distribution
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              20 Students Classified
            </span>
          </div>

          {/* Segmented Bar */}
          <div
            style={{
              height: '14px',
              borderRadius: '999px',
              overflow: 'hidden',
              display: 'flex',
              background: 'var(--bg-subtle)',
              marginBottom: '1rem',
              border: '1px solid var(--border-light)',
            }}
          >
            <div
              style={{
                width: `${(workloadDist.light / workloadDist.total) * 100}%`,
                background: '#059669',
              }}
              title={`Light: ${workloadDist.light} students`}
            />
            <div
              style={{
                width: `${(workloadDist.moderate / workloadDist.total) * 100}%`,
                background: '#3b49df',
              }}
              title={`Moderate: ${workloadDist.moderate} students`}
            />
            <div
              style={{
                width: `${(workloadDist.heavy / workloadDist.total) * 100}%`,
                background: '#d97706',
              }}
              title={`Heavy: ${workloadDist.heavy} students`}
            />
            <div
              style={{
                width: `${(workloadDist.extreme / workloadDist.total) * 100}%`,
                background: '#dc2626',
              }}
              title={`Extreme: ${workloadDist.extreme} students`}
            />
          </div>

          {/* Legend and stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#059669' }} />
                <span>Light (0-39)</span>
              </div>
              <strong className="num-tabular" style={{ fontSize: '0.85rem' }}>
                {workloadDist.light} students
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b49df' }} />
                <span>Moderate (40-59)</span>
              </div>
              <strong className="num-tabular" style={{ fontSize: '0.85rem' }}>
                {workloadDist.moderate} students
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d97706' }} />
                <span>Heavy (60-79)</span>
              </div>
              <strong className="num-tabular" style={{ fontSize: '0.85rem' }}>
                {workloadDist.heavy} students
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#dc2626' }} />
                <span>Extreme (80+)</span>
              </div>
              <strong className="num-tabular" style={{ fontSize: '0.85rem', color: 'var(--danger)' }}>
                {workloadDist.extreme} students
              </strong>
            </div>
          </div>
        </div>

        {/* Subject Cognitive Vulnerability Matrix */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
              Subject Cognitive Vulnerability Matrix
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Correlated with Sentiment NLP
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {subjectStats.map((sub) => {
              const isHighVulnerability = sub.riskLevel === 'high';
              return (
                <div
                  key={sub.subjectCode}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: isHighVulnerability ? 'var(--danger-subtle)' : 'var(--bg-subtle)',
                    border: isHighVulnerability ? '1px solid var(--danger-border)' : '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                        {sub.subjectCode}: {sub.subjectName}
                      </strong>
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          padding: '0.1rem 0.35rem',
                          borderRadius: '3px',
                          textTransform: 'uppercase',
                          background: isHighVulnerability ? 'var(--danger)' : '#059669',
                          color: '#fff',
                        }}
                      >
                        {sub.riskLevel} Risk
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      {sub.stressKeywordMentions} stress mentions in student check-ins · Avg Marks: {sub.avgMarks}%
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 750 }} className="num-tabular">
                      {sub.avgEffortHours} hrs
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>avg weekly study</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Algorithmic Inferences & Research Insights */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <BrainCircuit size={18} color="var(--primary)" />
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
              Algorithmic Cohort Inferences & Empirical Hypotheses
            </h3>
            <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Derived from statistical correlation of 20 student workloads, sentiment keywords, and assessment performance.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
          {inferences.map((inf) => {
            const isSelected = selectedInference === inf.id;
            return (
              <div
                key={inf.id}
                onClick={() => setSelectedInference(isSelected ? null : inf.id)}
                style={{
                  border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  background: isSelected ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '0.12rem 0.4rem',
                        borderRadius: '3px',
                        background: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {inf.category.replace('_', ' ')}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Sparkles size={12} color="var(--primary)" />
                      <span style={{ fontSize: '0.72rem', fontWeight: 750, color: 'var(--primary)' }} className="num-tabular">
                        {inf.confidence}% Confidence
                      </span>
                    </div>
                  </div>

                  <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.88rem', fontWeight: 750, color: 'var(--text-primary)' }}>
                    {inf.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {inf.summary}
                  </p>

                  {/* Expanded Detail view */}
                  {isSelected && (
                    <div
                      style={{
                        marginTop: '0.75rem',
                        padding: '0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-light)',
                        fontSize: '0.74rem',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>
                        Statistical Detail:
                      </div>
                      <p style={{ margin: '0 0 0.5rem 0', lineHeight: 1.4 }}>{inf.detail}</p>
                      <div style={{ fontWeight: 700, color: '#059669', marginBottom: '0.15rem' }}>
                        Curricular Recommendation:
                      </div>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{inf.recommendation}</p>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.7rem',
                    color: 'var(--primary)',
                    fontWeight: 600,
                    borderTop: '1px solid var(--border-subtle)',
                    paddingTop: '0.4rem',
                  }}
                >
                  <span>{isSelected ? 'Click to collapse' : 'Click to inspect empirical rationale'}</span>
                  <ChevronRight size={14} style={{ transform: isSelected ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cohort Student Directory & Inspection Matrix */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.96rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
              Cohort Student Directory ({filteredStudents.length} of {cohort.length})
            </h3>
            <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Click any student row to impersonate and inspect their personal adaptive schedule & tasks.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '220px' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
              />
              <input
                type="text"
                placeholder="Search name, USN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.38rem 0.65rem 0.38rem 2rem',
                  fontSize: '0.78rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-medium)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${filterRole === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem' }}
                onClick={() => setFilterRole('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`btn btn-sm ${filterRole === 'at_risk' ? 'btn-danger' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem' }}
                onClick={() => setFilterRole('at_risk')}
              >
                At Risk ({cohort.filter((c) => c.stats.burnoutRiskIndex >= 65).length})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${filterRole === 'high_pressure' ? 'btn-danger' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem' }}
                onClick={() => setFilterRole('high_pressure')}
              >
                High Pressure
              </button>
              <button
                type="button"
                className={`btn btn-sm ${filterRole === 'high_gpa' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem' }}
                onClick={() => setFilterRole('high_gpa')}
              >
                GPA 9.0+
              </button>
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.78rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-medium)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>STUDENT</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>USN</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>TARGET GPA</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>TASKS</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>AVG MARKS</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>WORKLOAD</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>PRESSURE</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>BURNOUT RISK</th>
                <th style={{ padding: '0.5rem 0.75rem', fontWeight: 600, textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map(({ profile, stats }) => {
                const isRisk = stats.burnoutRiskIndex >= 65;
                const initials = profile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2);

                return (
                  <tr
                    key={profile.id}
                    style={{
                      borderBottom: '1px solid var(--border-light)',
                      transition: 'background-color var(--transition-fast)',
                    }}
                    className="table-row-hover"
                  >
                    <td style={{ padding: '0.65rem 0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: profile.avatarColor,
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            flexShrink: 0,
                          }}
                        >
                          {initials}
                        </div>
                        <span style={{ fontWeight: 650, color: 'var(--text-primary)' }}>{profile.name}</span>
                      </div>
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-secondary)' }} className="num-tabular">
                      {profile.studentId}
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem', fontWeight: 650 }} className="num-tabular">
                      {profile.targetGpa.toFixed(1)}
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem' }} className="num-tabular">
                      <span style={{ color: 'var(--success)', fontWeight: 600 }}>{stats.completedTasks}</span>
                      <span style={{ color: 'var(--text-muted)' }}> / {stats.totalTasks}</span>
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem' }} className="num-tabular">
                      {stats.averageMarks}%
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.12rem 0.4rem',
                          borderRadius: '3px',
                          fontWeight: 650,
                          background:
                            stats.workloadLevel === 'Extreme'
                              ? 'var(--danger-subtle)'
                              : stats.workloadLevel === 'Heavy'
                              ? 'var(--warning-subtle)'
                              : 'var(--bg-subtle)',
                          color:
                            stats.workloadLevel === 'Extreme'
                              ? 'var(--danger)'
                              : stats.workloadLevel === 'Heavy'
                              ? 'var(--warning)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {stats.workloadLevel} ({stats.currentWorkloadScore})
                      </span>
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.12rem 0.4rem',
                          borderRadius: '3px',
                          fontWeight: 650,
                          background:
                            stats.perceivedPressure === 'Critical' || stats.perceivedPressure === 'High'
                              ? 'var(--danger-subtle)'
                              : 'var(--bg-subtle)',
                          color:
                            stats.perceivedPressure === 'Critical' || stats.perceivedPressure === 'High'
                              ? 'var(--danger)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {stats.perceivedPressure}
                      </span>
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span
                          style={{
                            fontWeight: 750,
                            color: isRisk ? 'var(--danger)' : stats.burnoutRiskIndex >= 45 ? 'var(--warning)' : 'var(--success)',
                          }}
                          className="num-tabular"
                        >
                          {stats.burnoutRiskIndex}%
                        </span>
                        {isRisk && <AlertCircle size={12} color="var(--danger)" />}
                      </div>
                    </td>

                    <td style={{ padding: '0.65rem 0.75rem', textAlign: 'right' }}>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => onImpersonateStudent(profile)}
                        title={`View ${profile.name}'s Dashboard and Study Plan`}
                      >
                        <UserCheck size={12} />
                        <span>Impersonate</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
