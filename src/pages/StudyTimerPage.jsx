import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import { useTeacherStatus } from '../hooks/useTeacherStatus';
import { getProfile } from '../services/firestore/userService';
import { getDayPlans } from '../services/firestore/planService';
import { subscribeVisibleSessions } from '../services/firestore/presenceService';
import { flattenDayPlans } from '../utils/planUtils';
import PageLayout from '../components/ui/PageLayout';
import SectionTitle from '../components/ui/SectionTitle';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import StudyTimer from '../components/StudyTimer';
import StudyPresenceGrid from '../components/StudyPresenceGrid';
import { ChevronRight } from 'lucide-react';
import AppIcon from '../components/ui/AppIcon';
import PlanCardList from '../components/PlanCardList';
import { HOME_PLAN_EMPTY, PRESENCE_TIMER_EMPTY } from '../content/emptyStatePresets';
import { useDemoSettingsRevision } from '../hooks/useDemoSettings';
import { shouldUseDemoStudyData, getDemoStudyDayData } from '../dev/demoStudyData';

export default function StudyTimerPage() {
  const { email } = useAuth();
  const { isTeacher, schoolId: teacherSchoolId } = useTeacherStatus();
  const [profile, setProfile] = useState(null);
  const [visibleUsers, setVisibleUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const demoRevision = useDemoSettingsRevision();

  useEffect(() => {
    if (!email) return;
    getProfile(email).then(setProfile);
    const dateKey = dayjs().format('YYYY-MM-DD');
    if (shouldUseDemoStudyData(email)) {
      setPlans(getDemoStudyDayData(email, dateKey).plans);
      return;
    }
    getDayPlans(email, dateKey).then((d) => setPlans(flattenDayPlans(d)));
  }, [email, demoRevision]);

  useEffect(() => {
    if (!profile) return;
    return subscribeVisibleSessions(profile, isTeacher, teacherSchoolId, setVisibleUsers);
  }, [profile, isTeacher, teacherSchoolId, demoRevision]);

  return (
    <PageLayout
      title="学習タイマー"
      className="max-md:[@media(max-height:700px)]:[&_header]:mb-0"
    >
      <div className="flex flex-col gap-2 pb-2 max-md:[@media(max-height:700px)]:gap-1 md:gap-4 md:pb-8">
        <section className="shrink-0">
          <SectionTitle
            onDark
            className="max-md:[@media(max-height:700px)]:mb-1"
            action={
              visibleUsers.length > 0 ? (
                <span className="text-sm text-tsure-border tabular-nums">
                  {visibleUsers.length}人
                </span>
              ) : null
            }
          >
            一緒に勉強中
          </SectionTitle>
          {visibleUsers.length === 0 && (
            <div className="hidden items-center justify-between gap-2 text-sm max-md:[@media(max-height:700px)]:flex">
              <span className="text-tsure-border">{PRESENCE_TIMER_EMPTY.title}</span>
              <Button to="/turebenmate" variant="white" size="sm" className="shrink-0">
                連れ勉仲間を招待
              </Button>
            </div>
          )}
          <div className={visibleUsers.length === 0 ? 'max-md:[@media(max-height:700px)]:hidden' : 'overflow-x-auto'}>
            <StudyPresenceGrid
              users={visibleUsers}
              emptyState={{ ...PRESENCE_TIMER_EMPTY, compact: true }}
              emptyAction={
                <Button to="/turebenmate" variant="white" size="sm">
                  連れ勉仲間を招待
                </Button>
              }
            />
          </div>
        </section>

        <section className="flex flex-col items-center gap-2 max-md:[@media(max-height:700px)]:gap-1 md:gap-4 md:py-3">
          <StudyTimer large />
          <Button
            type="button"
            variant="surface"
            size="md"
            className="inline-flex items-center gap-2"
            onClick={() => setPlansModalOpen(true)}
          >
            今日の計画
            <AppIcon icon={ChevronRight} size="sm" />
          </Button>
        </section>
      </div>

      <Modal
        open={plansModalOpen}
        onClose={() => setPlansModalOpen(false)}
        title="今日の計画"
        size="wide"
      >
        <PlanCardList
          entries={plans}
          variant="list"
          tone="surface"
          compact
          emptyState={HOME_PLAN_EMPTY}
          emptyAction={
            <Button to="/studyplan" onClick={() => setPlansModalOpen(false)} size="sm">
              計画を追加する
            </Button>
          }
        />
        <Link
          to="/studyplan"
          onClick={() => setPlansModalOpen(false)}
          className="mt-4 flex min-h-touch w-full items-center justify-center gap-1 text-sm font-semibold text-tsure-primary no-underline hover:opacity-80"
        >
          計画を編集
          <AppIcon icon={ChevronRight} size="sm" />
        </Link>
      </Modal>
    </PageLayout>
  );
}
