import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import { getProfile } from '../services/firestore/userService';
import { deleteEntry, restoreEntry } from '../services/firestore/planService';
import { useStudentPeriodData } from '../hooks/useStudentPeriodData';
import { isDateInPeriod } from '../utils/dayEntries';
import PageLayout from '../components/ui/PageLayout';
import Button from '../components/ui/Button';
import PeriodNav from '../components/ui/PeriodNav';
import PlanCardList from '../components/PlanCardList';
import StudyPeriodPlanView from '../components/teacher/StudyPeriodPlanView';
import TimeInputDialog from '../components/TimeInputDialog';
import LoadingOverlay from '../components/ui/LoadingOverlay';
import { Plus } from 'lucide-react';
import AppIcon from '../components/ui/AppIcon';
import { useUiFeedback } from '../contexts/UiFeedbackContext';
import { STUDY_PLAN_EMPTY } from '../content/emptyStatePresets';

export default function StudyPlanPage() {
  const { email } = useAuth();
  const { toast } = useUiFeedback();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [pendingDeletes, setPendingDeletes] = useState([]);
  const [periodMode, setPeriodMode] = useState('day');
  const [subjectCatalog, setSubjectCatalog] = useState({});
  const [dialog, setDialog] = useState(null);

  const dateKey = selectedDate.format('YYYY-MM-DD');
  const isPeriodView = periodMode !== 'day';
  const { loading, plans, aggregatedPlans, planDailyOverview, startDate, endDate, reload } = useStudentPeriodData(email, selectedDate, periodMode);

  const latestView = useRef({ email, startDate, endDate, reload });
  useLayoutEffect(() => {
    latestView.current = { email, startDate, endDate, reload };
  }, [email, startDate, endDate, reload]);

  const reloadVisibleDate = (changedDateKey) => {
    const view = latestView.current;
    if (view.email === email && isDateInPeriod(changedDateKey, view)) {
      return view.reload();
    }
  };

  useEffect(() => {
    if (!email) return;
    getProfile(email).then((profile) => {
      setSubjectCatalog(profile?.subjectCatalog || {});
    });
  }, [email]);

  const openNew = () => {
    setDialog({ dateKey, entry: null });
  };

  const openEdit = (entry) => {
    setDialog({ dateKey, entry });
  };

  const visibleEntries = plans.filter((entry) =>
    !pendingDeletes.some((pending) =>
      pending.email === email && pending.dateKey === dateKey && pending.id === entry.id
    )
  );

  const handleDelete = async (entry, entryDateKey = dateKey) => {
    const pending = { email, dateKey: entryDateKey, id: entry.id };
    setPendingDeletes((items) => [...items, pending]);
    try {
      const removedEntry = await deleteEntry(email, entryDateKey, entry.id);
      if (!removedEntry) return;
      // 書き戻しに失敗したら、もう一度押せるように出し直す。
      const offerUndo = (message) => toast.action(message, {
        actionLabel: '元に戻す',
        onAction: async () => {
          try {
            await restoreEntry(email, entryDateKey, removedEntry);
          } catch {
            offerUndo('元に戻せませんでした。もう一度お試しください。');
            return;
          }
          await reloadVisibleDate(entryDateKey);
        },
      });
      offerUndo('計画を削除しました');
    } catch {
      toast.error('削除に失敗しました。もう一度お試しください。');
    } finally {
      await reloadVisibleDate(entryDateKey);
      setPendingDeletes((items) => items.filter((item) => item !== pending));
    }
  };

  const addButton = (
    <Button variant="surface" onClick={openNew} className="inline-flex items-center gap-2 motion-reduce:transition-none motion-reduce:active:scale-100">
      <AppIcon icon={Plus} size="sm" />
      計画を追加
    </Button>
  );

  return (
    <PageLayout title="学習計画" showTitle={false}>
      <div className="pb-8">
        <PeriodNav
          title="学習計画"
          action={!isPeriodView && addButton}
          date={selectedDate}
          mode={periodMode}
          onModeChange={setPeriodMode}
          onDateChange={setSelectedDate}
        />

        {!isPeriodView && <div className="mb-3 flex justify-end md:hidden">{addButton}</div>}

        {loading && <LoadingOverlay message="読み込み中…" />}

        {!loading && !isPeriodView && (
          <PlanCardList
            variant="list"
            tone="dark"
            entries={visibleEntries}
            onEdit={openEdit}
            onDelete={handleDelete}
            emptyState={STUDY_PLAN_EMPTY}
            emptyAction={
              <Button variant="surface" onClick={openNew} className="inline-flex items-center gap-2 motion-reduce:transition-none motion-reduce:active:scale-100" size="sm">
                <AppIcon icon={Plus} size="sm" />
                計画を追加
              </Button>
            }
          />
        )}

        {!loading && isPeriodView && (
          <StudyPeriodPlanView
            periodMode={periodMode}
            aggregatedPlans={aggregatedPlans}
            planDailyOverview={planDailyOverview}
            emptyState={STUDY_PLAN_EMPTY}
            onDark
          />
        )}

        {!isPeriodView && (
          <TimeInputDialog
            open={Boolean(dialog)}
            onClose={() => setDialog(null)}
            email={email}
            dateKey={dialog?.dateKey}
            entry={dialog?.entry}
            subjectCatalog={subjectCatalog}
            onSaved={() => reloadVisibleDate(dialog.dateKey)}
            onDelete={dialog?.entry ? () => handleDelete(dialog.entry, dialog.dateKey) : undefined}
          />
        )}
      </div>
    </PageLayout>
  );
}
