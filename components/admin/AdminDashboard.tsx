import React, { useState } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import ManageStudents from './ManageStudents';
import ManageTeachers from './ManageTeachers';
import ManageClasses from './ManageClasses';
import ManagePlans from './ManagePlans';
import AssignmentManagement from './AssignmentManagement';
import AttendanceTracking from './AttendanceTracking';
import AdminOverview from './AdminOverview';
import StudentBilling from './StudentBilling';
import TeacherPayroll from './TeacherPayroll';
import FinancialReport from './FinancialReport';

type AdminView = 'overview' | 'students' | 'teachers' | 'classes' | 'plans' | 'student-billing' | 'teacher-payroll' | 'assignments' | 'attendance' | 'financial-report';

const NavLink: React.FC<{
    currentView: AdminView,
    viewName: AdminView,
    onClick: (view: AdminView) => void,
    children: React.ReactNode
}> = ({ currentView, viewName, onClick, children }) => (
    <button
        onClick={() => onClick(viewName)}
        className={`w-full text-left px-4 py-3 rounded-lg transition text-base font-medium flex items-center space-x-3 ${
            currentView === viewName
                ? 'bg-blue-50 text-blue-600 border border-blue-200 shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
        {children}
    </button>
);

const AdminDashboard: React.FC = () => {
    const [view, setView] = useState<AdminView>('overview');

    const renderView = () => {
        switch (view) {
            case 'overview':
                return <AdminOverview setView={setView} />;
            case 'students':
                return <ManageStudents />;
            case 'teachers':
                return <ManageTeachers />;
            case 'classes':
                return <ManageClasses />;
            case 'plans':
                return <ManagePlans />;
            case 'student-billing':
                return <StudentBilling />;
            case 'teacher-payroll':
                return <TeacherPayroll />;
            case 'financial-report':
                return <FinancialReport />;
            case 'assignments':
                return <AssignmentManagement />;
            case 'attendance':
                return <AttendanceTracking />;
            default:
                return <AdminOverview setView={setView} />;
        }
    };
    
    const titles: Record<AdminView, string> = {
        overview: "Dashboard Overview",
        students: "Manage Students",
        teachers: "Manage Teachers",
        classes: "Manage Classes",
        plans: "Plans & Enrollments",
        'student-billing': "Student Billing",
        'teacher-payroll': "Teacher Payroll",
        'financial-report': "Financial Report",
        assignments: "Assignment Management",
        attendance: "Attendance Tracking"
    }

    const sidebarContent = (
        <>
            <NavLink currentView={view} viewName="overview" onClick={setView}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
                <span>Overview</span>
            </NavLink>
             <div className="pt-4 mt-4 border-t border-gray-200">
                <h3 className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</h3>
                <NavLink currentView={view} viewName="plans" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 16c1.255 0 2.443-.29 3.5-.804V4.804zM14.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 0114.5 16c1.255 0 2.443-.29 3.5-.804v-10A7.968 7.968 0 0014.5 4z" /></svg>
                    <span>Plans & Enrollments</span>
                </NavLink>
                <NavLink currentView={view} viewName="students" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>
                    <span>Students</span>
                </NavLink>
                <NavLink currentView={view} viewName="teachers" onClick={setView}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                    <span>Teachers</span>
                </NavLink>
                <NavLink currentView={view} viewName="classes" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM5.024 4.343a.75.75 0 011.06 0l1.06 1.06a.75.75 0 11-1.06 1.06l-1.06-1.06a.75.75 0 010-1.06zm9.952 0a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 11-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM3.25 9.25a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zm12.5 0a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM5.024 14.657a.75.75 0 011.06 0l1.06 1.06a.75.75 0 11-1.06 1.06l-1.06-1.06a.75.75 0 010-1.06zm9.952 0a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 11-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 5a5 5 0 110 10 5 5 0 010-10z" clipRule="evenodd" /></svg>
                    <span>Classes</span>
                </NavLink>
                 <NavLink currentView={view} viewName="attendance" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
                    <span>Attendance</span>
                </NavLink>
                <NavLink currentView={view} viewName="assignments" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
                    <span>Assignments</span>
                </NavLink>
            </div>
             <div className="pt-4 mt-4 border-t border-gray-200">
                <h3 className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Finance</h3>
                 <NavLink currentView={view} viewName="student-billing" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" /></svg>
                    <span>Student Billing</span>
                </NavLink>
                 <NavLink currentView={view} viewName="teacher-payroll" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414-1.414l-3-3z" /><path fillRule="evenodd" d="M4 5a4 4 0 108 0 4 4 0 00-8 0zm4-6a6 6 0 100 12A6 6 0 008 2z" clipRule="evenodd" /><path d="M15 8a1 1 0 00-1-1h-1.372a.5.5 0 01-.447-.276l-.584-1.168A3.001 3.001 0 0013 3.372V3a1 1 0 00-2 0v.372a3 3 0 00-1.596 2.184l-.584 1.168a.5.5 0 01-.447.276H7a1 1 0 000 2h1.372a.5.5 0 01.447.276l.584 1.168A3 3 0 0011 12.628V13a1 1 0 002 0v-.372a3 3 0 001.596-2.184l.584-1.168a.5.5 0 01.447-.276H16a1 1 0 00-1-1z" /></svg>
                    <span>Teacher Payroll</span>
                </NavLink>
                <NavLink currentView={view} viewName="financial-report" onClick={setView}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>
                    <span>Financial Report</span>
                </NavLink>
            </div>
        </>
    );

    return (
        <DashboardLayout title={titles[view]} sidebarContent={sidebarContent}>
            {renderView()}
        </DashboardLayout>
    );
};

export default AdminDashboard;