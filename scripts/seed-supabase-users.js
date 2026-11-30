import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load credentials from web/.env
const envPath = path.resolve(process.cwd(), 'web/.env');
if (!fs.existsSync(envPath)) {
  console.error('Could not find web/.env at:', envPath);
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const [k, ...v] = line.trim().split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

const url = env.VITE_SUPABASE_URL;
const secret = env.SUPABASE_SECRET_KEY;

if (!url || !secret) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SECRET_KEY in web/.env');
  process.exit(1);
}

console.log('Connecting to Supabase instance:', url);

// Seeded users (Admin + 21 Student Accounts)
const SEEDED_USERS = [
  {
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
    bio: 'Multi-Institution Academic Workload Analytics & Empirical Scheduling Evaluator',
    password: 'AcademicPulse2026!',
  },
  {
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
    bio: 'CSE 5th Semester · Exploring Adaptive Workload Scheduling',
    password: 'StudentPulse2026!',
  },
  {
    id: 'usr-aditya-v',
    email: 'aditya.verma.cs22@inst.edu',
    name: 'Aditya Verma',
    studentId: '1BM22CS024',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.9,
    dailyTargetHours: 3.5,
    avatarColor: '#3b49df',
    role: 'student',
    bio: 'CSE 5th Sem · Database Systems & Distributed Architecture interest',
  },
  {
    id: 'usr-priya',
    email: 'priya.nair.cs22@bmsce.ac.in',
    name: 'Priya Nair',
    studentId: '1BM22CS045',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 7.2,
    dailyTargetHours: 2.5,
    avatarColor: '#e11d48',
    role: 'student',
    bio: 'Balancing coursework with competitive programming · Needs adaptive study pacing',
  },
  {
    id: 'usr-rohit',
    email: 'rohit.sharma.cs22@bmsce.ac.in',
    name: 'Rohit Sharma',
    studentId: '1BM22CS058',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 9.3,
    dailyTargetHours: 4.5,
    avatarColor: '#10b981',
    role: 'student',
    bio: 'High achiever · Operating Systems and Theory of Computation specialist',
  },
  {
    id: 'usr-ananya',
    email: 'ananya.deshmukh.cs22@bmsce.ac.in',
    name: 'Ananya Deshmukh',
    studentId: '1BM22CS062',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.5,
    dailyTargetHours: 3.0,
    avatarColor: '#8b5cf6',
    role: 'student',
    bio: 'Consistent performance · Active in Algorithm design and practical labs',
  },
  {
    id: 'usr-vikram',
    email: 'vikram.aditya.cs22@bmsce.ac.in',
    name: 'Vikram Aditya',
    studentId: '1BM22CS074',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.1,
    dailyTargetHours: 3.0,
    avatarColor: '#f59e0b',
    role: 'student',
    bio: 'Hardware-software co-design enthusiast · Strong in Computer Networks',
  },
  {
    id: 'usr-sneha',
    email: 'sneha.reddy.cs22@bmsce.ac.in',
    name: 'Sneha Reddy',
    studentId: '1BM22CS083',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 9.1,
    dailyTargetHours: 4.0,
    avatarColor: '#059669',
    role: 'student',
    bio: 'Data Science & Machine Learning track · Excellent continuous assessment record',
  },
  {
    id: 'usr-arjun',
    email: 'arjun.patel.cs22@bmsce.ac.in',
    name: 'Arjun Patel',
    studentId: '1BM22CS091',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 7.4,
    dailyTargetHours: 2.0,
    avatarColor: '#dc2626',
    role: 'student',
    bio: 'Struggling with exam crunch periods · High perceived workload ahead of CIEs',
  },
  {
    id: 'usr-kavya',
    email: 'kavya.iyer.cs22@bmsce.ac.in',
    name: 'Kavya Iyer',
    studentId: '1BM22CS102',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.7,
    dailyTargetHours: 3.5,
    avatarColor: '#7c3aed',
    role: 'student',
    bio: 'Full-stack web systems and Database indexing optimization research',
  },
  {
    id: 'usr-siddharth',
    email: 'siddharth.rao.cs22@bmsce.ac.in',
    name: 'Siddharth Rao',
    studentId: '1BM22CS115',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.4,
    dailyTargetHours: 3.0,
    avatarColor: '#2563eb',
    role: 'student',
    bio: 'Robotics club lead · Manages tight project and seminar submission timelines',
  },
  {
    id: 'usr-pooja',
    email: 'pooja.hegde.cs22@bmsce.ac.in',
    name: 'Pooja Hegde',
    studentId: '1BM22CS121',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.9,
    dailyTargetHours: 4.0,
    avatarColor: '#db2777',
    role: 'student',
    bio: 'Strong algorithmic problem solver · Regular daily revision routine',
  },
  {
    id: 'usr-manish',
    email: 'manish.tiwari.cs22@bmsce.ac.in',
    name: 'Manish Tiwari',
    studentId: '1BM22CS130',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 7.8,
    dailyTargetHours: 2.5,
    avatarColor: '#d97706',
    role: 'student',
    bio: 'Works well in collaborative projects · Struggles with OS synchronization theory',
  },
  {
    id: 'usr-divya',
    email: 'divya.krishnan.cs22@bmsce.ac.in',
    name: 'Divya Krishnan',
    studentId: '1BM22CS138',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 9.4,
    dailyTargetHours: 4.5,
    avatarColor: '#047857',
    role: 'student',
    bio: 'Department topper contender · High accuracy on assessment rubrics',
  },
  {
    id: 'usr-aditya-j',
    email: 'aditya.joshi.cs22@bmsce.ac.in',
    name: 'Aditya Joshi',
    studentId: '1BM22CS144',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 6.9,
    dailyTargetHours: 2.0,
    avatarColor: '#b91c1c',
    role: 'student',
    bio: 'Repeated negative sentiment check-ins · High burnout risk detected by engine',
  },
  {
    id: 'usr-neha',
    email: 'neha.gupta.cs22@bmsce.ac.in',
    name: 'Neha Gupta',
    studentId: '1BM22CS150',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.6,
    dailyTargetHours: 3.5,
    avatarColor: '#9333ea',
    role: 'student',
    bio: 'Consistent submission record · Good time allocation across 6 subjects',
  },
  {
    id: 'usr-varun',
    email: 'varun.shenoy.cs22@bmsce.ac.in',
    name: 'Varun Shenoy',
    studentId: '1BM22CS155',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 7.1,
    dailyTargetHours: 2.5,
    avatarColor: '#ea580c',
    role: 'student',
    bio: 'Sports team captain · Requires flexible weekend study schedule generation',
  },
  {
    id: 'usr-tanvi',
    email: 'tanvi.bhat.cs22@bmsce.ac.in',
    name: 'Tanvi Bhat',
    studentId: '1BM22CS160',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 7.5,
    dailyTargetHours: 2.5,
    avatarColor: '#ca8a04',
    role: 'student',
    bio: 'At risk of deadline violations · High backlog of pending subtasks in DBMS and OS',
  },
  {
    id: 'usr-shreya',
    email: 'shreya.m.cs22@bmsce.ac.in',
    name: 'Shreya Mathur',
    studentId: '1BM22CS164',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 9.0,
    dailyTargetHours: 4.0,
    avatarColor: '#10b981',
    role: 'student',
    bio: 'High academic accuracy · Consistently scores >85% on theory and practical exams',
  },
  {
    id: 'usr-rahul',
    email: 'rahul.dravid.cs22@bmsce.ac.in',
    name: 'Rahul Dravid',
    studentId: '1BM22CS177',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.1,
    dailyTargetHours: 3.5,
    avatarColor: '#2563eb',
    role: 'student',
    bio: 'Solid database knowledge · Finds Operating Systems multithreading concepts challenging',
  },
  {
    id: 'usr-meera',
    email: 'meera.nambiar.cs22@bmsce.ac.in',
    name: 'Meera Nambiar',
    studentId: '1BM22CS185',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 8.8,
    dailyTargetHours: 4.0,
    avatarColor: '#059669',
    role: 'student',
    bio: 'Balanced academic rhythm · Maintains high on-time rate and positive sentiment',
  },
  {
    id: 'usr-karthik',
    email: 'karthik.swamy.cs22@bmsce.ac.in',
    name: 'Karthik Swamy',
    studentId: '1BM22CS192',
    department: 'Computer Science & Engineering',
    semester: 5,
    targetGpa: 6.8,
    dailyTargetHours: 2.0,
    avatarColor: '#991b1b',
    role: 'student',
    bio: 'Critical intervention needed · Multiple overdue items and frequent overwhelmed reports',
  },
];

