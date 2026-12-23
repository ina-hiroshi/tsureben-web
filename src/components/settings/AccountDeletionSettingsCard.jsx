import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../../firebase';
import { deleteSelfRegisteredAccount } from '../../services/authApi';
import { logout } from '../../utils/authSession';
import { reauthenticateWithApple, isAppleLoginCancelled } from '../../utils/appleAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';
import Modal from '../ui/Modal';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';
import { isIOSNative } from '../../utils/platformAccess';
import { setReviewPromptBlocked } from '../../services/inAppReviewService';

const DELETE_CONFIRM_PHRASE = '削除する';

export default function AccountDeletionSettingsCard({ email, canDeleteAccount, isSchoolProvisionedStudent, setHelpId }) {
  const navigate = useNavigate();
  const { toast, confirm } = useUiFeedback();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState('');
  const [deleteConfirmPhrase, setDeleteConfirmPhrase] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const isAppleUser =
    auth.currentUser?.providerData?.some((p) => p.providerId === 'apple.com') ?? false;

  useEffect(() => {
    if (!isIOSNative()) return undefined;
    setReviewPromptBlocked(deleteModalOpen);
    return () => setReviewPromptBlocked(false);
  }, [deleteModalOpen]);

  const resetDeleteModal = () => {
    setDeleteModalOpen(false);
    setDeleteConfirmEmail('');
    setDeleteConfirmPhrase('');
    setDeletePassword('');
  };

  const handleDeleteAccount = async () => {
    if (!email || !canDeleteAccount) return;
    const normalizedInput = deleteConfirmEmail.trim().toLowerCase();
    if (normalizedInput !== email.trim().toLowerCase()) {
      toast.error('確認用メールアドレスが一致しません');
      return;
    }
    if (deleteConfirmPhrase.trim() !== DELETE_CONFIRM_PHRASE) {
      toast.error(`「${DELETE_CONFIRM_PHRASE}」と入力してください`);
      return;
    }
    if (!isAppleUser && !deletePassword) {
      toast.error('パスワードを入力してください');
      return;
    }

    const ok = await confirm({
      title: 'アカウントを完全に削除',
      message:
        'プロフィール・学習計画・記録・連れ勉・フィードバックなど、すべてのデータが削除され、元に戻せません。\n本当に削除しますか？',
      confirmText: '削除する',
      cancelText: 'キャンセル',
      tone: 'danger',
    });
    if (!ok) return;

    setDeletingAccount(true);
    try {
      if (isAppleUser) {
        await reauthenticateWithApple(auth.currentUser);
      } else {
        const credential = EmailAuthProvider.credential(email, deletePassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
      }
      await deleteSelfRegisteredAccount();
      resetDeleteModal();
      await logout();
      toast.success('アカウントを削除しました');
      navigate('/', { replace: true });
    } catch (err) {
      if (isAppleLoginCancelled(err)) return;
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        toast.error('パスワードが正しくありません');
      } else if (err.code === 'auth/requires-recent-login') {
        toast.error('セキュリティのため、一度ログアウトして再度ログインしてください');
      } else {
        toast.error(err.message || 'アカウントの削除に失敗しました');
      }
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <>
      {(canDeleteAccount || isSchoolProvisionedStudent) && (
        <section className="order-6 lg:order-none border-t border-tsure-border/50 pt-6">
          <SectionTitle
            onDark
            action={
              canDeleteAccount ? (
                <SectionHelpButton
                  onDark
                  ariaLabel="アカウント削除の説明"
                  onClick={() => setHelpId('deleteAccount')}
                />
              ) : null
            }
          >
            アカウント削除
          </SectionTitle>
          {canDeleteAccount ? (
            <>
              <p className="text-sm text-tsure-on-primary leading-relaxed mb-3">
                一般ユーザーのアカウントを削除すると、プロフィール・学習計画・記録・連れ勉・フィードバックなどがすべて削除され、取り消せません。
              </p>
              <Button variant="danger" className="!shadow-none w-full lg:w-auto" onClick={() => setDeleteModalOpen(true)}>
                アカウントを削除
              </Button>
            </>
          ) : (
            <p className="text-sm text-tsure-border leading-relaxed">
              学校から配布されたアカウントは、アプリから削除できません。削除が必要な場合は学校管理者にお問い合わせください。
            </p>
          )}
        </section>
      )}

      <Modal
        open={deleteModalOpen}
        onClose={resetDeleteModal}
        title="アカウントを削除"
      >
        <p className="text-sm text-tsure-primary leading-relaxed mb-4">
          削除される内容: プロフィール、学習計画・記録、連れ勉のつながり、教員とのフィードバック、勉強中の表示、ログイン情報など。
        </p>
        <div className="space-y-3">
          <Input
            label="確認のためメールアドレスを入力"
            type="email"
            value={deleteConfirmEmail}
            onChange={(e) => setDeleteConfirmEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            label={`確認のため「${DELETE_CONFIRM_PHRASE}」と入力`}
            value={deleteConfirmPhrase}
            onChange={(e) => setDeleteConfirmPhrase(e.target.value)}
            autoComplete="off"
          />
          {!isAppleUser && (
            <Input
              type="password"
              label="パスワード（本人確認）"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              autoComplete="current-password"
            />
          )}
        </div>
        <div className="flex flex-col gap-2 mt-6">
          <Button
            variant="danger"
            className="w-full"
            onClick={handleDeleteAccount}
            disabled={deletingAccount}
          >
            {deletingAccount
              ? '削除中…'
              : isAppleUser
                ? 'Apple で再認証して削除'
                : 'アカウントを完全に削除'}
          </Button>
          <Button variant="secondary" className="w-full" onClick={resetDeleteModal}>
            キャンセル
          </Button>
        </div>
      </Modal>
    </>
  );
}
