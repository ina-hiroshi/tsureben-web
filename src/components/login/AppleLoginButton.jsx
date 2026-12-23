import Button from '../ui/Button';

export default function AppleLoginButton({
  submitting,
  handleAppleLogin,
}) {
  return (
    <Button
      type="button"
      disabled={submitting}
      className="w-full"
      onClick={handleAppleLogin}
    >
      {submitting ? '処理中...' : 'Apple IDで登録 / ログイン'}
    </Button>
  );
}
