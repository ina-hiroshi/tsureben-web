import usePresenceMarquee from './usePresenceMarquee';
import EmptyState from './ui/EmptyState';
import TeacherPresenceCard from './teacher/TeacherPresenceCard';
import { PRESENCE_EMPTY } from '../content/emptyStatePresets';

function formatSubjectTopic(user) {
  if (user.isPaused) return '休憩中';
  const parts = [user.subject, user.topic].filter(Boolean);
  return parts.length > 0 ? parts.join(' / ') : '勉強中';
}

function PresenceChip({ user, onClick, duplicate }) {
  const subjectTopic = formatSubjectTopic(user);
  const book = (user.book || '').trim();

  const content = (
    <>
      <span className="text-base font-bold text-tsure-primary whitespace-nowrap">
        {user.name || user.email}
      </span>
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium text-tsure-primary whitespace-nowrap">{subjectTopic}</span>
        {book && <span className="text-[13px] leading-tight text-tsure-muted whitespace-nowrap">{book}</span>}
      </div>
    </>
  );

  const className = `flex items-center gap-2 shrink-0 min-h-[52px] px-3 py-2 rounded-2xl border border-tsure-border bg-tsure-surface text-left ${
    onClick ? 'hover:bg-tsure-surface-hover motion-safe:transition-colors cursor-pointer' : ''
  }`;

  if (onClick && !duplicate) {
    return (
      <button type="button" onClick={() => onClick(user)} className={className}>
        {content}
      </button>
    );
  }

  return <div onClick={onClick && (() => onClick(user))} className={className}>{content}</div>;
}

function PresenceScrollTrack({ users, onUserClick }) {
  const { viewportRef, trackRef, originalRef, copies } = usePresenceMarquee();

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      role="group"
      aria-label="一緒に勉強中"
      className="overflow-hidden supports-[overflow:clip]:overflow-clip touch-pan-y select-none [-webkit-mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%_-_1rem),transparent)] [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%_-_1rem),transparent)]"
    >
      <div ref={trackRef} className="flex w-max">
        {Array.from({ length: copies + 1 }, (_, index) => (
          <div
            key={index}
            ref={index === 0 ? originalRef : undefined}
            aria-hidden={index > 0 || undefined}
            className="flex shrink-0 gap-3 pr-3"
          >
            {users.map(user => (
              <PresenceChip key={user.email} user={user} onClick={onUserClick} duplicate={index > 0} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function PresenceGrid({ users, onUserClick }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5">
      {users.map((user) => (
        <TeacherPresenceCard key={user.email} user={user} onClick={onUserClick} />
      ))}
    </div>
  );
}

export default function StudyPresenceGrid({
  users = [],
  emptyState = PRESENCE_EMPTY,
  emptyAction,
  variant = 'student',
  onUserClick,
}) {
  if (!users.length) {
    return <EmptyState {...emptyState} action={emptyAction} />;
  }

  const isTeacher = variant === 'teacher';
  const shouldScroll = !isTeacher && users.length >= 3;

  return (
    <div>
      <p className="sr-only">{users.length}人が勉強中</p>
      {isTeacher ? (
        <PresenceGrid users={users} onUserClick={onUserClick} />
      ) : shouldScroll ? (
        <PresenceScrollTrack users={users} onUserClick={onUserClick} />
      ) : (
        <div className="flex overflow-x-auto supports-[justify-content:safe_center]:[justify-content:safe_center]">
          <div className="flex w-max shrink-0 gap-3">
            {users.map((user) => (
              <PresenceChip key={user.email} user={user} onClick={onUserClick} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
