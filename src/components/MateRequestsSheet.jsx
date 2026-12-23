import { useEffect, useRef, useState } from 'react';
import { isDemoMateEmail } from '../dev/demoMate';
import { formatMateAffiliation } from '../utils/formatMateAffiliation';
import Button from './ui/Button';
import Modal from './ui/Modal';

export default function MateRequestsSheet({ users, onAccept }) {
  const [open, setOpen] = useState(false);
  const [approving, setApproving] = useState(new Set());
  const pending = useRef(new Set());
  const hasRequests = users.length > 0;

  useEffect(() => {
    if (!hasRequests) setOpen(false);
  }, [hasRequests]);

  const handleAccept = async (email) => {
    if (pending.current.has(email)) return;
    pending.current.add(email);
    setApproving(new Set(pending.current));
    try {
      await onAccept(email);
    } finally {
      pending.current.delete(email);
      setApproving(new Set(pending.current));
    }
  };

  return (
    <>
      {hasRequests && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full !justify-between gap-2 border-y border-tsure-border/40"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span className="inline-flex items-center gap-2">
            連れ勉の申請
            <span className="text-tsure-border tabular-nums">{users.length}件</span>
          </span>
          <span>確認する</span>
        </Button>
      )}
      <Modal
        open={open && hasRequests}
        onClose={() => setOpen(false)}
        title="連れ勉の申請"
        fullScreenMobile={false}
      >
        <ul className="divide-y divide-tsure-border">
          {users.map((user) => {
            const affiliation = formatMateAffiliation(user);
            return (
              <li key={user.email} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0 break-words">
                  <p className="font-medium text-tsure-primary">
                    {user.name || user.email}
                    {isDemoMateEmail(user.email) && (
                      <span className="ml-1 text-xs text-tsure-muted">（デモ）</span>
                    )}
                  </p>
                  {affiliation && <p className="text-xs text-tsure-muted">{affiliation}</p>}
                </div>
                <Button
                  size="sm"
                  className="shrink-0"
                  disabled={approving.has(user.email)}
                  onClick={() => handleAccept(user.email)}
                >
                  承認
                </Button>
              </li>
            );
          })}
        </ul>
      </Modal>
    </>
  );
}
