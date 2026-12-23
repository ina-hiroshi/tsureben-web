export function insertEntry(entries, entry, timeField) {
  if (entries.some(({ id }) => id === entry.id)) return entries;
  return [...entries, entry].sort((a, b) =>
    (a[timeField] || '').localeCompare(b[timeField] || '')
  );
}

export function recomputeAggregates(entries) {
  let totalMinutes = 0;
  const subjects = new Map();
  for (const entry of entries) {
    const minutes = Number(entry.duration) || 0;
    const subject = entry.subject || 'その他';
    totalMinutes += minutes;
    subjects.set(subject, (subjects.get(subject) || 0) + minutes);
  }
  return { totalMinutes, bySubject: Object.fromEntries(subjects) };
}

export function isDateInPeriod(dateKey, { startDate, endDate }) {
  return dateKey >= startDate && dateKey <= endDate;
}

export function removeEntry(entries, entryId) {
  const removedEntry = entries.find(({ id }) => id === entryId) ?? null;
  const nextEntries = removedEntry ? entries.filter(({ id }) => id !== entryId) : entries;
  return { nextEntries, removedEntry };
}
