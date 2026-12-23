import { useEffect, useState } from 'react';
import {
  createAccountTransferCode,
  redeemAccountTransfer,
  getPendingSchoolJoin,
  acceptSchoolJoin,
} from '../../services/authApi';
import { canDeleteSelfRegisteredAccount } from '../../utils/accountDeletion';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';

export default function AccountTransferSettingsCards({ email, isTeacher, profile, canDeleteAccount, isSchoolProvisionedStudent, isLegacyFreeSchool }) {
  const { toast } = useUiFeedback();
  const [transferCode, setTransferCode] = useState(null);
  const [transferExpiresAt, setTransferExpiresAt] = useState(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [pendingJoin, setPendingJoin] = useState(null);
  const [acceptingJoin, setAcceptingJoin] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importingTransfer, setImportingTransfer] = useState(false);
  const canImportTransfer = isSchoolProvisionedStudent && !isLegacyFreeSchool;

  useEffect(() => {
    if (!email || isTeacher || !profile) return;
    if (!canDeleteSelfRegisteredAccount(profile)) {
      setPendingJoin(null);
      return;
    }
    getPendingSchoolJoin()
      .then((res) => setPendingJoin(res?.invite ?? null))
      .catch(() => setPendingJoin(null));
  }, [email, isTeacher, profile]);

  const handleGenerateTransferCode = async () => {
    setGeneratingCode(true);
    try {
      const res = await createAccountTransferCode();
      setTransferCode(res.code);
      setTransferExpiresAt(res.expiresAt ?? null);
      toast.success('引き継ぎコードを発行しました');
    } catch (err) {
      toast.error(err.message || 'コードの発行に失敗しました');
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleAcceptJoin = async () => {
    setAcceptingJoin(true);
    try {
      await acceptSchoolJoin();
      toast.success('参加しました。画面を更新します');
      window.location.reload();
    } catch (err) {
      toast.error(err.message || '参加に失敗しました');
      setAcceptingJoin(false);
    }
  };

  const handleImportTransfer = async () => {
    const code = importCode.trim();
    if (!code) {
      toast.warning('引き継ぎコードを入力してください');
      return;
    }
    setImportingTransfer(true);
    try {
      await redeemAccountTransfer({ code });
      setImportCode('');
      toast.success('以前のアカウントのデータを引き継ぎました。画面を更新します');
      window.location.reload();
    } catch (err) {
      toast.error(err.message || '引き継ぎに失敗しました');
      setImportingTransfer(false);
    }
  };

  return (
    <>
      {pendingJoin && (
        <section className="order-7 lg:order-none border-t border-tsure-border/50 pt-6">
          <SectionTitle onDark>参加の招待が届いています</SectionTitle>
          <p className="text-sm text-tsure-on-primary leading-relaxed mb-3">
            {pendingJoin.schoolName
              ? `「${pendingJoin.schoolName}」に参加しますか？`
              : '管理アカウントへの参加の招待が届いています。参加しますか？'}
            <br />
            参加すると、いまのデータはそのまま管理アカウントとして引き継がれます。
          </p>
          <Button
            variant="surface"
            className="!shadow-none w-full lg:w-auto"
            onClick={handleAcceptJoin}
            disabled={acceptingJoin}
          >
            {acceptingJoin ? '参加中…' : '参加する'}
          </Button>
        </section>
      )}

      {canDeleteAccount && (
        <section className="order-8 lg:order-none border-t border-tsure-border/50 pt-6">
          <SectionTitle onDark>管理アカウントへ引き継ぐ</SectionTitle>
          <p className="text-sm text-tsure-on-primary leading-relaxed mb-3">
            学校・塾などから別のアカウントを配布された場合、いまのデータ（学習計画・記録・連れ勉仲間など）をそのアカウントへ引き継げます。
            引き継ぎコードを発行し、配布されたアカウントでログインしてコードを入力してください。
            <br />
            引き継ぎが完了すると、このアカウントはログインできなくなります。
          </p>
          {transferCode ? (
            <div>
              <p className="text-xs text-tsure-border">引き継ぎコード</p>
              <p className="text-2xl font-bold tracking-widest break-all text-tsure-on-primary">
                {transferCode}
              </p>
              <p className="text-xs text-tsure-border mt-1">
                {transferExpiresAt
                  ? `有効期限: ${new Date(transferExpiresAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}（約15分）`
                  : '約15分間有効です'}
              </p>
            </div>
          ) : (
            <Button
              variant="surface"
              className="!shadow-none w-full lg:w-auto"
              onClick={handleGenerateTransferCode}
              disabled={generatingCode}
            >
              {generatingCode ? '発行中…' : '引き継ぎコードを発行'}
            </Button>
          )}
        </section>
      )}

      {canImportTransfer && (
        <section className="order-9 lg:order-none border-t border-tsure-border/50 pt-6">
          <SectionTitle onDark>以前のアカウントから引き継ぐ</SectionTitle>
          <p className="text-sm text-tsure-on-primary leading-relaxed mb-3">
            以前に使っていた一般ユーザーのアカウントで発行した引き継ぎコードを入力すると、その学習データをこのアカウントに取り込めます。
          </p>
          <div className="space-y-3">
            <Input
              labelClassName="text-tsure-on-primary"
              label="引き継ぎコード"
              value={importCode}
              onChange={(e) => setImportCode(e.target.value)}
              inputMode="numeric"
              placeholder="6桁のコード"
            />
            <Button
              variant="surface"
              className="!shadow-none w-full lg:w-auto"
              onClick={handleImportTransfer}
              disabled={importingTransfer}
            >
              {importingTransfer ? '引き継ぎ中…' : 'データを引き継ぐ'}
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
