
import React, { useState, useEffect, useMemo } from 'react';
import { getClasses, getTeachers } from '../../services/database';
import { ClassSchedule, Teacher } from '../../types';

const TeacherPayroll: React.FC = () => {
    const [classes, setClasses] = useState<ClassSchedule[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);

    useEffect(() => {
        setClasses(getClasses());
        setTeachers(getTeachers());
    }, []);

    const teacherPaymentData = useMemo(() => {
        // Count both Completed and Absent as billable/payable classes
        const payableClasses = classes.filter(c => c.status === 'Completed' || c.status === 'Absent');
        const paymentMap: { [teacherId: string]: { name: string, classCount: number, totalMinutes: number, hourlyRate: number } } = {};
        
        const teachersMap = new Map(teachers.map(t => [t.id, t]));

        payableClasses.forEach(cls => {
            const teacher = teachersMap.get(cls.teacherId);
            if (!teacher) return;
            
            if (!paymentMap[cls.teacherId]) {
                paymentMap[cls.teacherId] = {
                    name: teacher.name,
                    classCount: 0,
                    totalMinutes: 0,
                    hourlyRate: teacher.hourlyRate || 0,
                };
            }
            
            paymentMap[cls.teacherId].classCount++;
            paymentMap[cls.teacherId].totalMinutes += cls.durationMinutes || 0;
        });

        return Object.values(paymentMap).map(data => ({
            ...data,
            totalHours: (data.totalMinutes / 60).toFixed(2),
            totalPayout: (data.totalMinutes / 60) * data.hourlyRate,
        }));
    }, [classes, teachers]);

    return (
        <div className="space-y-8">
            <div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-4">Teacher Payroll Calculation</h2>
                 <p className="text-sm text-gray-500 mb-4">This report calculates total payout based on all billable classes (Completed & Absent) in the system. For a real payroll, you would filter this by a specific date range.</p>
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-200 bg-gray-50">
                            <tr>
                                <th className="p-4 text-gray-700">Teacher Name</th>
                                <th className="p-4 text-gray-700">Billable Classes</th>
                                <th className="p-4 text-gray-700">Total Hours</th>
                                <th className="p-4 text-gray-700">Hourly Rate</th>
                                <th className="p-4 text-gray-700">Total Payout Due</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teacherPaymentData.map(data => (
                                <tr key={data.name} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="p-4 text-gray-900">{data.name}</td>
                                    <td className="p-4 text-center text-gray-600">{data.classCount}</td>
                                    <td className="p-4 text-center text-gray-600">{data.totalHours}</td>
                                    <td className="p-4 text-center text-gray-600">${data.hourlyRate.toFixed(2)}</td>
                                    <td className="p-4 font-semibold text-green-600">${data.totalPayout.toFixed(2)}</td>
                                </tr>
                            ))}
                              {teacherPaymentData.length === 0 && (
                                <tr><td colSpan={5} className="text-center p-8 text-gray-400">No billable classes found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TeacherPayroll;
