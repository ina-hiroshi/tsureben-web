import { Link } from 'react-router-dom';
import Card from '../components/ui/Card';
import AppLogo from '../components/ui/AppLogo';
import FullScreenLoader from '../components/ui/FullScreenLoader';
import AppleLoginButton from '../components/login/AppleLoginButton';
import StudentLoginForm from '../components/login/StudentLoginForm';
import TeacherLoginButton from '../components/login/TeacherLoginButton';
import VerificationCodeForm from '../components/login/VerificationCodeForm';
import useLoginFlow from '../components/login/useLoginFlow';
import { isIOSNative } from '../utils/platformAccess';

export default function Login() {
  const {
    loading,
    error,
    webPlatform,
    appStoreUrl,
    showVerificationStep,
    isRegisterMode,
    isResetMode,
    studentForm,
    verificationForm,
    appleButton,
    teacherButton,
  } = useLoginFlow();

  if (loading) return <FullScreenLoader label="起動しています…" />;

  return (
    <div
      className="min-h-dvh bg-tsure-bg flex items-center justify-center p-4"
      style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}
    >
      <div className="w-full max-w-md space-y-4">
        <Card>
          <div className="flex justify-center mb-6">
            <AppLogo variant="login" />
          </div>

          {webPlatform && (
            <p className="text-xs text-gray-500 mb-4 text-center leading-relaxed">
              学校から配布されたアカウントはこちらからログインできます。
              <br />
              一般ユーザーの方は iOS アプリをご利用ください。
            </p>
          )}

          {!showVerificationStep && <StudentLoginForm {...studentForm} />}

          {webPlatform && !showVerificationStep && appStoreUrl && (
            <p className="mt-4 text-center text-xs">
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-tsure-primary underline"
              >
                App Store でアプリを入手
              </a>
            </p>
          )}

          {showVerificationStep && <VerificationCodeForm {...verificationForm} />}

          {error && <p className="mt-4 text-sm text-red-600 text-center">{error}</p>}
        </Card>

        {isIOSNative() && !showVerificationStep && !isRegisterMode && !isResetMode && (
          <AppleLoginButton {...appleButton} />
        )}

        <TeacherLoginButton {...teacherButton} />

        <p className="text-center text-xs text-tsure-on-primary/80">
          <Link to="/privacy" className="underline hover:text-white">
            プライバシーポリシー
          </Link>
        </p>
      </div>
    </div>
  );
}
