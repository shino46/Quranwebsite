
import React, { useState, useEffect } from 'react';
import { getAssignments, saveAssignments, getStudents, getTeachers, getUsers } from '../../services/database';
import { Assignment, AssignmentStatus, Student, Teacher } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

const AssignmentManagement: React.FC = () => {
    const { user } = useAuth();
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentAssignment, setCurrentAssignment] = useState<Partial<Assignment>>({ recipientIds: [] });
    const [notification, setNotification] = useState('');

    // File Upload State for Admin
    const [attachment, setAttachment] = useState<string>('');
    const [attachmentType, setAttachmentType] = useState<string>('');

    useEffect(() => {
        setAssignments(getAssignments());
        setStudents(getStudents());
        setTeachers(getTeachers());
    }, []);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

     const handleSendEmail = (id: string) => {
        const updatedAssignments = assignments.map(a => a.id === id ? { ...a, status: AssignmentStatus.Emailed } : a);
        saveAssignments(updatedAssignments);
        setAssignments(updatedAssignments);
        showNotification(`Assignment emailed to students.`);
    };

    const openModal = (assignment?: Assignment) => {
        if (assignment) {
            setCurrentAssignment({ ...assignment });
            setAttachment(assignment.attachment || '');
            setAttachmentType(assignment.attachmentType || '');
        } else {
            setCurrentAssignment({ recipientIds: [] });
            setAttachment('');
            setAttachmentType('');
        }
        setIsModalOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 500000) { 
                showNotification("File is too large. Max size 500KB.");
                e.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setAttachment(reader.result as string);
                setAttachmentType(file.type);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (!user) return;

        const dataToSave = {
            ...currentAssignment,
            attachment,
            attachmentType
        };

        if (currentAssignment.id) {
            // Edit existing assignment
            const updatedAssignments = assignments.map(a => 
                a.id === currentAssignment.id ? { ...a, ...dataToSave } as Assignment : a
            );
            saveAssignments(updatedAssignments);
            setAssignments(updatedAssignments);
            showNotification('Assignment updated successfully.');
        } else {
            // Create new assignment (Auto Approved)
            const newAssignment: Assignment = {
                id: `assign-${Date.now()}`,
                title: currentAssignment.title || '',
                content: currentAssignment.content || '',
                createdBy: user.id,
                creatorName: user.name,
                recipientIds: currentAssignment.recipientIds || [],
                status: AssignmentStatus.Approved,
                createdAt: new Date().toISOString(),
                attachment,
                attachmentType
            };
            saveAssignments([...assignments, newAssignment]);
            setAssignments(getAssignments());
            showNotification('Assignment created successfully.');
        }
        setIsModalOpen(false);
    };
    
    const handleRecipientSelection = (id: string) => {
        const currentIds = currentAssignment.recipientIds || [];
        if (currentIds.includes(id)) {
            setCurrentAssignment({ ...currentAssignment, recipientIds: currentIds.filter(recId => recId !== id) });
        } else {
            setCurrentAssignment({ ...currentAssignment, recipientIds: [...currentIds, id] });
        }
    };

    const getStatusChip = (status: AssignmentStatus) => {
        switch (status) {
            case AssignmentStatus.Approved:
                return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Sent</span>;
            case AssignmentStatus.PendingApproval:
                return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">Pending</span>;
            case AssignmentStatus.Emailed:
                return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Emailed</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
             {notification && <div className="fixed top-24 right-8 bg-green-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse">{notification}</div>}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Assignments & Reports</h2>
                <button onClick={() => openModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm">Create Assignment</button>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                            <th className="p-4 text-gray-700">Title</th>
                            <th className="p-4 text-gray-700">Created By</th>
                            <th className="p-4 text-gray-700">Content Preview</th>
                            <th className="p-4 text-gray-700">Attach</th>
                            <th className="p-4 text-gray-700">Status</th>
                            <th className="p-4 text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {assignments.map(assign => (
                            <tr key={assign.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 text-gray-900 font-medium">{assign.title}</td>
                                <td className="p-4 text-gray-600">{assign.creatorName}</td>
                                <td className="p-4 text-gray-500 text-sm max-w-xs truncate">{assign.content}</td>
                                <td className="p-4">
                                    {assign.attachment ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a3 3 0 00-3 3v4a5 5 0 0010 0V7a1 1 0 112 0v4a7 7 0 11-14 0V7a5 5 0 0110 0v4a3 3 0 11-6 0V7a1 1 0 012 0v4a1 1 0 102 0V7a3 3 0 00-3-3z" clipRule="evenodd" /></svg>
                                    ) : <span className="text-gray-300">-</span>}
                                </td>
                                <td className="p-4">{getStatusChip(assign.status)}</td>
                                <td className="p-4 space-x-2 whitespace-nowrap flex items-center">
                                    <button onClick={() => openModal(assign)} className="text-blue-600 hover:text-blue-800 font-medium">View/Edit</button>
                                    <span className="text-gray-300 mx-1">|</span>
                                    <button onClick={() => handleSendEmail(assign.id)} className="text-sm text-gray-600 hover:text-blue-800 font-medium">
                                        {assign.status === AssignmentStatus.Emailed ? 'Resend Email' : 'Send Email'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                     <div className="bg-white p-8 rounded-lg w-full max-w-2xl border border-gray-200 shadow-xl max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold mb-4 text-gray-900">{currentAssignment.id ? 'Edit Assignment' : 'Create New Assignment'}</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" placeholder="Assignment Title" value={currentAssignment.title || ''} onChange={(e) => setCurrentAssignment({ ...currentAssignment, title: e.target.value })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Content (Notes/Homework)</label>
                                <textarea placeholder="Assignment Content" value={currentAssignment.content || ''} onChange={(e) => setCurrentAssignment({ ...currentAssignment, content: e.target.value })} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 h-40" />
                            </div>
                            
                            <div className="bg-gray-50 p-4 rounded border border-gray-200">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Attachment</label>
                                {attachment ? (
                                    <div className="mb-3">
                                        {attachmentType.startsWith('image/') ? (
                                            <img src={attachment} alt="Attachment Preview" className="h-32 rounded border border-gray-300 object-cover" />
                                        ) : (
                                            <div className="flex items-center text-blue-600">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                <a href={attachment} download="attachment" className="underline font-medium">Download Attached File</a>
                                            </div>
                                        )}
                                        <button onClick={() => { setAttachment(''); setAttachmentType(''); }} className="text-xs text-red-500 hover:text-red-700 mt-2">Remove Attachment</button>
                                    </div>
                                ) : null}
                                <input type="file" onChange={handleFileChange} className="text-sm text-gray-500" />
                            </div>

                            <div className="border border-gray-200 rounded-lg p-4">
                                <h4 className="font-semibold mb-2 text-gray-900">Recipients</h4>
                                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                                    {students.map(s => (
                                        <label key={s.id} className="flex items-center space-x-2 p-1 rounded hover:bg-gray-50 text-sm cursor-pointer">
                                            <input type="checkbox" checked={(currentAssignment.recipientIds || []).includes(s.id)} onChange={() => handleRecipientSelection(s.id)} className="form-checkbox h-4 w-4 bg-white border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            <span className="text-gray-700">{s.name}</span>
                                        </label>
                                    ))}
                                    {teachers.map(t => (
                                        <label key={t.id} className="flex items-center space-x-2 p-1 rounded hover:bg-gray-50 text-sm cursor-pointer">
                                            <input type="checkbox" checked={(currentAssignment.recipientIds || []).includes(t.id)} onChange={() => handleRecipientSelection(t.id)} className="form-checkbox h-4 w-4 bg-white border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            <span className="text-gray-700">{t.name} (Teacher)</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-4">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-sm">
                                {currentAssignment.id ? 'Update' : 'Create & Send'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentManagement;
