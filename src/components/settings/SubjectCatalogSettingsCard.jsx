import { useState } from 'react';
import SubjectCatalogPanel from './SubjectCatalogPanel';
import SectionTitle from '../ui/SectionTitle';
import SectionHelpButton from '../ui/SectionHelpButton';

export default function SubjectCatalogSettingsCard({ email, loadedProfile, setHelpId }) {
  const [subjectCatalog, setSubjectCatalog] = useState({});
  const [previousLoad, setPreviousLoad] = useState(loadedProfile);
  if (loadedProfile !== previousLoad) {
    setPreviousLoad(loadedProfile);
    setSubjectCatalog(loadedProfile.data.subjectCatalog || {});
  }

  return (
    <section className="order-10 lg:order-none lg:flex-1 lg:min-w-0 lg:self-start lg:sticky lg:top-0 border-t border-tsure-border/50 pt-6 lg:border-t-0 lg:pt-0">
      <SectionTitle
        onDark
        action={
          <SectionHelpButton
            onDark
            ariaLabel="学習内容の候補の説明"
            onClick={() => setHelpId('subjectCatalog')}
          />
        }
      >
        学習内容の候補
      </SectionTitle>
      <p className="text-xs text-tsure-border mb-4">
        学習計画・記録で使う科目と問題集の候補を管理します。過去の記録は変更されません。
      </p>
      <SubjectCatalogPanel
        email={email}
        catalog={subjectCatalog}
        onCatalogChange={setSubjectCatalog}
      />
    </section>
  );
}
