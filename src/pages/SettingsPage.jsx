import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTeacherStatus } from '../hooks/useTeacherStatus';
import { getProfile } from '../services/firestore/userService';
import { getSchool } from '../services/firestore/schoolService';
import { canDeleteSelfRegisteredAccount } from '../utils/accountDeletion';
import ProfileSettingsCard from '../components/settings/ProfileSettingsCard';
import PrivacySettingsCards from '../components/settings/PrivacySettingsCards';
import PlanNotificationSettingsCard from '../components/settings/PlanNotificationSettingsCard';
import PasswordSettingsCard from '../components/settings/PasswordSettingsCard';
import AccountDeletionSettingsCard from '../components/settings/AccountDeletionSettingsCard';
import AccountTransferSettingsCards from '../components/settings/AccountTransferSettingsCards';
import SubjectCatalogSettingsCard from '../components/settings/SubjectCatalogSettingsCard';
import PageLayout from '../components/ui/PageLayout';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { SETTINGS_SECTION_HELP } from '../content/settingsSectionHelp';

export default function SettingsPage() {
  const { email } = useAuth();
  const { isTeacher, schoolId: teacherSchoolId } = useTeacherStatus();
  const [profile, setProfile] = useState(null);
  const [schoolName, setSchoolName] = useState('');
  const [loadedProfile, setLoadedProfile] = useState(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [helpId, setHelpId] = useState(null);
  const [schoolPlan, setSchoolPlan] = useState(null);

  const isPasswordUser =
    auth.currentUser?.providerData?.some((p) => p.providerId === 'password') ?? false;
  const canChangePassword = isPasswordUser && !isTeacher;
  const canDeleteAccount = !isTeacher && canDeleteSelfRegisteredAccount(profile);
  const isSchoolProvisionedStudent =
    !isTeacher && profile && !canDeleteSelfRegisteredAccount(profile);
  const showMandatoryPasswordChange =
    mustChangePassword && canChangePassword && !isSchoolProvisionedStudent;
  const isLegacyFreeSchool = schoolPlan === 'legacy_free';
  const activeHelp = helpId ? SETTINGS_SECTION_HELP[helpId] : null;

  useEffect(() => {
    if (!email) return;
    getProfile(email).then(async (p) => {
      if (!p) return;
      setProfile(p);
      setLoadedProfile({ data: p });
      setMustChangePassword(p.mustChangePassword === true);
      const schoolId = p.schoolId || teacherSchoolId;
      if (schoolId) {
        const schoolData = await getSchool(schoolId);
        setSchoolName(schoolData?.name || '');
        setSchoolPlan(schoolData?.billing?.plan ?? null);
      } else {
        setSchoolName('');
        setSchoolPlan(null);
      }
    });
  }, [email, teacherSchoolId]);

  return (
    <PageLayout title="設定" contentWidth="settings">
      <div className="pb-8">
        {showMandatoryPasswordChange && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 mb-4">
            パスワードの変更が必要です。下の「パスワード変更（必須）」から新しいパスワードを設定してください。
          </div>
        )}

        {isTeacher && isLegacyFreeSchool && (
          <div className="rounded-xl border border-tsure-primary/30 bg-[#f5ebe0] px-4 py-3 text-sm text-tsure-primary mb-4">
            <p className="font-semibold mb-1">無償プランでご利用いただいています</p>
            <p className="leading-relaxed">
              日頃より連れ勉をご利用いただきありがとうございます。有償プランでは卒業時のアカウント引き継ぎ機能などがご利用いただけるほか、いただいた費用は今後の開発・サポート継続に活用させていただきます。切り替えをご検討いただける場合は
              <Link to="/pricing" className="underline font-medium ml-1">
                プランのご案内
              </Link>
              をご覧ください。
            </p>
          </div>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
          <div className="contents lg:flex lg:flex-col lg:gap-4 lg:w-[min(100%,360px)] lg:shrink-0">
            <ProfileSettingsCard
              email={email}
              profile={profile}
              loadedProfile={loadedProfile}
              setProfile={setProfile}
              schoolName={schoolName}
              isTeacher={isTeacher}
              setHelpId={setHelpId}
            />
            <PrivacySettingsCards email={email} loadedProfile={loadedProfile} setHelpId={setHelpId} />
            <PlanNotificationSettingsCard
              email={email}
              profile={profile}
              loadedProfile={loadedProfile}
              setProfile={setProfile}
              setHelpId={setHelpId}
            />
            <PasswordSettingsCard
              email={email}
              canChangePassword={canChangePassword}
              showMandatoryPasswordChange={showMandatoryPasswordChange}
              setMustChangePassword={setMustChangePassword}
              setHelpId={setHelpId}
            />
            <AccountDeletionSettingsCard
              email={email}
              canDeleteAccount={canDeleteAccount}
              isSchoolProvisionedStudent={isSchoolProvisionedStudent}
              setHelpId={setHelpId}
            />
            <AccountTransferSettingsCards
              email={email}
              isTeacher={isTeacher}
              profile={profile}
              canDeleteAccount={canDeleteAccount}
              isSchoolProvisionedStudent={isSchoolProvisionedStudent}
              isLegacyFreeSchool={isLegacyFreeSchool}
            />
          </div>

          <SubjectCatalogSettingsCard email={email} loadedProfile={loadedProfile} setHelpId={setHelpId} />
        </div>

        <p className="text-center text-xs text-tsure-muted mt-8 pb-2">
          <Link to="/privacy" className="underline hover:text-tsure-primary">
            プライバシーポリシー
          </Link>
        </p>
      </div>

      <Modal
        open={Boolean(activeHelp)}
        onClose={() => setHelpId(null)}
        title={activeHelp?.title || ''}
      >
        <p className="text-sm text-tsure-primary leading-relaxed whitespace-pre-line">
          {activeHelp?.body}
        </p>
        <Button className="w-full mt-6" onClick={() => setHelpId(null)}>
          閉じる
        </Button>
      </Modal>
    </PageLayout>
  );
}
