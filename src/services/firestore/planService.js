import {
  doc,
  getDoc,
  setDoc,
  runTransaction,
  getDocs,
  collection,
} from 'firebase/firestore';
import { insertEntry } from '../../utils/dayEntries';
import { db } from '../../firebase';
import { createId } from '../../utils/planUtils';

let notificationQueue = Promise.resolve();

async function refreshPlanNotifications(email) {
  try {
    const { syncPlanNotificationsForUser } = await import('../planNotificationService.js');
    await syncPlanNotificationsForUser(email);
  } catch (err) {
    console.error('refreshPlanNotifications error:', err);
  }
}

export async function getDayPlans(email, dateKey) {
  const snap = await getDoc(doc(db, 'plans', email, 'days', dateKey));
  if (!snap.exists()) return { entries: [] };
  return snap.data();
}

export async function saveDayPlans(email, dateKey, entries) {
  await setDoc(doc(db, 'plans', email, 'days', dateKey), { entries }, { merge: true });
}

async function changeEntries(email, dateKey, change) {
  const ref = doc(db, 'plans', email, 'days', dateKey);
  const changed = await runTransaction(db, async (transaction) => {
    const entries = (await transaction.get(ref)).data()?.entries || [];
    const nextEntries = change(entries);
    if (nextEntries === entries) return false;
    transaction.set(ref, { entries: nextEntries }, { merge: true });
    return true;
  });
  if (changed) {
    notificationQueue = notificationQueue.then(() => refreshPlanNotifications(email));
    await notificationQueue;
  }
}

export async function saveEntry(email, dateKey, entry, entryId = null) {
  const id = entryId || entry.id || createId();
  await changeEntries(email, dateKey, (entries) => {
    const nextEntries = [...entries];
    const index = nextEntries.findIndex((existing) => existing.id === id);
    const savedEntry = { ...entry, id };
    if (index >= 0) nextEntries[index] = savedEntry;
    else nextEntries.push(savedEntry);
    return nextEntries.sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  });
  return id;
}

export async function deleteEntry(email, dateKey, entryId) {
  await changeEntries(email, dateKey, (entries) =>
    entries.some(({ id }) => id === entryId)
      ? entries.filter((entry) => entry.id !== entryId)
      : entries
  );
}

export async function restoreEntry(email, dateKey, entry) {
  await changeEntries(email, dateKey, (entries) => insertEntry(entries, entry, 'start'));
}

export async function getDayPlansRange(email, startDate, endDate) {
  const snap = await getDocs(collection(db, 'plans', email, 'days'));
  const result = {};
  snap.docs.forEach((d) => {
    if (d.id >= startDate && d.id <= endDate) {
      result[d.id] = d.data();
    }
  });
  return result;
}
