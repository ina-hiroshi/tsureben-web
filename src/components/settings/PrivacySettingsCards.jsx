import { useState } from 'react';
import { updateProfile } from '../../services/firestore/userService';
import FilterSelect from '../ui/FilterSelect';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';
import { useUiFeedback } from '../../contexts/UiFeedbackContext';

const SHARE_SCOPE_OPTIONS = [
  { value: '学年のみ', label: '学年のみ' },
  { value: '組のみ', label: '組のみ' },
  { value: '連れ勉仲間のみ', label: '連れ勉仲間のみ' },
];

const MATE_SCOPE_OPTIONS = [
  { value: '学内のみ', label: '学内のみ' },
  { value: '学内外', label: '学内外' },
];

export default function PrivacySettingsCards({ email, loadedProfile, setHelpId }) {
  const { toast } = useUiFeedback();
  const [shareScope, setShareScope] = useState('学年のみ');
  const [mateScope, setMateScope] = useState('学内のみ');
  const [previousLoad, setPreviousLoad] = useState(loadedProfile);
  if (loadedProfile !== previousLoad) {
    setPreviousLoad(loadedProfile);
    setShareScope(loadedProfile.data.shareScope || '学年のみ');
    setMateScope(loadedProfile.data.mateScope || '学内のみ');
  }

  const saveShareScope = async (value) => {
    setShareScope(value);
    await updateProfile(email, { shareScope: value });
    toast.success('保存しました');
  };

  const saveMateScope = async (value) => {
    setMateScope(value);
    await updateProfile(email, { mateScope: value });
    toast.success('保存しました');
  };

  return (
    <>
      <section className="order-2 lg:order-none border-t border-tsure-border/50 pt-6">
        <SectionTitle
          onDark
          action={
            <SectionHelpButton
              onDark
              ariaLabel="公開範囲の説明"
              onClick={() => setHelpId('shareScope')}
            />
          }
        >
          公開範囲
        </SectionTitle>
        <FilterSelect
          labelClassName="!text-tsure-on-primary"
          optionsClassName="!shadow-none"
          value={shareScope}
          onChange={saveShareScope}
          options={SHARE_SCOPE_OPTIONS}
          placeholder="学年のみ"
        />
        <p className="text-xs text-tsure-border mt-2">一緒に勉強中の表示範囲に使われます</p>
      </section>

      <section className="order-3 lg:order-none border-t border-tsure-border/50 pt-6">
        <SectionTitle
          onDark
          action={
            <SectionHelpButton
              onDark
              ariaLabel="連れ勉の申請範囲の説明"
              onClick={() => setHelpId('mateScope')}
            />
          }
        >
          連れ勉の申請範囲
        </SectionTitle>
        <FilterSelect
          labelClassName="!text-tsure-on-primary"
          optionsClassName="!shadow-none"
          value={mateScope}
          onChange={saveMateScope}
          options={MATE_SCOPE_OPTIONS}
          placeholder="学内のみ"
        />
        <p className="text-xs text-tsure-border mt-2">招待経由で申請を受け付ける相手の範囲</p>
      </section>
    </>
  );
}
