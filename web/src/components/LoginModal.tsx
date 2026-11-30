import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  GraduationCap,
  Lock,
  Mail,
  Search,
  Shield,
  Sparkles,
  User,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserProfile } from '../types';
import { AuthService, DEFAULT_ADMIN_PROFILE, DEFAULT_STUDENT_PROFILE } from '../services/authService';
import { CohortService, SEEDED_STUDENT_PROFILES } from '../services/cohortService';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  currentUser?: UserProfile | null;
}

export function LoginModal({ isOpen, onClose, onLoginSuccess, currentUser }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<'personas' | 'auth'>('personas');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState<'all' | 'at_risk' | 'high_gpa' | 'critical'>('all');

  // Supabase auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState(5);
  const [targetGpa, setTargetGpa] = useState(8.5);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  // Pre-calculate statistics for the 20 seeded students
  const studentDataList = CohortService.getCohortData();

  const filteredStudents = studentDataList.filter((item) => {
    const p = item.profile;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filterTag === 'at_risk') return item.stats.burnoutRiskIndex >= 65;
    if (filterTag === 'high_gpa') return p.targetGpa >= 9.0;
    if (filterTag === 'critical') return item.stats.perceivedPressure === 'Critical' || item.stats.perceivedPressure === 'High';
    return true;
  });

  const handleSelectUser = (profile: UserProfile) => {
    AuthService.setActiveUser(profile);
    toast.success(`Logged in as ${profile.name} (${profile.role === 'admin' ? 'Faculty Admin' : profile.studentId})`);
    onLoginSuccess(profile);
    onClose();
  };

  const handleDirectAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter an email address');
      return;
    }

    setIsLoading(true);
    try {
      if (authMode === 'signin') {
        const { user, isOnline } = await AuthService.signIn(email, password || undefined);
        toast.success(`Welcome back, ${user.name}! ${isOnline ? '(Supabase Synced)' : '(Local Session)'}`);
        onLoginSuccess(user);
        onClose();
      } else {
        const { user, isOnline } = await AuthService.signUp(email, password || undefined, {
          name,
          studentId,
          department,
          semester,
          targetGpa,
        });
        toast.success(`Account created for ${user.name}! ${isOnline ? '(Supabase Synced)' : '(Local Session)'}`);
        onLoginSuccess(user);
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        style={{ maxWidth: '780px', width: '94%', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ paddingBottom: '0.85rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'var(--primary-subtle)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Users size={16} strokeWidth={2.5} />
              </div>
              <h2 className="modal-title" style={{ fontSize: '1.15rem' }}>
                AcademicPulse Identity & Access
              </h2>
            </div>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Select a persona from the 20-student cohort, sign in as Faculty Admin, or authenticate with Supabase.
            </p>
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

        {/* Tab switchers */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            background: 'var(--bg-subtle)',
            padding: '0.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            marginBottom: '1rem',
          }}
        >
          <button
            type="button"
            className="btn btn-sm"
            style={{
              flex: 1,
              background: activeTab === 'personas' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'personas' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: activeTab === 'personas' ? '1px solid var(--border-medium)' : '1px solid transparent',
              boxShadow: activeTab === 'personas' ? 'var(--shadow-xs)' : 'none',
              fontWeight: activeTab === 'personas' ? 700 : 500,
            }}
            onClick={() => setActiveTab('personas')}
          >
            <Sparkles size={13} />
            <span>20 Seeded Personas & Admin</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              flex: 1,
              background: activeTab === 'auth' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'auth' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: activeTab === 'auth' ? '1px solid var(--border-medium)' : '1px solid transparent',
              boxShadow: activeTab === 'auth' ? 'var(--shadow-xs)' : 'none',
              fontWeight: activeTab === 'auth' ? 700 : 500,
            }}
            onClick={() => setActiveTab('auth')}
          >
            <Lock size={13} />
            <span>Custom Login / Supabase</span>
          </button>
        </div>

        {/* TAB 1: SEEDED PERSONAS */}
        {activeTab === 'personas' && (
          <div>
            {/* Top Priority Quick Picks */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {/* Faculty Admin Card */}
              <div
                onClick={() => handleSelectUser(DEFAULT_ADMIN_PROFILE)}
                style={{
                  border: currentUser?.id === DEFAULT_ADMIN_PROFILE.id ? '2px solid var(--success)' : '1px solid var(--border-medium)',
                  background: currentUser?.id === DEFAULT_ADMIN_PROFILE.id ? 'var(--success-subtle)' : 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#059669',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                    }}
                  >
                    <Shield size={18} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ fontWeight: 750, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                        {DEFAULT_ADMIN_PROFILE.name}
                      </span>
                      <span
                        style={{
                          background: 'var(--success-subtle)',
                          color: 'var(--success)',
                          fontSize: '0.62rem',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          fontWeight: 700,
                          border: '1px solid var(--success-border)',
                        }}
                      >
                        FACULTY ADMIN
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Dean of Academic Affairs · Cohort Analytics Access
                    </div>
                  </div>
                </div>
                <button className="btn btn-sm btn-secondary" style={{ pointerEvents: 'none' }}>
                  {currentUser?.id === DEFAULT_ADMIN_PROFILE.id ? <Check size={13} color="var(--success)" /> : 'Sign In'}
                </button>
              </div>

              {/* Primary Student Card */}
              <div
                onClick={() => handleSelectUser(DEFAULT_STUDENT_PROFILE)}
                style={{
                  border: currentUser?.id === DEFAULT_STUDENT_PROFILE.id ? '2px solid var(--primary)' : '1px solid var(--border-medium)',
                  background: currentUser?.id === DEFAULT_STUDENT_PROFILE.id ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#3b49df',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                    }}
                  >
                    DD
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ fontWeight: 750, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                        {DEFAULT_STUDENT_PROFILE.name}
                      </span>
                      <span
                        style={{
                          background: 'var(--primary-subtle)',
                          color: 'var(--primary)',
                          fontSize: '0.62rem',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          fontWeight: 700,
                          border: '1px solid var(--primary-border)',
                        }}
                      >
                        STUDENT
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      1BM22CS024 · Target GPA: 9.4 · Adaptive Engine Primary
                    </div>
                  </div>
                </div>
                <button className="btn btn-sm btn-secondary" style={{ pointerEvents: 'none' }}>
                  {currentUser?.id === DEFAULT_STUDENT_PROFILE.id ? <Check size={13} color="var(--primary)" /> : 'Sign In'}
                </button>
              </div>
            </div>

            {/* Filter and Search Bar for 20 Students */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <div style={{ position: 'relative', flex: '1 1 200px' }}>
                <Search
                  size={14}
                  style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                />
                <input
                  type="text"
                  placeholder="Search student by name, USN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.38rem 0.75rem 0.38rem 2rem',
                    fontSize: '0.78rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-medium)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${filterTag === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                  onClick={() => setFilterTag('all')}
                >
                  All ({studentDataList.length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${filterTag === 'at_risk' ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                  onClick={() => setFilterTag('at_risk')}
                >
                  At Risk (65%+)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${filterTag === 'high_gpa' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                  onClick={() => setFilterTag('high_gpa')}
                >
                  GPA 9.0+
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${filterTag === 'critical' ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                  onClick={() => setFilterTag('critical')}
                >
                  High Pressure
                </button>
              </div>
            </div>

            {/* Scrollable Student Cohort Grid */}
            <div
              style={{
                maxHeight: '360px',
                overflowY: 'auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '0.65rem',
                paddingRight: '0.25rem',
              }}
            >
              {filteredStudents.map(({ profile, stats }) => {
                const isSelected = currentUser?.id === profile.id;
                const initials = profile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2);

                const isBurnoutRisk = stats.burnoutRiskIndex >= 65;

                return (
                  <div
                    key={profile.id}
                    onClick={() => handleSelectUser(profile)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isSelected ? 'var(--primary-subtle)' : 'var(--bg-surface)',
                      border: isSelected
                        ? '1.5px solid var(--primary)'
                        : isBurnoutRisk
                        ? '1px solid var(--danger-border)'
                        : '1px solid var(--border-light)',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: profile.avatarColor,
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          flexShrink: 0,
                        }}
                      >
                        {initials}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {profile.name}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {profile.studentId} · Sem {profile.semester}
                        </div>
                      </div>
                      {isSelected && <Check size={14} color="var(--primary)" />}
                    </div>

                    {/* Metadata & Status tags */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.68rem',
                        borderTop: '1px solid var(--border-subtle)',
                        paddingTop: '0.4rem',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <span
                          style={{
                            padding: '0.1rem 0.35rem',
                            borderRadius: '3px',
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
                                : 'var(--text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          {stats.workloadLevel}
                        </span>
                        <span
                          style={{
                            padding: '0.1rem 0.35rem',
                            borderRadius: '3px',
                            background:
                              stats.perceivedPressure === 'Critical' || stats.perceivedPressure === 'High'
                                ? 'var(--danger-subtle)'
                                : 'var(--bg-subtle)',
                            color:
                              stats.perceivedPressure === 'Critical' || stats.perceivedPressure === 'High'
                                ? 'var(--danger)'
                                : 'var(--text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          {stats.perceivedPressure}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        GPA {profile.targetGpa.toFixed(1)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: DIRECT SUPABASE / CUSTOM AUTH */}
        {activeTab === 'auth' && (
          <form onSubmit={handleDirectAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-light)',
                fontSize: '0.78rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wifi size={14} color="var(--success)" />
                <span style={{ color: 'var(--text-secondary)' }}>
                  Supabase Project: <strong style={{ color: 'var(--text-primary)' }}>swxltavrqpeisbebsyon</strong>
                </span>
              </div>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  color: 'var(--success)',
                  background: 'var(--success-subtle)',
                  padding: '0.1rem 0.4rem',
                  borderRadius: '3px',
                }}
              >
                Offline-First Enabled
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${authMode === 'signin' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setAuthMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn btn-sm ${authMode === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setAuthMode('signup')}
              >
                Create Student Profile
              </button>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  <Mail size={12} style={{ marginRight: '0.25rem' }} />
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="student.cs24@bmsce.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Lock size={12} style={{ marginRight: '0.25rem' }} />
                  Password (Optional for local test)
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {authMode === 'signup' && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">
                      <User size={12} style={{ marginRight: '0.25rem' }} />
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Divyansh Duggad"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <GraduationCap size={12} style={{ marginRight: '0.25rem' }} />
                      Student USN / Faculty ID
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="1BM22CS024"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <input
                      type="text"
                      className="form-control"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      className="form-control"
                      value={semester}
                      onChange={(e) => setSemester(Number(e.target.value))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Target GPA (0-10)</label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={10}
                      className="form-control"
                      value={targetGpa}
                      onChange={(e) => setTargetGpa(Number(e.target.value))}
                    />
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? (
                  'Connecting...'
                ) : authMode === 'signin' ? (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={14} />
                  </>
                ) : (
                  <>
                    <span>Create Profile & Sign In</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
