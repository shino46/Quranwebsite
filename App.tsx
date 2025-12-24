import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './components/auth/LoginPage';
import AdminDashboard from './components/admin/AdminDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import { Role } from './types';
import { initializeDatabase } from './services/database';

const AppContent: React.FC = () => {
    const { user } = useAuth();

    useEffect(() => {
        initializeDatabase();
    }, []);

    if (!user) {
        return <LoginPage />;
    }

    switch (user.role) {
        case Role.Admin:
            return <AdminDashboard />;
        case Role.Teacher:
            return <TeacherDashboard />;
        default:
            return <LoginPage />;
    }
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <div className="min-h-screen bg-gray-50 text-gray-900">
                <AppContent />
            </div>
        </AuthProvider>
    );
};

export default App;