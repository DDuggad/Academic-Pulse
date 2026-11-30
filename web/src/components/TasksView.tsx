import { useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Clock,
  Edit2,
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

  const activeCount = tasks.filter((t) => t.status !== 'completed').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const filteredTasks = tasks.filter((t) => {
    if (statusTab === 'active' && t.status === 'completed') return false;
    if (statusTab === 'completed' && t.status !== 'completed') return false;
    if (selectedSubjectId !== 'all' && t.subjectId !== selectedSubjectId) return false;
    if (selectedType !== 'all' && t.type !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (subjectMap.get(t.subjectId)?.name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getDifficultyBadge = (diff: TaskDifficulty) => {
    const map = {
      low: <span className="badge badge-success">Low</span>,
      medium: <span className="badge badge-neutral">Medium</span>,
      high: <span className="badge badge-warning">High</span>,
      very_high: <span className="badge badge-danger">Very High</span>,
    };
    return map[diff];
  };

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Academic Tasks
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Assignments, CIEs, exams, quizzes, projects, and lab evaluations.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onOpenCreateTask}>
          <Plus size={14} strokeWidth={2.5} /> Add Activity
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="surface-panel" style={{ padding: '0.75rem 1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
            <div className="segmented-control">
              <button className={`segmented-item ${statusTab === 'active' ? 'active' : ''}`} onClick={() => setStatusTab('active')}>
                Active ({activeCount})
              </button>
              <button className={`segmented-item ${statusTab === 'completed' ? 'active' : ''}`} onClick={() => setStatusTab('completed')}>
                Completed ({completedCount})
              </button>
              <button className={`segmented-item ${statusTab === 'all' ? 'active' : ''}`} onClick={() => setStatusTab('all')}>
                All ({tasks.length})
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', maxWidth: '260px' }}>
              <Search size={13} color="var(--text-dim)" style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '30px', fontSize: '0.8rem', height: '32px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Filter:</span>
            <select className="form-select" style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.78rem' }} value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)}>
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
              ))}
            </select>

            <select className="form-select" style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.78rem' }} value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="cie">CIE / Internal</option>
              <option value="exam">Semester Exam</option>
              <option value="assignment">Assignment</option>
              <option value="project">Project</option>
              <option value="quiz">Quiz</option>
              <option value="aat">AAT</option>
              <option value="lab">Lab / Practical</option>
              <option value="presentation">Presentation</option>
            </select>

            {(selectedSubjectId !== 'all' || selectedType !== 'all' || searchQuery) && (
              <button className="btn btn-secondary btn-sm" style={{ fontSize: '0.7rem' }}
                onClick={() => { setSelectedSubjectId('all'); setSelectedType('all'); setSearchQuery(''); }}>
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {filteredTasks.length === 0 ? (
          <div className="surface-panel" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-dim)' }}>
            <CheckSquare size={32} style={{ margin: '0 auto 0.6rem', opacity: 0.2 }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
              {tasks.length === 0 ? 'No tasks yet in your workspace' : 'No tasks match your criteria'}
            </p>
            <p style={{ fontSize: '0.78rem', marginBottom: '1rem' }}>
              {tasks.length === 0
                ? 'Get started by creating your first academic task, assignment, exam, or project.'
                : 'Adjust your filters or add a new academic activity.'}
            </p>
            <button className="btn btn-primary btn-sm" onClick={onOpenCreateTask}>
              <Plus size={13} /> {tasks.length === 0 ? 'Create First Activity' : 'Add Activity'}
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const subject = subjectMap.get(task.subjectId);
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                className="surface-panel"
                style={{
                  padding: '0.95rem 1rem',
                  background: isCompleted ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                  opacity: isCompleted ? 0.72 : 1,
                }}
              >
                {/* Task Header Row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.65rem', marginBottom: '0.45rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', flex: 1, minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => onToggleTaskStatus(task.id)}
                      style={{ marginTop: '3px', width: '15px', height: '15px', cursor: 'pointer', accentColor: 'var(--primary)', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                        <span className="badge badge-neutral" style={{ textTransform: 'uppercase', fontSize: '0.62rem' }}>
                          {task.type}
                        </span>
                        <span
                          style={{
                            fontSize: '0.92rem',
                            fontWeight: 700,
                            textDecoration: isCompleted ? 'line-through' : 'none',
                            color: 'var(--text-primary)',
                            lineHeight: 1.3,
                            wordBreak: 'break-word',
                          }}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: subject?.color || 'var(--text-muted)',
                        }}
                      >
                        {subject?.code} — {subject?.name}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => onEditTask(task)}>
                      <Edit2 size={12} />
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDeleteTask(task.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {task.description && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', lineHeight: 1.45, paddingLeft: '1.35rem' }}>
                    {task.description}
                  </p>
                )}

                {/* Subtasks */}
                {task.subtasks.length > 0 && (
                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.6rem 0.75rem',
                      marginBottom: '0.55rem',
                      marginLeft: '1.35rem',
                    }}
                  >
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Work Breakdown — {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} done
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', marginTop: '0.4rem' }}>
                      {task.subtasks.map((st) => (
                        <label key={st.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => onToggleSubtask(task.id, st.id)}
                            style={{ accentColor: 'var(--primary)', cursor: 'pointer', width: '13px', height: '13px' }}
                          />
                          <span style={{ textDecoration: st.completed ? 'line-through' : 'none', color: st.completed ? 'var(--text-dim)' : 'var(--text-primary)' }}>
                            {st.title}
                          </span>
                          <span className="num-tabular" style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginLeft: 'auto' }}>
                            {st.estimatedEffortMinutes}m
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Meta */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    fontSize: '0.73rem',
                    color: 'var(--text-muted)',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-light)',
                    marginTop: '0.25rem',
                    paddingLeft: '1.35rem',
                  }}
                >
                  <span className="num-tabular">Due: <strong>{task.dueDate}</strong>{task.dueTime ? ` at ${task.dueTime}` : ''}</span>
                  <span>{task.weightage}% weight</span>
                  <span>{(task.estimatedEffortMinutes / 60).toFixed(1)}h est</span>
                  {!isCompleted && task.remainingEffortMinutes !== undefined && (
                    <span>{(task.remainingEffortMinutes / 60).toFixed(1)}h left</span>
                  )}
                  {getDifficultyBadge(task.difficulty)}
                  {isCompleted && task.marksObtained !== undefined && task.maxMarks !== undefined && (
                    <span className="badge badge-success">
                      {task.marksObtained}/{task.maxMarks} marks ({Math.round((task.marksObtained / task.maxMarks) * 100)}%)
                    </span>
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
