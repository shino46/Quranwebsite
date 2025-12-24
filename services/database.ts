
import { AppUser, Role, ClassSchedule, Assignment, FeeSettings, AssignmentStatus, Attendance, Student, Teacher, AttendanceStatus, Plan, Enrollment } from '../types';
import { ADMIN_USER, INITIAL_TEACHERS, INITIAL_STUDENTS, INITIAL_ASSIGNMENTS, INITIAL_PLANS, INITIAL_ENROLLMENTS } from '../constants';
import { generateClassesForEnrollment } from '../utils/classGenerator';

const DB_KEYS = {
    USERS: 'quran_academy_users',
    CLASSES: 'quran_academy_classes',
    ASSIGNMENTS: 'quran_academy_assignments',
    FEES: 'quran_academy_fees',
    ATTENDANCE: 'quran_academy_attendance',
    PLANS: 'quran_academy_plans',
    ENROLLMENTS: 'quran_academy_enrollments',
};

// --- Generic Helpers ---
const getData = <T,>(key: string): T => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
};

const saveData = <T,>(key:string, data: T) => {
    localStorage.setItem(key, JSON.stringify(data));
};


/**
 * Synchronizes the state of enrollments and classes.
 * It automatically expires enrollments if all hours are completed
 * and cancels future scheduled classes for those expired enrollments.
 */
const syncSystemState = () => {
    const enrollments = getData<Enrollment[]>(DB_KEYS.ENROLLMENTS);
    const classes = getData<ClassSchedule[]>(DB_KEYS.CLASSES);
    const plans = getData<Plan[]>(DB_KEYS.PLANS);
    const plansMap = new Map(plans.map(p => [p.id, p]));
    let enrollmentsHaveChanged = false;
    let classesHaveChanged = false;

    // First pass: Update enrollment statuses based on hour completion
    const updatedEnrollments = enrollments.map(enrollment => {
        if (enrollment.status !== 'Active') {
            return enrollment; // Only process active enrollments
        }

        const plan = plansMap.get(enrollment.planId);
        if (!plan || plan.totalHours <= 0) {
            return enrollment;
        }

        // Count both Completed and Absent as "used" sessions/hours
        const completedMinutes = classes
            .filter(c => c.enrollmentId === enrollment.id && (c.status === 'Completed' || c.status === 'Absent'))
            .reduce((sum, c) => sum + (c.durationMinutes || 0), 0);

        const totalMinutesInPlan = plan.totalHours * 60;

        if (completedMinutes >= totalMinutesInPlan) {
            enrollmentsHaveChanged = true;
            return { ...enrollment, status: 'Expired' };
        }
        
        return enrollment;
    });

    // Second pass: Cancel future classes for newly expired enrollments
    const expiredEnrollmentIds = new Set(
        updatedEnrollments.filter(e => e.status === 'Expired').map(e => e.id)
    );

    if (expiredEnrollmentIds.size > 0) {
        const updatedClasses = classes.map(cls => {
            // Check if this class belongs to an expired enrollment and is still scheduled
            if (cls.enrollmentId && expiredEnrollmentIds.has(cls.enrollmentId) && cls.status === 'Scheduled') {
                classesHaveChanged = true;
                return { ...cls, status: 'Cancelled' };
            }
            return cls;
        });

        if (classesHaveChanged) {
            saveData(DB_KEYS.CLASSES, updatedClasses);
        }
    }

    if (enrollmentsHaveChanged) {
        saveData(DB_KEYS.ENROLLMENTS, updatedEnrollments);
    }
};


