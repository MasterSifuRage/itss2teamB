import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx } from '../utils/helpers.js';
import { Button, Modal } from './ui.jsx';

export function QuizDialog({ questions, overcomeCount, onOvercome, onClose, onFinished, onShowProgress }) {
  const { t, tx } = useI18n();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [phase, setPhase] = useState('answer');
  const [missed, setMissed] = useState(false);

  const question = questions[index];

  function check() {
    if (picked == null) return;
    if (picked !== question.correctIndex) {
      setMissed(true);
      setPhase('wrong');
      return;
    }
    if (missed) {
      onOvercome();
      setPhase('overcome');
      return;
    }
    setPhase('right');
  }

  function retry() {
    setPicked(null);
    setPhase('answer');
  }

  function next() {
    if (index >= questions.length - 1) {
      setPhase('done');
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
    setMissed(false);
    setPhase('answer');
  }

  return (
    <Modal title={t('quiz.title')} onClose={onClose}>
      <p className="text-sm text-hust-mute">{t('quiz.lede')}</p>
      {phase === 'done' ? (
        <div className="mt-4">
          <p className="text-lg font-semibold">{t('quiz.done')}</p>
          <Button className="mt-4 w-full" onClick={onFinished}>{t('quiz.back')}</Button>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-sm font-semibold text-hust-mute">{t('quiz.n', { n: index + 1, total: questions.length })}</p>
          <p className="mt-2 text-lg font-semibold leading-snug">{tx(question.question)}</p>
          <div className="mt-3 space-y-2">
            {question.options.map((option, optionIndex) => (
              <button
                key={option}
                type="button"
                disabled={phase !== 'answer'}
                aria-pressed={picked === optionIndex}
                onClick={() => setPicked(optionIndex)}
                className={cx(
                  'block min-h-[44px] w-full rounded-2xl border px-3 py-2 text-left text-base',
                  picked === optionIndex ? 'border-[#6B4C9A] bg-[#F6F0FA]' : 'border-hust-line bg-white',
                )}
              >
                {tx(option)}
              </button>
            ))}
          </div>

          {phase === 'answer' ? (
            <Button className="mt-4 w-full" disabled={picked == null} onClick={check}>{t('quiz.check')}</Button>
          ) : null}

          {phase === 'wrong' ? (
            <div className="mt-4 rounded-2xl border border-[#D9CCE8] bg-[#F6F0FA] p-4" role="status">
              <p className="font-semibold text-[#4A3560]">{t('quiz.wrong')}</p>
              <p className="mt-2 leading-relaxed text-[#4A3560]">{tx(question.explanation)}</p>
              <button type="button" className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl bg-[#6B4C9A] px-4 font-semibold text-white" onClick={retry}>{t('quiz.retry')}</button>
            </div>
          ) : null}

          {phase === 'right' ? (
            <div className="mt-4 rounded-2xl bg-[#E5F6EC] p-4" role="status">
              <p className="font-semibold text-[#0F6A40]">{t('quiz.right')}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#0F6A40]">{tx(question.explanation)}</p>
              <Button className="mt-3 w-full" onClick={next}>{index === questions.length - 1 ? t('quiz.finish') : t('quiz.next')}</Button>
            </div>
          ) : null}

          {phase === 'overcome' ? (
            <div className="mt-4 rounded-2xl bg-[#FFF3C4] p-4" role="status">
              <p className="text-lg font-semibold text-[#5C4300]">{t('quiz.overcome')}</p>
              <p className="mt-2 text-sm text-[#5C4300]">{t('quiz.total', { count: overcomeCount })}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Button variant="ghost" onClick={onShowProgress}>{t('quiz.openProgress')}</Button>
                <Button onClick={next}>{index === questions.length - 1 ? t('quiz.finish') : t('quiz.next')}</Button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
