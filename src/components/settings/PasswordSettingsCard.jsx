import { useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { auth } from '../../firebase';
import { updateProfile } from '../../services/firestore/userService';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';
import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_MIN_LENGTH_MESSAGE,
} from '../../constants/password';

export default function PasswordSettingsCard({ email, canChangePassword, showMandatoryPasswordChange, setMustChangePassword, setHelpId }) {
  const { refreshProfile } = useStudentProfile();
  const { toast } = useUiFeedback();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handlePasswordChange = async () => {
    if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
      toast.error(PASSWORD_MIN_LENGTH_MESSAGE);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('新しいパスワードが一致しません');
      return;
    }
    if (!currentPassword) {
      toast.error('現在のパスワードを入力してください');
      return;
    }

    setChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      await updateProfile(email, { mustChangePassword: false });
      await refreshProfile();
      setMustChangePassword(false);
      toast.success('パスワードを変更しました');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        toast.error('現在のパスワードが正しくありません');
      } else if (err.code === 'auth/requires-recent-login') {
        toast.error('セキュリティのため、一度ログアウトして再度ログインしてください');
      } else {
        toast.error(err.message || 'パスワードの変更に失敗しました');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const passwordSectionTitle = showMandatoryPasswordChange
    ? 'パスワード変更（必須）'
    : 'パスワード変更';

  if (!canChangePassword) return null;

  return (
    <section className="order-5 lg:order-none border-t border-tsure-border/50 pt-6">
      <SectionTitle
        onDark
        action={
          <SectionHelpButton
            onDark
            ariaLabel="パスワード変更の説明"
            onClick={() => setHelpId('password')}
          />
        }
      >
        {passwordSectionTitle}
      </SectionTitle>
      <div className="space-y-3">
        <Input
          labelClassName="text-tsure-on-primary"
          type="password"
          label="現在のパスワード"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
        />
        <Input
          labelClassName="text-tsure-on-primary"
          type="password"
          label="新しいパスワード"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          placeholder={`${MIN_PASSWORD_LENGTH}文字以上`}
        />
        <Input
          labelClassName="text-tsure-on-primary"
          type="password"
          label="新しいパスワード（確認）"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
        />
      </div>
      <p className="text-xs text-tsure-border mt-2">{PASSWORD_MIN_LENGTH_MESSAGE}</p>
      <Button
        variant={showMandatoryPasswordChange ? 'accent' : 'surface'}
        className="!shadow-none w-full mt-3 lg:w-auto"
        onClick={handlePasswordChange}
        disabled={changingPassword}
      >
        {changingPassword ? '変更中…' : 'パスワードを変更'}
      </Button>
    </section>
  );
}
