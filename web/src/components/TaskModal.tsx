import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AcademicTask, SubTask, Subject, TaskDifficulty, TaskType } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: AcademicTask) => void;
  subjects: Subject[];
  initialTask?: AcademicTask | null;
}

export function TaskModal({ isOpen, onClose, onSave, subjects, initialTask }: TaskModalProps) {
  const [subjectId, setSubjectId] = useState(initialTask?.subjectId || (subjects[0]?.id ?? ''));
  const [type, setType] = useState<TaskType>(initialTask?.type || 'assignment');
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState(initialTask?.dueTime || '23:59');
  const [weightage, setWeightage] = useState<number>(initialTask?.weightage ?? 15);
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(initialTask?.difficulty || 'medium');
  const [estimatedEffortHours, setEstimatedEffortHours] = useState<number>(
    initialTask ? Number((initialTask.estimatedEffortMinutes / 60).toFixed(1)) : 2.0
  );
  const [subtasks, setSubtasks] = useState<SubTask[]>(initialTask?.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskHours, setNewSubtaskHours] = useState<number>(0.5);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const item: SubTask = {
      id: `st-${Date.now()}`,
      parentTaskId: initialTask?.id || 'temp',
      title: newSubtaskTitle.trim(),
      completed: false,
      estimatedEffortMinutes: Math.round(newSubtaskHours * 60),
    };
    setSubtasks([...subtasks, item]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    const effortMinutes = Math.round(estimatedEffortHours * 60);

    const taskToSave: AcademicTask = {
      id: initialTask?.id || `task-${Date.now()}`,
      subjectId,
      type,
      title: title.trim(),
      description: description.trim(),
      dueDate,
      dueTime,
      weightage: Number(weightage),
      difficulty,
      estimatedEffortMinutes: effortMinutes,
      remainingEffortMinutes: initialTask ? initialTask.remainingEffortMinutes : effortMinutes,
      progress: initialTask ? initialTask.progress : 0,
      status: initialTask ? initialTask.status : 'pending',
      subtasks,
      actualEffortMinutes: initialTask?.actualEffortMinutes,
      marksObtained: initialTask?.marksObtained,
      maxMarks: initialTask?.maxMarks,
    };

    onSave(taskToSave);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">
            {initialTask ? 'Edit Academic Activity' : 'Add Academic Activity'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Subject</label>
              <select
                className="form-select"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Activity Type</label>
              <select
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as TaskType)}
              >
                <option value="assignment">Assignment</option>
                <option value="cie">CIE (Internal Assessment)</option>
                <option value="exam">Semester Examination</option>
                <option value="quiz">Quiz</option>
                <option value="project">Project Work</option>
                <option value="presentation">Presentation / Seminar</option>
                <option value="aat">AAT (Alternate Assessment Tool)</option>
                <option value="lab">Lab / Practical Evaluation</option>
                <option value="other">Other Academic Work</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., CIE 2: Synchronization & Deadlocks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description / Scope</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g., Covers Semaphores, Monitors, and Bankers algorithm numericals"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Due Date (Deadline)</label>
              <input
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Due Time</label>
              <input
                type="time"
                className="form-input"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Estimated Effort (Hours)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="50"
                className="form-input"
                value={estimatedEffortHours}
                onChange={(e) => setEstimatedEffortHours(Number(e.target.value))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Academic Weightage (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                className="form-input"
                value={weightage}
                onChange={(e) => setWeightage(Number(e.target.value))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Difficulty Level</label>
              <select
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as TaskDifficulty)}
              >
                <option value="low">Low (1.0x)</option>
                <option value="medium">Medium (1.25x)</option>
                <option value="high">High (1.5x)</option>
                <option value="very_high">Very High (1.8x)</option>
              </select>
            </div>
          </div>

          {/* Subtasks breakdown */}
          <div style={{ marginTop: '0.75rem', marginBottom: '1.25rem' }}>
            <label className="form-label">Work Breakdown & Subtasks</label>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Subtask: e.g., Solve 4 Bankers numericals"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                type="number"
                step="0.25"
                min="0.25"
                className="form-input"
                style={{ width: '85px' }}
                placeholder="Hours"
                value={newSubtaskHours}
                onChange={(e) => setNewSubtaskHours(Number(e.target.value))}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddSubtask}
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {subtasks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'var(--bg-subtle)',
                      padding: '0.4rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <span>{st.title} (~{st.estimatedEffortMinutes} mins)</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
