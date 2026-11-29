import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  MessageSquare,
  Plus,
  Settings,
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'tasks' | 'plan' | 'analytics' | 'calendar' | 'subjects' | 'settings';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenNewTask: () => void;
  onOpenFeedback: () => void;
  pendingTasksCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenNewTask,
  onOpenFeedback,
  pendingTasksCount,
}: HeaderProps) {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Activity },
    { id: 'tasks' as const, label: 'Tasks', icon: CheckSquare, badge: pendingTasksCount },
    { id: 'plan' as const, label: 'Plan', icon: Compass },
    { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'calendar' as const, label: 'Calendar', icon: Calendar },
    { id: 'subjects' as const, label: 'Subjects', icon: BookOpen },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <>
      <header className="app-header">
        {/* Brand */}
        <div className="brand-wrapper" onClick={() => onSelectTab('dashboard')}>
          <div className="brand-mark">
            <Activity size={14} strokeWidth={2.5} />
          </div>
          <div className="brand-title">
            AcademicPulse
            <span className="brand-badge">CSE Tool</span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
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
              </button>
            );
          })}
        </nav>

        {/* Header Actions */}
        <div className="header-actions" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={onOpenFeedback}
            title="Record how you are feeling"
          >
            <MessageSquare size={13} />
            <span className="btn-label">Mood</span>
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={onOpenNewTask}
            title="Add an academic activity"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="btn-label">Add Task</span>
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
