import { Role, User, Teacher, Student, ClassSchedule, Assignment, AssignmentStatus, Plan, Enrollment } from './types';

export const ADMIN_USER: User = {
  id: 'admin-001',
  name: 'Admin',
  email: 'quranblessing4@gmail.com',
  password: 'quranadmin@#2026',
  role: Role.Admin,
};

export const INITIAL_TEACHERS: Teacher[] = [
  { id: 'teacher-001', name: 'Dr. Yusuf Islam', email: 'yusuf@quranacademy.com', password: 'password', role: Role.Teacher, subject: 'Tajweed', phone: '987-654-3210', address: '456 Quran Rd, Mecca', hourlyRate: 30, contractDate: new Date('2022-08-01').toISOString(), qualifications: 'PhD in Islamic Studies', dateOfBirth: new Date('1975-05-10').toISOString(), status: 'Active' },
  { id: 'teacher-002', name: 'Sr. Fatima Ali', email: 'fatima@quranacademy.com', password: 'password', role: Role.Teacher, subject: 'Tafsir', phone: '987-123-4567', address: '789 Sunnah Ln, Medina', hourlyRate: 35, contractDate: new Date('2021-09-15').toISOString(), qualifications: 'Masters in Tafsir', dateOfBirth: new Date('1982-11-20').toISOString(), status: 'Active' },
];

export const INITIAL_STUDENTS: Student[] = [
  { id: 'student-001', name: 'Ahmad Khan', email: 'ahmad@email.com', password: 'password', role: Role.Student, grade: 'Level 1', phone: '123-456-7890', address: '123 Mecca St, Medina', parentName: 'Abdullah Khan', emergencyContact: '111-222-3333' },
  { id: 'student-002', name: 'Zainab Begum', email: 'zainab@email.com', password: 'password', role: Role.Student, grade: 'Level 1', parentName: 'Mohammed Begum', emergencyContact: '111-222-4444' },
  { id: 'student-003', name: 'Omar Sharif', email: 'omar@email.com', password: 'password', role: Role.Student, grade: 'Level 2', phone: '321-654-0987', address: '321 Iman Way, Mecca', parentName: 'Ali Sharif', emergencyContact: '222-333-5555' },
  { id: 'student-004', name: 'Aisha Jameel', email: 'aisha@email.com', password: 'password', role: Role.Student, grade: 'Level 2', parentName: 'Ibrahim Jameel', emergencyContact: '222-333-6666' },
];

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'plan-10-hour',
    name: '10 Hour Package',
    totalHours: 10,
    classDurationMinutes: 30,
    totalFee: 250,
  },
  {
    id: 'plan-20-hour',
    name: '20 Hour Package',
    totalHours: 20,
    classDurationMinutes: 45,
    totalFee: 450,
  },
];

const enrollmentStartDate = new Date();
const enrollmentEndDate = new Date();
enrollmentEndDate.setMonth(enrollmentEndDate.getMonth() + 1);

export const INITIAL_ENROLLMENTS: Enrollment[] = [
    {
        id: 'enroll-001',
        studentId: 'student-001',
        planId: 'plan-10-hour',
        teacherId: 'teacher-001',
        startDate: enrollmentStartDate.toISOString(),
        endDate: enrollmentEndDate.toISOString(),
        status: 'Active',
        days: [1, 3, 5], // Mon, Wed, Fri
        paymentStatus: 'Unpaid',
    },
    {
        id: 'enroll-002',
        studentId: 'student-004',
        planId: 'plan-20-hour',
        teacherId: 'teacher-002',
        startDate: enrollmentStartDate.toISOString(),
        endDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString(),
        status: 'Active',
        days: [2, 4], // Tue, Thu
        paymentStatus: 'Paid',
    }
];


export const INITIAL_CLASSES: ClassSchedule[] = [];


export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign-001',
    title: 'Surah Al-Fatiha Recitation',
    content: 'Please record and submit your recitation of Surah Al-Fatiha, focusing on the correct makharij.',
    createdBy: 'teacher-001',
    creatorName: 'Dr. Yusuf Islam',
    recipientIds: ['student-001', 'student-002'],
    status: AssignmentStatus.PendingApproval,
    createdAt: new Date().toISOString(),
  },
   {
    id: 'assign-002',
    title: 'Weekly Staff Update',
    content: 'All teachers are required to submit their weekly progress reports by Friday. Please use the attached template.',
    createdBy: 'admin-001',
    creatorName: 'Admin',
    recipientIds: ['teacher-001', 'teacher-002'],
    status: AssignmentStatus.Approved,
    createdAt: new Date().toISOString(),
  }
];