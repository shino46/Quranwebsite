
import React, { useState, useEffect, useMemo } from 'react';
import { getStudents, getTeachers, getClasses, getAssignments, getEnrollments, getPlans } from '../../services/database';
import { Student, Teacher, ClassSchedule, Assignment, AssignmentStatus, Enrollment, Plan } from '../../types';

interface AdminOverviewProps {
    setView: (view: 'overview' | 'students' | 'teachers' | 'classes' | 'plans' | 'student-billing' | 'teacher-payroll' | 'assignments' | 'attendance') => void;
}

const AdminOverview: React.FC<AdminOverviewProps> = ({ setView }) => {
    const [students, setStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [classes, setClasses] = useState<ClassSchedule[]>([]);
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);


    useEffect(() => {
        setStudents(getStudents());
        setTeachers(getTeachers());
        setClasses(getClasses());
        setAssignments(getAssignments());
        setEnrollments(getEnrollments());
        setPlans(getPlans());
    }, []);

    const stats = useMemo(() => {
        const activeTeachers = teachers.filter(t => t.status === 'Active').length;
        const scheduledClasses = classes.filter(c => c.status === 'Scheduled').length;
        return {
            totalStudents: students.length,
            activeTeachers,
            scheduledClasses,
        };
    }, [students, teachers, classes]);
    
    // Show recent assignments (top 5)
    const recentAssignments = useMemo(() => {
        return [...assignments]
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0,5);
    }, [assignments]);
    
    const studentsWithLowPlans = useMemo(() => {
        return enrollments
            .filter(e => e.status === 'Active')
            .map(e => {
                const student = students.find(s => s.id === e.studentId);
                const plan = plans.find(p => p.id === e.planId);
                if (!plan || !student) return null;

                const totalClassesInPlan = Math.floor((plan.totalHours * 60) / plan.classDurationMinutes);
                const completedClassesCount = classes.filter(c => c.enrollmentId === e.id && c.status === 'Completed').length;
                const remainingClasses = totalClassesInPlan - completedClassesCount;
                
                if (remainingClasses <= 5 && remainingClasses > 0) {
                     return {
                        enrollmentId: e.id,
                        studentName: student.name,
                        planName: plan.name,
                        remainingClasses: remainingClasses,
                    };
                }
                return null;
            })
            .filter((e): e is NonNullable<typeof e> => e !== null)
            .slice(0, 5);
    }, [enrollments, students, plans, classes]);

    const studentsWhoFinishedPlans = useMemo(() => {
        return enrollments
            .filter(e => e.status === 'Expired')
            .sort((a,b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime())
            .map(e => {
                const student = students.find(s => s.id === e.studentId);
                const plan = plans.find(p => p.id === e.planId);
                return {
                    enrollmentId: e.id,
                    studentName: student?.name || 'N/A',
                    planName: plan?.name || 'N/A',
                }
            })
            .slice(0, 5);
    }, [enrollments, students, plans]);


    return (
        <div className="space-y-8">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg text-gray-500">Total Students</h3>
                    <p className="text-4xl font-bold text-gray-900">{stats.totalStudents}</p>
                </div>
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg text-gray-500">Active Teachers</h3>
                    <p className="text-4xl font-bold text-gray-900">{stats.activeTeachers}</p>
                </div>
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg text-gray-500">Scheduled Classes</h3>
                    <p className="text-4xl font-bold text-gray-900">{stats.scheduledClasses}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 {/* Students with Low Remaining Classes */}
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Students with Low Remaining Classes (&lt;= 5)</h3>
                    <div className="space-y-4">
                        {studentsWithLowPlans.length > 0 ? studentsWithLowPlans.map(e => (
                             <div key={e.enrollmentId} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="font-semibold text-gray-900">{e.studentName}</p>
                                <p className="text-sm text-gray-500">Plan: {e.planName}</p>
                                <p className="text-sm text-red-500 font-bold">Remaining Classes: {e.remainingClasses}</p>
                            </div>
                        )) : <p className="text-gray-400">No active students have 5 or fewer classes remaining.</p>}
                         {enrollments.length > 0 && 
                            <div className="text-right mt-4">
                                <button onClick={() => setView('plans')} className="text-blue-600 hover:text-blue-800 font-semibold">Manage Enrollments</button>
                            </div>
                         }
                    </div>
                </div>

                {/* Students Who Finished Their Plans */}
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Students Who Finished Their Plans</h3>
                    <div className="space-y-4">
                        {studentsWhoFinishedPlans.length > 0 ? studentsWhoFinishedPlans.map(e => (
                            <div key={e.enrollmentId} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="font-semibold text-green-600">{e.studentName}</p>
                                <p className="text-sm text-gray-500">Finished Plan: {e.planName}</p>
                                <p className="text-sm text-blue-600 cursor-pointer hover:underline" onClick={() => setView('plans')}>Ready for renewal</p>
                            </div>
                        )) : <p className="text-gray-400">No plans have been recently completed.</p>}
                    </div>
                </div>
            </div>
             <div className="grid grid-cols-1">
                 {/* Recent Assignments */}
                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Assignments & Reports</h3>
                    <div className="space-y-4">
                        {recentAssignments.length > 0 ? recentAssignments.map(a => (
                             <div key={a.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-gray-900">{a.title}</p>
                                    <p className="text-sm text-gray-500">By: {a.creatorName} | <span className="text-gray-400">{new Date(a.createdAt).toLocaleDateString()}</span></p>
                                </div>
                                <button onClick={() => setView('assignments')} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100">View</button>
                            </div>
                        )) : <p className="text-gray-400">No assignments found.</p>}
                         {recentAssignments.length > 0 && 
                            <div className="text-right mt-4">
                                <button onClick={() => setView('assignments')} className="text-blue-600 hover:text-blue-800 font-semibold">Manage All</button>
                            </div>
                         }
                    </div>
                </div>
             </div>
        </div>
    );
};

export default AdminOverview;
