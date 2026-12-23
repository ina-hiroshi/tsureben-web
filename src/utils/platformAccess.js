import { Capacitor } from '@capacitor/core';
import { getTeacher } from '../services/firestore/teacherService';
import { getProfile } from '../services/firestore/userService';

export const isNativeApp = () => Capacitor.isNativePlatform();

export const isWebPlatform = () => !Capacitor.isNativePlatform();

export const isIOSNative = () => {
  if (!Capacitor.isNativePlatform()) return false;
  const platform = Capacitor.getPlatform();
  // iPad でも通常は 'ios'。将来の 'ipados' にも備える。
  return platform === 'ios' || platform === 'ipados';
};

export const isAndroidNative = () =>
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

export const isNativeMobile = () => isIOSNative() || isAndroidNative();

export async function isTeacherEmail(email) {
  if (!email) return false;
  try {
    return (await getTeacher(email)) !== null;
  } catch (err) {
    console.error('Failed to check teacher status:', err);
    return false;
  }
}

export async function getUserRegistrationType(email) {
  if (!email) return null;
  try {
    const profile = await getProfile(email);
    return profile?.registrationType ?? null;
  } catch (err) {
    console.error('Failed to get registration type:', err);
    return null;
  }
}

export function canUseWebAsStudent(registrationType) {
  return registrationType === 'school_provisioned';
}
