import { UserProfile, UserRole } from '../types';
import { supabase } from '../integrations/supabase/client';
import { safeStorage } from './storageService';

const ACTIVE_USER_KEY = 'academicpulse_active_user_id';
const PROFILES_REGISTRY_KEY = 'academicpulse_profiles_registry';

// Demo student account for testing
export const DEFAULT_DEMO_STUDENT: UserProfile = {
  id: 'usr-demo-student',
  email: 'student.demo@academicpulse.edu',
  name: 'Alex Rivera',
  studentId: 'STU-2024-001',
  department: 'Computer Science & Engineering',
  semester: 5,
  targetGpa: 8.8,
  dailyTargetHours: 3.5,
  avatarColor: '#3b49df',
  role: 'student',
  createdAt: '2024-08-15T09:00:00Z',
  bio: 'CSE 5th Semester · Exploring Adaptive Workload Scheduling',
};

// Default Independent Workload Analyst account (for cross-institute cohort analytics)
export const DEFAULT_ADMIN_PROFILE: UserProfile = {
  id: 'usr-admin-analyst',
  email: 'analyst@academicpulse.io',
  name: 'Workload Systems Analyst',
  studentId: 'RES-01',
  department: 'Cross-Institute Workload Research Lab',
  semester: 0,
  targetGpa: 10.0,
  dailyTargetHours: 8.0,
  avatarColor: '#059669',
  role: 'admin',
  createdAt: '2023-01-10T08:00:00Z',
  bio: 'Multi-Institution Academic Workload Analytics & Empirical Scheduling Evaluator',
};

export class AuthService {
  private static listeners: ((user: UserProfile | null) => void)[] = [];

  public static onAuthChange(callback: (user: UserProfile | null) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private static notifyListeners(user: UserProfile | null) {
    this.listeners.forEach((cb) => cb(user));
  }

  public static getProfilesRegistry(): UserProfile[] {
    try {
      const raw = safeStorage.getItem(PROFILES_REGISTRY_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to parse profiles registry from storage', e);
    }
    // Initialize default registry if empty
    const initial = [DEFAULT_ADMIN_PROFILE, DEFAULT_DEMO_STUDENT];
    this.saveProfilesRegistry(initial);
    return initial;
  }

  public static saveProfilesRegistry(profiles: UserProfile[]) {
    safeStorage.setItem(PROFILES_REGISTRY_KEY, JSON.stringify(profiles));
  }

  public static getActiveUser(): UserProfile | null {
    const activeId = safeStorage.getItem(ACTIVE_USER_KEY);
    if (!activeId) return null;
    const registry = this.getProfilesRegistry();
    const found = registry.find((u) => u.id === activeId);
    return found || null;
  }

  public static setActiveUser(user: UserProfile) {
    safeStorage.setItem(ACTIVE_USER_KEY, user.id);
    this.saveProfile(user);
    this.notifyListeners(user);
  }

  public static saveProfile(profile: UserProfile): UserProfile {
    const registry = this.getProfilesRegistry();
    const existingIndex = registry.findIndex((p) => p.id === profile.id || p.email === profile.email);

    if (existingIndex >= 0) {
      registry[existingIndex] = { ...registry[existingIndex], ...profile };
    } else {
      registry.unshift(profile);
    }

    this.saveProfilesRegistry(registry);
    if (safeStorage.getItem(ACTIVE_USER_KEY) === profile.id) {
      this.notifyListeners(profile);
    }
    return profile;
  }

  public static async signIn(email: string, password?: string): Promise<{ user: UserProfile; isOnline: boolean }> {
    const trimmedEmail = email.trim().toLowerCase();
    const isAdmin = trimmedEmail.includes('admin') || trimmedEmail.includes('analyst');

    // 1. Try Supabase Auth first
    let isOnline = false;
    try {
      if (password) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (!error && data.user) {
          isOnline = true;
          // Look up or construct profile from Supabase user metadata
          const existing = this.getProfilesRegistry().find((p) => p.email.toLowerCase() === trimmedEmail);
          const userProfile: UserProfile = existing || {
            id: data.user.id,
            email: data.user.email || trimmedEmail,
            name: data.user.user_metadata?.name || trimmedEmail.split('@')[0],
            studentId: data.user.user_metadata?.studentId || (isAdmin ? 'RES-01' : 'STU-' + Math.floor(1000 + Math.random() * 9000)),
            department: data.user.user_metadata?.department || (isAdmin ? 'Academic Analytics' : 'Computer Science & Engineering'),
            semester: data.user.user_metadata?.semester || (isAdmin ? 0 : 5),
            targetGpa: data.user.user_metadata?.targetGpa || (isAdmin ? 10.0 : 8.5),
            dailyTargetHours: isAdmin ? 8.0 : 3.5,
            avatarColor: isAdmin ? '#059669' : '#3b49df',
            role: isAdmin ? 'admin' : 'student',
            createdAt: new Date().toISOString(),
          };
          this.setActiveUser(userProfile);
          return { user: userProfile, isOnline: true };
        }
      }
    } catch {
      // Offline fallback: fall through to local registry verification
    }

    // 2. Offline / Local registry verification
    const registry = this.getProfilesRegistry();
    const existing = registry.find((p) => p.email.toLowerCase() === trimmedEmail);

    if (existing) {
      this.setActiveUser(existing);
      return { user: existing, isOnline: false };
    }

    // If new user signing in locally, create their profile immediately
    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: trimmedEmail,
      name: trimmedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      studentId: isAdmin ? 'RES-01' : 'STU-' + Math.floor(1000 + Math.random() * 9000),
      department: isAdmin ? 'Academic Analytics' : 'Computer Science & Engineering',
      semester: isAdmin ? 0 : 5,
      targetGpa: isAdmin ? 10.0 : 8.5,
      dailyTargetHours: isAdmin ? 8.0 : 3.5,
      avatarColor: isAdmin ? '#059669' : '#3b49df',
      role: isAdmin ? 'admin' : 'student',
      createdAt: new Date().toISOString(),
    };

    this.setActiveUser(newProfile);
    return { user: newProfile, isOnline };
  }

