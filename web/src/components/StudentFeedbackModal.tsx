import { useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare, Sparkles, X } from 'lucide-react';
import { analyzeStudentSentiment } from '../services/workloadAnalyticsEngine';
import { MoodCheckIn, MoodState, SentimentType } from '../types';

interface StudentFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (mood: MoodCheckIn) => void;
}

export function StudentFeedbackModal({ isOpen, onClose, onSubmit }: StudentFeedbackModalProps) {
  const [commentText, setCommentText] = useState('');
  const [stressRating, setStressRating] = useState<number>(3);
  const [perceivedWorkload, setPerceivedWorkload] = useState<'low' | 'moderate' | 'high' | 'very_high'>('high');

  if (!isOpen) return null;

  // Real-time sentiment evaluation as user types
  const analysis = analyzeStudentSentiment(commentText, stressRating);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let moodState: MoodState = 'neutral';
    if (analysis.perceivedPressureLevel === 'Critical') moodState = 'overwhelmed';
    else if (analysis.perceivedPressureLevel === 'High') moodState = 'stressed';
    else if (analysis.perceivedPressureLevel === 'Moderate') moodState = 'neutral';
    else if (analysis.sentiment === 'positive') moodState = 'energized';
    else moodState = 'comfortable';

    const newMood: MoodCheckIn = {
      id: `mood-${Date.now()}`,
      timestamp: new Date().toISOString(),
      moodState,
      sentiment: analysis.sentiment,
      perceivedWorkload,
      optionalText: commentText.trim(),
    };

    onSubmit(newMood);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} color="var(--primary)" />
            <h3 className="modal-title">Record Student Workload Feedback</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Free-text comments about your academic workload
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g., 'This week is overwhelming with 2 CIE exams and a project deadline...'"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
              Processed 100% locally on your device using offline sentiment lexicon.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">
              Stress / Workload Rating: <strong>{stressRating} / 5</strong>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={stressRating}
              onChange={(e) => setStressRating(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              <span>1 - Calm & Controlled</span>
              <span>3 - Moderate Pressure</span>
              <span>5 - Overwhelmed</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Perceived Workload Level</label>
            <select
              className="form-select"
              value={perceivedWorkload}
              onChange={(e) => setPerceivedWorkload(e.target.value as any)}
            >
              <option value="low">Low Workload</option>
              <option value="moderate">Moderate Workload</option>
              <option value="high">High Workload</option>
              <option value="very_high">Very High / Peak Workload</option>
            </select>
          </div>

          {/* Real-time sentiment evaluation preview card */}
          <div
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={14} color="var(--primary)" />
                Real-Time Sentiment & Pressure Preview
              </span>
              <span
                className={`badge ${
                  analysis.sentiment === 'positive'
                    ? 'badge-success'
                    : analysis.sentiment === 'negative'
                      ? 'badge-danger'
                      : 'badge-neutral'
                }`}
              >
                {analysis.sentiment.toUpperCase()} (Score: {analysis.score > 0 ? `+${analysis.score}` : analysis.score})
              </span>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              Perceived Pressure Level:{' '}
              <strong
                style={{
                  color:
                    analysis.perceivedPressureLevel === 'Critical'
                      ? 'var(--danger)'
                      : analysis.perceivedPressureLevel === 'High'
                        ? 'var(--warning)'
                        : 'var(--success)',
                }}
              >
                {analysis.perceivedPressureLevel} Pressure
              </strong>
            </div>

            {analysis.highlightedKeywords.length > 0 && (
              <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Keywords:</span>
                {analysis.highlightedKeywords.map((kw) => (
                  <span
                    key={kw}
                    style={{
                      fontSize: '0.7rem',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-light)',
                      padding: '0.1rem 0.35rem',
                      borderRadius: '3px',
                    }}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Feedback & Update Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
