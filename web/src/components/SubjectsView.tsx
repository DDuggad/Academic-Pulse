import { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  ListChecks,
} from 'lucide-react';
import { AcademicTask, AssessmentResult, Subject } from '../types';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: AcademicTask[];
  assessments: AssessmentResult[];
  onToggleTopicCompletion: (subjectId: string, unitId: string, topicId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  assessments,
  onToggleTopicCompletion,
}: SubjectsViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects[0]?.id || ''
  );

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  if (!selectedSubject) {
    return (
      <div className="surface-panel" style={{ textAlign: 'center', padding: '2rem' }}>
        No subjects enrolled yet.
      </div>
    );
  }

  // Calculate syllabus stats for selected subject
  let totalTopics = 0;
  let completedTopics = 0;
  selectedSubject.syllabusUnits.forEach((u) => {
    u.topics.forEach((t) => {
      totalTopics++;
      if (t.completed) completedTopics++;
    });
  });
  const syllabusPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  // Assessments for this subject
  const subjectAssessments = assessments.filter((a) => a.subjectId === selectedSubject.id);
  const totalEarned = subjectAssessments.reduce((acc, a) => acc + a.marksObtained, 0);
  const totalMax = subjectAssessments.reduce((acc, a) => acc + a.maxMarks, 0);
  const avgMarksPercent = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : null;

  // Active upcoming tasks for this subject
  const upcomingSubjectTasks = tasks.filter(
    (t) => t.subjectId === selectedSubject.id && t.status !== 'completed'
  );

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header */}
      <div>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
          Subject-Wise Syllabus & Academics
        </h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Unit syllabus breakdown, topic completion tracking, and historical assessment marks.
        </p>
      </div>

      {/* Subject Selector Tabs */}
      <div className="surface-panel" style={{ padding: '0.65rem 0.85rem' }}>
        <div style={{ display: 'flex', gap: '0.45rem', overflowX: 'auto', paddingBottom: '2px' }}>
          {subjects.map((sub) => {
            const isSelected = sub.id === selectedSubject.id;
            return (
              <button
                key={sub.id}
                onClick={() => setSelectedSubjectId(sub.id)}
                className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: sub.color }} />
                {sub.code}: {sub.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject Header & KPIs */}
      <div className="surface-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.78rem' }}>
                {selectedSubject.code}
              </span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {selectedSubject.name}
              </h2>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Credits: {selectedSubject.credits || 4} | Comprehensive Syllabus & Assessment Tracker
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>
                Syllabus Covered
              </span>
              <span className="num-tabular" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
                {syllabusPercent}%
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>
                Average Marks
              </span>
              <span className="num-tabular" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--success)' }}>
                {avgMarksPercent !== null ? `${avgMarksPercent}%` : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', height: '7px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${syllabusPercent}%`,
              height: '100%',
              background: selectedSubject.color,
              borderRadius: 'var(--radius-full)',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      {/* 2-Column Layout: Syllabus Units vs Upcoming & Past Assessments */}
      <div className="grid-2">
        {/* Left Column: Syllabus Units & Topic Checklist */}
        <div className="surface-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Layers size={17} color="var(--primary)" /> Syllabus Coverage ({completedTopics}/{totalTopics} Topics)
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {selectedSubject.syllabusUnits.map((unit) => {
              const unitCompleted = unit.topics.filter((t) => t.completed).length;

              return (
                <div
                  key={unit.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '0.8rem',
                    background: 'var(--bg-surface)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.45rem', flexWrap: 'wrap', gap: '0.35rem' }}>
                    <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                      Unit {unit.unitNumber}: {unit.title}
                    </span>
                    <span className="num-tabular" style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600, flexShrink: 0 }}>
                      {unitCompleted} / {unit.topics.length} done
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {unit.topics.map((topic) => (
                      <label
                        key={topic.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          color: topic.completed ? 'var(--text-dim)' : 'var(--text-primary)',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={topic.completed}
                          onChange={() => onToggleTopicCompletion(selectedSubject.id, unit.id, topic.id)}
                          style={{ accentColor: 'var(--primary)', cursor: 'pointer', width: '14px', height: '14px' }}
                        />
                        <span style={{ textDecoration: topic.completed ? 'line-through' : 'none' }}>
                          {topic.title}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Upcoming Activities & Past Marks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Upcoming Activities for this Subject */}
          <div className="surface-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <Calendar size={17} color="var(--primary)" /> Upcoming Deadlines & Tests ({upcomingSubjectTasks.length})
              </h3>
            </div>

            {upcomingSubjectTasks.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontStyle: 'italic', padding: '0.75rem', textAlign: 'center' }}>
                No active tasks or exams pending for this subject.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {upcomingSubjectTasks.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '0.7rem 0.8rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.15rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-primary" style={{ textTransform: 'uppercase', fontSize: '0.64rem' }}>
                          {t.type}
                        </span>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, wordBreak: 'break-word' }}>{t.title}</span>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Weightage: {t.weightage}% | Effort: {(t.estimatedEffortMinutes / 60).toFixed(1)}h
                      </span>
                    </div>
                    <span className="badge badge-warning" style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                      Due {t.dueDate}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historical Assessment Results */}
          <div className="surface-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <Award size={17} color="var(--success)" /> Past Assessment Marks ({subjectAssessments.length})
              </h3>
            </div>

            {subjectAssessments.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontStyle: 'italic', padding: '0.75rem', textAlign: 'center' }}>
                No recorded assessment results yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {subjectAssessments.map((a) => {
                  const percent = Math.round((a.marksObtained / a.maxMarks) * 100);
                  return (
                    <div
                      key={a.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '0.7rem 0.8rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '0.4rem',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.15rem', flexWrap: 'wrap' }}>
                          <span className="badge badge-neutral" style={{ textTransform: 'uppercase', fontSize: '0.64rem' }}>
                            {a.assessmentType}
                          </span>
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, wordBreak: 'break-word' }}>{a.title}</span>
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                          Completed on {a.date}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span className="num-tabular" style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                          {a.marksObtained} / {a.maxMarks}
                        </span>
                        <span
                          className={`badge ${
                            percent >= 80 ? 'badge-success' : percent >= 60 ? 'badge-primary' : 'badge-warning'
                          }`}
                          style={{ marginLeft: '0.4rem', fontSize: '0.68rem' }}
                        >
                          {percent}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
