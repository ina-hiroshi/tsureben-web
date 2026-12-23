import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  signInWithCustomToken,
  signOut,
} from 'firebase/auth';
import { auth } from '../../firebase';
import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_MIN_LENGTH_MESSAGE,
} from '../../constants/password';
import { useAuth } from '../../contexts/AuthContext';
import {
  sendVerificationCode,
  verifyCode,
  createSelfRegisteredStudent,
  resetPasswordWithCode,
  registerAppleStudent,
} from '../../services/authApi';
import {
  shouldUseGoogleRedirect,
  isLocalhost,
  getOAuthUrlImplicit,
  getLocalhostRedirectUri,
  normalizeLocalhostOrigin,
} from '../../services/googleOAuth';
import { ensureUserDoc } from '../../utils/ensureUserDoc';
import {
  isNativeApp,
  isWebPlatform,
  isTeacherEmail,
  getUserRegistrationType,
  canUseWebAsStudent,
} from '../../utils/platformAccess';
import {
  signInWithApple,
  isAppleLoginCancelled,
  getAppleLoginErrorMessage,
} from '../../utils/appleAuth';
import { getAppStoreUrl } from '../../constants/appLinks';
import {
  consumePostLoginReturnUrl,
  peekPostLoginReturnUrl,
  resolveDefaultPostLoginPath,
} from '../../utils/postLoginRedirect';

const IOS_CLIENT_ID =
  '77789669140-inaoihtj3lg3q0sqbfb0cjqmoduu1oes.apps.googleusercontent.com';
const WEB_CLIENT_ID =
  '77789669140-61nhedsb0v3i2qsthnsq0pm7nba0ahkr.apps.googleusercontent.com';

function formatStudentAuthError(err, fallback) {
  if (err?.code === 'auth/operation-not-allowed') {
    return 'メール／パスワードでのログインが有効になっていません。Firebase Console の Authentication → ログイン方法 で「メール/パスワード」を有効にしてください。';
  }
  if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
    return 'メールアドレスまたはパスワードが正しくありません';
  }
  if (err?.code === 'auth/account-exists-with-different-credential') {
    return 'このメールアドレスは別の方法で登録されています。メールとパスワードでログインしてください';
  }
  return err?.message || fallback;
}

async function signInStudent({ customToken, email, password }) {
  if (customToken) {
    return signInWithCustomToken(auth, customToken);
  }
  return signInWithEmailAndPassword(auth, email, password);
}

