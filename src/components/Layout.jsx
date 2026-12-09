import { Bell, BookOpen, MessageCircle, Plus, Settings, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { cx } from '../utils/helpers.js';
import { LanguageButton } from './LanguageButton.jsx';
import { Mark } from './ui.jsx';

const TABS = [
  { id: 'notes', icon: BookOpen },
  { id: 'qa', icon: MessageCircle },
  { id: 'groups', icon: Users },
  { id: 'progress', icon: TrendingUp },
];

export function Layout({
  tab,
  onTab,
  reminders,
  bellOpen,
  onToggleBell,
  onCloseBell,
  onOpenReminder,
  onOpenSettings,
  onCreate,
  children,
}) {
  const { user } = useAuth();
  const { t, tx } = useI18n();
  const count = reminders.length;

  return (
    <div className="min-h-dvh bg-hust-paper">
      <a href="#noidung" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-3 focus:py-2">
        {t('skip')}
      </a>
      <header className="sticky top-0 z-30">
        <div className="bg-hust-red text-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 lg:px-8">
            <Mark size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold leading-none">AHaHust</p>
              <p className="mt-1 truncate text-[13px]">
                <span className="hidden lg:inline">{t('campus')} · </span>
                {t('hello', { name: user?.name })}
              </p>
            </div>
            <div className="ml-auto flex items-center">
              <LanguageButton />
              <div className="relative">
                <button
                  type="button"
                  className="header-btn relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
                  aria-label={count ? t('bellCount', { count }) : t('bell')}
                  aria-expanded={bellOpen}
                  onClick={onToggleBell}
                >
                  <Bell className="h-6 w-6" />
                  {count > 0 ? (
                    <span className="absolute right-1 top-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-hust-gold px-1 text-[11px] font-bold text-hust-goldink">
                      {count > 9 ? '9+' : count}
                    </span>
                  ) : null}
                </button>
                {bellOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-hust-line bg-white p-2 text-hust-ink shadow-pop">
                    <p className="px-2 py-1 text-sm font-semibold">{t('remind.title')}</p>
                    {reminders.length === 0 ? (
                      <p className="px-2 py-3 text-sm leading-relaxed text-hust-mute">{t('remind.empty')}</p>
                    ) : reminders.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenReminder(item)}
                        className="block min-h-[44px] w-full rounded-xl px-2 py-2 text-left hover:bg-hust-mist"
                      >
                        <span className="block text-sm font-semibold">{item.kind === 'stale' ? t('remind.stale') : t('remind.answer')}</span>
                        <span className="block text-sm">{tx(item.title)}</span>
                        <span className="block text-sm text-hust-mute">{item.kind === 'stale' ? t('remind.staleDetail', { days: item.days }) : t('remind.answerDetail')}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                className="header-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
                aria-label={t('settings')}
                onClick={onOpenSettings}
              >
                <Settings className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
        <div className="h-1 bg-hust-gold" />
        <nav className="hidden border-b border-hust-line bg-hust-paper md:block" aria-label={t('nav')}>
          <div className="mx-auto grid max-w-7xl grid-cols-4 px-2 lg:px-6">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onTab(item.id)}
                  className={cx(
                    'inline-flex min-h-[44px] w-full items-center justify-center gap-2 border-b-2 px-4 text-base font-semibold',
                    active ? 'border-hust-gold text-hust-red' : 'border-transparent text-hust-ink',
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {t(`tab.${item.id}`)}
                </button>
              );
            })}
          </div>
        </nav>
      </header>
      {bellOpen ? <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label={t('closeBell')} onClick={onCloseBell} /> : null}
      <main id="noidung" className="mx-auto min-w-0 max-w-7xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 md:pb-12 lg:px-8 lg:pt-8">
        {children}
      </main>
      {onCreate ? (
        <button
          type="button"
          onClick={onCreate}
          className="fixed bottom-[calc(4.8rem+env(safe-area-inset-bottom))] right-4 z-20 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-hust-red px-4 font-semibold text-white shadow-pop md:hidden"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          {t('fab')}
        </button>
      ) : null}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-hust-line bg-white md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label={t('nav')}
      >
        <div className="grid grid-cols-4">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onTab(item.id)}
                className={cx(
                  'flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[13px] font-semibold',
                  active ? 'text-hust-red' : 'text-hust-ink',
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {t(`tab.${item.id}`)}
                <span className={cx('h-1 w-6 rounded-full', active ? 'bg-hust-gold' : 'bg-transparent')} />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
