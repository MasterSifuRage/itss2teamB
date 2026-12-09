import { useEffect, useRef, useState } from 'react';
import { NOTE_STATUS, getSubject, quizzesFor } from '../data/data.js';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx } from '../utils/helpers.js';
import { FormulaView } from './fields.jsx';
import { QuizDialog } from './QuizDialog.jsx';
import { BackButton, Badge, Button, Modal } from './ui.jsx';

export function NoteDetail({ noteId, autoQuiz = false, onBack, onAsk, onOpenQuestion, onShowProgress }) {
  const { state, toggleStep, completeStep, markPromptSeen, markUnderstood, setStatus, addOvercome, notify } = useApp();
  const { t, tx } = useI18n();
  const note = state.notes.find((item) => item.id === noteId);
  const linked = note?.linkedQuestionId ? state.questions.find((item) => item.id === note.linkedQuestionId) : null;
  const [quiz, setQuiz] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [understandOpen, setUnderstandOpen] = useState(false);
  const prompted = useRef(false);
  const autoDone = useRef(false);

  useEffect(() => {
    prompted.current = false;
    autoDone.current = false;
  }, [noteId]);

  useEffect(() => {
    if (!note || !autoQuiz || autoDone.current) return;
    autoDone.current = true;
    const step = note.steps.find((item) => item.isExplainStep) || note.steps[note.steps.length - 1];
    const questions = step ? quizzesFor(note.topicKey, step.quizStepIndex) : [];
    if (step && questions.length) setQuiz({ step, questions });
  }, [autoQuiz, note]);

  useEffect(() => {
    if (!note) return;
    const done = note.steps.length > 0 && note.steps.every((step) => step.completed);
    if (!done) {
      prompted.current = false;
      return;
    }
    if (note.status !== 'da_hieu' && !note.understandPromptSeen && !prompted.current) {
      prompted.current = true;
      setUnderstandOpen(true);
    }
  }, [note]);

  if (!note) {
    return (
      <div>
        <BackButton onClick={onBack}>{t('tab.notes')}</BackButton>
        <p>{t('detail.missing')}</p>
      </div>
    );
  }

  const subject = getSubject(note.subjectId);

  return (
    <article>
      <BackButton onClick={onBack}>{t('tab.notes')}</BackButton>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
      <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge status={note.status} label={t(`status.${note.status}`)} />
        <span className="text-sm text-hust-mute">{tx(subject?.name)} · {tx(note.session)}</span>
      </div>
      <h1 className="mt-2 text-[1.7rem] font-semibold leading-tight">{tx(note.title)}</h1>
      <p className="mt-3 max-w-[65ch] whitespace-pre-wrap text-base leading-relaxed">{tx(note.content)}</p>

      {note.formula ? (
        <section className="mt-4 rounded-2xl border border-hust-line bg-white p-4">
          <h2 className="text-sm font-semibold">{t('formula.section')}</h2>
          <FormulaView tex={note.formula} />
        </section>
      ) : null}

      {note.images?.length ? (
        <ul className="mt-4 grid grid-cols-3 gap-2">
          {note.images.map((image) => (
            <li key={image.id}>
              <button type="button" className="block w-full overflow-hidden rounded-2xl border border-hust-line" onClick={() => setZoom(image)}>
                <img src={image.dataUrl} alt={image.name} className="h-24 w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <section className="mt-5">
        <h2 className="text-lg font-semibold">{t('detail.status')}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {NOTE_STATUS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={note.status === item.id}
              onClick={() => setStatus(note.id, item.id)}
              className={cx(
                'min-h-[44px] rounded-full px-4 text-sm font-semibold',
                note.status === item.id ? 'bg-hust-red text-white' : 'border border-hust-line bg-white',
              )}
            >
              {t(`status.${item.id}`)}
            </button>
          ))}
        </div>
      </section>

      </div>
      <div className="lg:sticky lg:top-32 lg:self-start">
      <section className="mt-5 space-y-3 lg:mt-0">
        <h2 className="text-lg font-semibold">{t('detail.steps')}</h2>
        {note.steps.map((step, index) => {
          const questions = quizzesFor(note.topicKey, step.quizStepIndex);
          return (
            <div key={step.id} id={step.isExplainStep ? 'buoc-giai-thich' : undefined} className="rounded-2xl border border-hust-line bg-white p-3">
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  aria-pressed={step.completed}
                  aria-label={step.completed ? t('detail.uncheck') : t('detail.check')}
                  onClick={() => toggleStep(note.id, step.id)}
                  className={cx(
                    'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border',
                    step.completed ? 'border-hust-red bg-hust-red text-white' : 'border-hust-line bg-white',
                  )}
                >
                  {step.completed ? '✓' : ''}
                </button>
                <div>
                  <p className="text-sm font-semibold text-hust-mute">{t('detail.step', { n: index + 1, mins: step.durationMins })}</p>
                  <p className="font-semibold leading-snug">{tx(step.title)}</p>
                </div>
              </div>
              {questions.length > 0 ? (
                <Button
                  className="mt-3 w-full"
                  variant={step.isExplainStep ? 'primary' : 'ghost'}
                  onClick={() => setQuiz({ step, questions })}
                >
                  {t('detail.quiz')}
                </Button>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-hust-mute">
                  {t('detail.noQuiz')}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section className="mt-5">
        {linked ? (
          <button type="button" onClick={() => onOpenQuestion(linked.id)} className="w-full rounded-2xl border border-hust-line bg-white p-4 text-left">
            <span className="text-sm font-semibold text-hust-mute">{t('detail.linked')}</span>
            <span className="mt-1 block font-semibold">{tx(linked.topic)}</span>
            <span className="mt-2 block"><Badge status={linked.status} label={t(`qstatus.${linked.status}`)} /></span>
          </button>
        ) : (
          <Button className="w-full" onClick={onAsk}>{t('detail.ask')}</Button>
        )}
      </section>
      </div>
      </div>

      {quiz ? (
        <QuizDialog
          questions={quiz.questions}
          overcomeCount={state.progress.overcomeCount}
          onOvercome={() => addOvercome({ noteId: note.id, noteTitle: note.title, topic: note.title })}
          onClose={() => setQuiz(null)}
          onFinished={() => {
            completeStep(note.id, quiz.step.id);
            setQuiz(null);
          }}
          onShowProgress={() => {
            setQuiz(null);
            onShowProgress();
          }}
        />
      ) : null}

      {understandOpen ? (
        <Modal title={t('detail.doneTitle')} onClose={() => { markPromptSeen(note.id); setUnderstandOpen(false); }}>
          <p className="leading-relaxed">{t('detail.doneBody')}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button variant="ghost" onClick={() => { markPromptSeen(note.id); setUnderstandOpen(false); }}>{t('detail.keep')}</Button>
            <Button onClick={() => { markUnderstood(note.id); setUnderstandOpen(false); notify(t('detail.marked')); }}>{t('detail.mark')}</Button>
          </div>
        </Modal>
      ) : null}

      {zoom ? (
        <Modal title={zoom.name} onClose={() => setZoom(null)} dismissOnBackdrop>
          <img src={zoom.dataUrl} alt={zoom.name} className="max-h-[70dvh] w-full rounded-2xl object-contain" />
        </Modal>
      ) : null}
    </article>
  );
}
