import React, { useState, useEffect, useMemo } from 'react';
import { getStudents, saveUsers, getUsers } from '../../services/database';
import { Student, Role } from '../../types';

const ManageStudents: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentStudent, setCurrentStudent] = useState<Partial<Student>>({});
    const [searchTerm, setSearchTerm] = useState('');
    
    useEffect(() => {
        setStudents(getStudents());
    }, []);

    const filteredStudents = useMemo(() => {
        if (!searchTerm) {
            return students;
        }
        return students.filter(student =>
            student.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [students, searchTerm]);

    const handleSave = () => {
        const users = getUsers();
        if (currentStudent.id) { // Editing existing
            const updatedUsers = users.map(u => {
                if (u.id === currentStudent.id) {
                    const updatedFields = { ...currentStudent };
                    if (!updatedFields.password || updatedFields.password.trim() === '') {
                        delete updatedFields.password;
                    }
                    return { ...u, ...updatedFields };
                }
                return u;
            });
            saveUsers(updatedUsers);
        } else { // Adding new
            const newUser: Student = {
                id: `student-${Date.now()}`,
                name: currentStudent.name || '',
                email: currentStudent.email || '',
                password: currentStudent.password || 'password', // Default password
                role: Role.Student,
                grade: currentStudent.grade || '',
                phone: currentStudent.phone || '',
                address: currentStudent.address || '',
                parentName: currentStudent.parentName || '',
                emergencyContact: currentStudent.emergencyContact || '',
            };
            saveUsers([...users, newUser]);
        }
        setStudents(getStudents());
        setIsModalOpen(false);
        setCurrentStudent({});
    };

    const openModal = (student?: Student) => {
        const studentData: Partial<Student> = student ? { ...student } : {};
        delete studentData.password;
        setCurrentStudent(studentData);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Student Roster</h2>
                <div className="flex items-center gap-4">
                     <input
                        type="text"
                        placeholder="Search by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-64 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                    />
                    <button onClick={() => openModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition whitespace-nowrap shadow-sm">Add Student</button>
                </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                            <th className="p-4 text-gray-700">Name</th>
                            <th className="p-4 text-gray-700">Email</th>
                            <th className="p-4 text-gray-700">Grade</th>
                            <th className="p-4 text-gray-700">Phone</th>
                            <th className="p-4 text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map(student => (
                            <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 text-gray-900">{student.name}</td>
                                <td className="p-4 text-gray-600">{student.email}</td>
                                <td className="p-4 text-gray-600">{student.grade}</td>
                                <td className="p-4 text-gray-600">{student.phone || 'N/A'}</td>
                                <td className="p-4">
                                    <button onClick={() => openModal(student)} className="text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg w-full max-w-2xl border border-gray-200 shadow-xl">
                        <h3 className="text-xl font-bold mb-6 text-gray-900">{currentStudent.id ? 'Edit' : 'Add'} Student</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Name" value={currentStudent.name || ''} onChange={(e) => setCurrentStudent({...currentStudent, name: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="email" placeholder="Email" value={currentStudent.email || ''} onChange={(e) => setCurrentStudent({...currentStudent, email: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="password" placeholder="Password (leave blank if unchanged)" onChange={(e) => setCurrentStudent({...currentStudent, password: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Grade" value={currentStudent.grade || ''} onChange={(e) => setCurrentStudent({...currentStudent, grade: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Phone" value={currentStudent.phone || ''} onChange={(e) => setCurrentStudent({...currentStudent, phone: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Parent's Name" value={currentStudent.parentName || ''} onChange={(e) => setCurrentStudent({...currentStudent, parentName: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <input type="text" placeholder="Emergency Contact" value={currentStudent.emergencyContact || ''} onChange={(e) => setCurrentStudent({...currentStudent, emergencyContact: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            <textarea placeholder="Address" value={currentStudent.address || ''} onChange={(e) => setCurrentStudent({...currentStudent, address: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 md:col-span-2" rows={2}/>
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

export default ManageStudents;