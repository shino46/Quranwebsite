
import React, { useState, useEffect } from 'react';
import { getFeeSettings, saveFeeSettings } from '../../services/database';
import { FeeSettings as FeeSettingsType } from '../../types';

const FeeSettings: React.FC = () => {
    const [settings, setSettings] = useState<FeeSettingsType>({ studentFeePerClass: 0, teacherPayoutPerClass: 0 });
    const [notification, setNotification] = useState('');

    useEffect(() => {
        setSettings(getFeeSettings());
    }, []);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

    const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: Number(value) }));
    };
    
    const saveSettings = () => {
        saveFeeSettings(settings);
        showNotification('Fee settings saved successfully!');
    };

    return (
        <div className="space-y-8 max-w-3xl mx-auto">
             {notification && <div className="fixed top-24 right-8 bg-green-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse">{notification}</div>}
            <div>
                <h2 className="text-2xl font-bold text-white mb-4">Financial Settings</h2>
                <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-lg space-y-6">
                    <div>
                        <label htmlFor="studentFeePerClass" className="block text-lg text-gray-300 mb-2">Student Fee per Class ($)</label>
                        <p className="text-sm text-gray-400 mb-2">The amount charged to a student for each billable class they are enrolled in.</p>
                        <input
                            id="studentFeePerClass"
                            name="studentFeePerClass"
                            type="number"
                            value={settings.studentFeePerClass}
                            onChange={handleFeeChange}
                            className="w-full max-w-xs px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white"
                        />
                    </div>
                     <div>
                        <label htmlFor="teacherPayoutPerClass" className="block text-lg text-gray-300 mb-2">Teacher Payout per Completed Class ($)</label>
                         <p className="text-sm text-gray-400 mb-2">The amount paid to a teacher for each class they successfully conduct.</p>
                        <input
                            id="teacherPayoutPerClass"
                            name="teacherPayoutPerClass"
                            type="number"
                            value={settings.teacherPayoutPerClass}
                            onChange={handleFeeChange}
                            className="w-full max-w-xs px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white"
                        />
                    </div>
                     <div className="flex justify-end">
                        <button onClick={saveSettings} className="px-6 py-2 bg-yellow-500 text-gray-900 rounded-lg font-semibold hover:bg-yellow-400 transition">Save Settings</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeeSettings;
