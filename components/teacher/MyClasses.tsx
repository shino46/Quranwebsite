
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getClasses, saveClasses, getStudents, getAttendance, saveAttendance, getAssignments, saveAssignments, getEnrollments, getPlans } from '../../services/database';
import { ClassSchedule, Student, Attendance, AttendanceStatus, Assignment, AssignmentStatus } from '../../types';

// --- Helper: Format Time in Egypt Timezone ---
const formatEgyptTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
        timeZone: 'Africa/Cairo',
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true
    });
};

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

// --- Date Helpers ---
const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay(); // 0 (Sun) to 6 (Sat)
    const diff = d.getDate() - day;
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
};

const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
};

const MyClasses: React.FC = () => {
    const { user } = useAuth();
    const [myClasses, setMyClasses] = useState<ClassSchedule[]>([]);
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    
    // View State
    const [viewMode, setViewMode] = useState<'today' | 'week'>('today');
    const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek(new Date()));

    // Modal State
    const [activeAction, setActiveAction] = useState<{ type: 'ATTENDED' | 'ABSENT' | 'SCHEDULES' | 'LEAVE', classId: string } | null>(null);
    
    // Form Data
    const [homework, setHomework] = useState('');
    const [notes, setNotes] = useState('');
    const [evaluation, setEvaluation] = useState('Good');
    const [rescheduleDate, setRescheduleDate] = useState('');
    const [leaveReason, setLeaveReason] = useState('');

    useEffect(() => {
        if (user) {
            refreshData();
        }
    }, [user]);

    const refreshData = () => {
        if (!user) return;
        try {
            const allClasses = getClasses();
            const teacherClasses = allClasses.filter(c => c.teacherId === user.id);
            setMyClasses(teacherClasses);
            setAllStudents(getStudents());
        } catch (error) {
            console.error("Error loading classes:", error);
        }
    };

    const getStudentName = (ids: string[]) => {
        return ids.map(id => allStudents.find(s => s.id === id)?.name || 'Unknown').join(', ');
    };

    // --- Logic: Check Last Session & Notify ---
    const checkAndNotifyLastSession = (classId: string) => {
        const cls = getClasses().find(c => c.id === classId);
        if (!cls || !cls.enrollmentId) return;

        const enrollments = getEnrollments();
        const enrollment = enrollments.find(e => e.id === cls.enrollmentId);
        const plans = getPlans();
        const plan = plans.find(p => p.id === enrollment?.planId);

        if (!enrollment || !plan) return;

        // Count 'Completed' and 'Absent' as used sessions
        const allClasses = getClasses();
        const usedMinutes = allClasses
            .filter(c => c.enrollmentId === enrollment.id && (c.status === 'Completed' || c.status === 'Absent'))
            .reduce((sum, c) => sum + (c.durationMinutes || 0), 0);
        
        const totalPlanMinutes = plan.totalHours * 60;

        // Check if this was the last session (allow small margin for float calculation)
        if (usedMinutes >= totalPlanMinutes) {
            const studentName = getStudentName(cls.studentIds);
            alert(`(Automated Message to Student)\n\nAssalam alaikum,\nThis was your last session in your current plan.\nPlease contact the admin to renew your subscription as soon as possible.`);
        }
    };

    // 1) ATTENDED
    const submitAttended = () => {
        if (!activeAction || !user) return;
        const cls = myClasses.find(c => c.id === activeAction.classId);
        if (!cls) return;

        const newAssign: Assignment = {
            id: `report-${Date.now()}`,
            title: `Class Report - ${new Date().toLocaleDateString()}`,
            content: `Homework: ${homework || 'None'}\nTeacher Notes: ${notes || 'None'}\nEvaluation: ${evaluation}`,
            createdBy: user.id,
            creatorName: user.name,
            recipientIds: cls.studentIds,
            status: AssignmentStatus.Approved,
            createdAt: new Date().toISOString(),
            classId: cls.id
        };
        saveAssignments([...getAssignments(), newAssign]);

        const today = new Date().toISOString().split('T')[0];
        const newAtt: Attendance[] = cls.studentIds.map(sid => ({
            classId: cls.id,
            studentId: sid,
            date: today,
            status: AttendanceStatus.Present
        }));
        saveAttendance([...getAttendance(), ...newAtt]);

        const updated = getClasses().map(c => c.id === cls.id ? {...c, status: 'Completed' as const} : c);
        saveClasses(updated);

        alert(`(Message to Student)\n\nAssalam alaikum,\nHere is your class report:\n- Homework: ${homework}\n- Teacher Notes: ${notes}\n- Evaluation: ${evaluation}\n\nThank you for attending your session.`);
        checkAndNotifyLastSession(cls.id);
        refreshData();
        setActiveAction(null);
        setHomework(''); setNotes(''); setEvaluation('Good');
    };

    // 2) ABSENT
    const submitAbsent = () => {
        if (!activeAction) return;
        const cls = myClasses.find(c => c.id === activeAction.classId);
        if (!cls) return;

        const today = new Date().toISOString().split('T')[0];
        const newAtt: Attendance[] = cls.studentIds.map(sid => ({
            classId: cls.id,
            studentId: sid,
            date: today,
            status: AttendanceStatus.Absent
        }));
        saveAttendance([...getAttendance(), ...newAtt]);

        const updated = getClasses().map(c => c.id === cls.id ? {...c, status: 'Absent' as const} : c);
        saveClasses(updated);

        alert(`(Message to Student)\n\nAssalam alaikum,\nYour teacher was waiting for you,\nand this session has been marked as absent.\n\nPlease note that all session times follow Egypt time. Kindly convert it to your local time.`);
        checkAndNotifyLastSession(cls.id);
        refreshData();
        setActiveAction(null);
    };

    // 3) LEAVE (Enhanced with Reason & Auto-Reschedule)
    const submitLeave = () => {
        if (!activeAction) return;
        const currentClasses = getClasses();
        const cls = currentClasses.find(c => c.id === activeAction.classId);
        if (!cls) return;

        // 1. Update Status -> Leave (Not Billable, No deduction) + Save Reason
        let updatedClasses = currentClasses.map(c => c.id === cls.id ? {...c, status: 'Leave' as const, note: leaveReason} : c);

        let compensationMessage = "";

        // 2. Auto Reschedule Logic
        if (cls.enrollmentId) {
            const enrollments = getEnrollments();
            const enrollment = enrollments.find(e => e.id === cls.enrollmentId);

            if (enrollment && enrollment.days && enrollment.days.length > 0) {
                // Find all classes for this enrollment
                const enrollmentClasses = currentClasses.filter(c => c.enrollmentId === enrollment.id);
                // Sort by date descending to find the last one
                enrollmentClasses.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
                const lastClass = enrollmentClasses[0];
                
                if (lastClass) {
                    const lastDate = new Date(lastClass.dateTime);
                    
                    // Find next valid day based on enrollment.days
                    let nextDate = new Date(lastDate);
                    let found = false;
                    let attempts = 0;
                    
                    while (!found && attempts < 14) {
                        nextDate.setDate(nextDate.getDate() + 1);
                        if (enrollment.days.includes(nextDate.getDay())) {
                            found = true;
                        }
                        attempts++;
                    }

                    if (found) {
                        const originalTime = new Date(cls.dateTime);
                        nextDate.setHours(originalTime.getHours(), originalTime.getMinutes(), 0, 0);

                        const newClass: ClassSchedule = {
                            id: `class-comp-${Date.now()}`,
                            title: `${cls.title} (Rescheduled)`,
                            teacherId: cls.teacherId,
                            studentIds: cls.studentIds,
                            dateTime: nextDate.toISOString(),
                            status: 'Scheduled',
                            enrollmentId: cls.enrollmentId,
                            durationMinutes: cls.durationMinutes,
                            note: `Auto-rescheduled compensation for leave on ${new Date(cls.dateTime).toLocaleDateString()}`
                        };
                        
                        updatedClasses = [...updatedClasses, newClass];
                        compensationMessage = `\n\nSYSTEM UPDATE: A compensation session has been automatically added for ${formatEgyptDateTime(newClass.dateTime)} (Egypt Time).`;
                    }
                }
            }
        } else {
            compensationMessage = "\n\nNOTE: This was a manually scheduled class. Please manually reschedule the compensation session if needed.";
        }

        saveClasses(updatedClasses);

        alert(`(Message to Student)\n\nAssalam alaikum,\nThis session has been marked as Leave (Excused).${compensationMessage}\n\nPlease note that all session times follow Egypt time. Kindly convert it to your local time.`);

        refreshData();
        setActiveAction(null);
        setLeaveReason('');
    };

    // 4) RESCHEDULE (Request)
    const submitReschedule = () => {
        if (!activeAction || !rescheduleDate) return;
        const cls = myClasses.find(c => c.id === activeAction.classId);
        if (!cls) return;

        const updated = getClasses().map(c => c.id === cls.id ? {
            ...c, 
            dateTime: new Date(rescheduleDate).toISOString(), // Teacher picks date
            status: 'Pending Reschedule' as const
        } : c);
        saveClasses(updated);

        alert("Reschedule request submitted to Admin for approval.");

        refreshData();
        setActiveAction(null);
        setRescheduleDate('');
    };


    // --- Render Helpers ---
    
    const renderClassRow = (cls: ClassSchedule) => {
        const egyptTime = formatEgyptTime(cls.dateTime);
        
        return (
            <tr key={cls.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-bold text-gray-900">
                    {egyptTime}
                    <div className="text-xs text-gray-500 font-normal">(Egypt Time)</div>
                </td>
                <td className="p-4 text-gray-800">
                    <div className="font-semibold">{cls.title}</div>
                    <div className="text-sm text-gray-500">{getStudentName(cls.studentIds)}</div>
                </td>
                <td className="p-4">
                    <div className="flex flex-wrap gap-3">
                        <button 
                            onClick={() => { setActiveAction({ type: 'ATTENDED', classId: cls.id }); setHomework(''); setNotes(''); setEvaluation('Good'); }}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg shadow-sm transition transform hover:scale-105 font-medium text-sm"
                            title="Mark as Attended & Send Report"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                            Attended
                        </button>
                        <button 
                            onClick={() => setActiveAction({ type: 'ABSENT', classId: cls.id })}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg shadow-sm transition transform hover:scale-105 font-medium text-sm"
                            title="Mark as Absent (Billable)"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                            Absent
                        </button>
                        <button 
                            onClick={() => { setActiveAction({ type: 'LEAVE', classId: cls.id }); setLeaveReason(''); }}
                            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg shadow-sm transition transform hover:scale-105 font-medium text-sm"
                            title="Mark as Leave (Excused & Auto-Reschedule)"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
                            Leave
                        </button>
                        <button 
                            onClick={() => { setActiveAction({ type: 'SCHEDULES', classId: cls.id }); setRescheduleDate(''); }}
                            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-4 rounded-lg shadow-sm transition transform hover:scale-105 font-medium text-sm"
                            title="Reschedule Request"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
                            Reschedule
                        </button>
                    </div>
                </td>
            </tr>
        );
    };

    const renderWeeklyCard = (cls: ClassSchedule) => {
        const egyptTime = formatEgyptTime(cls.dateTime);
        const isCompleted = cls.status === 'Completed' || cls.status === 'Absent';
        const isCancelled = cls.status === 'Cancelled' || cls.status === 'Leave';
        const isPending = cls.status === 'Pending Reschedule';

        let statusColor = 'bg-white border-gray-200';
        if (isCompleted) statusColor = 'bg-green-50 border-green-200';
        if (isCancelled) statusColor = 'bg-red-50 border-red-200 opacity-60';
        if (isPending) statusColor = 'bg-yellow-50 border-yellow-200';

        return (
            <div key={cls.id} className={`border rounded-lg p-2 mb-2 text-sm ${statusColor}`}>
                <div className="font-bold">{egyptTime}</div>
                <div className="truncate">{cls.title}</div>
                <div className="text-xs text-gray-500">{getStudentName(cls.studentIds)}</div>
                <div className="text-xs font-bold mt-1 uppercase text-gray-400">{cls.status}</div>
            </div>
        )
    }

    const weekDays = useMemo(() => {
        const days = [];
        for (let i = 0; i < 7; i++) {
            days.push(addDays(currentWeekStart, i));
        }
        return days;
    }, [currentWeekStart]);

    const todayClasses = myClasses
        .filter(c => isSameDay(new Date(c.dateTime), new Date()) && c.status === 'Scheduled')
        .sort((a,b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

    return (
        <div className="space-y-6 pb-20">
            {/* Timezone Notice */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 text-blue-700 text-sm">
                <p className="font-bold">🕒 Time Zone Rule</p>
                <p>All sessions inside the system follow <strong>Egypt Time (Africa/Cairo)</strong> only.</p>
            </div>

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <h2 className="text-2xl font-bold text-gray-900">My Classes</h2>
                <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
                    <button onClick={() => setViewMode('today')} className={`px-4 py-2 rounded text-sm font-bold transition ${viewMode === 'today' ? 'bg-white text-blue-600 shadow' : 'text-gray-500'}`}>Today's Actions</button>
                    <button onClick={() => setViewMode('week')} className={`px-4 py-2 rounded text-sm font-bold transition ${viewMode === 'week' ? 'bg-white text-blue-600 shadow' : 'text-gray-500'}`}>Weekly View</button>
                </div>
            </div>

            {/* TODAY VIEW (ACTION TABLE) */}
            {viewMode === 'today' && (
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                        <h3 className="font-bold text-gray-800">Today: {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                    </div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-gray-700 w-32">Time (Egypt)</th>
                                <th className="p-4 text-gray-700">Class Info</th>
                                <th className="p-4 text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayClasses.length > 0 ? (
                                todayClasses.map(c => renderClassRow(c))
                            ) : (
                                <tr>
                                    <td colSpan={3} className="p-8 text-center text-gray-500">
                                        No pending classes scheduled for today.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* WEEK VIEW (READ ONLY) */}
            {viewMode === 'week' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-200">
                        <button onClick={() => setCurrentWeekStart(addDays(currentWeekStart, -7))} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">← Prev</button>
                        <span className="font-bold text-gray-900">
                            {currentWeekStart.toLocaleDateString()} - {addDays(currentWeekStart, 6).toLocaleDateString()}
                        </span>
                        <button onClick={() => setCurrentWeekStart(addDays(currentWeekStart, 7))} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">Next →</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-7 gap-2 overflow-x-auto">
                        {weekDays.map((date, i) => {
                            const isToday = isSameDay(date, new Date());
                            const dayClasses = myClasses.filter(c => isSameDay(new Date(c.dateTime), date));
                            dayClasses.sort((a,b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

                            return (
                                <div key={i} className="min-w-[140px] md:min-w-0 flex flex-col">
                                    <div className={`p-2 text-center font-bold rounded-t-md ${isToday ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                                        {date.toLocaleDateString('en-US', { weekday: 'short' })} {date.getDate()}
                                    </div>
                                    <div className={`flex-1 bg-white border-x border-b border-gray-200 p-2 min-h-[200px] ${isToday ? 'bg-blue-50/30' : ''}`}>
                                        {dayClasses.map(c => renderWeeklyCard(c))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* --- MODALS --- */}

            {/* Attended Modal */}
            {activeAction?.type === 'ATTENDED' && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Mark Class Attended</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Homework</label>
                                <textarea 
                                    value={homework} 
                                    onChange={e => setHomework(e.target.value)} 
                                    rows={3}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-2 focus:ring-green-500"
                                    placeholder="Enter homework..."
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                <textarea 
                                    value={notes} 
                                    onChange={e => setNotes(e.target.value)} 
                                    rows={2}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-2 focus:ring-green-500"
                                    placeholder="Teacher notes..."
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Evaluation</label>
                                <select 
                                    value={evaluation}
                                    onChange={e => setEvaluation(e.target.value)}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900"
                                >
                                    <option value="Excellent">Excellent</option>
                                    <option value="Very Good">Very Good</option>
                                    <option value="Good">Good</option>
                                    <option value="Needs Improvement">Needs Improvement</option>
                                    <option value="Weak">Weak</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setActiveAction(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                            <button onClick={submitAttended} className="px-4 py-2 bg-green-600 text-white font-bold rounded-md hover:bg-green-700">Submit</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Absent Confirmation */}
            {activeAction?.type === 'ABSENT' && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                        <h3 className="text-lg font-bold text-red-600 mb-2">Confirm Absence</h3>
                        <p className="text-gray-600 mb-4">Marking as absent will deduct a session from the student's plan and count towards your payroll.</p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setActiveAction(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                            <button onClick={submitAbsent} className="px-4 py-2 bg-red-600 text-white font-bold rounded-md hover:bg-red-700">Confirm & Send</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Leave Confirmation */}
            {activeAction?.type === 'LEAVE' && (
                 <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                        <h3 className="text-lg font-bold text-purple-600 mb-4">Confirm Leave</h3>
                        <div className="space-y-4 mb-6">
                            <div className="bg-purple-50 border border-purple-200 p-3 rounded text-sm text-purple-800">
                                <ul className="list-disc pl-4 space-y-1">
                                    <li>Marked as Leave (Not Billable).</li>
                                    <li>No deduction from student plan.</li>
                                    <li><strong>Auto-Action:</strong> System will automatically add a compensation session at the end of the schedule.</li>
                                </ul>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Leave Reason (Optional)</label>
                                <textarea 
                                    value={leaveReason} 
                                    onChange={e => setLeaveReason(e.target.value)} 
                                    rows={2}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-2 focus:ring-purple-500"
                                    placeholder="e.g., Teacher sick, Emergency..."
                                ></textarea>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setActiveAction(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                            <button onClick={submitLeave} className="px-4 py-2 bg-purple-600 text-white font-bold rounded-md hover:bg-purple-700">Confirm & Auto-Schedule</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Schedules (Reschedule) Modal */}
            {activeAction?.type === 'SCHEDULES' && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                        <h3 className="text-lg font-bold text-yellow-600 mb-4">Reschedule Request</h3>
                        <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-4">
                            <strong>Important:</strong> Please select the new date and time in <strong>Egypt Time</strong>.
                        </div>
                        <label className="block text-sm text-gray-700 mb-1">New Date & Time (Egypt Time)</label>
                        <input 
                            type="datetime-local" 
                            value={rescheduleDate}
                            onChange={e => setRescheduleDate(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-md text-gray-900 mb-6 focus:ring-2 focus:ring-yellow-500"
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setActiveAction(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                            <button onClick={submitReschedule} className="px-4 py-2 bg-yellow-500 text-white font-bold rounded-md hover:bg-yellow-600">Submit for Approval</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyClasses;
