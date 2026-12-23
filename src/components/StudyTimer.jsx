import { useState } from 'react';
import { useStudyTimer } from '../contexts/StudyTimerContext';
import { useUiFeedback } from '../contexts/UiFeedbackContext';
import PomodoroClock from './PomodoroClock';
import Button from './ui/Button';
import { Play, Pause, Square } from 'lucide-react';
import AppIcon from './ui/AppIcon';
import StudyContentModal from './StudyContentModal';

export default function StudyTimer({ className = '', large = false }) {
  const {
    status,
    elapsedMinutes,
    startTimeStr,
    planPreset,
    subjectCatalog,
    start,
    pause,
    resume,
    save,
  } = useStudyTimer();

  const { toast } = useUiFeedback();
  const [modalInitial, setModalInitial] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleEnd = () => {
    if (status === 'running') void pause();
    // pause() freezes this render's elapsedMinutes before its presence update.
    setModalInitial({
      ...planPreset,
      startTime: startTimeStr,
      duration: Math.max(1, Math.round(elapsedMinutes)),
      showDuration: elapsedMinutes < 0.5,
    });
    setShowModal(true);
  };

  const handleSave = async (fields) => {
    try {
      await save(fields);
    } catch {
      toast.error('保存に失敗しました。もう一度お試しください。');
      return false;
    }
  };

  const buttonClass = 'w-full gap-2 !px-2 !py-2 !text-base motion-reduce:transition-none motion-reduce:active:scale-100';

  return (
    <div className={`mx-auto flex w-full max-w-[480px] flex-col items-center gap-3 max-md:[@media(max-height:700px)]:gap-1 ${className}`}>
      <PomodoroClock elapsedMinutes={elapsedMinutes} large={large} />

      <div className={`grid w-full gap-2 max-md:[@media(max-height:700px)]:gap-1 ${large ? 'max-w-xs md:max-w-[480px]' : 'max-w-xs'} ${
        status === 'running' ? 'grid-cols-2' : status === 'paused' ? 'md:grid-cols-2' : ''
      }`}>
        {status === 'idle' && (
          <Button variant="accent" className={buttonClass} onClick={start}>
            <AppIcon icon={Play} size="md" className="fill-current" />
            学習開始
          </Button>
        )}
        {status === 'running' && (
          <Button variant="white" className={buttonClass} onClick={pause}>
            <AppIcon icon={Pause} size="md" />
            一時停止
          </Button>
        )}
        {status === 'paused' && (
          <Button variant="accent" className={buttonClass} onClick={resume}>
            <AppIcon icon={Play} size="md" className="fill-current" />
            再開
          </Button>
        )}
        {(status === 'running' || status === 'paused') && (
          <Button variant="primary" className={buttonClass} onClick={handleEnd}>
            <AppIcon icon={Square} size="md" />
            学習終了
          </Button>
        )}
      </div>

      {modalInitial && (
        <StudyContentModal
          open={showModal}
          mode="create"
          initial={modalInitial}
          subjectCatalog={subjectCatalog}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
