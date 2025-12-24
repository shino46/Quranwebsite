
import React, { useState, useEffect } from 'react';
import { getClasses, saveClasses, getStudents, getTeachers } from '../../services/database';
import { ClassSchedule, Student, Teacher } from '../../types';

const formatEgyptDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
        timeZone: 'Africa/Cairo',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true
    });
};

const ManageClasses: React.FC = () => {
    const [classes, setClasses] = useState<ClassSchedule[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentClass, setCurrentClass] = useState<Partial<ClassSchedule>>({ studentIds: [] });

    useEffect(() => {
        setClasses(getClasses());
        setStudents(getStudents());
        setTeachers(getTeachers());
    }, []);

    const handleSave = () => {
        const all_classes = getClasses();
        if (currentClass.id) {
            const updatedClasses = all_classes.map(c => c.id === currentClass.id ? { ...c, ...currentClass } as ClassSchedule : c);
            saveClasses(updatedClasses);
        } else {
            const newClass: ClassSchedule = {
                id: `class-${Date.now()}`,
                title: currentClass.title || '',
                teacherId: currentClass.teacherId || '',
                studentIds: currentClass.studentIds || [],
                dateTime: currentClass.dateTime || new Date().toISOString(),
                status: 'Scheduled',
                durationMinutes: currentClass.durationMinutes || 30,
            };
            saveClasses([...all_classes, newClass]);
        }
        setClasses(getClasses());
        setIsModalOpen(false);
        setCurrentClass({ studentIds: [] });
    };

    const handleApproveReschedule = (cls: ClassSchedule) => {
        if (confirm("Approve this reschedule request? This will notify the student.")) {
             const updated = classes.map(c => c.id === cls.id ? { ...c, status: 'Scheduled' as const } : c);
             saveClasses(updated);
             setClasses(updated);
             
             const egyptTime = formatEgyptDateTime(cls.dateTime);
             
             alert(`(Message to Student)\n\nAssalam alaikum,\nThis session has been rescheduled to ${egyptTime} (Egypt Time).\n\nPlease note that this session time is based on Egypt time. Kindly convert it to your local time.`);
        }
    };

    const handleStudentSelection = (studentId: string) => {
        const currentIds = currentClass.studentIds || [];
        if (currentIds.includes(studentId)) {
            setCurrentClass({ ...currentClass, studentIds: currentIds.filter(id => id !== studentId) });
        } else {
            setCurrentClass({ ...currentClass, studentIds: [...currentIds, studentId] });
        }
    };

    const openModal = (cls?: ClassSchedule) => {
        setCurrentClass(cls || { studentIds: [], durationMinutes: 30 });
        setIsModalOpen(true);
    };

    const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'N/A';
    const getStudentCount = (ids: string[]) => ids.length;

    const getStatusChip = (status: ClassSchedule['status']) => {
        switch (status) {
            case 'Completed':
                return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Completed</span>;
            case 'Scheduled':
                return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Scheduled</span>;
            case 'Cancelled':
            case 'Leave':
                return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">{status}</span>;
            case 'Absent':
                return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Absent</span>;
             case 'Pending Reschedule':
                return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">Pending Reschedule</span>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Class Schedule</h2>
                <button onClick={() => openModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Schedule Manual Class</button>
            </div>

            {/* Pending Approvals Section */}
            {classes.some(c => c.status === 'Pending Reschedule') && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h3 className="text-lg font-bold text-yellow-800 mb-3">Pending Reschedule Requests</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {classes.filter(c => c.status === 'Pending Reschedule').map(cls => (
                             <div key={cls.id} className="bg-white border border-yellow-300 rounded p-3 shadow-sm">
                                <p className="font-bold text-gray-900">{cls.title}</p>
                                <p className="text-sm text-gray-600">Teacher: {getTeacherName(cls.teacherId)}</p>
                                <p className="text-sm font-mono mt-1">Proposed: {formatEgyptDateTime(cls.dateTime)}</p>
                                <button onClick={() => handleApproveReschedule(cls)} className="mt-3 w-full py-1 bg-yellow-500 text-white font-bold rounded hover:bg-yellow-600 text-sm">Approve & Notify</button>
                             </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.filter(c => c.status !== 'Pending Reschedule').map(cls => (
                    <div key={cls.id} className="bg-white border border-gray-200 rounded-lg p-5 flex flex-col justify-between shadow-sm">
                        <div>
                            <div className="flex justify-between items-start">
                                <h3 className="text-xl font-bold text-gray-900 pr-2">{cls.title}</h3>
                                {cls.enrollmentId && <span className="flex-shrink-0 mt-1 px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">Plan</span>}
                            </div>
                            <p className="text-gray-600">Teacher: {getTeacherName(cls.teacherId)}</p>
                            <p className="text-gray-600">Students: {getStudentCount(cls.studentIds)}</p>
                            <p className="text-gray-600">Duration: {cls.durationMinutes || 'N/A'} mins</p>
                            <p className="text-gray-500 text-sm mt-2">{formatEgyptDateTime(cls.dateTime)}</p>
                            <div className="mt-2">{getStatusChip(cls.status)}</div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button onClick={() => openModal(cls)} className="text-blue-600 hover:text-blue-700 font-semibold">Edit</button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-2xl border border-gray-200 max-h-screen overflow-y-auto shadow-xl">
                        <h3 className="text-xl font-bold mb-4 text-gray-900">{currentClass.id ? 'Edit' : 'Schedule'} Class</h3>
                        {currentClass.enrollmentId && <p className="text-sm text-purple-700 bg-purple-50 p-2 rounded-md mb-4">Note: This class was generated from a student's plan. Manual edits may be overwritten if the plan is changed.</p>}
                        <div className="space-y-4">
                            <input type="text" placeholder="Class Title" value={currentClass.title || ''} onChange={(e) => setCurrentClass({ ...currentClass, title: e.target.value })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <div className="grid grid-cols-2 gap-4">
                                <input type="datetime-local" value={currentClass.dateTime ? currentClass.dateTime.substring(0, 16) : ''} onChange={(e) => setCurrentClass({ ...currentClass, dateTime: new Date(e.target.value).toISOString() })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                                <input type="number" placeholder="Duration (mins)" value={currentClass.durationMinutes || ''} onChange={(e) => setCurrentClass({ ...currentClass, durationMinutes: Number(e.target.value) })} disabled={!!currentClass.enrollmentId} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 disabled:opacity-50" />
                            </div>
                            <select value={currentClass.teacherId || ''} onChange={(e) => setCurrentClass({ ...currentClass, teacherId: e.target.value })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                <option value="">Select Teacher</option>
                                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            
                            <div className="border border-gray-300 rounded-lg p-4">
                                <h4 className="font-semibold mb-2 text-gray-900">Assign Students</h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                                    {students.map(s => (
                                        <label key={s.id} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                                            <input type="checkbox" checked={(currentClass.studentIds || []).includes(s.id)} onChange={() => handleStudentSelection(s.id)} className="form-checkbox h-4 w-4 bg-white border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            <span className="text-gray-700">{s.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            
                            {currentClass.id && (
                                <select value={currentClass.status || 'Scheduled'} onChange={(e) => setCurrentClass({ ...currentClass, status: e.target.value as ClassSchedule['status'] })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Absent">Absent</option>
                                    <option value="Leave">Leave</option>
                                    <option value="Pending Reschedule">Pending Reschedule</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            )}

                        </div>
                        <div className="mt-6 flex justify-end space-x-4">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-sm">Save Class</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageClasses;
