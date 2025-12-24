import React, { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../ui/Logo';

interface DashboardLayoutProps {
    sidebarContent: ReactNode;
    children: ReactNode;
    title: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ sidebarContent, children, title }) => {
    const { user, logout } = useAuth();

    return (
        <div className="flex h-screen bg-gray-50 text-gray-900">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
                <div className="h-20 flex items-center justify-center px-4 border-b border-gray-200">
                    <Logo className="h-12" />
                </div>
                <nav className="flex-1 px-4 py-6 space-y-2">
                    {sidebarContent}
                </nav>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
                {/* Header */}
                <header className="h-20 flex items-center justify-between px-8 bg-white border-b border-gray-200 shadow-sm">
                    <h1 className="text-3xl font-quranic text-gray-800">{title}</h1>
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <p className="font-semibold text-gray-900">{user?.name}</p>
                            <p className="text-sm text-gray-500">{user?.role}</p>
                        </div>
                        <button
                            onClick={logout}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition shadow-sm"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;