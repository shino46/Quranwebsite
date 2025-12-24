import React, { useState, useEffect, useMemo } from 'react';
import { getAttendance, getStudents, getClasses, saveAttendance } from '../../services/database';
import { Attendance, Student, ClassSchedule, AttendanceStatus } from '../../types';

const AttendanceTracking: React.FC = () => {
    const [attendance, setAttendance] = useState<Attendance[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [classes, setClasses] = useState<ClassSchedule[]>([]);
    const [filters, setFilters] = useState({ studentId: '', classId: '', date: '', status: '' });

    // Edit State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState<Attendance | null>(null);
    const [editStatus, setEditStatus] = useState<AttendanceStatus>(AttendanceStatus.Present);

    useEffect(() => {
        setAttendance(getAttendance());
        setStudents(getStudents());
        setClasses(getClasses());
    }, []);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value,
        });
    };

    const openEditModal = (record: Attendance) => {
        setEditingRecord(record);
        setEditStatus(record.status);
        setIsModalOpen(true);
    };

    const handleSaveEdit = () => {
        if (!editingRecord) return;

        const currentAttendanceList = getAttendance();
        const updatedAttendanceList = currentAttendanceList.map(record => {
            // Identify the record by composite key (classId + studentId + date)
            if (record.classId === editingRecord.classId && 
                record.studentId === editingRecord.studentId && 
                record.date === editingRecord.date) {
                return { ...record, status: editStatus };
            }
            return record;
        });

        saveAttendance(updatedAttendanceList);
        setAttendance(updatedAttendanceList);
        setIsModalOpen(false);
        setEditingRecord(null);
    };

    const getStatusChip = (status: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.Present:
                return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Present</span>;
            case AttendanceStatus.Absent:
                return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Absent</span>;
            case AttendanceStatus.Late:
                return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">Late</span>;
            case AttendanceStatus.ExcusedAbsence:
                return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Excused</span>;
            default: return null;
        }
    };

    const attendanceData = useMemo(() => {
        return attendance
            .map(att => {
                const student = students.find(s => s.id === att.studentId);
                const aClass = classes.find(c => c.id === att.classId);
                return {
                    key: `${att.classId}-${att.studentId}-${att.date}`,
                    rawRecord: att, // Keep original for editing reference
                    ...att,
                    studentName: student?.name || 'N/A',
                    className: aClass?.title || 'N/A'
                };
            })
            .filter(item => {
                const studentMatch = filters.studentId ? item.studentId === filters.studentId : true;
                const classMatch = filters.classId ? item.classId === filters.classId : true;
                const dateMatch = filters.date ? item.date === filters.date : true;
                const statusMatch = filters.status ? item.status === filters.status : true;
                return studentMatch && classMatch && dateMatch && statusMatch;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [attendance, students, classes, filters]);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Attendance Records</h2>

            {/* Filters */}
            <div className="bg-white border border-gray-200 p-4 rounded-lg flex flex-wrap gap-4 items-center shadow-sm">
                <select name="studentId" value={filters.studentId} onChange={handleFilterChange} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                    <option value="">All Students</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <select name="classId" value={filters.classId} onChange={handleFilterChange} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                    <option value="">All Classes</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                 <select name="status" value={filters.status} onChange={handleFilterChange} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                    <option value="">All Statuses</option>
                    {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
                <input type="date" name="date" value={filters.date} onChange={handleFilterChange} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
            </div>

            {/* Attendance Table */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                            <th className="p-4 text-gray-700">Date</th>
                            <th className="p-4 text-gray-700">Student</th>
                            <th className="p-4 text-gray-700">Class</th>
                            <th className="p-4 text-gray-700">Status</th>
                            <th className="p-4 text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {attendanceData.map(record => (
                            <tr key={record.key} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 text-gray-800">{new Date(record.date).toLocaleDateString(undefined, { timeZone: 'UTC' })}</td>
                                <td className="p-4 text-gray-800">{record.studentName}</td>
                                <td className="p-4 text-gray-800">{record.className}</td>
                                <td className="p-4">{getStatusChip(record.status)}</td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => openEditModal(record.rawRecord)}
                                        className="text-yellow-600 hover:text-yellow-700 font-medium"
                                    >
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        ))}
                         {attendanceData.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center p-8 text-gray-400">No records found for the selected filters.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Edit Modal */}
            {isModalOpen && editingRecord && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-md border border-gray-200 shadow-2xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-900">Edit Attendance Status</h3>
                        
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">Student</label>
                                <p className="text-gray-900 font-medium">{students.find(s => s.id === editingRecord.studentId)?.name}</p>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">Class</label>
                                <p className="text-gray-900 font-medium">{classes.find(c => c.id === editingRecord.classId)?.title}</p>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">Date</label>
                                <p className="text-gray-900 font-medium">{editingRecord.date}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                <select 
                                    value={editStatus} 
                                    onChange={(e) => setEditStatus(e.target.value as AttendanceStatus)} 
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900"
                                >
                                    {Object.values(AttendanceStatus).map(status => (
                                        <option key={status} value={status}>{status.replace('_', ' ')}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-4">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSaveEdit} className="px-4 py-2 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 shadow-sm">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceTracking;