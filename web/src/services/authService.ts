import { UserProfile, UserRole } from '../types';
import { supabase } from '../integrations/supabase/client';
import { safeStorage } from './storageService';

const ACTIVE_USER_KEY = 'academicpulse_active_user_id';
const PROFILES_REGISTRY_KEY = 'academicpulse_profiles_registry';

// Default primary student account
export const DEFAULT_STUDENT_PROFILE: UserProfile = {
  id: 'usr-divyansh',
  email: 'divyanshduggad.cs24@bmsce.ac.in',
  name: 'Divyansh Duggad',
  studentId: '1BM22CS024',
  department: 'Computer Science & Engineering',
  semester: 5,
  targetGpa: 9.4,
  dailyTargetHours: 4.0,
  avatarColor: '#3b49df',
  role: 'student',
  createdAt: '2024-08-15T09:00:00Z',
  phone: '+91 7898538631',
  bio: 'CSE 5th Semester · Specializing in Systems, Algorithms & AI Workload Optimization',
};

// Default Admin account
export const DEFAULT_ADMIN_PROFILE: UserProfile = {
  id: 'usr-admin-dean',
  email: 'dean.academics@academicpulse.edu',
  name: 'Dr. R. K. Sharma',
  studentId: 'FAC-CSE-01',
  department: 'Academic Planning & Deanery',
  semester: 0,
  targetGpa: 10.0,
  dailyTargetHours: 8.0,
  avatarColor: '#059669',
  role: 'admin',
  createdAt: '2023-01-10T08:00:00Z',
  bio: 'Dean of Academic Affairs & Professor of Computer Science',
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
    const initial = [DEFAULT_STUDENT_PROFILE, DEFAULT_ADMIN_PROFILE];
    this.saveProfilesRegistry(initial);
    return initial;
  }

  public static saveProfilesRegistry(profiles: UserProfile[]) {
    safeStorage.setItem(PROFILES_REGISTRY_KEY, JSON.stringify(profiles));
  }

  public static getActiveUser(): UserProfile | null {
    const activeId = safeStorage.getItem(ACTIVE_USER_KEY);
    const registry = this.getProfilesRegistry();

    if (activeId) {
      const found = registry.find((u) => u.id === activeId);
      if (found) return found;
    }

    // Default to the primary student profile if not set
    this.setActiveUser(DEFAULT_STUDENT_PROFILE);
    return DEFAULT_STUDENT_PROFILE;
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
            studentId: data.user.user_metadata?.studentId || '1BM22CS' + Math.floor(100 + Math.random() * 900),
            department: data.user.user_metadata?.department || 'Computer Science & Engineering',
            semester: data.user.user_metadata?.semester || 5,
            targetGpa: data.user.user_metadata?.targetGpa || 8.5,
            dailyTargetHours: 3.5,
            avatarColor: '#3b49df',
            role: trimmedEmail.includes('admin') || trimmedEmail.includes('dean') ? 'admin' : 'student',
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
    const isSpecialAdmin = trimmedEmail.includes('admin') || trimmedEmail.includes('dean');
    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: trimmedEmail,
      name: trimmedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      studentId: isSpecialAdmin ? 'FAC-CSE-09' : '1BM22CS' + Math.floor(100 + Math.random() * 900),
      department: 'Computer Science & Engineering',
      semester: isSpecialAdmin ? 0 : 5,
      targetGpa: isSpecialAdmin ? 10.0 : 8.5,
      dailyTargetHours: 3.5,
      avatarColor: isSpecialAdmin ? '#059669' : '#3b49df',
      role: isSpecialAdmin ? 'admin' : 'student',
      createdAt: new Date().toISOString(),
    };

    this.setActiveUser(newProfile);
    return { user: newProfile, isOnline };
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

    const isSpecialAdmin = details?.role === 'admin' || trimmedEmail.includes('admin') || trimmedEmail.includes('dean');
    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: trimmedEmail,
      name: details?.name?.trim() || trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
      studentId: details?.studentId?.trim() || (isSpecialAdmin ? 'FAC-CSE-09' : '1BM22CS' + Math.floor(100 + Math.random() * 900)),
      department: details?.department?.trim() || 'Computer Science & Engineering',
      semester: details?.semester || (isSpecialAdmin ? 0 : 5),
      targetGpa: details?.targetGpa || (isSpecialAdmin ? 10.0 : 8.5),
      dailyTargetHours: details?.dailyTargetHours || 3.5,
      avatarColor: details?.avatarColor || (isSpecialAdmin ? '#059669' : '#3b49df'),
      role: (details?.role as UserRole) || (isSpecialAdmin ? 'admin' : 'student'),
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
}
