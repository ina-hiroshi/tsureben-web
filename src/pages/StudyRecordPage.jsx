import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { saveWithCatalog } from '../utils/saveWithCatalog';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import {
  addEntry,
  updateEntry,
  deleteEntry,
  restoreEntry,
  updateSubjectCatalog,
} from '../services/firestore/logService';
import { getProfile } from '../services/firestore/userService';
import { useStudentPeriodData } from '../hooks/useStudentPeriodData';
import PageLayout from '../components/ui/PageLayout';
import { isDateInPeriod, recomputeAggregates } from '../utils/dayEntries';
import Button from '../components/ui/Button';
import PeriodNav from '../components/ui/PeriodNav';
import StudyLogCardList from '../components/StudyLogCardList';
import StudyContentModal from '../components/StudyContentModal';
import DailySubjectPieChart from '../components/DailySubjectPieChart';
import StudyTimeLineChart from '../components/StudyTimeLineChart';
import StudyPeriodLogView from '../components/teacher/StudyPeriodLogView';
import LoadingOverlay from '../components/ui/LoadingOverlay';
import { Plus } from 'lucide-react';
import AppIcon from '../components/ui/AppIcon';
import { useUiFeedback } from '../contexts/UiFeedbackContext';
import { STUDY_LOG_EMPTY } from '../content/emptyStatePresets';