export default function useLoginFlow() {
  const navigate = useNavigate();
  const { email, loading } = useAuth();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerificationStep, setShowVerificationStep] = useState(false);
  const [pendingRegister, setPendingRegister] = useState(null);
  const [pendingReset, setPendingReset] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [redirecting, setRedirecting] = useState(false);

  const webPlatform = isWebPlatform();
  const nativeApp = isNativeApp();
  const appStoreUrl = getAppStoreUrl();

  useEffect(() => {
    normalizeLocalhostOrigin();
  }, []);

  useEffect(() => {
    if (!loading && email) {
      resolveDefaultPostLoginPath(email).then(async (fallback) => {
        if (!fallback) {
          if (webPlatform) {
            const regType = await getUserRegistrationType(email);
            if (!canUseWebAsStudent(regType) && !(await isTeacherEmail(email))) {
              await signOut(auth);
              setError('一般ユーザーは iOS アプリからご利用ください');
            }
          }
          return;
        }
        navigate(consumePostLoginReturnUrl(fallback), { replace: true });
      });
    }
  }, [email, loading, navigate, webPlatform]);

  useEffect(() => {
    // リダイレクトログインは Web のみ。ネイティブ(WKWebView)では
    // GoogleAuth ネイティブプラグイン + signInWithCredential を使うため不要で、
    // initializeAuth に redirect resolver を渡していないと
    // getRedirectResult は auth/argument-error を投げる。
    if (Capacitor.isNativePlatform()) return;
    let active = true;
    getRedirectResult(auth)
      .then(async (result) => {
        if (!active || !result?.user) return;
        await finishLogin(result.user);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Redirect login error:', err);
        setError(err.message || 'リダイレクトログインに失敗しました');
        setRedirecting(false);
      });
    return () => {
      active = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- Handle the redirect result once when the login page mounts.
  }, []);

  const finishLogin = async (user) => {
    if (webPlatform) {
      const isTeacher = await isTeacherEmail(user.email);
      if (!isTeacher) {
        const regType = await getUserRegistrationType(user.email);
        if (!canUseWebAsStudent(regType)) {
          await signOut(auth);
          setError('一般ユーザーは iOS アプリからご利用ください');
          return;
        }
      }
    }

    await ensureUserDoc(user);
    const fallback = await resolveDefaultPostLoginPath(user.email);
    if (!fallback) {
      await signOut(auth);
      setError('このアカウントでは Web 版にログインできません');
      return;
    }
    navigate(consumePostLoginReturnUrl(fallback));
  };

  const handleAppleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const result = await signInWithApple();
      await result.user.getIdToken(true);
      await registerAppleStudent();
      await finishLogin(result.user);
    } catch (err) {
      if (isAppleLoginCancelled(err)) return;
      console.error('Apple login error:', err);
      setError(getAppleLoginErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTeacherLogin = async () => {
    setError(null);
    setSubmitting(true);
    const isNative = Capacitor.isNativePlatform();

    try {
      if (isNative) {
        const Cap = window.Capacitor;
        const GoogleAuth = Cap?.Plugins?.GoogleAuth;
        if (!GoogleAuth) {
          throw new Error(
            'GoogleAuth プラグインが読み込まれていません。cap sync を再実行してください。'
          );
        }
        // 念のため初期化（未初期化だとネイティブで googleSignIn が nil となり
        // signIn 時にクラッシュするため）。冪等なので毎回呼んで問題ない。
        if (GoogleAuth.initialize) {
          await GoogleAuth.initialize({
            scopes: ['profile', 'email'],
            grantOfflineAccess: true,
          });
        }
        const googleUser = await GoogleAuth.signIn({
          clientId: IOS_CLIENT_ID,
          webClientId: WEB_CLIENT_ID,
          scopes: ['profile', 'email'],
          grantOfflineAccess: true,
          forceCodeForRefreshToken: true,
        });
        const idToken = googleUser?.authentication?.idToken;
        const accessToken = googleUser?.authentication?.accessToken;
        if (!idToken || !accessToken) {
          throw new Error('Google トークンの取得に失敗しました');
        }
        const credential = GoogleAuthProvider.credential(idToken, accessToken);
        const result = await signInWithCredential(auth, credential);
        await finishLogin(result.user);
      } else {
        await setPersistence(auth, browserLocalPersistence);

        if (isLocalhost()) {
          localStorage.setItem('oauthReturnUrl', peekPostLoginReturnUrl() || '/teacher');
          const redirectUri = getLocalhostRedirectUri();
          setRedirecting(true);
          // timetable-frontend 同等: localhost は Implicit Flow（secret 不要）
          window.location.href = getOAuthUrlImplicit(redirectUri);
          return;
        }

        const provider = new GoogleAuthProvider();

        if (shouldUseGoogleRedirect()) {
          setRedirecting(true);
          await signInWithRedirect(auth, provider);
          return;
        }

        try {
          const result = await signInWithPopup(auth, provider);
          await finishLogin(result.user);
        } catch (popupErr) {
          const useRedirect =
            popupErr.code === 'auth/popup-blocked' ||
            popupErr.code === 'auth/popup-closed-by-user' ||
            popupErr.code === 'auth/cancelled-popup-request' ||
            popupErr.code === 'auth/operation-not-supported-in-this-environment';

          if (useRedirect) {
            setRedirecting(true);
            await signInWithRedirect(auth, provider);
            return;
          }
          throw popupErr;
        }
      }
    } catch (err) {
      console.error('Teacher login error:', err);
      setError(err.message || 'ログインに失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await signInStudent({
        email: studentEmail.trim(),
        password: studentPassword,
      });
      await finishLogin(result.user);
    } catch (err) {
      console.error('Student login error:', err);
      setError(formatStudentAuthError(err, 'ログインに失敗しました'));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (mode) => {
    setError(null);
    setShowVerificationStep(false);
    setVerificationCode('');
    setStudentPassword('');
    setConfirmPassword('');
    setResetPassword('');
    setResetConfirm('');
    setPendingRegister(null);
    setPendingReset(null);
    setIsRegisterMode(mode === 'register');
    setIsResetMode(mode === 'reset');
  };

  const handleSendVerificationCode = async (e) => {
    e.preventDefault();
    setError(null);
    if (studentPassword !== confirmPassword) {
      setError('パスワードが一致しません');
      return;
    }
    if (studentPassword.length < MIN_PASSWORD_LENGTH) {
      setError(PASSWORD_MIN_LENGTH_MESSAGE);
      return;
    }
    setSubmitting(true);
    try {
      await sendVerificationCode({ email: studentEmail.trim(), purpose: 'register' });
      setPendingRegister({ email: studentEmail.trim(), password: studentPassword });
      setShowVerificationStep(true);
    } catch (err) {
      setError(err.message || '認証コードの送信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await sendVerificationCode({ email: studentEmail.trim(), purpose: 'reset' });
      setPendingReset({ email: studentEmail.trim() });
      setShowVerificationStep(true);
    } catch (err) {
      setError(err.message || '認証コードの送信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndReset = async (e) => {
    e.preventDefault();
    if (!pendingReset) return;
    setError(null);
    if (resetPassword !== resetConfirm) {
      setError('パスワードが一致しません');
      return;
    }
    if (resetPassword.length < MIN_PASSWORD_LENGTH) {
      setError(PASSWORD_MIN_LENGTH_MESSAGE);
      return;
    }
    setSubmitting(true);
    try {
      const code = verificationCode.trim();
      await verifyCode({ email: pendingReset.email, code });
      const resetResult = await resetPasswordWithCode({
        email: pendingReset.email,
        code,
        newPassword: resetPassword,
      });
      const result = await signInStudent({
        customToken: resetResult?.customToken,
        email: pendingReset.email,
        password: resetPassword,
      });
      await finishLogin(result.user);
    } catch (err) {
      setError(formatStudentAuthError(err, 'パスワードの再設定に失敗しました'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    if (!pendingRegister) return;
    setError(null);
    setSubmitting(true);
    try {
      await verifyCode({
        email: pendingRegister.email,
        code: verificationCode.trim(),
      });
      const registerResult = await createSelfRegisteredStudent({
        email: pendingRegister.email,
        password: pendingRegister.password,
      });
      const result = await signInStudent({
        customToken: registerResult?.customToken,
        email: pendingRegister.email,
        password: pendingRegister.password,
      });
      await finishLogin(result.user);
    } catch (err) {
      setError(formatStudentAuthError(err, '登録に失敗しました'));
    } finally {
      setSubmitting(false);
    }
  };

  const returnFromVerification = () => {
    setShowVerificationStep(false);
    setVerificationCode('');
  };

  const onTeacherLogin = () => {
    setError(null);
    handleTeacherLogin();
  };

  return {
    loading,
    error,
    webPlatform,
    appStoreUrl,
    showVerificationStep,
    isRegisterMode,
    isResetMode,
    studentForm: {
      isResetMode,
      isRegisterMode,
      handleSendResetCode,
      handleSendVerificationCode,
      handleStudentLogin,
      studentEmail,
      setStudentEmail,
      studentPassword,
      setStudentPassword,
      confirmPassword,
      setConfirmPassword,
      submitting,
      switchMode,
      nativeApp,
    },
    verificationForm: {
      isResetMode,
      handleVerifyAndReset,
      handleVerifyAndRegister,
      pendingReset,
      pendingRegister,
      verificationCode,
      setVerificationCode,
      resetPassword,
      setResetPassword,
      resetConfirm,
      setResetConfirm,
      submitting,
      returnFromVerification,
    },
    appleButton: {
      submitting,
      handleAppleLogin,
    },
    teacherButton: {
      submitting,
      redirecting,
      onTeacherLogin,
    },
  };
}
