-- ==============================================================================
-- AcademicPulse: Intelligent Academic Workload Analytics & Adaptive Planning System
-- Schema Migration: 20261130000000_academicpulse_schema.sql
-- Supports Supabase Native Auth, Google OAuth, and Firebase Role Claims
-- ==============================================================================

-- 1. PROFILES TABLE (Stores student and researcher profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  student_id text,
  department text DEFAULT 'Computer Science & Engineering',
  semester integer DEFAULT 5,
  target_gpa numeric(3, 1) DEFAULT 8.5,
  daily_target_hours numeric(3, 1) DEFAULT 3.5,
  avatar_color text DEFAULT '#3b49df',
  role text DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  bio text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. STUDENT COHORT TELEMETRY TABLE (Multi-Institution Research Data)
CREATE TABLE IF NOT EXISTS public.student_cohort (
  id text PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  student_id text NOT NULL,
  department text DEFAULT 'Computer Science & Engineering',
  semester integer DEFAULT 5,
  target_gpa numeric(3, 1) DEFAULT 8.5,
  current_workload_score integer DEFAULT 50,
  workload_level text DEFAULT 'Moderate' CHECK (workload_level IN ('Light', 'Moderate', 'Heavy', 'Extreme')),
  average_marks numeric(5, 2) DEFAULT 80.0,
  on_time_rate integer DEFAULT 85,
  completed_tasks integer DEFAULT 0,
  pending_tasks integer DEFAULT 0,
  perceived_pressure text DEFAULT 'Moderate' CHECK (perceived_pressure IN ('Low', 'Moderate', 'High', 'Critical')),
  burnout_risk_index integer DEFAULT 35,
  total_planned_hours numeric(4, 1) DEFAULT 15.0,
  last_synced timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ACADEMIC TASKS TABLE
CREATE TABLE IF NOT EXISTS public.academic_tasks (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id text NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  description text,
  due_date text NOT NULL,
  due_time text,
  weightage numeric(4, 1) DEFAULT 10.0,
  difficulty text DEFAULT 'medium',
  estimated_effort_minutes integer DEFAULT 120,
  remaining_effort_minutes integer DEFAULT 120,
  progress integer DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  subtasks jsonb DEFAULT '[]'::jsonb,
  marks_obtained numeric(5, 2),
  max_marks numeric(5, 2),
  completion_date text,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. MOOD & SENTIMENT CHECK-INS TABLE
CREATE TABLE IF NOT EXISTS public.mood_checkins (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  timestamp timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  mood_state text NOT NULL,
  sentiment text NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  optional_text text,
  perceived_pressure text DEFAULT 'Moderate',
  sentiment_score numeric(3, 2) DEFAULT 0.0
);

-- 5. ASSESSMENT RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id text NOT NULL,
  assessment_type text NOT NULL,
  title text NOT NULL,
  date text NOT NULL,
  marks_obtained numeric(5, 2) NOT NULL,
  max_marks numeric(5, 2) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. STUDY PLAN ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.study_plan_items (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL,
  subject_id text NOT NULL,
  date text NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  duration_minutes integer NOT NULL,
  priority_score numeric(6, 2) NOT NULL,
  reason text NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_cohort ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plan_items ENABLE ROW LEVEL SECURITY;

-- Helper function: Is current user an institutional analyst/admin?
CREATE OR REPLACE FUNCTION public.is_analyst()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES POLICIES
CREATE POLICY "Users can read their own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR is_analyst());

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- STUDENT COHORT POLICIES (Readable by all authenticated for aggregate insights, writable by admin/service)
CREATE POLICY "Authenticated users can view cohort analytics"
  ON public.student_cohort FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can modify cohort dataset"
  ON public.student_cohort FOR ALL
  TO authenticated
  USING (is_analyst())
  WITH CHECK (is_analyst());

-- ACADEMIC TASKS POLICIES
CREATE POLICY "Users manage their own academic tasks"
  ON public.academic_tasks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR is_analyst())
  WITH CHECK (auth.uid() = user_id);

-- MOOD CHECKINS POLICIES
CREATE POLICY "Users manage their own mood check-ins"
  ON public.mood_checkins FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR is_analyst())
  WITH CHECK (auth.uid() = user_id);

-- ASSESSMENT RESULTS POLICIES
CREATE POLICY "Users manage their own assessment results"
  ON public.assessment_results FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR is_analyst())
  WITH CHECK (auth.uid() = user_id);

-- STUDY PLAN POLICIES
CREATE POLICY "Users manage their own study plans"
  ON public.study_plan_items FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR is_analyst())
  WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- AUTOMATIC PROFILE TRIGGER (ON AUTH SIGNUP)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    name,
    student_id,
    department,
    semester,
    target_gpa,
    daily_target_hours,
    avatar_color,
    role,
    bio
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'studentId', 'STU-' || floor(random() * 9000 + 1000)::text),
    COALESCE(NEW.raw_user_meta_data->>'department', 'Computer Science & Engineering'),
    COALESCE((NEW.raw_user_meta_data->>'semester')::integer, 5),
    COALESCE((NEW.raw_user_meta_data->>'targetGpa')::numeric, 8.5),
    COALESCE((NEW.raw_user_meta_data->>'dailyTargetHours')::numeric, 3.5),
    COALESCE(NEW.raw_user_meta_data->>'avatarColor', '#3b49df'),
    COALESCE(NEW.raw_user_meta_data->>'role', CASE WHEN NEW.email LIKE '%admin%' OR NEW.email LIKE '%analyst%' THEN 'admin' ELSE 'student' END),
    NEW.raw_user_meta_data->>'bio'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
