import { useState } from 'react';
import { updateProfile } from '../../services/firestore/userService';
import FilterSelect from '../ui/FilterSelect';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';
import { isIOSNative, isNativeApp } from '../../utils/platformAccess';
import {
  DEFAULT_PLAN_NOTIFY_LEAD_MINUTES,
  PLAN_NOTIFY_LEAD_OPTIONS,
  requestPlanNotificationPermission,
  syncPlanNotifications,
} from '../../services/planNotificationService';

const PLAN_NOTIFY_LEAD_SELECT_OPTIONS = PLAN_NOTIFY_LEAD_OPTIONS.map((minutes) => ({
  value: String(minutes),
  label: minutes === 0 ? '開始ちょうど' : `${minutes}分前`,
}));

export default function PlanNotificationSettingsCard({ email, profile, loadedProfile, setProfile, setHelpId }) {
  const { toast } = useUiFeedback();
  const [planNotifyEnabled, setPlanNotifyEnabled] = useState(false);
  const [planNotifyLeadMinutes, setPlanNotifyLeadMinutes] = useState(
    DEFAULT_PLAN_NOTIFY_LEAD_MINUTES
  );
  const [savingPlanNotify, setSavingPlanNotify] = useState(false);
  const [previousLoad, setPreviousLoad] = useState(loadedProfile);
  if (loadedProfile !== previousLoad) {
    setPreviousLoad(loadedProfile);
    setPlanNotifyEnabled(loadedProfile.data.planNotifyEnabled === true);
    setPlanNotifyLeadMinutes(
      PLAN_NOTIFY_LEAD_OPTIONS.includes(loadedProfile.data.planNotifyLeadMinutes)
        ? loadedProfile.data.planNotifyLeadMinutes
        : DEFAULT_PLAN_NOTIFY_LEAD_MINUTES
    );
  }
  // 通知の実処理は iOS のみ。設定 UI はネイティブなら表示する（教員アカウントでも確認できるようにする）。
  const showPlanNotificationSettings = isNativeApp();

  const persistPlanNotificationPrefs = async (nextEnabled, nextLeadMinutes) => {
    await updateProfile(email, {
      planNotifyEnabled: nextEnabled,
      planNotifyLeadMinutes: nextLeadMinutes,
    });
    await syncPlanNotifications(email, {
      enabled: nextEnabled,
      leadMinutes: nextLeadMinutes,
    });
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            planNotifyEnabled: nextEnabled,
            planNotifyLeadMinutes: nextLeadMinutes,
          }
        : prev
    );
    toast.success('保存しました');
  };

  const handlePlanNotifyToggle = async (event) => {
    const nextEnabled = event.target.checked;
    if (!email || savingPlanNotify) {
      event.preventDefault();
      return;
    }

    setSavingPlanNotify(true);
    try {
      if (nextEnabled) {
        const granted = await requestPlanNotificationPermission();
        if (!granted) {
          event.target.checked = false;
          toast.warning('通知を許可してください。設定アプリから変更できます。');
          return;
        }
        setPlanNotifyEnabled(true);
        await persistPlanNotificationPrefs(true, planNotifyLeadMinutes);
        return;
      }

      setPlanNotifyEnabled(false);
      await persistPlanNotificationPrefs(false, planNotifyLeadMinutes);
    } catch (err) {
      event.target.checked = planNotifyEnabled;
      toast.error(err.message || '通知設定の保存に失敗しました');
    } finally {
      setSavingPlanNotify(false);
    }
  };

  const savePlanNotifyLeadMinutes = async (value) => {
    const nextLeadMinutes = Number(value);
    if (!PLAN_NOTIFY_LEAD_OPTIONS.includes(nextLeadMinutes)) return;

    setPlanNotifyLeadMinutes(nextLeadMinutes);
    setSavingPlanNotify(true);
    try {
      await persistPlanNotificationPrefs(planNotifyEnabled, nextLeadMinutes);
    } catch (err) {
      setPlanNotifyLeadMinutes(
        PLAN_NOTIFY_LEAD_OPTIONS.includes(profile?.planNotifyLeadMinutes)
          ? profile.planNotifyLeadMinutes
          : DEFAULT_PLAN_NOTIFY_LEAD_MINUTES
      );
      toast.error(err.message || '通知設定の保存に失敗しました');
    } finally {
      setSavingPlanNotify(false);
    }
  };

  if (!showPlanNotificationSettings) return null;

  return (
    <section className="order-4 lg:order-none border-t border-tsure-border/50 pt-6">
      <SectionTitle
        onDark
        action={
          <SectionHelpButton
            onDark
            ariaLabel="学習計画の通知の説明"
            onClick={() => setHelpId('planNotifications')}
          />
        }
      >
        学習計画の通知
      </SectionTitle>
      {!isIOSNative() ? (
        <p className="text-sm text-tsure-border leading-relaxed">
          学習計画のリマインダー通知は iPhone / iPad アプリで利用できます。
        </p>
      ) : (
        <>
          <label className="flex items-center justify-between gap-3 text-sm text-tsure-on-primary">
            <span>学習計画の開始を通知する</span>
            <input
              type="checkbox"
              className="h-5 w-5 shrink-0 accent-tsure-accent"
              checked={planNotifyEnabled}
              onChange={handlePlanNotifyToggle}
              disabled={savingPlanNotify}
              aria-label="学習計画の開始を通知する"
            />
          </label>
          <div className="mt-4">
            <p className="text-xs text-tsure-border mb-2">開始何分前に通知するか</p>
            <FilterSelect
              className="[&_button:disabled]:opacity-100 [&_button:disabled]:bg-tsure-surface"
              optionsClassName="!shadow-none"
              value={String(planNotifyLeadMinutes)}
              onChange={savePlanNotifyLeadMinutes}
              options={PLAN_NOTIFY_LEAD_SELECT_OPTIONS}
              placeholder="10分前"
              disabled={!planNotifyEnabled || savingPlanNotify}
            />
          </div>
          <p className="text-xs text-tsure-border mt-2">
            今日から14日先までの学習計画が対象です
          </p>
        </>
      )}
    </section>
  );
}
