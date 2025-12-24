
import React, { useState, useEffect, useMemo } from 'react';
import { getStudents, getClasses, getEnrollments, getPlans, saveEnrollments } from '../../services/database';
import { Student, ClassSchedule, Enrollment, Plan } from '../../types';

const StudentBilling: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [classes, setClasses] = useState<ClassSchedule[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setStudents(getStudents());
        setClasses(getClasses());
        setEnrollments(getEnrollments());
        setPlans(getPlans());
    };

    const handleMarkAsPaid = (enrollmentId: string) => {
        const allEnrollments = getEnrollments();
        const updatedEnrollments = allEnrollments.map((e): Enrollment =>
            e.id === enrollmentId ? { ...e, paymentStatus: 'Paid' } : e
        );
        saveEnrollments(updatedEnrollments);
        loadData();
    };

    const billingData = useMemo(() => {
        const plansMap = new Map(plans.map(p => [p.id, p]));
        const studentsMap = new Map(students.map(s => [s.id, s]));

        return enrollments
            .map(enrollment => {
                const plan = plansMap.get(enrollment.planId);
                const student = studentsMap.get(enrollment.studentId);

                if (!plan || !student) return null;

                const totalClassesInPlan = plan.classDurationMinutes > 0 ? Math.floor((plan.totalHours * 60) / plan.classDurationMinutes) : 0;
                // Count 'Completed' and 'Absent' as consumed classes
                const consumedClassesCount = classes.filter(c => c.enrollmentId === enrollment.id && (c.status === 'Completed' || c.status === 'Absent')).length;

                return {
                    enrollmentId: enrollment.id,
                    studentName: student.name,
                    planName: plan.name,
                    planFee: plan.totalFee,
                    paymentStatus: enrollment.paymentStatus,
                    progress: `${consumedClassesCount} / ${totalClassesInPlan}`,
                };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
            .sort((a, b) => (a.paymentStatus === 'Unpaid' ? -1 : 1) - (b.paymentStatus === 'Unpaid' ? -1 : 1) || a.studentName.localeCompare(b.studentName)); 
    }, [enrollments, plans, students, classes]);

    const getStatusChip = (status: 'Paid' | 'Unpaid') => {
        if (status === 'Paid') {
            return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Paid</span>;
        }
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">Unpaid</span>;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Student Plan Billing</h2>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                            <th className="p-4 text-gray-700">Student</th>
                            <th className="p-4 text-gray-700">Plan</th>
                            <th className="p-4 text-gray-700">Progress (Classes)</th>
                            <th className="p-4 text-gray-700">Total Fee</th>
                            <th className="p-4 text-gray-700">Payment Status</th>
                            <th className="p-4 text-gray-700">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {billingData.map(data => (
                            <tr key={data.enrollmentId} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 font-semibold text-gray-900">{data.studentName}</td>
                                <td className="p-4 text-gray-600">{data.planName}</td>
                                <td className="p-4 text-center text-gray-600">{data.progress}</td>
                                <td className="p-4 font-bold text-green-600">${data.planFee.toFixed(2)}</td>
                                <td className="p-4">{getStatusChip(data.paymentStatus)}</td>
                                <td className="p-4">
                                    {data.paymentStatus === 'Unpaid' && (
                                        <button
                                            onClick={() => handleMarkAsPaid(data.enrollmentId)}
                                            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-500 transition shadow-sm"
                                        >
                                            Mark as Paid
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {billingData.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center p-8 text-gray-400">No student enrollments found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentBilling;
