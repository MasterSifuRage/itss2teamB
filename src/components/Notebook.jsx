import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { NOTE_STATUS, getMajor, getSubject, subjects } from '../data/data.js';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx } from '../utils/helpers.js';
import { MajorSubjectPicker } from './fields.jsx';
import { Badge, Button, PageIntro, SubjectIcon } from './ui.jsx';

export function Notebook({ onCreate, onOpen, onOpenSample, onOpenQa, onRequestReset, onOpenReminder }) {
  const { state, reminders, rememberSubject } = useApp();
  const { t, tx, ago } = useI18n();
  const [open, setOpen] = useState(true);
  const [majorId, setMajorId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [status, setStatus] = useState('all');

  const filtered = state.notes.filter((note) => {
    if (status !== 'all' && note.status !== status) return false;
    if (subjectId && note.subjectId !== subjectId) return false;
    if (majorId && !subjectId && getSubject(note.subjectId)?.majorId !== majorId) return false;
    return true;
  });

  const grouped = subjects
    .map((subject) => ({
      subject,
      notes: filtered
        .filter((note) => note.subjectId === subject.id)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    }))
    .filter((group) => group.notes.length > 0);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[24rem_minmax(0,1fr)] lg:items-start lg:gap-x-10 lg:gap-y-6">
      {reminders.length > 0 ? (
        <div className="order-1 mb-4 grid gap-2 lg:order-none lg:col-span-2 lg:mb-0 lg:grid-cols-2">
          {reminders.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenReminder(item)}
              className="block min-h-[44px] w-full rounded-2xl bg-[#FFF3C4] px-4 py-3 text-left"
            >
              <span className="block text-sm font-semibold">{item.kind === 'stale' ? t('remind.staleHome') : t('remind.answer')}</span>
              <span className="block font-semibold">{tx(item.title)}</span>
              <span className="block text-sm text-hust-mute">{item.kind === 'stale' ? t('remind.staleDetail', { days: item.days }) : t('remind.answerDetail')}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="contents lg:sticky lg:top-32 lg:block lg:max-h-[calc(100dvh-9rem)] lg:self-start lg:overflow-y-auto">
        <section className="order-2 mb-5 rounded-3xl border border-hust-line bg-white p-4 lg:order-none" style={{ boxShadow: 'inset 4px 0 0 #F5C518' }}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="min-w-0 flex-1 text-lg font-semibold leading-snug">{t('quick.title')}</h2>
            <button type="button" className="inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-sm font-semibold" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
              {open ? t('quick.collapse') : t('quick.expand')}
              {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
          {open ? (
            <div className="mt-3 space-y-2">
              <Button className="w-full text-base" onClick={onCreate}>{t('quick.create')}</Button>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <Button variant="ghost" className="w-full" onClick={onOpenSample}>{t('quick.sample')}</Button>
                <Button variant="ghost" className="w-full" onClick={onOpenQa}>{t('quick.qa')}</Button>
              </div>
              <button type="button" className="min-h-[44px] text-sm font-semibold text-hust-deep underline" onClick={onRequestReset}>
                {t('quick.reset')}
              </button>
            </div>
          ) : null}
        </section>

        <div className="order-4 lg:order-none">
          <MajorSubjectPicker
            allowAll
            majorId={majorId}
            subjectId={subjectId}
            onChange={({ majorId: nextMajor, subjectId: nextSubject }) => {
              setMajorId(nextMajor);
              setSubjectId(nextSubject);
              if (nextMajor && nextSubject) rememberSubject(nextMajor, nextSubject);
            }}
          />
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
            {[{ id: 'all' }, ...NOTE_STATUS].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={status === item.id}
                onClick={() => setStatus(item.id)}
                className={cx(
                  'min-h-[44px] shrink-0 rounded-full px-4 text-sm font-semibold',
                  status === item.id ? 'bg-hust-ink text-white' : 'border border-hust-line bg-white',
                )}
              >
                {item.id === 'all' ? t('status.all') : t(`status.${item.id}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="contents lg:block">
        <div className="order-3 lg:order-none">
          <PageIntro title={t('notes.title')} lede={t('notes.lede')} />
        </div>

        {grouped.length === 0 ? (
          <div className="order-5 mt-6 rounded-3xl border border-dashed border-hust-line bg-white p-5 lg:order-none lg:mt-0">
          <p className="max-w-[48ch] leading-relaxed">{t('notes.empty')}</p>
          <Button className="mt-3" onClick={onCreate}>{t('quick.create')}</Button>
          </div>
        ) : (
          <div className="order-5 mt-5 space-y-6 lg:order-none lg:mt-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0">
            {grouped.map(({ subject, notes }) => (
              <section key={subject.id}>
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <SubjectIcon name={subject.icon} className="h-6 w-6 text-hust-deep" />
                  {tx(subject.name)}
                  <span className="text-sm font-normal text-hust-mute">{tx(getMajor(subject.majorId)?.short)} {subject.code}</span>
                </h2>
                <ul className="mt-2 space-y-2">
                  {notes.map((note) => {
                    const done = note.steps.filter((step) => step.completed).length;
                    return (
                      <li key={note.id}>
                        <button type="button" onClick={() => onOpen(note.id)} className="w-full rounded-2xl border border-hust-line bg-white p-4 text-left lg:shadow-[0_10px_28px_rgba(80,10,20,0.06)]">
                          <span className="flex flex-wrap items-center gap-2">
                          <Badge status={note.status} label={t(`status.${note.status}`)} />
                          <span className="text-sm text-hust-mute">{tx(note.session)}</span>
                        </span>
                        <span className="mt-2 block text-lg font-semibold leading-snug">{tx(note.title)}</span>
                        <span className="mt-1 block text-sm text-hust-mute">
                          {t('note.meta', { done, total: note.steps.length, ago: ago(note.updatedAt) })}
                          {note.formula ? ` · ${t('note.formula')}` : ''}
                          {note.images?.length ? ` · ${t('note.images', { count: note.images.length })}` : ''}
                          {note.linkedQuestionId ? ` · ${t('note.asked')}` : ''}
                        </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
