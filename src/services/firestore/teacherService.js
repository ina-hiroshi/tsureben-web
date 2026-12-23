import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { COLLECTIONS, teacherDoc } from './paths';

export async function getTeacher(email) {
  const snap = await getDoc(doc(db, ...teacherDoc(email.trim().toLowerCase())));
  return snap.exists() ? { email: snap.id, ...snap.data() } : null;
}

export async function listTeachers() {
  const snap = await getDocs(collection(db, COLLECTIONS.teachers));
  return snap.docs.map((teacher) => ({ email: teacher.id, ...teacher.data() }));
}
