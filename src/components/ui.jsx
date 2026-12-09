import { useEffect } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import {
  Brain,
  Code,
  Database,
  PenLine,
  Pi,
  Sigma,
  Wifi,
  Zap,
} from 'lucide-react';
import { cx } from '../utils/helpers.js';

const ICONS = {
  wifi: Wifi,
  code: Code,
  database: Database,
  brain: Brain,
  sigma: Sigma,
  pi: Pi,
  zap: Zap,
  pen: PenLine,
};

export function Mark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#C8102E" />
      <rect y="40" width="48" height="8" fill="#F5C518" />
      <path d="M14 32 L24 12 L34 32" fill="none" stroke="#F5C518" strokeWidth="3" strokeLinejoin="round" />
      <path d="M18.5 24.5 H29.5" stroke="#F5C518" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SubjectIcon({ name, className = 'h-7 w-7' }) {
  const Icon = ICONS[name] || Code;
  return <Icon className={className} aria-hidden="true" />;
}

const BUTTONS = {
  primary: 'bg-hust-red text-white hover:bg-hust-deep',
  gold: 'bg-hust-gold text-hust-goldink hover:brightness-95',
  ghost: 'border border-hust-line bg-white text-hust-ink hover:bg-hust-mist',
  quiet: 'bg-transparent text-hust-deep hover:bg-hust-mist',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-2xl px-4 text-base font-semibold disabled:opacity-50',
        BUTTONS[variant],
        className,
      )}
      {...props}
    />
  );
}

const BADGE = {
  chua_hieu: 'bg-[#FDE8E6] text-[#8B1020]',
  dang_tim_hieu: 'bg-[#FFF3C4] text-[#5C4300]',
  da_hieu: 'bg-[#E5F6EC] text-[#0F6A40]',
  chua_tra_loi: 'bg-[#FDE8E6] text-[#8B1020]',
  da_tra_loi: 'bg-[#FFF3C4] text-[#5C4300]',
  da_giai_quyet: 'bg-[#E5F6EC] text-[#0F6A40]',
};

export function Badge({ status, label }) {
  return (
    <span className={cx('inline-flex min-h-[28px] items-center rounded-full px-3 text-sm font-semibold', BADGE[status])}>
      {label}
    </span>
  );
}

export function PageIntro({ title, lede }) {
  return (
    <header className="mb-4">
      <h1 className="text-[1.7rem] font-semibold leading-tight tracking-tight">{title}</h1>
      {lede ? <p className="mt-1 max-w-[62ch] text-[15px] leading-relaxed text-hust-mute">{lede}</p> : null}
    </header>
  );
}

export function BackButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="mb-3 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-1 text-base font-semibold text-hust-deep">
      <span aria-hidden="true">‹</span>
      {children}
    </button>
  );
}

export function Modal({ title, children, onClose, dismissOnBackdrop = false }) {
  const { t } = useI18n();
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C1214]/45 p-3 sm:items-center"
      onClick={(event) => {
        if (dismissOnBackdrop && event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || t('dialog')}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-pop"
      >
        {title ? <h2 className="text-xl font-semibold leading-snug">{title}</h2> : null}
        <div className={title ? 'mt-3' : ''}>{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-sm text-hust-mute">{hint}</span> : null}
    </label>
  );
}

export const fieldClass = 'w-full min-h-[44px] rounded-2xl border border-hust-line bg-white px-3 py-2 text-base outline-none';
