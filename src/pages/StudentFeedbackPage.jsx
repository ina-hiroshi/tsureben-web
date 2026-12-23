import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getProfile } from '../services/firestore/userService';
import { subscribeThreads } from '../services/firestore/feedbackService';
import { useUiFeedback } from '../contexts/UiFeedbackContext';
import PageLayout from '../components/ui/PageLayout';
import EmptyState from '../components/ui/EmptyState';
import LoadingOverlay from '../components/ui/LoadingOverlay';
import AppIcon from '../components/ui/AppIcon';
import FeedbackThreadPanel from '../components/teacher/FeedbackThreadPanel';
import { FEEDBACK_EMPTY } from '../content/emptyStatePresets';

function formatThreadLabel(thread) {
  if (thread.scope === 'daily' && thread.dateKey) {
    return dayjs(thread.dateKey).format('M月D日の学習');
  }
  return thread.title || '全体のフィードバック';
}

function formatThreadTime(thread) {
  const ts = thread.lastMessageAt;
  if (!ts) return '';
  const date = ts?.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  return dayjs(date).format('M/D HH:mm');
}

function formatPreview(thread) {
  const text = (thread.lastMessagePreview || '').replace(/\s+/g, ' ').trim();
  if (text) return text.length > 60 ? `${text.slice(0, 60)}…` : text;
  if (thread.scope === 'daily' && thread.title) return thread.title;
  return 'コメントを確認';
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (event) => setIsDesktop(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isDesktop;
}

export default function StudentFeedbackPage() {
  const { email } = useAuth();
  const { toast } = useUiFeedback();
  const isDesktop = useIsDesktop();
  const [profile, setProfile] = useState(null);
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!email) return;
    getProfile(email).then(setProfile);
  }, [email]);

  useEffect(() => {
    if (!email) return undefined;

    setLoading(true);
    const unsub = subscribeThreads(
      email,
      {},
      (list) => {
        setThreads(list);
        setLoading(false);
      },
      (err) => {
        console.error('subscribeThreads error:', err);
        toast.error('フィードバックの読み込みに失敗しました');
        setLoading(false);
      }
    );
    return unsub;
  }, [email, toast]);

  useEffect(() => {
    if (threads.length === 0) {
      setSelectedThread(null);
      return;
    }
    if (!isDesktop) return;
    if (!selectedThread || !threads.find((t) => t.id === selectedThread.id)) {
      setSelectedThread(threads[0]);
    }
  }, [threads, selectedThread, isDesktop]);

  if (loading) {
    return <LoadingOverlay message="読み込み中…" />;
  }

  const showMobileDetail = !isDesktop && selectedThread;

  return (
    <PageLayout title="先生からのコメント" showTitle={!showMobileDetail}>
      <div className="pb-8 space-y-4">
        {showMobileDetail && (
          <div className="flex items-center gap-2 -mx-1">
            <button
              type="button"
              onClick={() => setSelectedThread(null)}
              className="inline-flex items-center gap-1 min-h-touch px-2 py-1 rounded-lg text-tsure-on-primary hover:bg-white/10 transition"
            >
              <AppIcon icon={ChevronLeft} size="md" />
              <span className="text-sm font-semibold">一覧へ戻る</span>
            </button>
          </div>
        )}

        {threads.length === 0 ? (
          <EmptyState {...FEEDBACK_EMPTY} tone="dark" />
        ) : (
          <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 lg:items-start">
            {(isDesktop || !showMobileDetail) && (
              <ul className="divide-y divide-tsure-border/50 border-y border-tsure-border/50 lg:sticky lg:top-4 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
                {threads.map((thread) => {
                  const isSelected = isDesktop && selectedThread?.id === thread.id;

                  // 白の半透明背景では補足色のコントラストが下がる。
                  const secondaryTextClass = isSelected
                    ? 'text-tsure-on-primary'
                    : 'text-tsure-border group-hover:text-tsure-on-primary group-active:text-tsure-on-primary';

                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedThread(thread)}
                        className={`group w-full text-left px-2 py-3 transition hover:bg-white/10 active:bg-white/10 ${isSelected ? 'bg-white/10' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-tsure-on-primary truncate">
                              {formatThreadLabel(thread)}
                            </p>
                            <div className={secondaryTextClass}>
                              {thread.createdByName && (
                                <p className="text-xs mt-0.5">{thread.createdByName} 先生</p>
                              )}
                              <p className="text-sm mt-1 line-clamp-2 leading-snug lg:text-xs lg:line-clamp-1">
                                {formatPreview(thread)}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 flex flex-col items-end gap-1.5 pt-0.5">
                            {thread.unreadByStudent && (
                              <>
                                <span className="sr-only">未読</span>
                                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-tsure-accent" />
                              </>
                            )}
                            <span className={`text-xs tabular-nums ${secondaryTextClass}`}>
                              {formatThreadTime(thread)}
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {selectedThread && profile && (
              <div className="min-w-0">
                <div className="pb-2 mb-4 border-b border-tsure-border/50">
                  <h2 className="text-base font-bold text-tsure-on-primary break-words">
                    {formatThreadLabel(selectedThread)}
                  </h2>
                  {selectedThread.createdByName && (
                    <p className="text-xs text-tsure-border mt-0.5">
                      {selectedThread.createdByName} 先生
                    </p>
                  )}
                </div>
                <StudentFeedbackDetail
                  profile={profile}
                  selectedThread={selectedThread}
                  email={email}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

function StudentFeedbackDetail({ profile, selectedThread, email }) {
  return (
    <FeedbackThreadPanel
      key={selectedThread.id}
      student={profile}
      schoolId={profile?.schoolId}
      dateKey={selectedThread.dateKey || dayjs().format('YYYY-MM-DD')}
      teacherName={profile?.name || email}
      mode="student"
      initialThreadId={selectedThread.id}
      flatLayout
    />
  );
}
