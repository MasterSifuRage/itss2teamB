import { useState } from 'react';
import { getSubject, subjects } from '../data/data.js';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx, sortAnswers } from '../utils/helpers.js';
import { FormulaView, MajorSubjectPicker } from './fields.jsx';
import { BackButton, Badge, Button, Field, Modal, PageIntro, fieldClass } from './ui.jsx';

export function QuestionList({ onOpen, onCompose }) {
  const { state } = useApp();
  const { t, tx } = useI18n();
  const [majorId, setMajorId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);

  const items = state.questions.filter((question) => {
    if (onlyOpen && question.status !== 'chua_tra_loi') return false;
    if (onlyMine && !question.isMine) return false;
    if (subjectId && question.subjectId !== subjectId) return false;
    if (majorId && !subjectId) {
      const ids = new Set(subjects.filter((subject) => subject.majorId === majorId).map((subject) => subject.id));
      if (!ids.has(question.subjectId)) return false;
    }
    return true;
  });

  return (
    <div>
      <PageIntro title={t('qa.title')} lede={t('qa.lede')} />
      <div className="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="lg:sticky lg:top-32 lg:self-start">
      <Button className="w-full sm:w-auto lg:w-full" onClick={onCompose}>{t('qa.ask')}</Button>
      <div className="mt-4">
        <MajorSubjectPicker allowAll majorId={majorId} subjectId={subjectId} onChange={({ majorId: nextMajor, subjectId: nextSubject }) => { setMajorId(nextMajor); setSubjectId(nextSubject); }} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <FilterChip pressed={onlyOpen} onClick={() => setOnlyOpen((value) => !value)}>{t('qa.openOnly')}</FilterChip>
        <FilterChip pressed={onlyMine} onClick={() => setOnlyMine((value) => !value)}>{t('qa.mineOnly')}</FilterChip>
      </div>
      </div>
      <div>
      {items.length === 0 ? (
        <p className="mt-6 max-w-[48ch] leading-relaxed lg:mt-0">{t('qa.empty')}</p>
      ) : (
        <ul className="mt-4 space-y-2 lg:mt-0 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          {items.map((question) => (
            <li key={question.id}>
              <button type="button" onClick={() => onOpen(question.id)} className="h-full w-full rounded-2xl border border-hust-line bg-white p-4 text-left lg:shadow-[0_10px_28px_rgba(80,10,20,0.06)]">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge status={question.status} label={t(`qstatus.${question.status}`)} />
                  {question.isMine ? <span className="text-sm font-semibold text-hust-deep">{t('qa.mine')}</span> : null}
                </span>
                <span className="mt-2 block font-semibold leading-snug">{tx(question.topic)}</span>
                <span className="mt-1 block text-sm text-hust-mute">
                  {t('qa.meta', { subject: tx(getSubject(question.subjectId)?.name), session: tx(question.session), alias: tx(question.authorAlias), count: question.answers.length })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      </div>
      </div>
    </div>
  );
}

function FilterChip({ pressed, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cx('min-h-[44px] rounded-full px-4 text-sm font-semibold', pressed ? 'bg-hust-red text-white' : 'border border-hust-line bg-white')}
    >
      {children}
    </button>
  );
}

export function QuestionDetail({ questionId, onBack, onOpenNote }) {
  const { state, addAnswer, toggleHelpful, resolveQuestion, markUnderstood, notify } = useApp();
  const { t, tx, ago } = useI18n();
  const question = state.questions.find((item) => item.id === questionId);
  const [draft, setDraft] = useState('');
  const [confirm, setConfirm] = useState(false);
  const linked = question?.noteId ? state.notes.find((note) => note.id === question.noteId) : null;

  if (!question) {
    return (
      <div>
        <BackButton onClick={onBack}>{t('tab.qa')}</BackButton>
        <p>{t('qa.missing')}</p>
      </div>
    );
  }

  const answers = sortAnswers(question.answers);

  function send(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    addAnswer(question.id, draft);
    setDraft('');
    notify(t('qa.sent'));
  }

  function resolve() {
    resolveQuestion(question.id);
    if (linked && linked.status !== 'da_hieu') setConfirm(true);
    else notify(t('qa.resolved'));
  }

  return (
    <article>
      <BackButton onClick={onBack}>{t('tab.qa')}</BackButton>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge status={question.status} label={t(`qstatus.${question.status}`)} />
        <span className="text-sm text-hust-mute">{tx(question.authorAlias)}{question.isMine ? t('qa.byYou') : ''}</span>
      </div>
      <h1 className="mt-2 text-[1.7rem] font-semibold leading-tight">{tx(question.topic)}</h1>
      <p className="mt-1 text-sm text-hust-mute">{tx(getSubject(question.subjectId)?.name)} · {tx(question.session)} · {ago(question.createdAt)}</p>
      <p className="mt-3 max-w-[65ch] whitespace-pre-wrap leading-relaxed">{tx(question.content)}</p>
      {question.formula ? (
        <div className="mt-3 rounded-2xl border border-hust-line bg-white p-3">
          <FormulaView tex={question.formula} />
        </div>
      ) : null}
      {linked ? (
        <Button variant="ghost" className="mt-3" onClick={() => onOpenNote(linked.id)}>{t('qa.openNote')}</Button>
      ) : null}

      <h2 className="mt-6 text-lg font-semibold">{t('qa.answers')}</h2>
      {answers.length === 0 ? (
        <p className="mt-2 max-w-[52ch] leading-relaxed text-hust-mute">{t('qa.noAnswers')}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {answers.map((answer) => (
            <li key={answer.id} className="rounded-2xl border border-hust-line bg-white p-4">
              <p className="text-sm font-semibold">{tx(answer.authorAlias)} <span className="font-normal text-hust-mute">{ago(answer.createdAt)}</span></p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">{tx(answer.content)}</p>
              <button
                type="button"
                aria-pressed={Boolean(answer.votedByMe)}
                onClick={() => toggleHelpful(question.id, answer.id)}
                className={cx(
                  'mt-3 inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-semibold',
                  answer.votedByMe ? 'bg-[#FFF3C4] text-[#5C4300]' : 'border border-hust-line bg-white',
                )}
              >
                {t('qa.helpful', { count: answer.helpfulCount })}
              </button>
            </li>
          ))}
        </ul>
      )}

      </div>
      <div className="mt-4 lg:sticky lg:top-32 lg:mt-0 lg:self-start lg:rounded-3xl lg:border lg:border-hust-line lg:bg-white lg:p-5 lg:shadow-[0_10px_28px_rgba(80,10,20,0.06)]">
      <form onSubmit={send} className="space-y-2">
        <Field label={t('qa.reply', { alias: tx(state.settings.myAlias) })}>
          <textarea className={`${fieldClass} min-h-24`} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder={t('qa.replyPh')} />
        </Field>
        <Button type="submit" disabled={!draft.trim()}>{t('qa.send')}</Button>
      </form>

      {question.isMine && question.status !== 'da_giai_quyet' ? (
        <Button variant="gold" className="mt-4 w-full" onClick={resolve}>{t('qa.resolve')}</Button>
      ) : null}
      </div>
      </div>

      {confirm ? (
        <Modal
          title={t('qa.resolveTitle')}
          onClose={() => { setConfirm(false); notify(t('qa.resolved')); }}
        >
          <p className="leading-relaxed">{t('qa.resolveBody')}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button variant="ghost" onClick={() => { setConfirm(false); notify(t('qa.resolved')); }}>{t('qa.keepNote')}</Button>
            <Button onClick={() => { markUnderstood(linked.id); setConfirm(false); notify(t('qa.markedNote')); }}>{t('qa.markNote')}</Button>
          </div>
        </Modal>
      ) : null}
    </article>
  );
}

export function QuestionComposer({ noteId, onCancel, onDone }) {
  const { state, addQuestion, notify } = useApp();
  const { t, tx, locale } = useI18n();
  const note = noteId ? state.notes.find((item) => item.id === noteId) : null;
  const [majorId, setMajorId] = useState(note?.majorId || state.settings.lastMajorId || '');
  const [subjectId, setSubjectId] = useState(note?.subjectId || state.settings.lastSubjectId || '');
  const [session, setSession] = useState(tx(note?.session || ''));
  const [topic, setTopic] = useState(tx(note?.title || ''));
  const [content, setContent] = useState(tx(note?.content || ''));
  const [formula, setFormula] = useState(note?.formula || '');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    if (sent) return;
    if (!subjectId) {
      setError('ask.needSubject');
      return;
    }
    if (topic.trim().length < 2 || content.trim().length < 5) {
      setError('ask.needBody');
      return;
    }
    setSent(true);
    addQuestion({
      noteId: note?.id || null,
      subjectId,
      session: session.trim() || (locale === 'ja' ? '第1回' : 'Buổi 1'),
      topic: topic.trim(),
      content: content.trim(),
      formula: formula.trim(),
    });
    notify(t('ask.posted', { alias: tx(state.settings.myAlias) }));
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate>
      <BackButton onClick={onCancel}>{note ? t('tab.notes') : t('tab.qa')}</BackButton>
      <h1 className="text-[1.7rem] font-semibold leading-tight">{t('ask.title')}</h1>
      <p className="mt-2 max-w-[58ch] leading-relaxed text-hust-mute">
        {t('ask.lede', { alias: tx(state.settings.myAlias) })}
      </p>
      <div className="mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="space-y-4">
          {note ? (
            <p className="rounded-2xl bg-hust-mist px-4 py-3 text-sm">{t('ask.fromNote', { subject: tx(getSubject(note.subjectId)?.name) })}</p>
          ) : (
            <MajorSubjectPicker majorId={majorId} subjectId={subjectId} onChange={({ majorId: nextMajor, subjectId: nextSubject }) => { setMajorId(nextMajor); setSubjectId(nextSubject); }} />
          )}
          <Field label={t('ask.session')}>
            <input className={fieldClass} value={session} onChange={(event) => setSession(event.target.value)} placeholder={t('form.sessionPh')} />
          </Field>
          <Field label={t('ask.topic')}>
            <input className={fieldClass} value={topic} onChange={(event) => setTopic(event.target.value)} />
          </Field>
          <Field label={t('ask.body')}>
            <textarea className={`${fieldClass} min-h-28`} value={content} onChange={(event) => setContent(event.target.value)} />
          </Field>
        </div>
        <div className="mt-4 space-y-4 lg:mt-0">
          <Field label={t('formula.optional')}>
            <textarea className={`${fieldClass} min-h-20`} value={formula} onChange={(event) => setFormula(event.target.value)} />
            {formula.trim() ? <span className="mt-2 block rounded-2xl bg-white p-3"><FormulaView tex={formula} /></span> : null}
          </Field>
          {error ? <p className="text-sm font-medium text-hust-deep" role="alert">{t(error)}</p> : null}
          <Button type="submit" className="w-full" disabled={sent}>{t('ask.post')}</Button>
        </div>
      </div>
    </form>
  );
}
