import { describe, expect, it, vi } from 'vitest';
import { AuthService, DEFAULT_ADMIN_PROFILE, DEFAULT_DEMO_STUDENT } from './authService';
import { LocalStorageRepository } from './storageService';

describe('Strict Authentication, Password Enforcement & Profile Data Isolation', () => {
  it('should reject sign-in attempts without a password or with an invalid password', async () => {
    // Missing password
    await expect(AuthService.signIn('analyst@academicpulse.io', '')).rejects.toThrow(
      'Password is required. Please enter your password.'
    );

    // Password too short (< 6 chars)
    await expect(AuthService.signIn('analyst@academicpulse.io', '123')).rejects.toThrow(
      'Password must be at least 6 characters long.'
    );

    // Wrong password for seeded admin account (rejected by Supabase or local offline check)
    await expect(AuthService.signIn('analyst@academicpulse.io', 'WrongPassword123!')).rejects.toThrow(
      /Invalid (password|login credentials)/i
    );

    // Wrong password for demo student account
    await expect(AuthService.signIn('student.demo@academicpulse.edu', 'IncorrectPass123!')).rejects.toThrow(
      /Invalid (password|login credentials)/i
    );

    // Non-existent email (Supabase rejects with 'Invalid login credentials' for security, or offline fallback)
    await expect(AuthService.signIn('nonexistent.user.999@random.edu', 'ValidPassword123!')).rejects.toThrow(
      /Invalid login credentials|No account found with this email/i
    );
  });

  it('should authenticate successfully with correct credentials and assign appropriate role', async () => {
    // Admin sign in
    const adminRes = await AuthService.signIn('analyst@academicpulse.io', 'AcademicPulse2026!');
    expect(adminRes.user.role).toBe('admin');
    expect(adminRes.user.email).toBe('analyst@academicpulse.io');

    // Student sign in
    const studentRes = await AuthService.signIn('student.demo@academicpulse.edu', 'StudentPulse2026!');
    expect(studentRes.user.role).toBe('student');
    expect(studentRes.user.email).toBe('student.demo@academicpulse.edu');
  });

  it('should reject registration with empty password or short password', async () => {
    await expect(
      AuthService.signUp('newstudent@test.edu', '', { name: 'New Student' })
    ).rejects.toThrow('Password is required to register an account.');

    await expect(
      AuthService.signUp('newstudent@test.edu', '12345', { name: 'New Student' })
    ).rejects.toThrow('Password must be at least 6 characters long.');
  });

  it('should register a new student and ensure strict data isolation with a clean, empty workspace', async () => {
    const newEmail = `student.isolated.${Date.now()}@university.edu`;
    const { user } = await AuthService.signUp(newEmail, 'SecurePassword123!', {
      name: 'Isolated Student',
      department: 'Computer Science',
      semester: 5,
      targetGpa: 8.5,
    });

    expect(user.id).toBeTruthy();
    expect(user.role).toBe('student');

    // Verify newly registered user starts with empty tasks and study plan, NOT initial sample tasks
    const tasks = LocalStorageRepository.getTasks(user.id);
    const studyPlan = LocalStorageRepository.getStudyPlan(user.id);
    const moods = LocalStorageRepository.getMoodCheckIns(user.id);
    const assessments = LocalStorageRepository.getAssessmentResults(user.id);

    expect(tasks).toEqual([]);
    expect(studyPlan).toEqual([]);
    expect(moods).toEqual([]);
    expect(assessments).toEqual([]);

    // Benchmark demo student retains sample tasks for testing
    const demoTasks = LocalStorageRepository.getTasks(DEFAULT_DEMO_STUDENT.id);
    expect(demoTasks.length).toBeGreaterThan(0);
  });

  it('should maintain strict data isolation between two independent users', () => {
    const userA = `user_a_${Date.now()}`;
    const userB = `user_b_${Date.now()}`;

    LocalStorageRepository.initializeIfEmpty(userA);
    LocalStorageRepository.initializeIfEmpty(userB);

    // Save a custom task only for user A
    LocalStorageRepository.saveTasks(
      [
        {
          id: 'custom-task-a',
          subjectId: 'sub-cs301',
          type: 'assignment',
          title: 'User A Private Assignment',
          description: 'Unique to User A',
          dueDate: '2026-12-15',
          weightage: 20,
          difficulty: 'medium',
          estimatedEffortMinutes: 120,
          remainingEffortMinutes: 120,
          progress: 0,
          status: 'pending',
          subtasks: [],
        },
      ],
      userA
    );

    const tasksA = LocalStorageRepository.getTasks(userA);
    const tasksB = LocalStorageRepository.getTasks(userB);

    expect(tasksA.length).toBe(1);
    expect(tasksA[0].title).toBe('User A Private Assignment');
    expect(tasksB.length).toBe(0); // User B remains completely clean and unaffected!
  });

  it('should initiate Google OAuth redirect without bypassing auth or logging in as mock student', async () => {
    // Before Google sign in, ensure active user is not unexpectedly set
    await AuthService.signOut();
    expect(AuthService.getActiveUser()).toBeNull();

    const assignMock = vi.fn();
    (globalThis as any).window = {
      location: {
        origin: 'http://localhost:5173',
        pathname: '/',
        assign: assignMock,
      },
    };

    try {
      await AuthService.signInWithGoogle();
      // Should have attempted redirect to Google OAuth URL without setting active user
      expect(assignMock).toHaveBeenCalled();
      expect(assignMock.mock.calls[0][0]).toContain('supabase.co/auth/v1/authorize?provider=google');
      // Must NOT have logged in as demo student or set any active user!
      expect(AuthService.getActiveUser()).toBeNull();
    } finally {
      delete (globalThis as any).window;
    }
  });
});
