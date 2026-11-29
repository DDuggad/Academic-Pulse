import { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { ActiveTab, Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { AdaptivePlannerView } from './components/AdaptivePlannerView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { SubjectsView } from './components/SubjectsView';
import { SettingsView } from './components/SettingsView';
import { TaskModal } from './components/TaskModal';
import { StudentFeedbackModal } from './components/StudentFeedbackModal';
import {
  generateAdaptiveSchedule,
} from './services/schedulingEngine';
import {
  analyzeStudentSentiment,
  calculateDailyWorkloadScores,
  calculateWeeklyWorkloadScores,
  generateWorkloadPatternsAndAlerts,
} from './services/workloadAnalyticsEngine';
import {
  LocalStorageRepository,
} from './services/storageService';
import {
  AcademicTask,
  AssessmentResult,
  MoodCheckIn,
  SchedulingResult,
  StudyPlanItem,
  Subject,
  UserCapacitySettings,
} from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Application state
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<AcademicTask[]>([]);
  const [moods, setMoods] = useState<MoodCheckIn[]>([]);
  const [capacity, setCapacity] = useState<UserCapacitySettings>(LocalStorageRepository.getCapacitySettings());
  const [studyPlan, setStudyPlan] = useState<StudyPlanItem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentResult[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [schedulingMetrics, setSchedulingMetrics] = useState<SchedulingResult['metrics'] | undefined>();

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<AcademicTask | null>(null);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    LocalStorageRepository.initializeIfEmpty();
    const loadedSubjects = LocalStorageRepository.getSubjects();
    const loadedTasks = LocalStorageRepository.getTasks();
    const loadedMoods = LocalStorageRepository.getMoodCheckIns();
    const loadedCapacity = LocalStorageRepository.getCapacitySettings();
    const loadedAssessments = LocalStorageRepository.getAssessmentResults();
    let loadedPlan = LocalStorageRepository.getStudyPlan();

    setSubjects(loadedSubjects);
    setTasks(loadedTasks);
    setMoods(loadedMoods);
    setCapacity(loadedCapacity);
    setAssessments(loadedAssessments);

    // If no existing study plan, automatically generate initial adaptive schedule
    if (loadedPlan.length === 0 && loadedTasks.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const result = generateAdaptiveSchedule(loadedTasks, loadedSubjects, {
        startDate: todayStr,
        horizonDays: 7,
        capacity: loadedCapacity,
        latestMood: loadedMoods[0],
      });
      loadedPlan = result.plan;
      setWarnings(result.warnings);
      setSchedulingMetrics(result.metrics);
      LocalStorageRepository.saveStudyPlan(loadedPlan);
    }

    setStudyPlan(loadedPlan);
  }, []);

  const latestMood = moods[0];
  const sentimentResult = latestMood
    ? analyzeStudentSentiment(latestMood.optionalText)
    : undefined;

  const todayStr = new Date().toISOString().split('T')[0];
  const dailyScores = calculateDailyWorkloadScores(tasks, todayStr, 14);
  const weeklyScores = calculateWeeklyWorkloadScores(dailyScores);
  const { patterns, alerts } = generateWorkloadPatternsAndAlerts(
    tasks,
    dailyScores,
    weeklyScores,
    sentimentResult
  );

  // Task Operations
  const handleSaveTask = (task: AcademicTask) => {
    let updatedTasks: AcademicTask[];
    if (editingTask) {
      updatedTasks = tasks.map((t) => (t.id === task.id ? task : t));
      toast.success('Activity updated');
    } else {
      updatedTasks = [task, ...tasks];
      toast.success('Activity added and schedule refreshed');
    }
    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks);
    setEditingTask(null);

    // Auto-recalculate schedule
    runAdaptiveScheduler(updatedTasks, subjects, capacity, latestMood);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    const updatedTasks = tasks.filter((t) => t.id !== taskId);
    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks);

    const updatedPlan = studyPlan.filter((p) => p.taskId !== taskId);
    setStudyPlan(updatedPlan);
    LocalStorageRepository.saveStudyPlan(updatedPlan);
    toast.info('Activity deleted');
  };

  const handleToggleTaskStatus = (taskId: string) => {
    let statusMessage = '';
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const isNowCompleted = t.status !== 'completed';
        const newStatus: AcademicTask['status'] = isNowCompleted ? 'completed' : 'in_progress';
        const updatedProgress = isNowCompleted ? 100 : 0;
        const updatedRemaining = isNowCompleted ? 0 : t.estimatedEffortMinutes;
        const completionDate = isNowCompleted ? new Date().toISOString().split('T')[0] : undefined;
        statusMessage = isNowCompleted ? 'Activity completed!' : 'Activity marked active';

        // Mark all subtasks completed if task is completed
        const updatedSubtasks = t.subtasks.map((st) => ({
          ...st,
          completed: isNowCompleted,
        }));

        return {
          ...t,
          status: newStatus,
          progress: updatedProgress,
          remainingEffortMinutes: updatedRemaining,
          completionDate,
          subtasks: updatedSubtasks,
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks);
    if (statusMessage) toast.success(statusMessage);
    runAdaptiveScheduler(updatedTasks, subjects, capacity, latestMood);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const updatedSubtasks = t.subtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        const completedCount = updatedSubtasks.filter((s) => s.completed).length;
        const progress = Math.round((completedCount / updatedSubtasks.length) * 100);
        const remainingMinutes = updatedSubtasks
          .filter((s) => !s.completed)
          .reduce((sum, s) => sum + s.estimatedEffortMinutes, 0);

        return {
          ...t,
          subtasks: updatedSubtasks,
          progress,
          remainingEffortMinutes: remainingMinutes,
          status: progress === 100 ? ('completed' as const) : ('in_progress' as const),
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks);
  };

  // Student Feedback Operations
  const handleRecordFeedback = (mood: MoodCheckIn) => {
    const updatedMoods = LocalStorageRepository.addMoodCheckIn(mood);
    setMoods(updatedMoods);
    toast.success('Mood logged — adaptive study plan updated');
    // Adapt scheduling immediately based on new mood and pressure level!
    runAdaptiveScheduler(tasks, subjects, capacity, mood);
  };

  // Study Plan Operations
  const runAdaptiveScheduler = (
    currentTasks: AcademicTask[],
    currentSubjects: Subject[],
    currentCapacity: UserCapacitySettings,
    mood?: MoodCheckIn
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const result = generateAdaptiveSchedule(currentTasks, currentSubjects, {
      startDate: today,
      horizonDays: 7,
      capacity: currentCapacity,
      latestMood: mood,
    });

    setStudyPlan(result.plan);
    setWarnings(result.warnings);
    setSchedulingMetrics(result.metrics);
    LocalStorageRepository.saveStudyPlan(result.plan);
  };

  const handleTogglePlanItemComplete = (planId: string) => {
    const updatedPlan = studyPlan.map((p) =>
      p.id === planId ? { ...p, completed: !p.completed } : p
    );
    setStudyPlan(updatedPlan);
    LocalStorageRepository.saveStudyPlan(updatedPlan);
    toast.success('Session status updated');
  };

  // Syllabus Topic Completion Toggle
  const handleToggleTopicCompletion = (subjectId: string, unitId: string, topicId: string) => {
    const updatedSubjects = subjects.map((sub) => {
      if (sub.id === subjectId) {
        const updatedUnits = sub.syllabusUnits.map((unit) => {
          if (unit.id === unitId) {
            const updatedTopics = unit.topics.map((top) =>
              top.id === topicId ? { ...top, completed: !top.completed } : top
            );
            return { ...unit, topics: updatedTopics };
          }
          return unit;
        });
        return { ...sub, syllabusUnits: updatedUnits };
      }
      return sub;
    });

    setSubjects(updatedSubjects);
    LocalStorageRepository.saveSubjects(updatedSubjects);
    toast.success('Topic completion updated');
  };

  // Settings & Storage Actions
  const handleSaveCapacity = (newCapacity: UserCapacitySettings) => {
    setCapacity(newCapacity);
    LocalStorageRepository.saveCapacitySettings(newCapacity);
    toast.success('Study availability settings saved');
    runAdaptiveScheduler(tasks, subjects, newCapacity, latestMood);
  };

  const handleResetSampleData = () => {
    LocalStorageRepository.resetToSampleData();
    toast.info('Resetting to default CSE sample curriculum...');
    setTimeout(() => window.location.reload(), 400);
  };

  const handleClearAllData = () => {
    LocalStorageRepository.clearAllData();
    toast.info('All data cleared');
    setTimeout(() => window.location.reload(), 400);
  };

  const handleExportJson = () => {
    const jsonStr = LocalStorageRepository.exportFullDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `academicpulse_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Offline backup exported');
  };

  const handleImportJson = (jsonStr: string) => {
    const success = LocalStorageRepository.importFullDataJson(jsonStr);
    if (success) {
      toast.success('Backup restored successfully!');
    } else {
      toast.error('Failed to import backup. Please ensure the file is valid JSON.');
    }
    return success;
  };

  const pendingTasksCount = tasks.filter((t) => t.status !== 'completed').length;

  return (
    <div className="app-container">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNewTask={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        onOpenFeedback={() => setIsFeedbackModalOpen(true)}
        pendingTasksCount={pendingTasksCount}
      />

      <main className="content-wrapper">
        {activeTab === 'dashboard' && (
          <DashboardView
            tasks={tasks}
            subjects={subjects}
            studyPlan={studyPlan}
            dailyScores={dailyScores}
            sentimentResult={sentimentResult}
            latestMood={latestMood}
            alerts={alerts}
            patterns={patterns}
            onNavigateToTab={setActiveTab}
            onOpenNewTask={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
            onTogglePlanItemComplete={handleTogglePlanItemComplete}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksView
            tasks={tasks}
            subjects={subjects}
            onOpenCreateTask={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onToggleTaskStatus={handleToggleTaskStatus}
            onToggleSubtask={handleToggleSubtask}
          />
        )}

        {activeTab === 'plan' && (
          <AdaptivePlannerView
            tasks={tasks}
            subjects={subjects}
            studyPlan={studyPlan}
            capacitySettings={capacity}
            latestMood={latestMood}
            sentimentResult={sentimentResult}
            schedulingMetrics={schedulingMetrics}
            warnings={warnings}
            onGeneratePlan={() => runAdaptiveScheduler(tasks, subjects, capacity, latestMood)}
            onTogglePlanItemComplete={handleTogglePlanItemComplete}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            tasks={tasks}
            subjects={subjects}
            dailyScores={dailyScores}
            weeklyScores={weeklyScores}
            moods={moods}
            sentimentResult={sentimentResult}
            patterns={patterns}
            alerts={alerts}
            assessmentResults={assessments}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            tasks={tasks}
            subjects={subjects}
            studyPlan={studyPlan}
            dailyScores={dailyScores}
          />
        )}

        {activeTab === 'subjects' && (
          <SubjectsView
            subjects={subjects}
            tasks={tasks}
            assessments={assessments}
            onToggleTopicCompletion={handleToggleTopicCompletion}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            capacity={capacity}
            onSaveCapacity={handleSaveCapacity}
            onResetSampleData={handleResetSampleData}
            onClearAllData={handleClearAllData}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
          />
        )}
      </main>

      {/* Task Creation & Editing Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        subjects={subjects}
        initialTask={editingTask}
      />

      {/* Student Feedback & Sentiment Modal */}
      <StudentFeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmit={handleRecordFeedback}
      />

      {/* Sonner Toast Provider */}
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export default App;