async function seedUsers() {
  console.log(`Starting seeding of ${SEEDED_USERS.length} accounts into Supabase Auth...`);
  let createdCount = 0;
  let updatedCount = 0;
  let failedCount = 0;

  for (const student of SEEDED_USERS) {
    try {
      const res = await fetch(url + '/auth/v1/admin/users', {
        method: 'POST',
        headers: {
          'apikey': secret,
          'Authorization': 'Bearer ' + secret,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: student.email,
          password: student.password || 'StudentPulse2026!',
          email_confirm: true,
          user_metadata: {
            name: student.name,
            studentId: student.studentId,
            department: student.department,
            semester: student.semester,
            targetGpa: student.targetGpa,
            dailyTargetHours: student.dailyTargetHours,
            avatarColor: student.avatarColor,
            role: student.role,
            bio: student.bio,
          },
        }),
      });

      if (res.status === 200 || res.status === 201) {
        console.log(`✓ Created: ${student.name} (${student.email})`);
        createdCount++;
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.msg?.includes('already been registered') || data.message?.includes('already registered')) {
          console.log(`• Already exists: ${student.email}`);
          updatedCount++;
        } else {
          console.warn(`! Failed: ${student.email} - status ${res.status}:`, data.message || data.msg);
          failedCount++;
        }
      }
    } catch (err) {
      console.error(`X Error provisioning ${student.email}:`, err.message);
      failedCount++;
    }
  }

  console.log('\n--- Seeding Summary ---');
  console.log(`Successfully provisioned: ${createdCount}`);
  console.log(`Existing accounts: ${updatedCount}`);
  console.log(`Failed: ${failedCount}`);
  console.log(`Total accounts processed: ${SEEDED_USERS.length}`);
}

seedUsers();
