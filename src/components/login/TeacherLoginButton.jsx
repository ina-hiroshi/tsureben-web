export default function TeacherLoginButton({
  submitting,
  redirecting,
  onTeacherLogin,
}) {
  return (
    <div className="text-center">
      <button
        type="button"
        onClick={onTeacherLogin}
        disabled={submitting || redirecting}
        className="w-full text-sm text-tsure-on-primary underline min-h-touch disabled:opacity-50"
      >
        {redirecting
          ? 'Google へ移動中...'
          : submitting
            ? 'ログイン中...'
            : '教員専用ログインはこちら'}
      </button>
    </div>
  );
}