// --- Initialization ---
export const initializeDatabase = () => {
    if (!localStorage.getItem(DB_KEYS.USERS)) {
        const initialUsers = [ADMIN_USER, ...INITIAL_TEACHERS, ...INITIAL_STUDENTS];
        localStorage.setItem(DB_KEYS.USERS, JSON.stringify(initialUsers));
    }
     if (!localStorage.getItem(DB_KEYS.PLANS)) {
        localStorage.setItem(DB_KEYS.PLANS, JSON.stringify(INITIAL_PLANS));
    }
    if (!localStorage.getItem(DB_KEYS.ENROLLMENTS)) {
        localStorage.setItem(DB_KEYS.ENROLLMENTS, JSON.stringify(INITIAL_ENROLLMENTS));
    }
    if (!localStorage.getItem(DB_KEYS.CLASSES)) {
        let initialClasses: ClassSchedule[] = [];
        const enrollments = INITIAL_ENROLLMENTS;
        const plans = INITIAL_PLANS;
        
        enrollments.forEach(enrollment => {
            const plan = plans.find(p => p.id === enrollment.planId);
            if(plan) {
                const generatedClasses = generateClassesForEnrollment(enrollment, plan);
                initialClasses = [...initialClasses, ...generatedClasses];
            }
        });
        
        // Add a manually created completed class for attendance data
        const completedClass: ClassSchedule = {
            id: 'class-003',
            title: 'Advanced Tajweed',
            teacherId: 'teacher-001',
            studentIds: ['student-001'],
            dateTime: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
            status: 'Completed',
            durationMinutes: 45,
            enrollmentId: 'enroll-001',
        };
        initialClasses.push(completedClass);

        localStorage.setItem(DB_KEYS.CLASSES, JSON.stringify(initialClasses));
    }
    if (!localStorage.getItem(DB_KEYS.ASSIGNMENTS)) {
        localStorage.setItem(DB_KEYS.ASSIGNMENTS, JSON.stringify(INITIAL_ASSIGNMENTS));
    }
    if (!localStorage.getItem(DB_KEYS.FEES)) {
        // This is now legacy, but kept for potential other uses. Plan-based fees are the primary method.
        localStorage.setItem(DB_KEYS.FEES, JSON.stringify({ studentFeePerClass: 20, teacherPayoutPerClass: 25 }));
    }
    if (!localStorage.getItem(DB_KEYS.ATTENDANCE)) {
        const classes = JSON.parse(localStorage.getItem(DB_KEYS.CLASSES) || '[]');
        const completedClass = classes.find((c: ClassSchedule) => c.status === 'Completed');

        if (completedClass) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const attendanceDate = yesterday.toISOString().split('T')[0];
            const initialAttendance: Attendance[] = completedClass.studentIds.map((studentId: string, index: number) => ({
                classId: completedClass.id,
                studentId: studentId,
                date: attendanceDate,
                status: index % 2 === 0 ? AttendanceStatus.Present : AttendanceStatus.Absent,
            }));
             localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(initialAttendance));
        } else {
            localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify([]));
        }
    }

    // Run system sync on every app load to ensure statuses are up-to-date
    syncSystemState();
};


// --- User Management ---
export const getUsers = (): AppUser[] => getData<AppUser[]>(DB_KEYS.USERS);
export const saveUsers = (users: AppUser[]) => saveData<AppUser[]>(DB_KEYS.USERS, users);
export const getStudents = (): Student[] => getUsers().filter(u => u.role === Role.Student) as Student[];
export const getTeachers = (): Teacher[] => getUsers().filter(u => u.role === Role.Teacher) as Teacher[];

// --- Class Management ---
export const getClasses = (): ClassSchedule[] => getData<ClassSchedule[]>(DB_KEYS.CLASSES);
export const saveClasses = (classes: ClassSchedule[]) => saveData<ClassSchedule[]>(DB_KEYS.CLASSES, classes);

// --- Assignment Management ---
export const getAssignments = (): Assignment[] => getData<Assignment[]>(DB_KEYS.ASSIGNMENTS);
export const saveAssignments = (assignments: Assignment[]) => saveData<Assignment[]>(DB_KEYS.ASSIGNMENTS, assignments);

// --- Fee Management (Legacy) ---
export const getFeeSettings = (): FeeSettings => {
    const data = localStorage.getItem(DB_KEYS.FEES);
    return data ? JSON.parse(data) : { studentFeePerClass: 0, teacherPayoutPerClass: 0 };
};
export const saveFeeSettings = (settings: FeeSettings) => saveData<FeeSettings>(DB_KEYS.FEES, settings);

// --- Attendance Management ---
export const getAttendance = (): Attendance[] => getData<Attendance[]>(DB_KEYS.ATTENDANCE);
export const saveAttendance = (attendance: Attendance[]) => saveData<Attendance[]>(DB_KEYS.ATTENDANCE, attendance);

// --- Plan Management ---
export const getPlans = (): Plan[] => getData<Plan[]>(DB_KEYS.PLANS);
export const savePlans = (plans: Plan[]) => saveData<Plan[]>(DB_KEYS.PLANS, plans);
export const getEnrollments = (): Enrollment[] => getData<Enrollment[]>(DB_KEYS.ENROLLMENTS);
export const saveEnrollments = (enrollments: Enrollment[]) => saveData<Enrollment[]>(DB_KEYS.ENROLLMENTS, enrollments);