  public static async signInWithGoogle(): Promise<{ user: UserProfile; isOnline: boolean }> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });
      if (!error && data?.url && typeof window !== 'undefined') {
        window.location.href = data.url;
        return { user: DEFAULT_DEMO_STUDENT, isOnline: true };
      }
    } catch {
      // Offline fallback
    }

    // Offline / Demo Google Auth Simulation
    const googleUser: UserProfile = {
      id: `usr-google-${Date.now()}`,
      email: 'student.google@university.edu',
      name: 'Google Student Account',
      studentId: 'STU-GOOG-' + Math.floor(100 + Math.random() * 900),
      department: 'Computer Science & Engineering',
      semester: 5,
      targetGpa: 8.5,
      dailyTargetHours: 3.5,
      avatarColor: '#4285f4',
      role: 'student',
      createdAt: new Date().toISOString(),
      bio: 'Authenticated via Google Workspace SSO',
    };
    this.setActiveUser(googleUser);
    return { user: googleUser, isOnline: false };
  }

  public static loginAsDemoStudent(): UserProfile {
    this.setActiveUser(DEFAULT_DEMO_STUDENT);
    return DEFAULT_DEMO_STUDENT;
  }

  public static loginAsAdmin(): UserProfile {
    this.setActiveUser(DEFAULT_ADMIN_PROFILE);
    return DEFAULT_ADMIN_PROFILE;
  }

  public static async signUp(
    email: string,
    password?: string,
    details?: Partial<UserProfile>
  ): Promise<{ user: UserProfile; isOnline: boolean }> {
    const trimmedEmail = email.trim().toLowerCase();
    let isOnline = false;

    // Try Supabase auth registration
    try {
      if (password) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              name: details?.name,
              studentId: details?.studentId,
              department: details?.department,
              semester: details?.semester,
            },
          },
        });
        if (!error && data.user) {
          isOnline = true;
        }
      }
    } catch {
      // Offline fallback
    }

    const isAdmin = details?.role === 'admin' || trimmedEmail.includes('admin') || trimmedEmail.includes('analyst');
    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: trimmedEmail,
      name: details?.name?.trim() || trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
      studentId: details?.studentId?.trim() || (isAdmin ? 'RES-01' : 'STU-' + Math.floor(1000 + Math.random() * 9000)),
      department: details?.department?.trim() || (isAdmin ? 'Academic Analytics' : 'Computer Science & Engineering'),
      semester: details?.semester || (isAdmin ? 0 : 5),
      targetGpa: details?.targetGpa || (isAdmin ? 10.0 : 8.5),
      dailyTargetHours: details?.dailyTargetHours || (isAdmin ? 8.0 : 3.5),
      avatarColor: details?.avatarColor || (isAdmin ? '#059669' : '#3b49df'),
      role: (details?.role as UserRole) || (isAdmin ? 'admin' : 'student'),
      createdAt: new Date().toISOString(),
      bio: details?.bio,
      phone: details?.phone,
    };

    this.setActiveUser(newProfile);
    return { user: newProfile, isOnline };
  }

  public static async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore network errors on signout
    }
    safeStorage.removeItem(ACTIVE_USER_KEY);
    this.notifyListeners(null);
  }

  public static switchUser(userId: string): UserProfile | null {
    const registry = this.getProfilesRegistry();
    const target = registry.find((p) => p.id === userId);
    if (target) {
      this.setActiveUser(target);
      return target;
    }
    return null;
  }

  /**
   * Initializes Supabase session and sets up auth state change listener
   * Handles Google OAuth redirects and persisted cloud sessions
   */
  public static async initSession(
    onUserLoaded?: (user: UserProfile) => void
  ): Promise<UserProfile | null> {
    try {
      // 1. Check existing Supabase session (e.g. from Google OAuth callback)
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const u = session.user;
        const email = (u.email || '').trim().toLowerCase();
        const isAdmin = email.includes('admin') || email.includes('analyst');
        const meta = u.user_metadata || {};

        const profile: UserProfile = {
          id: u.id,
          email,
          name: meta.name || meta.full_name || email.split('@')[0],
          studentId: meta.studentId || (isAdmin ? 'RES-01' : 'STU-' + u.id.slice(0, 4)),
          department: meta.department || (isAdmin ? 'Academic Analytics' : 'Computer Science & Engineering'),
          semester: meta.semester || (isAdmin ? 0 : 5),
          targetGpa: meta.targetGpa || (isAdmin ? 10.0 : 8.5),
          dailyTargetHours: isAdmin ? 8.0 : 3.5,
          avatarColor: meta.avatar_color || (isAdmin ? '#059669' : '#3b49df'),
          role: isAdmin ? 'admin' : 'student',
          createdAt: u.created_at || new Date().toISOString(),
          bio: meta.bio,
        };

        this.saveProfile(profile);
        this.setActiveUser(profile);
        if (onUserLoaded) onUserLoaded(profile);
        return profile;
      }
    } catch (e) {
      console.warn('Supabase session initialization notice:', e);
    }

    // 2. Listen to subsequent auth events (e.g. Google OAuth hash exchange)
    try {
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const u = session.user;
          const email = (u.email || '').trim().toLowerCase();
          const isAdmin = email.includes('admin') || email.includes('analyst');
          const meta = u.user_metadata || {};

          const profile: UserProfile = {
            id: u.id,
            email,
            name: meta.name || meta.full_name || email.split('@')[0],
            studentId: meta.studentId || (isAdmin ? 'RES-01' : 'STU-' + u.id.slice(0, 4)),
            department: meta.department || (isAdmin ? 'Academic Analytics' : 'Computer Science & Engineering'),
            semester: meta.semester || (isAdmin ? 0 : 5),
            targetGpa: meta.targetGpa || (isAdmin ? 10.0 : 8.5),
            dailyTargetHours: isAdmin ? 8.0 : 3.5,
            avatarColor: meta.avatar_color || (isAdmin ? '#059669' : '#3b49df'),
            role: isAdmin ? 'admin' : 'student',
            createdAt: u.created_at || new Date().toISOString(),
            bio: meta.bio,
          };

          this.saveProfile(profile);
          this.setActiveUser(profile);
          if (onUserLoaded) onUserLoaded(profile);
        }
      });
    } catch {
      // offline fallback
    }

    return this.getActiveUser();
  }
}
