import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import { getProfile } from '../services/firestore/userService';
import { deleteEntry, restoreEntry } from '../services/firestore/planService';
import { useStudentPeriodData } from '../hooks/useStudentPeriodData';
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const dateKey = selectedDate.format('YYYY-MM-DD');
  const isPeriodView = periodMode !== 'day';
  const { loading, plans, aggregatedPlans, planDailyOverview, reload } = useStudentPeriodData(email, selectedDate, periodMode);

  const latestView = useRef({ dateKey, periodMode, reload });
  useEffect(() => {
    latestView.current = { dateKey, periodMode, reload };
  }, [dateKey, periodMode, reload]);

  useEffect(() => {
    if (!email) return;
    getProfile(email).then((profile) => {
      setSubjectCatalog(profile?.subjectCatalog || {});
    });
  }, [email]);

  const openNew = () => {
    setEditingEntry(null);
    setDialogOpen(true);
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const visibleEntries = plans.filter((entry) =>
    !pendingDeletes.some((pending) =>
      pending.email === email && pending.dateKey === dateKey && pending.id === entry.id
    )
  );

  const handleDelete = async (entry) => {
    const pending = { email, dateKey, id: entry.id };
    setPendingDeletes((items) => [...items, pending]);
    try {
      await deleteEntry(email, dateKey, entry.id);
      toast.action('計画を削除しました', {
        actionLabel: '元に戻す',
        onAction: async () => {
          try {
            await restoreEntry(email, dateKey, entry);
          } catch {
            toast.error('元に戻せませんでした。もう一度お試しください。');
            await latestView.current.reload();
            return;
          }
          const view = latestView.current;
          if (view.dateKey === dateKey && view.periodMode === 'day') {
            await view.reload();
          } else {
            setPeriodMode('day');
            setSelectedDate(dayjs(dateKey));
          }
        },
      });
    } catch {
      toast.error('削除に失敗しました。もう一度お試しください。');
    } finally {
      await latestView.current.reload();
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
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            email={email}
            dateKey={dateKey}
            entry={editingEntry}
            subjectCatalog={subjectCatalog}
            onSaved={reload}
            onDelete={editingEntry ? () => handleDelete(editingEntry) : undefined}
          />
        )}
      </div>
    </PageLayout>
  );
}
