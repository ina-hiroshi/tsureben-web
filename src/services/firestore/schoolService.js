import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { COLLECTIONS } from './paths';

export async function getSchool(schoolId) {
  const snap = await getDoc(doc(db, COLLECTIONS.schools, schoolId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function listSchools() {
  const snap = await getDocs(collection(db, COLLECTIONS.schools));
  return snap.docs.map((school) => ({ id: school.id, ...school.data() }));
}
