import Button from '../ui/Button';
import PasswordInput from '../ui/PasswordInput';
import { FIELD_CONTROL } from '../ui/fieldStyles';

export default function VerificationCodeForm({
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
}) {
  return (
    <form
      onSubmit={isResetMode ? handleVerifyAndReset : handleVerifyAndRegister}
      className="space-y-4"
    >
      <p className="text-sm text-[#5a3e28]">
        {(isResetMode ? pendingReset?.email : pendingRegister?.email)} に送信された6桁の認証コードを入力してください
      </p>
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        required
        value={verificationCode}
        onChange={(e) => setVerificationCode(e.target.value)}
        className={`${FIELD_CONTROL} text-center tracking-widest`}
        placeholder="000000"
      />
      {isResetMode && (
        <>
          <div>
            <label className="block text-sm font-semibold text-[#5a3e28] mb-1">
              新しいパスワード
            </label>
            <PasswordInput
              required
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#5a3e28] mb-1">
              新しいパスワード（確認）
            </label>
            <PasswordInput
              required
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </>
      )}
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting
          ? '処理中...'
          : isResetMode
            ? 'パスワードを再設定'
            : '登録を完了'}
      </Button>
      <button
        type="button"
        onClick={returnFromVerification}
        className="w-full text-sm text-tsure-primary underline min-h-touch"
      >
        戻る
      </button>
    </form>
  );
}
