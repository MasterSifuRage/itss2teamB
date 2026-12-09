import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { defaultSteps, inferTopicKey } from '../utils/helpers.js';
import { FormulaField, ImageAttach, MajorSubjectPicker } from './fields.jsx';
import { BackButton, Button, Field, fieldClass } from './ui.jsx';

export function NoteForm({ onCancel, onSaved }) {
  const { state, addNote, rememberSubject } = useApp();
  const { t, tx, locale } = useI18n();
  const [majorId, setMajorId] = useState(state.settings.lastMajorId || '');
  const [subjectId, setSubjectId] = useState(state.settings.lastSubjectId || '');
  const [session, setSession] = useState(locale === 'ja' ? '第5回' : 'Buổi 5');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formula, setFormula] = useState('');
  const [images, setImages] = useState([]);
  const [steps, setSteps] = useState(() => defaultSteps().map((step) => ({ ...step, title: tx(step.title) })));
  const [error, setError] = useState('');

  function save(event) {
    event.preventDefault();
    if (!majorId || !subjectId) {
      setError('form.needSubject');
      return;
    }
    if (!session.trim()) {
      setError('form.needSession');
      return;
    }
    if (title.trim().length < 2) {
      setError('form.needTitle');
      return;
    }
    if (content.trim().length < 5) {
      setError('form.needContent');
      return;
    }
    rememberSubject(majorId, subjectId);
    const note = addNote({
      majorId,
      subjectId,
      session: session.trim(),
      title: title.trim(),
      content: content.trim(),
      formula: formula.trim(),
      images: images.slice(0, 3),
      topicKey: inferTopicKey(title, `${content} ${formula}`),
      steps: steps.map((step, index) => ({
        ...step,
        title: step.title.trim() || (step.isExplainStep ? tx('Thử giải thích bằng lời của bạn') : t('form.stepN', { n: index + 1 })),
      })),
    });
    onSaved(note);
  }

  return (
    <form onSubmit={save} noValidate>
      <BackButton onClick={onCancel}>{t('tab.notes')}</BackButton>
      <h1 className="text-[1.7rem] font-semibold leading-tight">{t('form.title')}</h1>
      <p className="mt-1 max-w-[58ch] text-[15px] leading-relaxed text-hust-mute">{t('form.lede')}</p>
      <div className="mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="space-y-4">
        <MajorSubjectPicker
          majorId={majorId}
          subjectId={subjectId}
          onChange={({ majorId: nextMajor, subjectId: nextSubject }) => {
            setMajorId(nextMajor);
            setSubjectId(nextSubject);
          }}
        />
        <Field label={t('form.session')}>
          <input className={fieldClass} value={session} onChange={(event) => setSession(event.target.value)} placeholder={t('form.sessionPh')} />
        </Field>
        <Field label={t('form.topic')} hint={t('form.topicHint')}>
          <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('form.topicPh')} />
        </Field>
        <Field label={t('form.body')}>
          <textarea className={`${fieldClass} min-h-28`} value={content} onChange={(event) => setContent(event.target.value)} placeholder={t('form.bodyPh')} />
        </Field>
        </div>
        <div className="mt-4 space-y-4 lg:mt-0">
        <ImageAttach images={images} onChange={setImages} />
        <FormulaField value={formula} onChange={setFormula} />
        <div>
          <p className="text-sm font-semibold">{t('form.steps')}</p>
          <div className="mt-2 space-y-2">
            {steps.map((step, index) => (
              <label key={step.id} className="block rounded-2xl border border-hust-line bg-white p-3">
                <span className="mb-1 block text-sm font-semibold">
                  {step.isExplainStep ? t('form.stepFixed') : t('form.stepN', { n: index + 1 })} · {t('form.mins', { n: step.durationMins })}
                </span>
                <input
                  className={fieldClass}
                  value={step.title}
                  disabled={step.isExplainStep}
                  onChange={(event) => setSteps(steps.map((item) => item.id === step.id ? { ...item, title: event.target.value } : item))}
                />
              </label>
            ))}
          </div>
        </div>
        {error ? <p className="text-sm font-medium text-hust-deep" role="alert">{t(error)}</p> : null}
        <Button type="submit" className="w-full">{t('form.save')}</Button>
        </div>
      </div>
    </form>
  );
}
