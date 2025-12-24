import { Enrollment, Plan, ClassSchedule } from '../types';

export const generateClassesForEnrollment = (enrollment: Enrollment, plan: Plan): ClassSchedule[] => {
    const classes: ClassSchedule[] = [];
    if (!plan.totalHours || !plan.classDurationMinutes || !enrollment.days || enrollment.days.length === 0) {
        return [];
    }
    
    const startDate = new Date(enrollment.startDate);
    const totalMinutes = plan.totalHours * 60;
    const totalClasses = Math.floor(totalMinutes / plan.classDurationMinutes);

    let classCount = 0;
    let currentDate = new Date(startDate);

    while (classCount < totalClasses) {
        const dayOfWeek = currentDate.getDay(); // Sunday = 0, Saturday = 6

        if (enrollment.days.includes(dayOfWeek)) {
             const newClassDate = new Date(currentDate);
             newClassDate.setHours(10, 0, 0, 0); // Default to 10:00 AM local time

            const newClass: ClassSchedule = {
                id: `class-${enrollment.id}-${classCount}`,
                title: `${plan.name} - Class ${classCount + 1}`,
                teacherId: enrollment.teacherId,
                studentIds: [enrollment.studentId],
                dateTime: newClassDate.toISOString(),
                status: 'Scheduled',
                enrollmentId: enrollment.id,
                durationMinutes: plan.classDurationMinutes,
            };
            classes.push(newClass);
            classCount++;
        }

        // Move to the next day
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return classes;
};