export default function StudyRecordPage() {
  const { email } = useAuth();
  const { toast } = useUiFeedback();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [pendingDeletes, setPendingDeletes] = useState([]);
  const [periodMode, setPeriodMode] = useState('day');
  const [logsRefreshKey, setLogsRefreshKey] = useState(0);
  const [subjectCatalog, setSubjectCatalog] = useState({});
  const [editEntry, setEditEntry] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [modalDateKey, setModalDateKey] = useState(null);

  const dateKey = selectedDate.format('YYYY-MM-DD');
  const isFutureDate = selectedDate.isAfter(dayjs(), 'day');
  const isPeriodView = periodMode !== 'day';

  const {
    loading,
    dayLogs,
    aggregatedLogs,
    aggregatedPlans,
    planDailyOverview,
    dailyTotals,
    studyDayCount,
    startDate,
    endDate,
    reload,
  } = useStudentPeriodData(email, selectedDate, periodMode);

  const periodDayCount = dayjs(endDate).diff(dayjs(startDate), 'day') + 1;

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

  useEffect(() => {
    if (!loading && !isPeriodView) {
      setLogsRefreshKey((k) => k + 1);
    }
  }, [loading, isPeriodView, dayLogs.totalMinutes]);

  const closeModal = () => {
    setModalOpen(false);
    setModalMode(null);
    setEditEntry(null);
  };

  const handleEdit = (entry) => {
    setEditEntry(entry);
    setModalMode('edit');
    setModalDateKey(dateKey);
    setModalOpen(true);
  };

  const handleAddManual = () => {
    setEditEntry(null);
    setModalMode('manual');
    setModalDateKey(dateKey);
    setModalOpen(true);
  };

  const handleModalSave = async (fields) => {
    if (modalMode === 'manual') {
      const duration = Number(fields.duration);
      if (!duration || duration < 1) {
        toast.warning('学習時間を1分以上で入力してください');
        return false;
      }
      if (!fields.subject?.trim() || !fields.topic?.trim()) {
        toast.warning('教科と科目は必須です');
        return false;
      }
      try {
        await saveWithCatalog(
          () => addEntry(email, modalDateKey, {
            startTime: fields.startTime || '',
            duration,
            subject: fields.subject,
            topic: fields.topic,
            book: fields.book || '',
            content: fields.content || '',
          }),
          () => updateSubjectCatalog(email, fields),
        );
        toast.success('学習記録を追加しました');
        closeModal();
        reloadVisibleDate(modalDateKey);
      } catch (err) {
        toast.error(err.message || '追加に失敗しました');
        return false;
      }
      return;
    }

    if (modalMode === 'edit') {
      try {
        await saveWithCatalog(
          () => updateEntry(email, modalDateKey, editEntry.id, fields),
          () => updateSubjectCatalog(email, fields),
        );
      } catch {
        toast.error('更新に失敗しました。もう一度お試しください。');
        return false;
      }
      toast.success('記録を更新しました');
      closeModal();
      reloadVisibleDate(modalDateKey);
    }
  };

  const visibleEntries = dayLogs.entries.filter((entry) =>
    !pendingDeletes.some((pending) =>
      pending.email === email && pending.dateKey === dateKey && pending.id === entry.id
    )
  );
  const visibleTotals = recomputeAggregates(visibleEntries);

  const handleDelete = async (entry) => {
    const entryDateKey = dateKey;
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
          // 推移のグラフは、表示中の日と別の日の記録も含む。
          setLogsRefreshKey((key) => key + 1);
        },
      });
      offerUndo('記録を削除しました');
    } catch {
      toast.error('削除に失敗しました。もう一度お試しください。');
    } finally {
      await reloadVisibleDate(entryDateKey);
      setPendingDeletes((items) => items.filter((item) => item !== pending));
    }
  };

  const timerButton = (
    <Button to="/pomodoro" variant="surface" size="sm">
      学習タイマーを開く
    </Button>
  );

  return (
    <PageLayout title="学習記録" showTitle={false}>
      <div className="space-y-4 pb-8">
        <PeriodNav
          title="学習記録"
          date={selectedDate}
          mode={periodMode}
          onModeChange={setPeriodMode}
          onDateChange={setSelectedDate}
        />

        {loading && <LoadingOverlay message="読み込み中…" />}

        {!loading && !isPeriodView && (
          <>
            <div className="grid gap-6 border-t border-tsure-border/50 pt-4 md:grid-cols-2 md:gap-8">
              <DailySubjectPieChart
                tone="dark"
                totalMinutes={visibleTotals.totalMinutes}
                bySubject={visibleTotals.bySubject}
                emptyAction={timerButton}
              />
              <StudyTimeLineChart
                tone="dark"
                email={email}
                refreshKey={logsRefreshKey}
                emptyAction={timerButton}
              />
            </div>

            <section>
              <div className="flex justify-end mb-3 shrink-0">
                <Button
                  variant="surface"
                  className="inline-flex items-center gap-2 motion-reduce:transition-none motion-reduce:active:scale-100"
                  onClick={handleAddManual}
                  disabled={isFutureDate}
                >
                  <AppIcon icon={Plus} size="sm" />
                  計測漏れを追加
                </Button>
              </div>
              <StudyLogCardList
                variant="list"
                tone="dark"
                entries={visibleEntries}
                onEdit={handleEdit}
                onDelete={handleDelete}
                emptyAction={
                  <Button
                    variant="surface"
                    className="inline-flex items-center gap-2 motion-reduce:transition-none motion-reduce:active:scale-100"
                    onClick={handleAddManual}
                    disabled={isFutureDate}
                    size="sm"
                  >
                    <AppIcon icon={Plus} size="sm" />
                    計測漏れを追加
                  </Button>
                }
              />
            </section>
          </>
        )}

        {!loading && isPeriodView && (
          <StudyPeriodLogView
            periodMode={periodMode}
            aggregatedLogs={aggregatedLogs}
            plannedMinutes={aggregatedPlans.totalPlannedMinutes}
            planDailyOverview={planDailyOverview}
            dailyTotals={dailyTotals}
            studyDayCount={studyDayCount}
            periodDayCount={periodDayCount}
            emptyState={STUDY_LOG_EMPTY}
            onDark
          />
        )}
      </div>

      {!isPeriodView && (
        <StudyContentModal
          open={modalOpen}
          mode={modalMode || 'edit'}
          initial={editEntry || {}}
          subjectCatalog={subjectCatalog}
          onSave={handleModalSave}
          onClose={closeModal}
        />
      )}
    </PageLayout>
  );
}
