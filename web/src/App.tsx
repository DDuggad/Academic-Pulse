import { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { ActiveTab, Header } from './components/Header';
import { LandingPageView } from './components/LandingPageView';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { AdaptivePlannerView } from './components/AdaptivePlannerView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { SubjectsView } from './components/SubjectsView';
import { SettingsView } from './components/SettingsView';
import { AdminPanelView } from './components/AdminPanelView';
import { TaskModal } from './components/TaskModal';
import { StudentFeedbackModal } from './components/StudentFeedbackModal';
import { LoginModal } from './components/LoginModal';
import { ProfileModal } from './components/ProfileModal';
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
  AuthService,
  DEFAULT_ADMIN_PROFILE,
  DEFAULT_DEMO_STUDENT,
} from './services/authService';
import {
  CohortService,
} from './services/cohortService';
import {
  AcademicTask,
  AssessmentResult,
  MoodCheckIn,
  SchedulingResult,
  StudyPlanItem,
  Subject,
  UserCapacitySettings,
  UserProfile,
} from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Active user profile (null = unauthenticated visitor)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return AuthService.getActiveUser();
  });

  // Application state (scoped to active user)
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
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Load data for a specific user
  const loadUserDataFor = (user: UserProfile) => {
    LocalStorageRepository.initializeIfEmpty(user.id);

    let userTasks = LocalStorageRepository.getTasks(user.id);
    let userSubs = LocalStorageRepository.getSubjects(user.id);
    let userMoods = LocalStorageRepository.getMoodCheckIns(user.id);
    let userCap = LocalStorageRepository.getCapacitySettings(user.id);
    let userAssessments = LocalStorageRepository.getAssessmentResults(user.id);
    let loadedPlan = LocalStorageRepository.getStudyPlan(user.id);

    // Handle initial data population for demo and cohort students
    const isDemoStudent = user.id === DEFAULT_DEMO_STUDENT.id;
    const isCohortStudent = CohortService.getCohortData().some((c) => c.profile.id === user.id);

    if (user.role === 'student' && (!userTasks || userTasks.length === 0)) {
      if (isDemoStudent) {
        userTasks = LocalStorageRepository.getTasks(user.id);
        userMoods = LocalStorageRepository.getMoodCheckIns(user.id);
        userAssessments = LocalStorageRepository.getAssessmentResults(user.id);
      } else if (isCohortStudent) {
        const seeded = CohortService.generateStudentData(user);
        userTasks = seeded.tasks;
        userMoods = seeded.moods;
        userAssessments = seeded.assessmentResults;
        loadedPlan = seeded.studyPlan;

        LocalStorageRepository.saveTasks(userTasks, user.id);
        LocalStorageRepository.saveMoodCheckIns(userMoods, user.id);
        LocalStorageRepository.saveAssessmentResults(userAssessments, user.id);
        LocalStorageRepository.saveStudyPlan(loadedPlan, user.id);
      }
    }

    setSubjects(userSubs);
    setTasks(userTasks);
    setMoods(userMoods);
    setCapacity(userCap);
    setAssessments(userAssessments);

    // Auto-generate schedule if plan empty and tasks exist
    if (loadedPlan.length === 0 && userTasks.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const result = generateAdaptiveSchedule(userTasks, userSubs, {
        startDate: todayStr,
        horizonDays: 7,
        capacity: userCap,
        latestMood: userMoods[0],
      });
      loadedPlan = result.plan;
      setWarnings(result.warnings);
      setSchedulingMetrics(result.metrics);
      LocalStorageRepository.saveStudyPlan(loadedPlan, user.id);
    } else if (userTasks.length === 0) {
      setWarnings([]);
      setSchedulingMetrics(undefined);
    }

    setStudyPlan(loadedPlan);
  };

  // Initialize data on mount
  useEffect(() => {
    const isOAuthCallback =
      typeof window !== 'undefined' &&
      (window.location.hash.includes('access_token') ||
        window.location.search.includes('code='));

    const active = AuthService.getActiveUser();
    if (active && !isOAuthCallback) {
      setCurrentUser(active);
      loadUserDataFor(active);
      if (active.role === 'admin') {
        setActiveTab('admin');
      }
    }

    // Initialize Supabase session & listen for Google OAuth callbacks / cloud session restore
    AuthService.initSession((cloudUser) => {
      setCurrentUser(cloudUser);
      loadUserDataFor(cloudUser);
      if (cloudUser.role === 'admin') {
        setActiveTab('admin');
      } else {
        setActiveTab('dashboard');
      }

      if (isOAuthCallback) {
        toast.success(`Signed in with Google as ${cloudUser.name}!`);
        window.history.replaceState(null, '', window.location.pathname);
      }
    });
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

  // Compute active user stats for ProfileModal
  const currentUserStats = useMemo(() => {
    if (!currentUser) return undefined;
    const fromCohort = CohortService.getCohortData().find((c) => c.profile.id === currentUser.id);
    if (fromCohort) return fromCohort.stats;

    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const currentScore = dailyScores[0]?.weightedScore || 50;

    return {
      userId: currentUser.id,
      totalTasks: tasks.length,
      completedTasks: completed,
      pendingTasks: pending,
      onTimeRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 100,
      currentWorkloadScore: currentScore,
      workloadLevel: (currentScore >= 80 ? 'Extreme' : currentScore >= 60 ? 'Heavy' : currentScore >= 40 ? 'Moderate' : 'Light') as any,
      averageMarks: 82,
      perceivedPressure: 'Moderate' as const,
      totalPlannedHours: studyPlan.reduce((sum, p) => sum + p.durationMinutes, 0) / 60,
      burnoutRiskIndex: Math.round(currentScore * 0.4 + 40 * 0.3 + 10 * 0.3),
      lastActive: new Date().toISOString(),
    };
  }, [currentUser, tasks, dailyScores, studyPlan]);

  // Task Operations
  const handleSaveTask = (task: AcademicTask) => {
    if (!currentUser) return;
    let updatedTasks: AcademicTask[];
    if (editingTask) {
      updatedTasks = tasks.map((t) => (t.id === task.id ? task : t));
      toast.success('Activity updated');
    } else {
      updatedTasks = [task, ...tasks];
      toast.success('Activity added and schedule refreshed');
    }
    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks, currentUser.id);
    setEditingTask(null);

    // Auto-recalculate schedule
    runAdaptiveScheduler(updatedTasks, subjects, capacity, latestMood);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!currentUser) return;
    if (!confirm('Are you sure you want to delete this task?')) return;
    const updatedTasks = tasks.filter((t) => t.id !== taskId);
    setTasks(updatedTasks);
    LocalStorageRepository.saveTasks(updatedTasks, currentUser.id);

    const updatedPlan = studyPlan.filter((p) => p.taskId !== taskId);
    setStudyPlan(updatedPlan);
    LocalStorageRepository.saveStudyPlan(updatedPlan, currentUser.id);
    toast.info('Activity deleted');
  };

  const handleToggleTaskStatus = (taskId: string) => {
    if (!currentUser) return;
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
    LocalStorageRepository.saveTasks(updatedTasks, currentUser.id);
    if (statusMessage) toast.success(statusMessage);
    runAdaptiveScheduler(updatedTasks, subjects, capacity, latestMood);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    if (!currentUser) return;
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
    LocalStorageRepository.saveTasks(updatedTasks, currentUser.id);
  };

  // Student Feedback Operations
  const handleRecordFeedback = (mood: MoodCheckIn) => {
    if (!currentUser) return;
    const updatedMoods = LocalStorageRepository.addMoodCheckIn(mood, currentUser.id);
    setMoods(updatedMoods);
    toast.success('Mood logged — adaptive study plan updated');
    runAdaptiveScheduler(tasks, subjects, capacity, mood);
  };

  // Study Plan Operations
  const runAdaptiveScheduler = (
    currentTasks: AcademicTask[],
    currentSubjects: Subject[],
    currentCapacity: UserCapacitySettings,
    mood?: MoodCheckIn
  ) => {
    if (!currentUser) return;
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
    LocalStorageRepository.saveStudyPlan(result.plan, currentUser.id);
  };

  const handleTogglePlanItemComplete = (planId: string) => {
    if (!currentUser) return;
    const updatedPlan = studyPlan.map((p) =>
      p.id === planId ? { ...p, completed: !p.completed } : p
    );
    setStudyPlan(updatedPlan);
    LocalStorageRepository.saveStudyPlan(updatedPlan, currentUser.id);
    toast.success('Session status updated');
  };

  // Syllabus Topic Completion Toggle
  const handleToggleTopicCompletion = (subjectId: string, unitId: string, topicId: string) => {
    if (!currentUser) return;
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
    LocalStorageRepository.saveSubjects(updatedSubjects, currentUser.id);
    toast.success('Topic completion updated');
  };

  // Settings & Storage Actions
  const handleSaveCapacity = (newCapacity: UserCapacitySettings) => {
    if (!currentUser) return;
    setCapacity(newCapacity);
    LocalStorageRepository.saveCapacitySettings(newCapacity, currentUser.id);
    toast.success('Study availability settings saved');
    runAdaptiveScheduler(tasks, subjects, newCapacity, latestMood);
  };

  const handleResetSampleData = () => {
    if (!currentUser) return;
    LocalStorageRepository.resetToSampleData(currentUser.id);
    toast.info('Resetting to default curriculum...');
    setTimeout(() => window.location.reload(), 400);
  };

  const handleClearAllData = () => {
    if (!currentUser) return;
    LocalStorageRepository.clearAllData(currentUser.id);
    toast.info('All data cleared');
    setTimeout(() => window.location.reload(), 400);
  };

  const handleExportJson = () => {
    if (!currentUser) return;
    const jsonStr = LocalStorageRepository.exportFullDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `academicpulse_backup_${currentUser.studentId}_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Offline backup exported');
  };

  const handleImportJson = (jsonStr: string) => {
    if (!currentUser) return false;
    const success = LocalStorageRepository.importFullDataJson(jsonStr);
    if (success) {
      toast.success('Backup restored successfully!');
      loadUserDataFor(currentUser);
    } else {
      toast.error('Failed to import backup. Please ensure the file is valid JSON.');
    }
    return success;
  };

  // Impersonate / inspect student from Admin Panel
  const handleImpersonateStudent = (studentProfile: UserProfile) => {
    AuthService.setActiveUser(studentProfile);
    setCurrentUser(studentProfile);
    loadUserDataFor(studentProfile);
    setActiveTab('dashboard');
    toast.success(`Inspecting student workspace: ${studentProfile.name} (${studentProfile.studentId})`);
  };

  // Handle successful login
  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
    loadUserDataFor(profile);
    if (profile.role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('dashboard');
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    await AuthService.signOut();
    setCurrentUser(null);
    setTasks([]);
    setSubjects([]);
    setStudyPlan([]);
    setMoods([]);
    setAssessments([]);
    setActiveTab('dashboard');
    toast.info('Signed out. Returned to landing page.');
  };

  // Unauthenticated Visitor Gate: Render Landing Page
  if (!currentUser) {
    return (
      <>
        <LandingPageView onLoginSuccess={handleLoginSuccess} />
        <Toaster
          position="top-right"
          richColors
          closeButton
          expand
          toastOptions={{
            style: {
              fontFamily: 'var(--font-sans)',
              fontSize: '0.82rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-medium)',
              boxShadow: 'var(--shadow-md)',
            },
          }}
        />
      </>
    );
  }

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
        currentUser={currentUser}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onSignOut={handleSignOut}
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

        {activeTab === 'admin' && (
          <AdminPanelView
            onImpersonateStudent={handleImpersonateStudent}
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

      {/* Login & Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        currentUser={currentUser}
      />

      {/* Student/Faculty Profile Details Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={currentUser}
        stats={currentUserStats}
        onUpdateUser={(updated) => setCurrentUser(updated)}
        onSignOut={handleSignOut}
      />

      {/* Sonner Toast Notification System */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            fontSize: '0.82rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-medium)',
            boxShadow: 'var(--shadow-md)',
          },
        }}
      />
    </div>
  );
}

export default App;
