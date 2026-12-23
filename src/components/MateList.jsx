import MateListItem from './MateListItem';
import EmptyState from './ui/EmptyState';

/**
 * 連れ勉ユーザー一覧
 */
export default function MateList({ users, actions, emptyState, emptyAction }) {
  if (!users.length) {
    return <EmptyState {...emptyState} action={emptyAction} tone="dark" />;
  }

  return (
    <ul className="grid grid-cols-1 border-t border-tsure-border/50 md:grid-cols-2 md:gap-x-8">
      {users.map((user) => (
        <MateListItem key={user.email} user={user} actions={actions?.(user)} />
      ))}
      {users.length % 2 === 1 && (
        <li aria-hidden="true" className="hidden border-b border-tsure-border/50 md:block" />
      )}
    </ul>
  );
}
