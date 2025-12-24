
import React, { useState, useEffect } from 'react';
import { getTeachers, getClasses } from '../../services/database';
import { Teacher, ClassSchedule } from '../../types';

interface ReportDetail {
    classId: string;
    classTitle: string;
    date: string;
    duration: number;
    payout: number;
    status: string;
}

interface ReportData {
    summary: {
        totalClasses: number;
        totalHours: number;
        totalPayout: number;
    };
    details: ReportDetail[];
}

const FinancialReport: React.FC = () => {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [reportData, setReportData] = useState<ReportData | null>(null);

    useEffect(() => {
        setTeachers(getTeachers());
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        setStartDate(firstDayOfMonth.toISOString().split('T')[0]);
        setEndDate(today.toISOString().split('T')[0]);
    }, []);

    const handleGenerateReport = () => {
        const teacher = teachers.find(t => t.id === selectedTeacherId);
        if (!teacher || !startDate || !endDate) {
            alert('Please select a teacher and a valid date range.');
            return;
        }

        const allClasses = getClasses();
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime() + (24 * 60 * 60 * 1000 - 1); 

        // Include 'Absent' as billable
        const filteredClasses = allClasses.filter(c => {
            const classTime = new Date(c.dateTime).getTime();
            return c.teacherId === selectedTeacherId && (c.status === 'Completed' || c.status === 'Absent') && classTime >= start && classTime <= end;
        });

        const teacherHourlyRate = teacher.hourlyRate || 0;

        const details: ReportDetail[] = filteredClasses.map(c => {
            const duration = c.durationMinutes || 0;
            return {
                classId: c.id,
                classTitle: c.title,
                date: new Date(c.dateTime).toLocaleDateString(),
                duration: duration,
                payout: (duration / 60) * teacherHourlyRate,
                status: c.status
            };
        });

        const totalMinutes = details.reduce((sum, d) => sum + d.duration, 0);
        const totalPayout = details.reduce((sum, d) => sum + d.payout, 0);

        setReportData({
            summary: {
                totalClasses: filteredClasses.length,
                totalHours: totalMinutes / 60,
                totalPayout: totalPayout,
            },
            details: details,
        });
    };
    
    const handleExportCsv = () => {
        if (!reportData || !selectedTeacherId) return;
        
        const teacherName = teachers.find(t => t.id === selectedTeacherId)?.name || 'report';
        const fileName = `Financial_Report_${teacherName.replace(' ', '_')}_${startDate}_to_${endDate}.csv`;
        
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Class Title,Date,Status,Duration (mins),Payout\n";
        
        reportData.details.forEach(row => {
            csvContent += `"${row.classTitle}",${row.date},${row.status},${row.duration},${row.payout.toFixed(2)}\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Generate Teacher Financial Report</h2>

            <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm space-y-4 md:flex md:items-end md:space-y-0 md:space-x-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                    <select value={selectedTeacherId} onChange={e => setSelectedTeacherId(e.target.value)} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                        <option value="">Select a Teacher</option>
                        {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <button onClick={handleGenerateReport} className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Generate</button>
            </div>

            {reportData && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                         <h3 className="text-xl font-bold text-gray-900">Report for {teachers.find(t => t.id === selectedTeacherId)?.name}</h3>
                         <button onClick={handleExportCsv} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-500 transition flex items-center space-x-2 shadow-sm">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                             <span>Export to CSV</span>
                         </button>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                            <h4 className="text-lg text-gray-500">Billable Classes</h4>
                            <p className="text-4xl font-bold text-gray-900">{reportData.summary.totalClasses}</p>
                        </div>
                        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                            <h4 className="text-lg text-gray-500">Total Hours</h4>
                            <p className="text-4xl font-bold text-gray-900">{reportData.summary.totalHours.toFixed(2)}</p>
                        </div>
                        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                            <h4 className="text-lg text-gray-500">Total Payout</h4>
                            <p className="text-4xl font-bold text-blue-600">${reportData.summary.totalPayout.toFixed(2)}</p>
                        </div>
                    </div>
                    
                    {/* Detailed Breakdown */}
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                         <h4 className="text-lg font-bold p-4 border-b border-gray-200 text-gray-900">Detailed Breakdown</h4>
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-200 bg-gray-50">
                                <tr>
                                    <th className="p-4 text-gray-700">Class Title</th>
                                    <th className="p-4 text-gray-700">Date</th>
                                    <th className="p-4 text-gray-700">Status</th>
                                    <th className="p-4 text-gray-700">Duration (mins)</th>
                                    <th className="p-4 text-gray-700">Payout</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.details.map(detail => (
                                    <tr key={detail.classId} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="p-4 text-gray-900">{detail.classTitle}</td>
                                        <td className="p-4 text-gray-600">{detail.date}</td>
                                        <td className="p-4 text-gray-600">
                                            <span className={`px-2 py-1 text-xs rounded-full ${detail.status === 'Absent' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{detail.status}</span>
                                        </td>
                                        <td className="p-4 text-gray-600">{detail.duration}</td>
                                        <td className="p-4 text-gray-900">${detail.payout.toFixed(2)}</td>
                                    </tr>
                                ))}
                                {reportData.details.length === 0 && (
                                    <tr><td colSpan={5} className="text-center p-8 text-gray-400">No completed classes found in this period.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialReport;
