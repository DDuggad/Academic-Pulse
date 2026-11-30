import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  LogOut,
  Mail,
  Phone,
  Shield,
  Sparkles,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserProfile, UserStats } from '../types';
import { AuthService } from '../services/authService';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  stats?: UserStats;
  onUpdateUser: (updated: UserProfile) => void;
  onOpenSwitchUser: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  isOpen,
  onClose,
  user,
  stats,
  onUpdateUser,
  onOpenSwitchUser,
  onSignOut,
}: ProfileModalProps) {
  const [name, setName] = useState(user.name);
  const [studentId, setStudentId] = useState(user.studentId);
  const [department, setDepartment] = useState(user.department);
  const [semester, setSemester] = useState(user.semester);
  const [targetGpa, setTargetGpa] = useState(user.targetGpa);
  const [dailyTargetHours, setDailyTargetHours] = useState(user.dailyTargetHours);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...user,
      name,
      studentId,
      department,
      semester,
      targetGpa,
      dailyTargetHours,
      phone,
      bio,
    };
    AuthService.saveProfile(updated);
    onUpdateUser(updated);
    toast.success('Profile preferences updated');
    onClose();
  };

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        style={{ maxWidth: '640px', width: '92%', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: user.avatarColor || 'var(--primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 750,
                fontSize: '1.05rem',
              }}
            >
              {initials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <h2 className="modal-title" style={{ fontSize: '1.1rem' }}>
                  {user.name}
                </h2>
                <span
                  style={{
                    fontSize: '0.65rem',
                    padding: '0.1rem 0.45rem',
                    borderRadius: '4px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    background: user.role === 'admin' ? 'var(--success-subtle)' : 'var(--primary-subtle)',
                    color: user.role === 'admin' ? 'var(--success)' : 'var(--primary)',
                    border: `1px solid ${user.role === 'admin' ? 'var(--success-border)' : 'var(--primary-border)'}`,
                  }}
                >
                  {user.role}
                </span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {user.studentId} · {user.email}
              </div>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close dialog"
            style={{ width: '28px', height: '28px' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Live Academic Pulse Stats Banner (if stats available) */}
        {stats && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: '0.5rem',
              background: 'var(--bg-subtle)',
              padding: '0.75rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                Workload Score
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }} className="num-tabular">
                {stats.currentWorkloadScore}
                <span style={{ fontSize: '0.68rem', fontWeight: 500, color: 'var(--text-muted)', marginLeft: '2px' }}>/100</span>
              </div>
              <div
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 600,
                  color: stats.workloadLevel === 'Extreme' ? 'var(--danger)' : stats.workloadLevel === 'Heavy' ? 'var(--warning)' : 'var(--success)',
                }}
              >
                {stats.workloadLevel}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                On-Time Rate
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }} className="num-tabular">
                {stats.onTimeRate}%
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                {stats.completedTasks} completed
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                Average Marks
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }} className="num-tabular">
                {stats.averageMarks}%
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                Internal CIEs
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                Burnout Risk
              </div>
              <div
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  color: stats.burnoutRiskIndex >= 65 ? 'var(--danger)' : stats.burnoutRiskIndex >= 45 ? 'var(--warning)' : 'var(--success)',
                }}
                className="num-tabular"
              >
                {stats.burnoutRiskIndex}%
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                {stats.perceivedPressure} Pressure
              </div>
            </div>
          </div>
        )}

        {/* Profile Settings Form */}
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Student USN / Faculty Code</label>
              <input
                type="text"
                className="form-control"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Department / Branch</label>
              <input
                type="text"
                className="form-control"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Current Semester</label>
              <input
                type="number"
                min={0}
                max={8}
                className="form-control"
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Target Academic GPA (0.0 - 10.0)</label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={10}
                className="form-control"
                value={targetGpa}
                onChange={(e) => setTargetGpa(Number(e.target.value))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Daily Available Study Target (Hours)</label>
              <input
                type="number"
                step="0.5"
                min={1}
                max={12}
                className="form-control"
                value={dailyTargetHours}
                onChange={(e) => setDailyTargetHours(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Academic Bio / Focus Area</label>
            <textarea
              className="form-control"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Systems & Algorithms focus, preparing for upcoming CIEs..."
            />
          </div>

          {/* Footer Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--border-light)',
              paddingTop: '0.85rem',
              marginTop: '0.5rem',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  onClose();
                  onOpenSwitchUser();
                }}
              >
                <Users size={13} />
                <span>Switch Persona</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
