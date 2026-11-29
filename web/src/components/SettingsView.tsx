import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Database,
  Download,
  HardDrive,
  Info,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { UserCapacitySettings } from '../types';

interface SettingsViewProps {
  capacity: UserCapacitySettings;
  onSaveCapacity: (capacity: UserCapacitySettings) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
  onExportJson: () => void;
  onImportJson: (jsonStr: string) => boolean;
}

export function SettingsView({
  capacity,
  onSaveCapacity,
  onResetSampleData,
  onClearAllData,
  onExportJson,
  onImportJson,
}: SettingsViewProps) {
  const [formCapacity, setFormCapacity] = useState<UserCapacitySettings>(capacity);
  const [savedNotice, setSavedNotice] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleCapacityChange = (day: keyof UserCapacitySettings['dailyAvailableHours'], val: number) => {
    setFormCapacity({
      ...formCapacity,
      dailyAvailableHours: {
        ...formCapacity.dailyAvailableHours,
        [day]: Math.max(0, val),
      },
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCapacity(formCapacity);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = onImportJson(content);
      if (success) {
        setImportStatus('Backup restored successfully! Reloading...');
        setTimeout(() => window.location.reload(), 800);
      } else {
        setImportStatus('Failed to import backup. Please ensure the file is valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="view-transition" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header */}
      <div>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
          Settings & Capacity Management
        </h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Configure study availability, base session durations, and manage offline backups.
        </p>
      </div>

      {/* Offline Storage Notice */}
      <div
        style={{
          background: 'var(--primary-subtle)',
          border: '1px solid var(--primary-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '0.85rem 1rem',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.75rem',
        }}
      >
        <HardDrive size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
            Offline-First Local Privacy (AGENTS.md Section 12)
          </span>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0.15rem 0 0' }}>
            All academic deadlines, study schedules, feedback records, and marks are stored locally on your device via browser storage. No student data is sent to external cloud servers.
          </p>
        </div>
      </div>

      {/* Capacity Settings */}
      <div className="surface-panel">
        <div className="panel-header">
          <h3 className="panel-title">
            <Clock size={17} color="var(--primary)" /> Daily Study Availability & Pacing Capacity
          </h3>
          {savedNotice && (
            <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <CheckCircle2 size={12} /> Saved!
            </span>
          )}
        </div>

        <form onSubmit={handleSave}>
          <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Preferred Study Start Time</label>
              <input
                type="time"
                className="form-input"
                value={formCapacity.preferredStartTime}
                onChange={(e) => setFormCapacity({ ...formCapacity, preferredStartTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Base Slot Duration</label>
              <select
                className="form-select"
                value={formCapacity.preferredSlotDurationMinutes}
                onChange={(e) =>
                  setFormCapacity({ ...formCapacity, preferredSlotDurationMinutes: Number(e.target.value) })
                }
              >
                <option value="25">25 mins (Pomodoro Focus)</option>
                <option value="30">30 mins (Shorter Focused)</option>
                <option value="45">45 mins (Balanced Standard)</option>
                <option value="60">60 mins (Deep-Work Block)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Max Daily Study Limit (Hours)</label>
              <input
                type="number"
                min="1"
                max="14"
                step="0.5"
                className="form-input"
                value={formCapacity.maxDailyStudyHours}
                onChange={(e) =>
                  setFormCapacity({ ...formCapacity, maxDailyStudyHours: Number(e.target.value) })
                }
                required
              />
            </div>
          </div>

          <label className="form-label" style={{ marginBottom: '0.5rem' }}>
            Available Study Hours by Day of Week:
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(85px, 1fr))',
              gap: '0.55rem',
              marginBottom: '1.25rem',
            }}
          >
            {(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const).map(
              (day) => (
                <div
                  key={day}
                  style={{
                    textAlign: 'center',
                    background: 'var(--bg-subtle)',
                    padding: '0.65rem 0.4rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      display: 'block',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {day.slice(0, 3)}
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="12"
                    className="form-input"
                    style={{ textAlign: 'center', padding: '0.35rem 0.2rem', fontSize: '0.85rem', fontWeight: 700 }}
                    value={formCapacity.dailyAvailableHours[day]}
                    onChange={(e) => handleCapacityChange(day, Number(e.target.value))}
                  />
                  <span style={{ fontSize: '0.64rem', color: 'var(--text-dim)', display: 'block', marginTop: '0.2rem' }}>
                    hours
                  </span>
                </div>
              )
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={14} /> Save Capacity Settings
            </button>
          </div>
        </form>
      </div>

      {/* Backup & Restore Section */}
      <div className="surface-panel">
        <h3 className="panel-title" style={{ marginBottom: '0.5rem' }}>
          <Database size={17} color="var(--primary)" /> Local Backup & Restore (JSON)
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.4 }}>
          Export all subjects, tasks, sentiment check-ins, and study schedules into an offline JSON backup, or restore from a previously exported backup file.
        </p>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={onExportJson}>
            <Download size={14} /> Export Backup (.json)
          </button>

          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Restore From Backup (.json)
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleFileImport}
            />
          </label>
        </div>

        {importStatus && (
          <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
            {importStatus}
          </p>
        )}
      </div>

      {/* Sample Data Management (Section 27 compliance) */}
      <div className="surface-panel">
        <h3 className="panel-title" style={{ marginBottom: '0.5rem' }}>
          Dataset Management & Integrity
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.4 }}>
          In accordance with AGENTS.md Section 27, the initial CSE curriculum (OS, CN, DBMS, DAA) and deadlines are explicitly labelled as sample data for development and testing.
        </p>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              if (confirm('Reset workspace to the default CSE sample curriculum data?')) {
                onResetSampleData();
              }
            }}
          >
            <RefreshCw size={14} /> Reset to Sample Dataset
          </button>

          <button
            className="btn btn-danger"
            onClick={() => {
              if (
                confirm(
                  'Clear ALL local data (subjects, tasks, plans, feedback)? This cannot be undone unless you have an exported backup.'
                )
              ) {
                onClearAllData();
              }
            }}
          >
            <Trash2 size={14} /> Clear All Local Data
          </button>
        </div>
      </div>
    </div>
  );
}
