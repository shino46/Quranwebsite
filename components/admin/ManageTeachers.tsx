import React, { useState, useEffect } from 'react';
import { getTeachers, saveUsers, getUsers } from '../../services/database';
import { Teacher, Role } from '../../types';

const ManageTeachers: React.FC = () => {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTeacher, setCurrentTeacher] = useState<Partial<Teacher>>({});

    useEffect(() => {
        setTeachers(getTeachers());
    }, []);

    const handleSave = () => {
        const users = getUsers();
        if (currentTeacher.id) { // Editing existing
            const updatedUsers = users.map(u => {
                if (u.id === currentTeacher.id) {
                    const updatedFields = { ...currentTeacher };
                    if (!updatedFields.password || updatedFields.password.trim() === '') {
                        delete updatedFields.password;
                    }
                    return { ...u, ...updatedFields };
                }
                return u;
            });
            saveUsers(updatedUsers);
        } else { // Adding new
            const newUser: Teacher = {
                id: `teacher-${Date.now()}`,
                name: currentTeacher.name || '',
                email: currentTeacher.email || '',
                password: currentTeacher.password || 'password', // Default password
                role: Role.Teacher,
                subject: currentTeacher.subject || '',
                phone: currentTeacher.phone || '',
                address: currentTeacher.address || '',
                hourlyRate: currentTeacher.hourlyRate || 0,
                contractDate: currentTeacher.contractDate || new Date().toISOString(),
                qualifications: currentTeacher.qualifications || '',
                dateOfBirth: currentTeacher.dateOfBirth || new Date().toISOString(),
                status: currentTeacher.status || 'Active',
            };
            saveUsers([...users, newUser]);
        }
        setTeachers(getTeachers());
        setIsModalOpen(false);
        setCurrentTeacher({});
    };

    const openModal = (teacher?: Teacher) => {
        const teacherData: Partial<Teacher> = teacher ? { ...teacher } : { status: 'Active' };
        delete teacherData.password;
        setCurrentTeacher(teacherData);
        setIsModalOpen(true);
    };

    const getStatusChip = (status: Teacher['status']) => {
        switch (status) {
            case 'Active':
                return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Active</span>;
            case 'Inactive':
                return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Inactive</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Teacher Roster</h2>
                <button onClick={() => openModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Add Teacher</button>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                            <th className="p-4 text-gray-700">Name</th>
                            <th className="p-4 text-gray-700">Subject</th>
                            <th className="p-4 text-gray-700">Hourly Rate</th>
                            <th className="p-4 text-gray-700">Status</th>
                            <th className="p-4 text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {teachers.map(teacher => (
                            <tr key={teacher.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 text-gray-900">{teacher.name}</td>
                                <td className="p-4 text-gray-600">{teacher.subject}</td>
                                <td className="p-4 text-gray-600">${(teacher.hourlyRate || 0).toFixed(2)}/hr</td>
                                <td className="p-4">{getStatusChip(teacher.status)}</td>
                                <td className="p-4">
                                    <button onClick={() => openModal(teacher)} className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-2xl border border-gray-200 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-900">{currentTeacher.id ? 'Edit' : 'Add'} Teacher</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Name" value={currentTeacher.name || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, name: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="email" placeholder="Email" value={currentTeacher.email || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, email: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="password" placeholder="Password (leave blank if unchanged)" onChange={(e) => setCurrentTeacher({...currentTeacher, password: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Subject" value={currentTeacher.subject || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, subject: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Phone" value={currentTeacher.phone || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, phone: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="number" placeholder="Hourly Rate ($)" value={currentTeacher.hourlyRate || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, hourlyRate: Number(e.target.value)})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                             <input type="text" placeholder="Qualifications" value={currentTeacher.qualifications || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, qualifications: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                             <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                                <input type="date" value={currentTeacher.dateOfBirth ? currentTeacher.dateOfBirth.split('T')[0] : ''} onChange={(e) => setCurrentTeacher({ ...currentTeacher, dateOfBirth: new Date(e.target.value).toISOString() })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                                <select value={currentTeacher.status || 'Active'} onChange={(e) => setCurrentTeacher({ ...currentTeacher, status: e.target.value as Teacher['status'] })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900">
                                     <option value="Active">Active</option>
                                     <option value="Inactive">Inactive</option>
                                 </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-500 mb-1">Contract Date</label>
                                <input type="date" value={currentTeacher.contractDate ? currentTeacher.contractDate.split('T')[0] : ''} onChange={(e) => setCurrentTeacher({ ...currentTeacher, contractDate: new Date(e.target.value).toISOString() })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            </div>
                            <textarea placeholder="Address" value={currentTeacher.address || ''} onChange={(e) => setCurrentTeacher({...currentTeacher, address: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 md:col-span-2" rows={2}/>
                        </div>
                        <div className="mt-6 flex justify-end space-x-4">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-sm">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageTeachers;