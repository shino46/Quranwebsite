
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getClasses, getStudents, saveAssignments, getAssignments } from '../../services/database';
import { Student, Assignment, AssignmentStatus } from '../../types';

interface CreateAssignmentProps {
    setView: (view: 'my-classes' | 'create-assignment') => void;
}

const CreateAssignment: React.FC<CreateAssignmentProps> = ({ setView }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [myStudents, setMyStudents] = useState<Student[]>([]);
    const [recipientIds, setRecipientIds] = useState<string[]>([]);
    const [attachment, setAttachment] = useState<string>('');
    const [attachmentType, setAttachmentType] = useState<string>('');
    const [notification, setNotification] = useState('');

    useEffect(() => {
        if (user) {
            const teacherClasses = getClasses().filter(c => c.teacherId === user.id);
            const studentIds = new Set(teacherClasses.flatMap(c => c.studentIds));
            const allStudents = getStudents();
            setMyStudents(allStudents.filter(s => studentIds.has(s.id)));
        }
    }, [user]);

    const handleRecipientSelection = (studentId: string) => {
        if (recipientIds.includes(studentId)) {
            setRecipientIds(recipientIds.filter(id => id !== studentId));
        } else {
            setRecipientIds([...recipientIds, studentId]);
        }
    };
    
    const selectAllStudents = () => {
        if(recipientIds.length === myStudents.length) {
            setRecipientIds([]);
        } else {
            setRecipientIds(myStudents.map(s => s.id));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 500000) { // 500KB limit for localStorage
                setNotification("File is too large. Max size 500KB.");
                e.target.value = ''; // Clear input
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !title || !content || recipientIds.length === 0) {
            setNotification('Please fill all fields and select at least one student.');
            setTimeout(() => setNotification(''), 3000);
            return;
        }

        const newAssignment: Assignment = {
            id: `assign-${Date.now()}`,
            title,
            content,
            createdBy: user.id,
            creatorName: user.name,
            recipientIds,
            status: AssignmentStatus.Approved, // Auto-Approved/Sent
            createdAt: new Date().toISOString(),
            attachment,
            attachmentType
        };

        const allAssignments = getAssignments();
        saveAssignments([...allAssignments, newAssignment]);
        
        setNotification('Assignment/Report sent successfully!');
        setTimeout(() => {
            setView('my-classes');
        }, 2000);
    };

    return (
        <div className="max-w-4xl mx-auto">
            {notification && (
                <div className={`border p-3 rounded-lg mb-6 text-center ${notification.includes('too large') || notification.includes('Please fill') ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                    {notification}
                </div>
            )}
            <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-8 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">Create New Assignment</h2>
                </div>

                <div>
                    <label htmlFor="title" className="block text-lg font-medium text-gray-700 mb-2">Title</label>
                    <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Weekly Quran Review" className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                
                <div>
                    <label htmlFor="content" className="block text-lg font-medium text-gray-700 mb-2">Content / Notes</label>
                    <textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} rows={6} placeholder="Type instructions or feedback here..." className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                </div>

                <div>
                    <label className="block text-lg font-medium text-gray-700 mb-2">Attachment (Optional)</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50">
                        <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            onChange={handleFileChange}
                            className="w-full max-w-xs text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        <p className="text-xs text-gray-400 mt-2">Max size 500KB. Supports Images and PDF.</p>
                        {attachment && (
                            <div className="mt-3 p-2 bg-green-100 text-green-800 rounded text-sm flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                File attached successfully
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h4 className="text-lg font-medium text-gray-700 mb-2">Assign to Students</h4>
                    <div className="border border-gray-200 rounded-lg p-4">
                        <button type="button" onClick={selectAllStudents} className="mb-4 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 border border-gray-300">
                            {recipientIds.length === myStudents.length ? 'Deselect All' : 'Select All'}
                        </button>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-h-60 overflow-y-auto">
                            {myStudents.map(student => (
                                <label key={student.id} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50 cursor-pointer">
                                    <input type="checkbox" checked={recipientIds.includes(student.id)} onChange={() => handleRecipientSelection(student.id)} className="form-checkbox h-4 w-4 bg-white border-gray-300 text-blue-600 focus:ring-blue-500" />
                                    <span className="text-gray-900">{student.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="flex justify-end">
                    <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-sm flex items-center">
                        <span>Send Assignment</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateAssignment;
