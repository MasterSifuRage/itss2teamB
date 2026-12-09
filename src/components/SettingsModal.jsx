import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx } from '../utils/helpers.js';
import { Button, Modal } from './ui.jsx';

const DAYS = [1, 2, 3, 5, 7];

export function SettingsModal({ open, onClose, onRequestReset }) {
  const { user, logout } = useAuth();
  const { state, updateSettings } = useApp();
  const { t, tx } = useI18n();
  if (!open) return null;
  const { settings } = state;

  return (
    <Modal title={t('settings')} onClose={onClose}>
      <p className="text-sm leading-relaxed text-hust-mute">
        {t('set.login', { name: user?.name, alias: tx(settings.myAlias) })}
      </p>
      <button
        type="button"
        aria-pressed={settings.reminderEnabled}
        onClick={() => updateSettings({ reminderEnabled: !settings.reminderEnabled })}
        className="mt-4 flex min-h-[44px] w-full items-center justify-between rounded-2xl border border-hust-line px-4 text-left"
      >
        <span>
          <span className="block font-semibold">{t('set.remind')}</span>
          <span className="block text-sm text-hust-mute">{t('set.remindHint')}</span>
        </span>
        <span className={cx('ml-3 rounded-full px-3 py-1 text-sm font-semibold', settings.reminderEnabled ? 'bg-hust-red text-white' : 'bg-hust-mist')}>
          {settings.reminderEnabled ? t('set.on') : t('set.off')}
        </span>
      </button>
      <p className="mt-4 text-sm font-semibold">{t('set.after')}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={settings.reminderDays === day}
            onClick={() => updateSettings({ reminderDays: day })}
            className={cx(
              'min-h-[44px] min-w-[44px] rounded-full px-3 text-sm font-semibold',
              settings.reminderDays === day ? 'bg-hust-red text-white' : 'border border-hust-line bg-white',
            )}
          >
            {t('set.days', { n: day })}
          </button>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-hust-mist p-4">
        <p className="font-semibold">{t('set.interview')}</p>
        <p className="mt-1 text-sm leading-relaxed text-hust-mute">{t('set.interviewHint')}</p>
        <Button className="mt-3 w-full" onClick={onRequestReset}>{t('set.reset')}</Button>
      </div>
      <Button
        variant="ghost"
        className="mt-3 w-full"
        onClick={() => {
          logout();
          onClose();
        }}
      >
        {t('set.logout')}
      </Button>
    </Modal>
  );
}
