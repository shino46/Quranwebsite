import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../ui/Logo';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('admin@quranacademy.com');
    const [password, setPassword] = useState('admin');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!login(email, password)) {
            setError('Invalid email or password.');
        }
    };

    const setTeacherCredentials = () => {
        setEmail('yusuf@quranacademy.com');
        setPassword('password');
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Logo className="h-24 justify-center mx-auto" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl shadow-xl p-8">
                    <h2 className="font-quranic text-3xl font-bold text-center text-gray-900 mb-2">Welcome Back</h2>
                    <p className="text-center text-gray-500 mb-8">Sign in to your dashboard</p>
                    
                    {error && <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-center border border-red-100">{error}</p>}
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                                placeholder="you@example.com"
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                                placeholder="••••••••"
                            />
                        </div>
                        
                        <div>
                            <button
                                type="submit"
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition-transform transform hover:scale-105"
                            >
                                Sign in
                            </button>
                        </div>
                    </form>
                     <div className="text-center mt-6">
                        <button onClick={setTeacherCredentials} className="text-sm text-blue-600 hover:text-blue-800 transition">Login as Teacher</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;