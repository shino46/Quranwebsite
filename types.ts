
export enum Role {
  Admin = 'ADMIN',
  Teacher = 'TEACHER',
  Student = 'STUDENT',
}

export enum AttendanceStatus {
  Present = 'PRESENT',
  Absent = 'ABSENT',
  Late = 'LATE',
  ExcusedAbsence = 'EXCUSED_ABSENCE',
}

export interface Plan {
  id: string;
  name: string;
  totalHours: number;
  classDurationMinutes: number;
  totalFee: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  planId: string;
  teacherId: string;
  startDate: string; // ISO
  endDate: string; // ISO
  status: 'Active' | 'Expired' | 'Cancelled';
  days: number[]; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  paymentStatus: 'Paid' | 'Unpaid';
}


export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Should be hashed in a real app
  role: Role;
  phone?: string;
  address?: string;
}

export interface Student extends User {
  grade: string;
  parentName?: string;
  emergencyContact?: string;
}

export interface Teacher extends User {
  subject: string;
  hourlyRate?: number;
  contractDate?: string; // ISO String
  qualifications?: string;
  dateOfBirth?: string; // ISO String
  status?: 'Active' | 'Inactive';
}

export type AppUser = Student | Teacher | User;

export interface ClassSchedule {
  id: string;
  title: string;
  teacherId: string;
  studentIds: string[];
  dateTime: string; // ISO string
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Absent' | 'Leave' | 'Pending Reschedule';
  enrollmentId?: string;
  durationMinutes?: number;
  note?: string; // For leave reasons or other notes
}

export interface Attendance {
  classId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export enum AssignmentStatus {
  PendingApproval = 'PENDING_APPROVAL',
  Approved = 'APPROVED',
  Rejected = 'REJECTED',
  Emailed = 'EMAILED',
}

export interface Assignment {
  id: string;
  title: string;
  content: string;
  createdBy: string; // user id (admin or teacher)
  creatorName: string;
  recipientIds: string[]; // can be student or teacher ids
  status: AssignmentStatus;
  createdAt: string; // ISO string
  classId?: string; // Optional link to a specific class schedule
  attachment?: string; // Base64 data URI
  attachmentType?: string; // MIME type for proper rendering
}

export interface FeeSettings {
    studentFeePerClass: number;
    teacherPayoutPerClass: number;
}
