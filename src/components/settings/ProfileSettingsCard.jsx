import { useState } from 'react';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { auth } from '../../firebase';
import { updateProfile } from '../../services/firestore/userService';
import { canEditSelfRegisteredDisplayName } from '../../utils/accountDeletion';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';

export default function ProfileSettingsCard({ email, profile, loadedProfile, setProfile, schoolName, isTeacher, setHelpId }) {
  const { toast } = useUiFeedback();
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [previousLoad, setPreviousLoad] = useState(loadedProfile);
  if (loadedProfile !== previousLoad) {
    setPreviousLoad(loadedProfile);
    setName(loadedProfile.data.name || '');
  }
  const canEditDisplayName = !isTeacher && canEditSelfRegisteredDisplayName(profile);

  const handleSaveName = async () => {
    if (!canEditDisplayName || !canEditSelfRegisteredDisplayName(profile)) return;
    const trimmed = name.trim();
    if (!trimmed) {
      toast.warning('名前を入力してください');
      return;
    }
    setSavingName(true);
    try {
      await updateProfile(email, { name: trimmed });
      if (auth.currentUser) {
        try {
          await updateAuthProfile(auth.currentUser, { displayName: trimmed });
        } catch (authErr) {
          console.warn('Auth displayName update failed:', authErr);
        }
      }
      setName(trimmed);
      setProfile((prev) => (prev ? { ...prev, name: trimmed } : prev));
      toast.success('名前を保存しました');
    } catch (err) {
      toast.error(err.message || '保存に失敗しました');
    } finally {
      setSavingName(false);
    }
  };

  const profileDetails = [
    profile?.name ? { label: '表示名', value: profile.name } : null,
    { label: 'メール', value: email },
    { label: '学校名', value: schoolName || '—' },
    profile?.grade != null && profile?.class != null && profile?.number != null
      ? {
          label: '学年・組・番号',
          value: `${profile.grade}年${profile.class}組 ${profile.number}番`,
        }
      : null,
  ].filter(Boolean);

  return (
    <Card className="order-1 lg:order-none">
      <SectionTitle
        action={
          <SectionHelpButton
            ariaLabel="プロフィールの説明"
            onClick={() => setHelpId('profile')}
          />
        }
      >
        プロフィール
      </SectionTitle>
      <dl className="space-y-2 mb-4">
        {profileDetails.map(({ label, value }) => (
          <div key={label} className="text-sm">
            <dt className="text-tsure-muted">{label}</dt>
            <dd className="text-tsure-primary font-medium break-all">{value}</dd>
          </div>
        ))}
      </dl>
      {canEditDisplayName ? (
        <>
          <Input label="表示名" value={name} onChange={(e) => setName(e.target.value)} />
          <Button className="w-full mt-3 lg:w-auto" onClick={handleSaveName} disabled={savingName}>
            {savingName ? '保存中…' : '名前を保存'}
          </Button>
        </>
      ) : (
        <p className="text-xs text-tsure-muted">
          {isTeacher
            ? '教員・管理者の表示名は登録時の内容が使われます。'
            : '学校配布アカウントの表示名は変更できません。変更が必要な場合は学校管理者にお問い合わせください。'}
        </p>
      )}
    </Card>
  );
}
