import { listTeachers } from '../services/firestore/teacherService';

export async function fetchTeachersForSchool(schoolId) {
  const teachers = await listTeachers();
  return teachers
    .filter((t) => t.schoolId === schoolId)
    .sort((a, b) => a.email.localeCompare(b.email));
}
