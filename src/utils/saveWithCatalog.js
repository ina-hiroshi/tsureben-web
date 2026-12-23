export async function saveWithCatalog(saveRecord, updateCatalog) {
  const result = await saveRecord();
  try {
    await updateCatalog();
  } catch (error) {
    console.error('updateSubjectCatalog failed:', error);
  }
  return result;
}
