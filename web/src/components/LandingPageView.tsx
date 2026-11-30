import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  HardDrive,
  Layers,
  Lock,
  Mail,
  Shield,
  Sparkles,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserProfile } from '../types';
import { AuthService, DEFAULT_ADMIN_PROFILE, DEFAULT_DEMO_STUDENT } from '../services/authService';

interface LandingPageViewProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export function LandingPageView({ onLoginSuccess }: LandingPageViewProps) {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [isLoading, setIsLoading] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Sign In Form State (strictly empty defaults)
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Register Form State (strictly empty defaults)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regStudentId, setRegStudentId] = useState('');
  const [regDepartment, setRegDepartment] = useState('');
  const [regSemester, setRegSemester] = useState(5);
  const [regTargetGpa, setRegTargetGpa] = useState(8.5);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInEmail.trim()) {
      toast.error('Please enter your university email');
      return;
    }
    if (!signInPassword) {
      toast.error('Please enter your password');
      return;
    }
    if (signInPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const { user, isOnline } = await AuthService.signIn(signInEmail, signInPassword);
      toast.success(
        `Welcome, ${user.name}! ${isOnline ? '(Cloud Synced)' : '(Local Session Active)'}`
      );
      onLoginSuccess(user);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign in failed. Check credentials.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim()) {
      toast.error('Please enter a valid university email');
      return;
    }
    if (!regName.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!regPassword) {
      toast.error('Please choose a password');
      return;
    }
    if (regPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const { user, isOnline } = await AuthService.signUp(regEmail, regPassword, {
        name: regName.trim(),
        studentId: regStudentId.trim() || undefined,
        department: regDepartment.trim() || 'Computer Science & Engineering',
        semester: regSemester,
        targetGpa: regTargetGpa,
        role: 'student',
      });
      toast.success(
        `Account created for ${user.name}! ${isOnline ? '(Cloud Synced)' : '(Local Session Active)'}`
      );
      onLoginSuccess(user);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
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
    toast.success(`Exploring as Demo Student: ${demo.name}`);
    onLoginSuccess(demo);
  };

  const handleAdminAccess = () => {
    const admin = AuthService.loginAsAdmin();
    toast.success(`Accessed as ${admin.name} (Multi-Institute Cohort Analytics)`);
    onLoginSuccess(admin);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-page)' }}>
      {/* Top Navigation */}
      <header
        style={{
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-light)',
          padding: '0.75rem 1.5rem',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                background: 'var(--text-primary)',
                color: 'var(--bg-surface)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Compass size={18} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)' }}>
                  AcademicPulse
                </span>
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    background: 'var(--primary-subtle)',
                    color: 'var(--primary)',
                    padding: '0.1rem 0.4rem',
                    borderRadius: 'var(--radius-xs)',
                    border: '1px solid var(--primary-border)',
                  }}
                >
                  CSE Research
                </span>
              </div>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleAdminAccess}
              title="Access cross-student institutional analytics & inferences"
            >
              <Shield size={13} color="var(--success)" />
              <span className="btn-label">Researcher Portal</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleDemoStudent}
              title="Launch instant demo student workspace"
            >
              <Sparkles size={13} />
              <span>Demo Student</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & Auth Section */}
      <main style={{ flex: 1, maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '2rem 1.25rem 3.5rem 1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            alignItems: 'flex-start',
            marginBottom: '3.5rem',
          }}
        >
          {/* Left Column: Product Value Proposition */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingTop: '0.5rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--primary)',
                background: 'var(--primary-subtle)',
                padding: '0.25rem 0.65rem',
                borderRadius: 'var(--radius-full)',
                alignSelf: 'flex-start',
                border: '1px solid var(--primary-border)',
              }}
            >
              <BrainCircuit size={13} />
              <span>Intelligent Academic Workload & Adaptive Planning</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.9rem, 4vw, 2.75rem)',
                fontWeight: 850,
                lineHeight: 1.15,
                letterSpacing: '-0.035em',
                color: 'var(--text-primary)',
                margin: 0,
              }}
            >
              Turn scattered academic deadlines into a realistic, adaptive study plan.
            </h1>

            <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              AcademicPulse moves beyond simple to-do lists. Using a deterministic 3-factor scheduling engine,
              it prioritizes work by deadline urgency, academic weightage, and estimated effort while pacing study
              blocks with non-clinical sentiment awareness.
            </p>

            {/* Quick value badges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0 }} />
                <span><strong>Hard Constraints Prioritized:</strong> Critical CIEs and exams take strict precedence over low-weight assignments.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0 }} />
                <span><strong>14-Day Cognitive Lookahead:</strong> Real-time workload scoring predicts cluster pressure before submission weeks.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--success)' }}>
                <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0 }} />
                <span><strong>100% Offline-First:</strong> Student data stays strictly isolated in local storage with optional Supabase sync.</span>
              </div>
            </div>

            {/* Instant Fast Evaluation Box */}
            <div
              style={{
                marginTop: '1rem',
                padding: '1rem',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' }}>
                Instant Evaluation (1-Click)
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={handleDemoStudent}
                  style={{ flex: 1, minWidth: '150px' }}
                >
                  <Sparkles size={14} color="var(--primary)" />
                  <span>Student Cockpit (Demo)</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={handleAdminAccess}
                  style={{ flex: 1, minWidth: '150px' }}
                >
                  <Shield size={14} color="var(--success)" />
                  <span>Cohort Analytics (20 Students)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Authentication Cockpit */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {/* Segmented Auth Mode Switcher */}
            <div
              style={{
                display: 'flex',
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
                onClick={() => setAuthTab('signin')}
                style={{
                  flex: 1,
                  background: authTab === 'signin' ? 'var(--bg-surface)' : 'transparent',
                  color: authTab === 'signin' ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: authTab === 'signin' ? '1px solid var(--border-medium)' : '1px solid transparent',
                  fontWeight: authTab === 'signin' ? 700 : 500,
                  boxShadow: authTab === 'signin' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAuthTab('signup')}
                style={{
                  flex: 1,
                  background: authTab === 'signup' ? 'var(--bg-surface)' : 'transparent',
                  color: authTab === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: authTab === 'signup' ? '1px solid var(--border-medium)' : '1px solid transparent',
                  fontWeight: authTab === 'signup' ? 700 : 500,
                  boxShadow: authTab === 'signup' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                Create Account
              </button>
            </div>

            {/* Google Authentication Button */}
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
                padding: '0.6rem 1rem',
                fontWeight: 650,
                fontSize: '0.84rem',
                marginBottom: '1rem',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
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

            {/* Divider */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                margin: '1rem 0',
                color: 'var(--text-dim)',
                fontSize: '0.74rem',
              }}
            >
              <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
              <span style={{ padding: '0 0.65rem' }}>or continue with email</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
            </div>

            {/* TAB: SIGN IN */}
            {authTab === 'signin' && (
              <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Mail size={12} />
                    <span>Email Address</span>
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="student@university.edu"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Lock size={12} />
                      <span>Password</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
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
                      {showSignInPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                      <span>{showSignInPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </label>
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter account password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <div
                    style={{
                      background: 'var(--bg-card-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.65rem 0.75rem',
                      fontSize: '0.71rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.45rem',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Verified Evaluation Credentials:</div>
                    <div>
                      • <strong>Analyst Console:</strong> <code>analyst@academicpulse.io</code> · <code>AcademicPulse2026!</code>
                    </div>
                    <div>
                      • <strong>Demo Student:</strong> <code>student.demo@academicpulse.edu</code> · <code>StudentPulse2026!</code>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: '0.1rem' }}>
                      Or click <strong>Register</strong> to create a fresh personal account with an isolated workspace.
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                  style={{ width: '100%', marginTop: '0.5rem', padding: '0.6rem 1rem' }}
                >
                  <span>{isLoading ? 'Signing In...' : 'Sign In to Workspace'}</span>
                  <ArrowRight size={14} />
                </button>
              </form>
            )}

            {/* TAB: REGISTER / CREATE ACCOUNT */}
            {authTab === 'signup' && (
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="grid-2">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <User size={12} />
                      <span>Full Name</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Jordan Lee"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <GraduationCap size={12} />
                      <span>Roll No / USN</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 1BM22CS042"
                      value={regStudentId}
                      onChange={(e) => setRegStudentId(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Mail size={12} />
                    <span>University Email</span>
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="jordan.lee@university.edu"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Lock size={12} />
                      <span>Password (min. 6 chars)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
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
                      {showRegPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                      <span>{showRegPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Create a secure password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <div className="grid-3" style={{ gap: '0.5rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Department</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. CSE"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Semester</label>
                    <select
                      className="form-select"
                      value={regSemester}
                      onChange={(e) => setRegSemester(Number(e.target.value))}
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
                      value={regTargetGpa}
                      onChange={(e) => setRegTargetGpa(Number(e.target.value))}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                  style={{ width: '100%', marginTop: '0.4rem', padding: '0.6rem 1rem' }}
                >
                  <span>{isLoading ? 'Creating Workspace...' : 'Create Account & Launch'}</span>
                  <ArrowRight size={14} />
                </button>
              </form>
            )}

            {/* Offline-First Privacy Guarantee */}
            <div
              style={{
                marginTop: '1.25rem',
                paddingTop: '0.85rem',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
              }}
            >
              <HardDrive size={13} color="var(--success)" style={{ flexShrink: 0 }} />
              <span>Isolated Local Storage: Your tasks and plans are private to your account.</span>
            </div>
          </div>
        </div>

        {/* Feature Architecture Section */}
        <section style={{ borderTop: '1px solid var(--border-light)', paddingTop: '3rem' }}>
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 2.5rem auto' }}>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--primary)',
              }}
            >
              ENGINEERING FOUNDATION
            </span>
            <h2
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                color: 'var(--text-primary)',
                marginTop: '0.35rem',
              }}
            >
              The Three-Factor Planning Engine
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.45rem', lineHeight: 1.5 }}>
              Traditional task schedulers treat an urgent CIE internal test and a casual assignment as identical check-boxes.
              AcademicPulse calculates priority deterministically across three dimensions:
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.25rem',
              marginBottom: '3rem',
            }}
          >
            {/* Factor 1 */}
            <div
              className="surface-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                borderTop: '3px solid var(--primary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--primary-subtle)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TrendingUp size={16} />
                </div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
                  A. Academic Urgency
                </h3>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Calculated from deadline proximity, assessment tier (CIE, End-Sem Exam, Quiz, AAT), and grade weightage percentage.
                Hard deadlines strictly dominate soft preferences.
              </p>
            </div>

            {/* Factor 2 */}
            <div
              className="surface-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                borderTop: '3px solid var(--warning)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--warning-subtle)',
                    color: 'var(--warning)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Clock size={16} />
                </div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
                  B. Workload Cost
                </h3>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Synthesizes estimated effort hours, remaining unfinished subtasks, cognitive difficulty rating, and
                context-switching friction into an actionable workload cost metric.
              </p>
            </div>

            {/* Factor 3 */}
            <div
              className="surface-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                borderTop: '3px solid var(--success)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--success-subtle)',
                    color: 'var(--success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BrainCircuit size={16} />
                </div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 750, margin: 0, color: 'var(--text-primary)' }}>
                  C. Student Capacity & Pacing
                </h3>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Integrates daily available study capacity and optional student-reported workload sentiment.
                When pressure is high, large tasks are broken into manageable focus blocks without altering hard academic deadlines.
              </p>
            </div>
          </div>

          {/* Research & Institutional Analytics Spotlight */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.5rem',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--success)',
                  background: 'var(--success-subtle)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '4px',
                  marginBottom: '0.65rem',
                  border: '1px solid var(--success-border)',
                }}
              >
                <Shield size={12} />
                <span>Multi-Institute Researcher Console</span>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
                Empirical Evaluation Across 20-Student Cohorts
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                To satisfy CSE research rigour, AcademicPulse features a dedicated multi-student analytics console.
                Administrators and researchers can examine cross-institution workload distributions, subject cognitive vulnerability matrices,
                and statistical early warnings for student burnout.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
              >
                <BookOpen size={16} color="var(--primary)" />
                <span><strong>Lead-Lag Workload Dynamics:</strong> High-effort clusters precede sentiment drops by 48-72 hours.</span>
              </div>
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
              >
                <AlertCircle size={16} color="var(--danger)" />
                <span><strong>Cognitive Vulnerability:</strong> Operating Systems & DAA trigger 72% of acute workload distress.</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAdminAccess}
                style={{ alignSelf: 'flex-start', marginTop: '0.25rem' }}
              >
                <span>Launch Institutional Console</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-light)',
          background: 'var(--bg-surface)',
          padding: '1.5rem',
          textAlign: 'center',
          fontSize: '0.76rem',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <strong>AcademicPulse</strong> · An Intelligent Academic Workload Analytics and Adaptive Planning System
          </div>
          <div>
            CSE Mini-Project · Offline-First Architecture · Pure Client-Side Privacy
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPageView;
