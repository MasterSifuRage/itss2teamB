import { useRef, useState } from 'react';
import katex from 'katex';
import { ImagePlus, X } from 'lucide-react';
import { getMajor, majors as allMajors, subjects as allSubjects } from '../data/data.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx, fileToCompressedDataUrl, uid } from '../utils/helpers.js';
import { Button, Field, Modal, SubjectIcon, fieldClass } from './ui.jsx';

const SNIPPETS = ['\\frac{a}{b}', '\\sum', 'x^2', '\\sqrt{x}', 'O(n \\log n)'];

export function FormulaView({ tex }) {
  const { t } = useI18n();
  const value = String(tex || '').trim();
  if (!value) return null;
  const html = katex.renderToString(value, { throwOnError: false, displayMode: true });
  if (html.includes('katex-error')) {
    return <p className="text-sm text-hust-mute">{t('formula.bad')}</p>;
  }
  return <div className="formula-scroll" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function FormulaField({ value, onChange }) {
  const { t } = useI18n();
  const append = (snippet) => {
    const next = value && !value.endsWith(' ') ? `${value} ${snippet}` : `${value}${snippet}`;
    onChange(next);
  };
  return (
    <Field label={t('formula.label')} hint={t('formula.hint')}>
      <textarea className={cx(fieldClass, 'min-h-20')} value={value} onChange={(event) => onChange(event.target.value)} placeholder="\frac{a}{b}" />
      <span className="mt-2 flex flex-wrap gap-2">
        {SNIPPETS.map((snippet) => (
          <button
            key={snippet}
            type="button"
            onClick={() => append(snippet)}
            className="min-h-[44px] rounded-full border border-hust-line bg-white px-3 text-sm font-semibold"
          >
            {snippet}
          </button>
        ))}
      </span>
      <span className="mt-3 block rounded-2xl bg-hust-mist p-3">
        {value.trim() ? <FormulaView tex={value} /> : <span className="text-sm text-hust-mute">{t('formula.empty')}</span>}
      </span>
    </Field>
  );
}

export function ImageAttach({ images, onChange }) {
  const { t } = useI18n();
  const inputRef = useRef(null);
  const [message, setMessage] = useState('');
  const [zoom, setZoom] = useState(null);
  const full = images.length >= 3;

  async function onFiles(list) {
    const incoming = [...list];
    if (!incoming.length) return;
    const room = 3 - images.length;
    if (room <= 0) {
      setMessage('images.max');
      return;
    }
    const next = [...images];
    let failed = false;
    for (const file of incoming.slice(0, room)) {
      try {
        const dataUrl = await fileToCompressedDataUrl(file);
        next.push({ id: uid('img'), dataUrl, name: file.name || 'anh.jpg' });
      } catch {
        failed = true;
      }
    }
    onChange(next.slice(0, 3));
    if (incoming.length > room || next.length >= 3) setMessage('images.max');
    else if (failed) setMessage('images.fail');
    else setMessage('');
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{t('images.label')}</p>
        <p className="text-sm text-hust-mute">{t('images.count', { count: images.length })}</p>
      </div>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        multiple
        disabled={full}
        onChange={(event) => {
          onFiles(event.target.files || []);
          event.target.value = '';
        }}
      />
      <Button
        variant="ghost"
        className="w-full"
        disabled={full}
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="h-5 w-5" aria-hidden="true" />
        {full ? t('images.max') : t('images.add')}
      </Button>
      {message ? <p className="mt-2 text-sm text-hust-mute" role="status">{t(message)}</p> : null}
      {images.length > 0 ? (
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {images.map((image) => (
            <li key={image.id} className="relative">
              <button type="button" className="block w-full overflow-hidden rounded-2xl border border-hust-line" onClick={() => setZoom(image)}>
                <img src={image.dataUrl} alt={image.name} className="h-24 w-full object-cover" />
              </button>
              <button
                type="button"
                aria-label={t('images.remove', { name: image.name })}
                className="absolute right-1 top-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white text-hust-ink"
                onClick={() => {
                  onChange(images.filter((item) => item.id !== image.id));
                  setMessage('');
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {zoom ? (
        <Modal title={zoom.name} onClose={() => setZoom(null)} dismissOnBackdrop>
          <img src={zoom.dataUrl} alt={zoom.name} className="max-h-[70dvh] w-full rounded-2xl object-contain" />
          <Button className="mt-3 w-full" variant="ghost" onClick={() => setZoom(null)}>{t('close')}</Button>
        </Modal>
      ) : null}
    </div>
  );
}

export function MajorSubjectPicker({ majorId, subjectId, onChange, allowAll = false }) {
  const { t, tx } = useI18n();
  const majors = allowAll ? [{ id: '', name: t('major.all') }, ...allMajors] : allMajors;
  const visibleSubjects = allSubjects.filter((subject) => subject.majorId === majorId);

  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-semibold">{t('major.label')}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
        {majors.map((major) => {
          const selected = major.id === (majorId || '');
          return (
            <button
              key={major.id || 'all'}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ majorId: major.id, subjectId: '' })}
              className={cx(
                'min-h-[44px] shrink-0 rounded-full px-4 text-sm font-semibold',
                selected ? 'bg-hust-red text-white' : 'border border-hust-line bg-white',
              )}
            >
              {major.id ? tx(major.name) : major.name}
            </button>
          );
        })}
      </div>
      {majorId ? (
        <div className="mt-3">
          <p className="mb-2 text-sm font-semibold">{getMajor(majorId) ? t('subject.in', { name: tx(getMajor(majorId).name) }) : ''}</p>
          <div className="grid grid-cols-2 gap-2">
            {visibleSubjects.map((subject) => {
              const selected = subject.id === subjectId;
              return (
                <button
                  key={subject.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange({ majorId, subjectId: subject.id })}
                  className={cx(
                    'min-h-[88px] rounded-2xl border bg-white p-3 text-left',
                    selected ? 'border-hust-red bg-[#fff1ee]' : 'border-hust-line',
                  )}
                  style={{ boxShadow: `inset 4px 0 0 ${subject.color}` }}
                >
                  <SubjectIcon name={subject.icon} className="h-7 w-7 text-hust-deep" />
                  <span className="mt-2 block font-semibold leading-snug">{tx(subject.name)}</span>
                  <span className="text-sm text-hust-mute">{subject.code}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-hust-mute">{t('subject.hint')}</p>
      )}
    </div>
  );
}

