import { getTeacher } from '../services/firestore/teacherService';
import { getProfile } from '../services/firestore/userService';
import { isWebPlatform } from './platformAccess';

const POST_LOGIN_RETURN_URL_KEY = 'postLoginReturnUrl';

export function setPostLoginReturnUrl(url) {
  if (url) {
    sessionStorage.setItem(POST_LOGIN_RETURN_URL_KEY, url);
  }
}

export function consumePostLoginReturnUrl(fallback = '/home') {
  const url = sessionStorage.getItem(POST_LOGIN_RETURN_URL_KEY) || fallback;
  sessionStorage.removeItem(POST_LOGIN_RETURN_URL_KEY);
  return url;
}

export function peekPostLoginReturnUrl() {
  return sessionStorage.getItem(POST_LOGIN_RETURN_URL_KEY);
}

export async function resolveDefaultPostLoginPath(email) {
  if (!email) return '/home';
  try {
    if (await getTeacher(email)) return '/teacher';

    if (isWebPlatform()) {
      const profile = await getProfile(email);
      const registrationType = profile?.registrationType;
      if (registrationType === 'school_provisioned') return '/home';
      return null;
    }

    return '/home';
  } catch (err) {
    console.error('Failed to resolve post-login path:', err);
    return '/home';
  }
}
