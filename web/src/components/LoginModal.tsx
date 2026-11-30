import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserProfile } from '../types';
import { AuthService } from '../services/authService';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  currentUser?: UserProfile | null;
}

export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In / Register Form State (clean, empty defaults)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState(5);
  const [targetGpa, setTargetGpa] = useState(8.5);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your university email');
      return;
    }
    if (!password) {
      toast.error('Please enter your password');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      if (authMode === 'signin') {
        const { user, isOnline } = await AuthService.signIn(email, password);
        toast.success(`Welcome, ${user.name}! ${isOnline ? '(Cloud Synced)' : '(Local Session Active)'}`);
        onLoginSuccess(user);
        onClose();
      } else {
        if (!name.trim()) {
          toast.error('Please enter your full name');
          setIsLoading(false);
          return;
        }
        const { user, isOnline } = await AuthService.signUp(email, password, {
          name: name.trim(),
          studentId: studentId.trim() || undefined,
          department: department.trim() || 'Computer Science & Engineering',
          semester,
          targetGpa,
          role: 'student',
        });
        toast.success(`Account created for ${user.name}! ${isOnline ? '(Cloud Synced)' : '(Local Session Active)'}`);
        onLoginSuccess(user);
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed. Please verify credentials.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      toast.loading('Redirecting to Google Sign-In...', { id: 'google-oauth' });
      await AuthService.signInWithGoogle();
      // Browser will navigate to accounts.google.com for authentication
    } catch (err: unknown) {
      toast.dismiss('google-oauth');
      const msg = err instanceof Error ? err.message : 'Google sign-in could not be completed.';
      toast.error(msg, { duration: 6000 });
      setIsLoading(false);
    }
  };

  const handleDemoStudent = () => {
    const demo = AuthService.loginAsDemoStudent();
    toast.success(`Logged in as Demo Student: ${demo.name}`);
    onLoginSuccess(demo);
    onClose();
  };

  const handleAdminAccess = () => {
    const admin = AuthService.loginAsAdmin();
    toast.success(`Accessed as ${admin.name} (Cohort Analytics Console)`);
    onLoginSuccess(admin);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        style={{ maxWidth: '520px', width: '92%', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ paddingBottom: '0.85rem' }}>
          <div>
            <h2 className="modal-title" style={{ fontSize: '1.15rem' }}>
              {authMode === 'signin' ? 'Sign In to AcademicPulse' : 'Create Student Account'}
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {authMode === 'signin'
                ? 'Sign in with your university credentials or Google account.'
                : 'Create your private, isolated academic planning workspace.'}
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

        {/* Auth Mode Toggle */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            background: 'var(--bg-subtle)',
            padding: '0.2rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            className="btn btn-sm"
            style={{
              flex: 1,
              background: authMode === 'signin' ? 'var(--bg-surface)' : 'transparent',
              color: authMode === 'signin' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: authMode === 'signin' ? '1px solid var(--border-medium)' : '1px solid transparent',
              boxShadow: authMode === 'signin' ? 'var(--shadow-xs)' : 'none',
              fontWeight: authMode === 'signin' ? 700 : 500,
            }}
            onClick={() => setAuthMode('signin')}
          >
            <span>Sign In</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              flex: 1,
              background: authMode === 'signup' ? 'var(--bg-surface)' : 'transparent',
              color: authMode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: authMode === 'signup' ? '1px solid var(--border-medium)' : '1px solid transparent',
              boxShadow: authMode === 'signup' ? 'var(--shadow-xs)' : 'none',
              fontWeight: authMode === 'signup' ? 700 : 500,
            }}
            onClick={() => setAuthMode('signup')}
          >
            <span>Create Account</span>
          </button>
        </div>

        {/* Google SSO Button */}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
            padding: '0.55rem 1rem',
            fontWeight: 650,
            fontSize: '0.82rem',
            marginBottom: '1rem',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: '0.85rem 0',
            color: 'var(--text-dim)',
            fontSize: '0.72rem',
          }}
        >
          <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
          <span style={{ padding: '0 0.65rem' }}>or with email credentials</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {authMode === 'signup' && (
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <User size={12} />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Jordan Lee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <GraduationCap size={12} />
                  <span>Roll No / USN</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 1BM22CS042"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Mail size={12} />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="student@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Lock size={12} />
                <span>Password (min. 6 characters)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  fontSize: '0.7rem',
                }}
              >
                {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder={authMode === 'signup' ? 'Create a secure password' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          {authMode === 'signup' && (
            <div className="grid-3" style={{ gap: '0.5rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. CSE"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Semester</label>
                <select
                  className="form-select"
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Sem {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Target GPA</label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={10}
                  className="form-input"
                  value={targetGpa}
                  onChange={(e) => setTargetGpa(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '0.4rem', padding: '0.6rem 1rem' }}
          >
            <span>{isLoading ? 'Authenticating...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        {/* Quick Testing Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.25rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-light)',
            fontSize: '0.74rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleDemoStudent}
              title="Launch instant demo student workspace"
            >
              <Sparkles size={12} color="var(--primary)" />
              <span>Demo Student</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleAdminAccess}
              title="Access cross-institution research console"
            >
              <Shield size={12} color="var(--success)" />
              <span>Researcher Console</span>
            </button>
          </div>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginModal;
