import { useI18n } from '../i18n/I18nContext.jsx';

export function LanguageButton({ className = '' }) {
  const { locale, toggleLocale, t } = useI18n();
  const toJapanese = locale !== 'ja';
  return (
    <button
      type="button"
      className={`header-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2 text-[13px] font-bold ${className}`}
      aria-label={toJapanese ? t('lang.toJa') : t('lang.toVi')}
      onClick={toggleLocale}
    >
      {toJapanese ? t('lang.ja') : t('lang.vi')}
    </button>
  );
}
