import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { UserProfile } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'tasks'
  | 'plan'
  | 'analytics'
  | 'calendar'
  | 'subjects'
  | 'settings'
  | 'admin';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenNewTask: () => void;
  onOpenFeedback: () => void;
  pendingTasksCount: number;
  currentUser: UserProfile;
  onOpenProfile: () => void;
  onOpenLogin?: () => void;
  onSignOut: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenNewTask,
  onOpenFeedback,
  pendingTasksCount,
  currentUser,
  onOpenProfile,
  onSignOut,
}: HeaderProps) {
  const isAdmin = currentUser.role === 'admin';

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Activity },
    { id: 'tasks' as const, label: 'Tasks', icon: CheckSquare, badge: pendingTasksCount },
    { id: 'plan' as const, label: 'Plan', icon: Compass },
    { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'calendar' as const, label: 'Calendar', icon: Calendar },
    { id: 'subjects' as const, label: 'Subjects', icon: BookOpen },
    ...(isAdmin ? [{ id: 'admin' as const, label: 'Cohort Analytics', icon: Shield, badgeHighlight: true }] : []),
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  const initials = currentUser.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2);

  return (
    <>
      <header className="app-header">
        {/* Brand */}
        <div className="brand-wrapper" onClick={() => onSelectTab('dashboard')} style={{ cursor: 'pointer' }}>
          <div className="brand-mark">
            <Activity size={14} strokeWidth={2.5} />
          </div>
          <div className="brand-title">
            AcademicPulse
            <span className="brand-badge">CSE 5th Sem</span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isSpecialAdminTab = item.id === 'admin';

            return (
              <button
                key={item.id}
                className={`nav-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
                style={
                  isSpecialAdminTab
                    ? {
                        color: isActive ? 'var(--success)' : '#059669',
                        fontWeight: 700,
                      }
                    : undefined
                }
              >
                <Icon size={13} strokeWidth={isActive ? 2.5 : 2} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      background: isActive ? 'var(--primary)' : 'var(--bg-hover)',
                      color: isActive ? '#fff' : 'var(--text-muted)',
                      fontSize: '0.62rem',
                      borderRadius: '4px',
                      padding: '0.1rem 0.35rem',
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
                {isSpecialAdminTab && (
                  <span
                    style={{
                      background: 'var(--success-subtle)',
                      color: 'var(--success)',
                      fontSize: '0.58rem',
                      borderRadius: '3px',
                      padding: '0.05rem 0.3rem',
                      fontWeight: 800,
                      border: '1px solid var(--success-border)',
                      letterSpacing: '0.03em',
                    }}
                  >
                    20
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Header Actions & Profile */}
        <div className="header-actions" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {/* User Profile Pill */}
          <button
            className="btn btn-sm btn-secondary"
            onClick={onOpenProfile}
            title={`Logged in as ${currentUser.name} (${currentUser.studentId}). Click to view or edit profile.`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.24rem 0.55rem 0.24rem 0.35rem',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-medium)',
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: currentUser.avatarColor || 'var(--primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 750,
                fontSize: '0.65rem',
              }}
            >
              {initials}
            </div>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 650,
                color: 'var(--text-primary)',
                maxWidth: '90px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {currentUser.name.split(' ')[0]}
            </span>
            <span
              style={{
                fontSize: '0.58rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                padding: '0.05rem 0.3rem',
                borderRadius: '3px',
                background: isAdmin ? 'var(--success-subtle)' : 'var(--primary-subtle)',
                color: isAdmin ? 'var(--success)' : 'var(--primary)',
                border: `1px solid ${isAdmin ? 'var(--success-border)' : 'var(--primary-border)'}`,
              }}
            >
              {isAdmin ? 'Analyst' : 'Student'}
            </span>
          </button>

          {/* Quick Mood Logging */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onOpenFeedback}
            title="Record how you are feeling"
          >
            <MessageSquare size={13} />
            <span className="btn-label">Mood</span>
          </button>

          {/* Add Task Button (Primary for student) */}
          <button
            className="btn btn-primary btn-sm"
            onClick={onOpenNewTask}
            title="Add an academic activity"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="btn-label">Add Task</span>
          </button>

          {/* Sign Out Button */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onSignOut}
            title="Sign out of current account"
            style={{ color: 'var(--text-muted)' }}
          >
            <LogOut size={13} />
            <span className="btn-label">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <div style={{ position: 'relative' }}>
                <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-7px',
                      background: 'var(--primary)',
                      color: '#fff',
                      fontSize: '0.56rem',
                      width: '13px',
                      height: '13px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                    }}
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
