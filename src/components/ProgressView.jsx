import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { PageIntro } from './ui.jsx';

export function ProgressView() {
  const { state } = useApp();
  const { t, tx, ago } = useI18n();
  const { progress, notes } = state;
  const weeks = progress.weeklyHistory;
  const thisWeek = weeks[weeks.length - 1] || { stepsCompleted: 0, understoodCount: 0, overcomeCount: 0 };
  const understoodTotal = weeks.reduce((sum, week) => sum + (week.understoodCount || 0), 0);
  const max = Math.max(1, ...weeks.flatMap((week) => [week.stepsCompleted || 0, week.understoodCount || 0, week.overcomeCount || 0]));
  const conquered = notes.filter((note) => note.status === 'da_hieu');
  const overcomes = progress.overcomeLogs.filter((log) => log.kind === 'overcome');

  return (
    <div>
      <PageIntro title={t('progress.title')} lede={t('progress.lede')} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t('progress.steps')} value={thisWeek.stepsCompleted} hint={t('progress.stepsHint')} />
        <Stat label={t('progress.understood')} value={understoodTotal} hint={t('progress.understoodHint', { count: thisWeek.understoodCount })} />
        <Stat label={t('progress.overcome')} value={progress.overcomeCount} hint={t('progress.overcomeHint', { count: thisWeek.overcomeCount })} />
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
      <section className="rounded-3xl border border-hust-line bg-white p-4 lg:p-6">
        <h2 className="font-semibold">{t('progress.weeks')}</h2>
        <p className="mt-1 text-sm text-hust-mute">{t('progress.weeksHint')}</p>
        <div className="mt-4 flex h-36 items-end gap-2">
          {weeks.map((week) => (
            <div key={week.weekLabel} className="flex h-full flex-1 flex-col justify-end">
              <div className="flex h-28 items-end justify-center gap-1">
                <Bar value={week.stepsCompleted} max={max} className="bg-hust-red" />
                <Bar value={week.understoodCount} max={max} className="bg-hust-gold" />
                <Bar value={week.overcomeCount} max={max} className="bg-[#6B4C9A]" />
              </div>
              <p className="mt-1 text-center text-[12px] leading-tight text-hust-mute">{tx(week.weekLabel)}</p>
            </div>
          ))}
        </div>
        <ul className="mt-4 space-y-1 text-sm">
          {weeks.map((week) => (
            <li key={week.weekLabel}>
              {t('progress.weekLine', { label: tx(week.weekLabel), steps: week.stepsCompleted, understood: week.understoodCount, overcome: week.overcomeCount })}
            </li>
          ))}
        </ul>
      </section>

      <div>
      <section className="mt-6 lg:mt-0">
        <h2 className="text-lg font-semibold">{t('progress.conquered')}</h2>
        {conquered.length === 0 ? <p className="mt-2 text-sm text-hust-mute">{t('progress.none')}</p> : (
          <ul className="mt-2 space-y-2">
            {conquered.map((note) => (
              <li key={note.id} className="rounded-2xl border border-hust-line bg-white px-4 py-3">
                <p className="font-semibold">{tx(note.title)}</p>
                <p className="text-sm text-hust-mute">{note.understoodAt ? t('progress.understoodAgo', { ago: ago(note.understoodAt) }) : t('status.da_hieu')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 lg:mt-8">
        <h2 className="text-lg font-semibold">{t('progress.logs')}</h2>
        {overcomes.length === 0 ? <p className="mt-2 text-sm text-hust-mute">{t('progress.logsEmpty')}</p> : (
          <ul className="mt-2 space-y-2">
            {overcomes.map((log) => (
              <li key={log.id} className="rounded-2xl border border-hust-line bg-white px-4 py-3">
                <p className="font-semibold">{tx(log.noteTitle || log.topic)}</p>
                <p className="text-sm text-hust-mute">{t('progress.again', { ago: ago(log.at) })}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }) {
  return (
    <section className="rounded-3xl border border-hust-line bg-white p-4">
      <p className="text-sm font-semibold text-hust-mute">{label}</p>
      <p className="mt-1 text-4xl font-semibold text-hust-red">{value}</p>
      <p className="mt-1 text-sm leading-relaxed text-hust-mute">{hint}</p>
    </section>
  );
}

function Bar({ value, max, className }) {
  const height = value ? Math.max(8, Math.round((value / max) * 112)) : 0;
  return <div className={`w-2.5 rounded-t lg:w-4 ${className}`} style={{ height }} title={String(value || 0)} />;
}
