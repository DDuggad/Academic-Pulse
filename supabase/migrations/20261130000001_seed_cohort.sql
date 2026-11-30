-- ==============================================================================
-- AcademicPulse: 20-Student Cohort Baseline Seed Dataset
-- Schema Migration: 20261130000001_seed_cohort.sql
-- ==============================================================================

INSERT INTO public.student_cohort (
  id,
  name,
  student_id,
  department,
  semester,
  target_gpa,
  current_workload_score,
  workload_level,
  average_marks,
  on_time_rate,
  completed_tasks,
  pending_tasks,
  perceived_pressure,
  burnout_risk_index,
  total_planned_hours
) VALUES
  ('usr-student-01', 'Aditya Verma', '1BM22CS024', 'Computer Science & Engineering', 5, 8.9, 72, 'Heavy', 84.5, 92, 11, 4, 'Moderate', 48, 14.0),
  ('usr-priya', 'Priya Nair', '1BM22CS045', 'Computer Science & Engineering', 5, 7.2, 86, 'Extreme', 71.0, 68, 6, 9, 'Critical', 74, 18.5),
  ('usr-rohit', 'Rohit Sharma', '1BM22CS058', 'Computer Science & Engineering', 5, 9.3, 44, 'Light', 93.0, 98, 14, 2, 'Low', 22, 12.0),
  ('usr-ananya', 'Ananya Deshmukh', '1BM22CS062', 'Computer Science & Engineering', 5, 8.5, 58, 'Moderate', 82.0, 88, 10, 5, 'Moderate', 42, 13.5),
  ('usr-vikram', 'Vikram Aditya', '1BM22CS074', 'Computer Science & Engineering', 5, 8.1, 64, 'Moderate', 79.5, 82, 9, 6, 'Moderate', 50, 15.0),
  ('usr-sneha', 'Sneha Reddy', '1BM22CS083', 'Computer Science & Engineering', 5, 9.1, 48, 'Moderate', 91.0, 96, 13, 3, 'Low', 26, 12.5),
  ('usr-arjun', 'Arjun Patel', '1BM22CS091', 'Computer Science & Engineering', 5, 7.4, 78, 'Heavy', 73.0, 72, 7, 8, 'High', 65, 17.0),
  ('usr-kavya', 'Kavya Iyer', '1BM22CS102', 'Computer Science & Engineering', 5, 8.7, 52, 'Moderate', 86.0, 90, 11, 4, 'Moderate', 38, 13.0),
  ('usr-siddharth', 'Siddharth Rao', '1BM22CS115', 'Computer Science & Engineering', 5, 8.4, 61, 'Moderate', 81.0, 85, 9, 5, 'Moderate', 46, 14.0),
  ('usr-pooja', 'Pooja Hegde', '1BM22CS121', 'Computer Science & Engineering', 5, 8.9, 54, 'Moderate', 87.5, 93, 12, 3, 'Low', 32, 13.5),
  ('usr-manish', 'Manish Tiwari', '1BM22CS130', 'Computer Science & Engineering', 5, 7.8, 69, 'Heavy', 76.0, 78, 8, 7, 'Moderate', 55, 16.0),
  ('usr-divya', 'Divya Krishnan', '1BM22CS138', 'Computer Science & Engineering', 5, 9.4, 42, 'Light', 94.5, 100, 15, 1, 'Low', 18, 11.5),
  ('usr-aditya-j', 'Aditya Joshi', '1BM22CS144', 'Computer Science & Engineering', 5, 6.9, 88, 'Extreme', 68.0, 62, 5, 10, 'Critical', 78, 19.0),
  ('usr-neha', 'Neha Gupta', '1BM22CS150', 'Computer Science & Engineering', 5, 8.6, 56, 'Moderate', 84.0, 89, 10, 4, 'Moderate', 40, 13.0),
  ('usr-varun', 'Varun Shenoy', '1BM22CS155', 'Computer Science & Engineering', 5, 7.1, 82, 'Extreme', 70.0, 66, 6, 9, 'High', 70, 18.0),
  ('usr-tanvi', 'Tanvi Bhat', '1BM22CS160', 'Computer Science & Engineering', 5, 7.5, 75, 'Heavy', 74.0, 75, 7, 7, 'High', 62, 16.5),
  ('usr-shreya', 'Shreya Mathur', '1BM22CS164', 'Computer Science & Engineering', 5, 9.0, 46, 'Moderate', 89.0, 95, 12, 3, 'Low', 28, 12.0),
  ('usr-rahul', 'Rahul Dravid', '1BM22CS177', 'Computer Science & Engineering', 5, 8.1, 63, 'Moderate', 80.0, 84, 9, 6, 'Moderate', 48, 14.5),
  ('usr-meera', 'Meera Nambiar', '1BM22CS185', 'Computer Science & Engineering', 5, 8.8, 50, 'Moderate', 87.0, 91, 11, 4, 'Low', 34, 13.0),
  ('usr-karthik', 'Karthik Swamy', '1BM22CS192', 'Computer Science & Engineering', 5, 6.8, 91, 'Extreme', 66.5, 58, 4, 11, 'Critical', 82, 20.0)
ON CONFLICT (id) DO UPDATE SET
  current_workload_score = EXCLUDED.current_workload_score,
  workload_level = EXCLUDED.workload_level,
  average_marks = EXCLUDED.average_marks,
  on_time_rate = EXCLUDED.on_time_rate,
  completed_tasks = EXCLUDED.completed_tasks,
  pending_tasks = EXCLUDED.pending_tasks,
  perceived_pressure = EXCLUDED.perceived_pressure,
  burnout_risk_index = EXCLUDED.burnout_risk_index,
  last_synced = timezone('utc'::text, now());
