import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Edit2,
  Filter,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AcademicTask, Subject, TaskDifficulty, TaskType } from '../types';

interface TasksViewProps {
  tasks: AcademicTask[];
  subjects: Subject[];
  onOpenCreateTask: () => void;
  onEditTask: (task: AcademicTask) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export function TasksView({
  tasks,
  subjects,
  onOpenCreateTask,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
  onToggleSubtask,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [statusTab, setStatusTab] = useState<'active' | 'completed' | 'all'>('active');

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  // Counts
  const activeCount = tasks.filter((t) => t.status !== 'completed').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (statusTab === 'active' && t.status === 'completed') return false;
    if (statusTab === 'completed' && t.status !== 'completed') return false;
    if (selectedSubjectId !== 'all' && t.subjectId !== selectedSubjectId) return false;
    if (selectedType !== 'all' && t.type !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = (t.description || '').toLowerCase().includes(q);
      const matchSub = (subjectMap.get(t.subjectId)?.name || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchSub) return false;
    }
    return true;
  });

  const getDifficultyBadge = (diff: TaskDifficulty) => {
    switch (diff) {
      case 'low':
        return <span className="badge badge-success">Low</span>;
      case 'medium':
        return <span className="badge badge-neutral">Medium</span>;
      case 'high':
        return <span className="badge badge-warning">High</span>;
      case 'very_high':
        return <span className="badge badge-danger">Very High</span>;
    }
  };

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header & Search Bar */}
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
            Academic Tasks & Activities
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Track assignments, CIEs, exams, quizzes, and project milestones.
          </p>
        </div>

        <button className="btn btn-primary" onClick={onOpenCreateTask}>
          <Plus size={15} strokeWidth={2.5} />
          <span>Add Activity</span>
        </button>
      </div>

      {/* Filter and Status Toolbar */}
      <div className="card" style={{ padding: '0.85rem 1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Top row: Status Segmented Control & Search Input */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="segmented-control">
              <button
                className={`segmented-item ${statusTab === 'active' ? 'active' : ''}`}
                onClick={() => setStatusTab('active')}
              >
                Active ({activeCount})
              </button>
              <button
                className={`segmented-item ${statusTab === 'completed' ? 'active' : ''}`}
                onClick={() => setStatusTab('completed')}
              >
                Completed ({completedCount})
              </button>
              <button
                className={`segmented-item ${statusTab === 'all' ? 'active' : ''}`}
                onClick={() => setStatusTab('all')}
              >
                All ({tasks.length})
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', width: '100%', maxWidth: '280px' }}>
              <Search
                size={14}
                color="var(--text-dim)"
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Search tasks, subjects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '32px', fontSize: '0.82rem', height: '34px' }}
              />
            </div>
          </div>

          {/* Bottom row: Subject & Type Dropdowns */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>Filter:</span>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="cie">CIE / Internal Test</option>
              <option value="exam">Semester Exam</option>
              <option value="assignment">Assignment</option>
              <option value="project">Project Work</option>
              <option value="quiz">Quiz</option>
              <option value="aat">AAT</option>
              <option value="lab">Lab / Practical</option>
              <option value="presentation">Presentation</option>
            </select>

            {(selectedSubjectId !== 'all' || selectedType !== 'all' || searchQuery) && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedSubjectId('all');
                  setSelectedType('all');
                  setSearchQuery('');
                }}
                style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filteredTasks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
            <CheckSquare size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
            <h4 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              No tasks match your criteria
            </h4>
            <p style={{ fontSize: '0.78rem', marginBottom: '1rem' }}>
              Try adjusting your filter or add a new academic activity.
            </p>
            <button className="btn btn-primary btn-sm" onClick={onOpenCreateTask}>
              <Plus size={14} /> Add Activity
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const subject = subjectMap.get(task.subjectId);
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                className="card card-interactive"
                style={{
                  borderLeft: `4px solid ${subject?.color || 'var(--primary)'}`,
                  background: isCompleted ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                  opacity: isCompleted ? 0.7 : 1,
                  padding: '1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.65rem' }}>
                  {/* Task Header & Checkbox */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', flex: 1, minWidth: '240px' }}>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => onToggleTaskStatus(task.id)}
                      style={{
                        marginTop: '3px',
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer',
                        accentColor: 'var(--primary)',
                      }}
                      title="Mark task completed"
                    />

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                        <span className="badge badge-primary" style={{ textTransform: 'uppercase', fontSize: '0.66rem' }}>
                          {task.type}
                        </span>
                        <h3
                          style={{
                            fontSize: '0.98rem',
                            fontWeight: 700,
                            textDecoration: isCompleted ? 'line-through' : 'none',
                            color: 'var(--text-primary)',
                            lineHeight: 1.25,
                          }}
                        >
                          {task.title}
                        </h3>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            color: subject?.color || 'var(--text-muted)',
                            background: 'var(--bg-subtle)',
                            padding: '0.12rem 0.45rem',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          {subject?.code} - {subject?.name}
                        </span>
                      </div>

                      {task.description && (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', lineHeight: 1.4 }}>
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEditTask(task)}
                      title="Edit task"
                    >
                      <Edit2 size={13} />
                      <span className="btn-label">Edit</span>
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteTask(task.id)}
                      title="Delete task"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Subtasks Work Breakdown */}
                {task.subtasks.length > 0 && (
                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.65rem 0.8rem',
                      marginTop: '0.65rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Work Breakdown ({task.subtasks.filter((s) => s.completed).length} of {task.subtasks.length} done)
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      {task.subtasks.map((st) => (
                        <label
                          key={st.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => onToggleSubtask(task.id, st.id)}
                            style={{ accentColor: 'var(--primary)', cursor: 'pointer', width: '14px', height: '14px' }}
                          />
                          <span style={{ textDecoration: st.completed ? 'line-through' : 'none', color: st.completed ? 'var(--text-dim)' : 'var(--text-primary)' }}>
                            {st.title} (~{st.estimatedEffortMinutes} mins)
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Task Meta Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-light)',
                    marginTop: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                      <Calendar size={13} color="var(--primary)" /> Due: {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ''}
                    </span>
                    <span>Weightage: <strong>{task.weightage}%</strong></span>
                    <span>Effort: <strong>{(task.estimatedEffortMinutes / 60).toFixed(1)}h</strong></span>
                    {task.remainingEffortMinutes !== undefined && !isCompleted && (
                      <span>Remaining: <strong>{(task.remainingEffortMinutes / 60).toFixed(1)}h</strong></span>
                    )}
                    {getDifficultyBadge(task.difficulty)}
                  </div>

                  {isCompleted && task.marksObtained !== undefined && task.maxMarks !== undefined && (
                    <div className="badge badge-success" style={{ fontSize: '0.72rem' }}>
                      Marks: {task.marksObtained} / {task.maxMarks} ({Math.round((task.marksObtained / task.maxMarks) * 100)}%)
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
