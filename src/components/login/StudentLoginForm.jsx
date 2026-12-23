import Button from '../ui/Button';
import PasswordInput from '../ui/PasswordInput';
import { FIELD_CONTROL } from '../ui/fieldStyles';

export default function StudentLoginForm({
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
}) {
  return (
    <form
      onSubmit={
        isResetMode
          ? handleSendResetCode
          : isRegisterMode
            ? handleSendVerificationCode
            : handleStudentLogin
      }
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-semibold text-[#5a3e28] mb-1">
          メールアドレス
        </label>
        <input
          type="email"
          required
          value={studentEmail}
          onChange={(e) => setStudentEmail(e.target.value)}
          className={FIELD_CONTROL}
          autoComplete="email"
        />
      </div>
      {!isResetMode && (
        <div>
          <label className="block text-sm font-semibold text-[#5a3e28] mb-1">
            パスワード
          </label>
          <PasswordInput
            required
            value={studentPassword}
            onChange={(e) => setStudentPassword(e.target.value)}
            autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
          />
        </div>
      )}
      {isRegisterMode && (
        <div>
          <label className="block text-sm font-semibold text-[#5a3e28] mb-1">
            パスワード（確認）
          </label>
          <PasswordInput
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
      )}
      {isRegisterMode && (
        <p className="text-xs text-gray-500">
          一般ユーザーの場合はメールに認証コードが送信されます。アカウント削除はログイン後、設定画面から行えます。
        </p>
      )}
      {isResetMode && (
        <p className="text-xs text-gray-500">
          登録済みのメールアドレスに認証コードを送信します
        </p>
      )}
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting
          ? '処理中...'
          : isRegisterMode || isResetMode
            ? '認証コードを送信'
            : 'ログイン'}
      </Button>
      {isRegisterMode || isResetMode ? (
        <button
          type="button"
          onClick={() => switchMode('login')}
          className="w-full text-sm text-tsure-primary underline min-h-touch"
        >
          ログインに戻る
        </button>
      ) : (
        nativeApp && (
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="w-full text-sm text-tsure-primary underline min-h-touch"
            >
              新規登録（認証コード必要）
            </button>
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="w-full text-sm text-tsure-primary underline min-h-touch"
            >
              パスワードを忘れた方はこちら
            </button>
          </div>
        )
      )}
    </form>
  );
}
