import { UserProfile, UserRole } from '../types';
import { supabase } from '../integrations/supabase/client';
import { LocalStorageRepository, safeStorage } from './storageService';

const ACTIVE_USER_KEY = 'academicpulse_active_user_id';
const PROFILES_REGISTRY_KEY = 'academicpulse_profiles_registry';
const LOCAL_CREDENTIALS_KEY = 'academicpulse_local_credentials';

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

  public static getLocalCredentials(): Record<string, string> {
    try {
      const raw = safeStorage.getItem(LOCAL_CREDENTIALS_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // fallback
    }
    const defaults: Record<string, string> = {
      'analyst@academicpulse.io': 'AcademicPulse2026!',
      'student.demo@academicpulse.edu': 'StudentPulse2026!',
    };
    this.saveLocalCredentials(defaults);
    return defaults;
  }

  public static saveLocalCredentials(creds: Record<string, string>): void {
    safeStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(creds));
  }

  public static saveLocalCredential(email: string, password: string): void {
    const creds = this.getLocalCredentials();
    creds[email.toLowerCase().trim()] = password;
    this.saveLocalCredentials(creds);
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

  /**
   * Strictly authenticates the user with required email and password.
   * Throws informative error if password is missing, invalid, or credentials do not match.
   */
  public static async signIn(email: string, password: string): Promise<{ user: UserProfile; isOnline: boolean }> {
    const trimmedEmail = email?.trim().toLowerCase();
    if (!trimmedEmail) {
      throw new Error('Please enter your university email address.');
    }
    if (!password || password.trim().length === 0) {
      throw new Error('Password is required. Please enter your password.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const isAdmin = trimmedEmail.includes('admin') || trimmedEmail.includes('analyst');

    // 1. Try Supabase Auth verification
    let isOnline = false;
    let authError: Error | null = null;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        const msg = error.message?.toLowerCase() || '';
        const isNetworkError = msg.includes('fetch') || msg.includes('network') || msg.includes('connection');
        if (!isNetworkError) {
          // Real credential rejection from Supabase (wrong password or invalid user)
          throw new Error(error.message || 'Invalid email or password.');
        }
      } else if (data.user) {
        isOnline = true;
        const existing = this.getProfilesRegistry().find((p) => p.email.toLowerCase() === trimmedEmail);
        const meta = data.user.user_metadata || {};
        const userProfile: UserProfile = existing || {
          id: data.user.id,
          email: data.user.email || trimmedEmail,
          name: meta.name || trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
          studentId: meta.studentId || (isAdmin ? 'RES-01' : 'STU-' + data.user.id.slice(0, 4)),
          department: meta.department || (isAdmin ? 'Cross-Institute Workload Research Lab' : 'Computer Science & Engineering'),
          semester: meta.semester ?? (isAdmin ? 0 : 5),
          targetGpa: meta.targetGpa ?? (isAdmin ? 10.0 : 8.5),
          dailyTargetHours: isAdmin ? 8.0 : 3.5,
          avatarColor: isAdmin ? '#059669' : '#3b49df',
          role: (meta.role as UserRole) || (isAdmin ? 'admin' : 'student'),
          createdAt: data.user.created_at || new Date().toISOString(),
          bio: meta.bio,
        };
        this.saveLocalCredential(trimmedEmail, password);
        this.setActiveUser(userProfile);
        return { user: userProfile, isOnline: true };
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        const msg = err.message.toLowerCase();
        // If it's a real authentication error (e.g. wrong password, invalid login credentials), fail immediately
        if (!msg.includes('fetch') && !msg.includes('network') && !msg.includes('connection')) {
          throw err;
        }
        authError = err;
      }
    }

    // 2. Offline / Seeded Account Credential Verification
    // Check local credentials or seeded cohort credentials
    const localCreds = this.getLocalCredentials();
    const storedPassword = localCreds[trimmedEmail];
    const isCohortStudent = trimmedEmail.endsWith('@bmsce.ac.in') || trimmedEmail.endsWith('@inst.edu');

    let expectedPassword = storedPassword;
    if (!expectedPassword) {
      if (trimmedEmail === 'analyst@academicpulse.io') {
        expectedPassword = 'AcademicPulse2026!';
      } else if (trimmedEmail === 'student.demo@academicpulse.edu' || isCohortStudent) {
        expectedPassword = 'StudentPulse2026!';
      }
    }

    if (!expectedPassword) {
      if (authError) throw authError;
      throw new Error('No account found with this email. Please register first or verify your email address.');
    }

    if (password !== expectedPassword) {
      throw new Error('Invalid password. Please check your credentials and try again.');
    }

    // Password verified! Find or construct offline profile
    const registry = this.getProfilesRegistry();
    let verifiedProfile = registry.find((p) => p.email.toLowerCase() === trimmedEmail);

    if (!verifiedProfile) {
      if (trimmedEmail === DEFAULT_ADMIN_PROFILE.email) {
        verifiedProfile = DEFAULT_ADMIN_PROFILE;
      } else if (trimmedEmail === DEFAULT_DEMO_STUDENT.email) {
        verifiedProfile = DEFAULT_DEMO_STUDENT;
      } else {
        verifiedProfile = {
          id: `usr-${Date.now()}`,
          email: trimmedEmail,
          name: trimmedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          studentId: isAdmin ? 'RES-01' : 'STU-' + Math.floor(1000 + Math.random() * 9000),
          department: isAdmin ? 'Cross-Institute Workload Research Lab' : 'Computer Science & Engineering',
          semester: isAdmin ? 0 : 5,
          targetGpa: isAdmin ? 10.0 : 8.5,
          dailyTargetHours: isAdmin ? 8.0 : 3.5,
          avatarColor: isAdmin ? '#059669' : '#3b49df',
          role: isAdmin ? 'admin' : 'student',
          createdAt: new Date().toISOString(),
        };
      }
    }

    this.setActiveUser(verifiedProfile);
    return { user: verifiedProfile, isOnline };
  }

  /**
   * Attempts Google OAuth sign-in via Supabase.
   * Catches unsupported provider error if Google OAuth is disabled in the Supabase Dashboard,
   * returning clear and actionable guidance.
   */
  public static async signInWithGoogle(): Promise<{ user: UserProfile; isOnline: boolean }> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });

      if (error) {
        const errorMsg = error.message || '';
        const isUnsupported =
          errorMsg.toLowerCase().includes('unsupported provider') ||
          errorMsg.toLowerCase().includes('provider is not enabled') ||
          (error as any).code === 400 ||
          (error as any).status === 400;

        if (isUnsupported) {
          throw new Error(
            'Google Sign-In is not enabled on this Supabase project. To enable it, navigate to Supabase Dashboard > Authentication > Providers > Google, enable it, and configure your OAuth Client ID. In the meantime, please sign in or register with Email and Password.'
          );
        }
        throw new Error(errorMsg || 'Google sign-in request failed.');
      }

      if (data?.url && typeof window !== 'undefined') {
        window.location.href = data.url;
        return { user: DEFAULT_DEMO_STUDENT, isOnline: true };
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error('Google sign-in could not be completed. Please use email and password.');
    }

    throw new Error('Google OAuth did not provide a redirection URL.');
  }

  public static loginAsDemoStudent(): UserProfile {
    this.setActiveUser(DEFAULT_DEMO_STUDENT);
    return DEFAULT_DEMO_STUDENT;
  }

  public static loginAsAdmin(): UserProfile {
    this.setActiveUser(DEFAULT_ADMIN_PROFILE);
    return DEFAULT_ADMIN_PROFILE;
  }

  /**
   * Registers a brand-new student account with strict password validation.
   * New accounts start with clean, isolated workspaces.
   */
  public static async signUp(
    email: string,
    password: string,
    details?: Partial<UserProfile>
  ): Promise<{ user: UserProfile; isOnline: boolean }> {
    const trimmedEmail = email?.trim().toLowerCase();
    if (!trimmedEmail) {
      throw new Error('Please enter a valid university email address.');
    }
    if (!password || password.trim().length === 0) {
      throw new Error('Password is required to register an account.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    if (!details?.name || !details.name.trim()) {
      throw new Error('Please enter your full name.');
    }

    // Check if account already exists in registry
    const registry = this.getProfilesRegistry();
    if (registry.some((p) => p.email.toLowerCase() === trimmedEmail)) {
      throw new Error('An account with this email address already exists. Please sign in instead.');
    }

    let isOnline = false;
    let supabaseUserId: string | null = null;

    // Try Supabase Auth registration
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            name: details.name.trim(),
            studentId: details.studentId?.trim(),
            department: details.department?.trim() || 'Computer Science & Engineering',
            semester: details.semester || 5,
            targetGpa: details.targetGpa || 8.5,
            role: details.role || 'student',
          },
        },
      });

      if (error) {
        const msg = error.message?.toLowerCase() || '';
        const isNetworkOrRateLimit =
          msg.includes('fetch') ||
          msg.includes('network') ||
          msg.includes('rate limit');
        if (!isNetworkOrRateLimit) {
          throw new Error(error.message);
        }
        console.warn('Supabase cloud signup rate-limited or unavailable, creating authenticated local profile:', error.message);
      } else if (data.user) {
        isOnline = true;
        supabaseUserId = data.user.id;
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        const msg = err.message.toLowerCase();
        if (!msg.includes('fetch') && !msg.includes('network')) {
          throw err;
        }
      }
    }

    const isAdmin = details?.role === 'admin' || trimmedEmail.includes('admin') || trimmedEmail.includes('analyst');
    const newProfile: UserProfile = {
      id: supabaseUserId || `usr-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      email: trimmedEmail,
      name: details.name.trim(),
      studentId: details?.studentId?.trim() || (isAdmin ? 'RES-01' : 'STU-' + Math.floor(1000 + Math.random() * 9000)),
      department: details?.department?.trim() || (isAdmin ? 'Cross-Institute Workload Research Lab' : 'Computer Science & Engineering'),
      semester: details?.semester ?? (isAdmin ? 0 : 5),
      targetGpa: details?.targetGpa ?? (isAdmin ? 10.0 : 8.5),
      dailyTargetHours: details?.dailyTargetHours || (isAdmin ? 8.0 : 3.5),
      avatarColor: details?.avatarColor || (isAdmin ? '#059669' : '#3b49df'),
      role: (details?.role as UserRole) || (isAdmin ? 'admin' : 'student'),
      createdAt: new Date().toISOString(),
      bio: details?.bio,
      phone: details?.phone,
    };

    // Save local credential for offline validation
    this.saveLocalCredential(trimmedEmail, password);
    this.setActiveUser(newProfile);

    // Initialize clean empty workspace for this new student
    LocalStorageRepository.initializeIfEmpty(newProfile.id);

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
