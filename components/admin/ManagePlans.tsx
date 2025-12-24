
import React, { useState, useEffect, useMemo } from 'react';
import { getPlans, savePlans, getEnrollments, saveEnrollments, getStudents, getTeachers, getClasses, saveClasses } from '../../services/database';
import { Plan, Enrollment, Student, Teacher, ClassSchedule } from '../../types';
import { generateClassesForEnrollment } from '../../utils/classGenerator';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ManagePlans: React.FC = () => {
    const [view, setView] = useState<'plans' | 'enrollments'>('enrollments');

    const [plans, setPlans] = useState<Plan[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [classes, setClasses] = useState<ClassSchedule[]>([]);


    const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
    const [currentPlan, setCurrentPlan] = useState<Partial<Plan>>({});
    
    const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);
    const [currentEnrollment, setCurrentEnrollment] = useState<Partial<Enrollment>>({ days: [] });
    
    const [notification, setNotification] = useState('');
    const [filters, setFilters] = useState({ studentName: '', status: '' });


    useEffect(() => {
        setPlans(getPlans());
        setEnrollments(getEnrollments());
        setStudents(getStudents());
        setTeachers(getTeachers());
        setClasses(getClasses());
    }, []);
    
    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

    // --- Plan Management ---
    const openPlanModal = (plan?: Plan) => {
        setCurrentPlan(plan || { totalHours: 10, classDurationMinutes: 30, totalFee: 200 });
        setIsPlanModalOpen(true);
    };

    const handleSavePlan = () => {
        if (currentPlan.id) {
            const updated = plans.map(p => p.id === currentPlan.id ? { ...p, ...currentPlan } as Plan : p);
            savePlans(updated);
        } else {
            const newPlan: Plan = {
                id: `plan-${Date.now()}`,
                name: currentPlan.name || 'Unnamed Plan',
                totalHours: currentPlan.totalHours || 10,
                classDurationMinutes: currentPlan.classDurationMinutes || 30,
                totalFee: currentPlan.totalFee || 0,
            };
            savePlans([...plans, newPlan]);
        }
        setPlans(getPlans());
        setIsPlanModalOpen(false);
    };

    // --- Enrollment Management ---
    const openEnrollmentModal = (enrollment?: Enrollment, isRenewal = false) => {
        if (isRenewal && enrollment) {
            setCurrentEnrollment({
                studentId: enrollment.studentId,
                planId: enrollment.planId,
                teacherId: enrollment.teacherId,
                days: enrollment.days || [],
                paymentStatus: 'Unpaid' // Default renewal to Unpaid
            });
        } else {
            setCurrentEnrollment(enrollment || { days: [], paymentStatus: 'Unpaid' });
        }
        setIsEnrollmentModalOpen(true);
    };
    
    const handleDayToggle = (dayIndex: number) => {
        const currentDays = currentEnrollment.days || [];
        const newDays = currentDays.includes(dayIndex)
            ? currentDays.filter(d => d !== dayIndex)
            : [...currentDays, dayIndex].sort();
        setCurrentEnrollment({ ...currentEnrollment, days: newDays });
    };

    const handleSaveEnrollment = () => {
        if (!currentEnrollment.planId || !currentEnrollment.studentId || !currentEnrollment.teacherId || !currentEnrollment.startDate) {
            alert('Please fill all required fields: Student, Plan, Teacher, and Start Date.');
            return;
        }
        if (!currentEnrollment.days || currentEnrollment.days.length === 0) {
            alert('Please select at least one class day.');
            return;
        }

        const plan = plans.find(p => p.id === currentEnrollment.planId);
        if (!plan) return;

        const startDate = new Date(currentEnrollment.startDate);
        const totalClasses = (plan.totalHours * 60) / plan.classDurationMinutes;
        const estimatedWeeks = totalClasses / (currentEnrollment.days.length || 1);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + estimatedWeeks * 7);

        if (currentEnrollment.id) { // Editing
            const updatedEnrollment = { ...getEnrollments().find(e => e.id === currentEnrollment.id), ...currentEnrollment, endDate: endDate.toISOString() } as Enrollment;
            const updated = enrollments.map(e => e.id === updatedEnrollment.id ? updatedEnrollment : e);
            saveEnrollments(updated);
             showNotification('Enrollment updated. Note: Class schedules are not automatically regenerated on edit.');
        } else { // Adding new
            const newEnrollment: Enrollment = {
                id: `enroll-${Date.now()}`,
                studentId: currentEnrollment.studentId,
                planId: currentEnrollment.planId,
                teacherId: currentEnrollment.teacherId,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                status: 'Active',
                days: currentEnrollment.days,
                paymentStatus: currentEnrollment.paymentStatus || 'Unpaid',
            };
            saveEnrollments([...enrollments, newEnrollment]);
            
            // Generate classes
            const newClasses = generateClassesForEnrollment(newEnrollment, plan);
            const allClasses = getClasses();
            saveClasses([...allClasses, ...newClasses]);
            showNotification(`${newClasses.length} classes have been automatically scheduled for this enrollment.`);
        }

        setEnrollments(getEnrollments());
        setClasses(getClasses()); // Refresh classes state
        setIsEnrollmentModalOpen(false);
    };
    
    const enrichedEnrollments = useMemo(() => {
        return enrollments.map(e => {
            const student = students.find(s => s.id === e.studentId);
            const plan = plans.find(p => p.id === e.planId);
            const teacher = teachers.find(t => t.id === e.teacherId);
            
            let remainingClasses = 0;
            if(plan && plan.classDurationMinutes > 0) {
                const totalClassesInPlan = Math.floor((plan.totalHours * 60) / plan.classDurationMinutes);
                const completedClassesCount = classes.filter(c => c.enrollmentId === e.id && c.status === 'Completed').length;
                remainingClasses = totalClassesInPlan - completedClassesCount;
            }
            
            return {
                ...e,
                studentName: student?.name || 'N/A',
                planName: plan?.name || 'N/A',
                teacherName: teacher?.name || 'N/A',
                remainingClasses,
            };
        }).filter(e => {
            const nameMatch = filters.studentName ? e.studentName.toLowerCase().includes(filters.studentName.toLowerCase()) : true;
            const statusMatch = filters.status ? e.status === filters.status : true;
            return nameMatch && statusMatch;
        }).sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    }, [enrollments, students, plans, teachers, classes, filters]);


    return (
        <div className="space-y-6">
            {notification && <div className="fixed top-24 right-8 bg-green-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse">{notification}</div>}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Plans & Enrollments</h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setView('enrollments')} className={`px-4 py-2 rounded-lg font-semibold ${view === 'enrollments' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700'}`}>Manage Enrollments</button>
                    <button onClick={() => setView('plans')} className={`px-4 py-2 rounded-lg font-semibold ${view === 'plans' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700'}`}>Manage Plans</button>
                </div>
            </div>

            {view === 'plans' && (
                <div className="space-y-4">
                    <div className="text-right">
                         <button onClick={() => openPlanModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Create New Plan</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {plans.map(p => (
                            <div key={p.id} className="bg-white border border-gray-200 p-5 rounded-lg flex flex-col justify-between shadow-sm">
                                <div>
                                    <h3 className="text-xl font-bold text-blue-600">{p.name}</h3>
                                    <p className="text-gray-600">Total Hours: {p.totalHours}</p>
                                    <p className="text-gray-600">Class Duration: {p.classDurationMinutes} mins</p>
                                    <p className="text-gray-900 font-bold mt-2">Total Fee: ${p.totalFee}</p>
                                </div>
                                <div className="mt-4 flex justify-end">
                                    <button onClick={() => openPlanModal(p)} className="text-blue-600 hover:text-blue-800 font-semibold">Edit</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
             {view === 'enrollments' && (
                <div className="space-y-4">
                     <div className="flex justify-between items-center flex-wrap gap-4">
                        <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                             <input
                                type="text"
                                placeholder="Filter by student name..."
                                value={filters.studentName}
                                onChange={(e) => setFilters(prev => ({...prev, studentName: e.target.value}))}
                                className="w-full sm:w-64 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                             <select value={filters.status} onChange={e => setFilters(prev => ({...prev, status: e.target.value}))} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                <option value="">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="Expired">Expired</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                         <button onClick={() => openEnrollmentModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Add Enrollment</button>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-x-auto">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead className="border-b border-gray-200 bg-gray-50">
                                <tr>
                                    <th className="p-4 text-gray-700">Student</th>
                                    <th className="p-4 text-gray-700">Plan</th>
                                    <th className="p-4 text-gray-700">Teacher</th>
                                    <th className="p-4 text-gray-700">Class Days</th>
                                    <th className="p-4 text-gray-700">Start Date</th>
                                    <th className="p-4 text-gray-700">Remaining Classes</th>
                                    <th className="p-4 text-gray-700">Payment</th>
                                    <th className="p-4 text-gray-700">Status</th>
                                    <th className="p-4 text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {enrichedEnrollments.map(e => (
                                    <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="p-4 text-gray-900">{e.studentName}</td>
                                        <td className="p-4 text-gray-600">{e.planName}</td>
                                        <td className="p-4 text-gray-600">{e.teacherName}</td>
                                        <td className="p-4 text-gray-600">{(e.days || []).map(d => DAYS_OF_WEEK[d]).join(', ')}</td>
                                        <td className="p-4 text-gray-600">{new Date(e.startDate).toLocaleDateString()}</td>
                                        <td className="p-4 text-center font-bold text-lg text-gray-900">{e.remainingClasses}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${e.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{e.paymentStatus || 'Unpaid'}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${e.status === 'Active' ? 'bg-green-100 text-green-700' : e.status === 'Expired' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{e.status}</span>
                                        </td>
                                        <td className="p-4 space-x-2">
                                            <button onClick={() => openEnrollmentModal(e)} className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                                            {e.status === 'Expired' && <button onClick={() => openEnrollmentModal(e, true)} className="text-green-600 hover:text-green-800 font-medium">Renew</button>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
             )}

            {/* Plan Modal */}
            {isPlanModalOpen && (
                 <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-lg border border-gray-200 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-900">{currentPlan.id ? 'Edit' : 'Create'} Plan</h3>
                        <div className="space-y-4">
                            <input type="text" placeholder="Plan Name" value={currentPlan.name || ''} onChange={e => setCurrentPlan({...currentPlan, name: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-500">Total Hours</label>
                                    <input type="number" placeholder="e.g., 10" value={currentPlan.totalHours || ''} onChange={e => setCurrentPlan({...currentPlan, totalHours: Number(e.target.value)})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-500">Class Duration (mins)</label>
                                    <input type="number" placeholder="e.g., 30" value={currentPlan.classDurationMinutes || ''} onChange={e => setCurrentPlan({...currentPlan, classDurationMinutes: Number(e.target.value)})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Total Plan Fee ($)</label>
                                <input type="number" placeholder="e.g., 250" value={currentPlan.totalFee || ''} onChange={e => setCurrentPlan({...currentPlan, totalFee: Number(e.target.value)})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-4">
                            <button onClick={() => setIsPlanModalOpen(false)} className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSavePlan} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-sm">Save Plan</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Enrollment Modal */}
            {isEnrollmentModalOpen && (
                 <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-lg border border-gray-200 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-900">{currentEnrollment.id ? 'Edit' : 'Create'} Enrollment</h3>
                        <div className="space-y-4">
                            <select value={currentEnrollment.studentId || ''} onChange={e => setCurrentEnrollment({...currentEnrollment, studentId: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                <option value="">Select Student</option>
                                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <select value={currentEnrollment.planId || ''} onChange={e => setCurrentEnrollment({...currentEnrollment, planId: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                <option value="">Select Plan</option>
                                {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                             <select value={currentEnrollment.teacherId || ''} onChange={e => setCurrentEnrollment({...currentEnrollment, teacherId: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                <option value="">Select Teacher</option>
                                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">Class Days</label>
                                <div className="flex flex-wrap gap-2 p-2 bg-gray-50 border border-gray-200 rounded-lg">
                                    {DAYS_OF_WEEK.map((day, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => handleDayToggle(index)}
                                            className={`px-3 py-1 rounded font-semibold transition ${
                                                (currentEnrollment.days || []).includes(index)
                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">Start Date</label>
                                <input type="date" value={currentEnrollment.startDate ? currentEnrollment.startDate.split('T')[0] : ''} onChange={e => setCurrentEnrollment({...currentEnrollment, startDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            </div>
                             <div>
                                <label className="block text-sm text-gray-500 mb-1">Payment Status</label>
                                <select value={currentEnrollment.paymentStatus || 'Unpaid'} onChange={(e) => setCurrentEnrollment({ ...currentEnrollment, paymentStatus: e.target.value as Enrollment['paymentStatus'] })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                    <option value="Unpaid">Unpaid</option>
                                    <option value="Paid">Paid</option>
                                </select>
                            </div>
                            {currentEnrollment.id && (
                                <select value={currentEnrollment.status || 'Active'} onChange={(e) => setCurrentEnrollment({ ...currentEnrollment, status: e.target.value as Enrollment['status'] })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                    <option value="Active">Active</option>
                                    <option value="Expired">Expired</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            )}
                        </div>
                        <div className="mt-6 flex justify-end space-x-4">
                            <button onClick={() => setIsEnrollmentModalOpen(false)} className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSaveEnrollment} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-sm">Save Enrollment</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagePlans;
