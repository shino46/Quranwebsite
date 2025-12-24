import React, { useState } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import MyClasses from './MyClasses';
import CreateAssignment from './CreateAssignment';

type TeacherView = 'my-classes' | 'create-assignment';

const NavLink: React.FC<{
    currentView: TeacherView,
    viewName: TeacherView,
    onClick: (view: TeacherView) => void,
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

const TeacherDashboard: React.FC = () => {
    const [view, setView] = useState<TeacherView>('my-classes');

    const renderView = () => {
        switch (view) {
            case 'my-classes':
                return <MyClasses />;
            case 'create-assignment':
                return <CreateAssignment setView={setView} />;
            default:
                return <MyClasses />;
        }
    };
    
    const titles: Record<TeacherView, string> = {
        'my-classes': "My Classes",
        'create-assignment': "Create Assignment"
    }

    const sidebarContent = (
        <>
            <NavLink currentView={view} viewName="my-classes" onClick={setView}>My Classes</NavLink>
            <NavLink currentView={view} viewName="create-assignment" onClick={setView}>Create Assignment</NavLink>
        </>
    );

    return (
        <DashboardLayout title={titles[view]} sidebarContent={sidebarContent}>
            {renderView()}
        </DashboardLayout>
    );
};

export default TeacherDashboard;