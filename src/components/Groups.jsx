import { useState } from 'react';
import { getSubject } from '../data/data.js';
import { useApp } from '../context/AppContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { BackButton, Button, PageIntro, fieldClass } from './ui.jsx';

export function GroupList({ onOpen }) {
  const { state } = useApp();
  const { t, tx } = useI18n();
  const mine = state.groups.filter((group) => group.joined);
  const others = state.groups.filter((group) => !group.joined);

  return (
    <div>
      <PageIntro title={t('groups.title')} lede={t('groups.lede')} />
      <Section title={t('groups.mine')} empty={t('groups.mineEmpty')} groups={mine} onOpen={onOpen} />
      <Section title={t('groups.other')} empty={t('groups.otherEmpty')} groups={others} onOpen={onOpen} />
    </div>
  );
}

function Section({ title, empty, groups, onOpen }) {
  const { t, tx } = useI18n();
  return (
    <section className="mt-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {groups.length === 0 ? <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-hust-mute">{empty}</p> : (
        <ul className="mt-2 space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
          {groups.map((group) => (
            <li key={group.id}>
              <button type="button" onClick={() => onOpen(group.id)} className="w-full rounded-2xl border border-hust-line bg-white p-4 text-left lg:shadow-[0_10px_28px_rgba(80,10,20,0.06)]">
                <span className="block font-semibold">{tx(group.topicTitle)}</span>
                <span className="mt-1 block text-sm text-hust-mute">
                  {t('groups.meta', { subject: tx(getSubject(group.subjectId)?.name), people: group.memberCount, count: group.messages.length })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function GroupRoom({ groupId, onBack }) {
  const { state, joinGroup, sendMessage, notify } = useApp();
  const { t, tx, ago } = useI18n();
  const group = state.groups.find((item) => item.id === groupId);
  const [text, setText] = useState('');

  if (!group) {
    return (
      <div>
        <BackButton onClick={onBack}>{t('tab.groups')}</BackButton>
        <p>{t('groups.missing')}</p>
      </div>
    );
  }

  function submit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    sendMessage(group.id, text);
    setText('');
  }

  return (
    <div>
      <BackButton onClick={onBack}>{t('tab.groups')}</BackButton>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
      <aside className="lg:sticky lg:top-32 lg:col-start-2 lg:row-start-1 lg:self-start lg:rounded-3xl lg:border lg:border-hust-line lg:bg-white lg:p-5 lg:shadow-[0_10px_28px_rgba(80,10,20,0.06)]">
      <h1 className="text-[1.7rem] font-semibold leading-tight">{tx(group.topicTitle)}</h1>
      <p className="mt-1 text-sm text-hust-mute">
        {t('groups.room', { subject: tx(getSubject(group.subjectId)?.name), people: group.memberCount })}
        {group.joined ? ` · ${t('groups.alias', { alias: tx(group.myAlias || state.settings.myAlias) })}` : ''}
      </p>
      <p className="mt-4 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-sm leading-relaxed text-[#5C4300]">
        {t('groups.safe')}
      </p>
      </aside>
      <div className="lg:col-start-1 lg:row-start-1">
      <ul className="mt-4 space-y-3 lg:mt-0">
        {group.messages.map((message) => (
          <li key={message.id} className={message.isMine ? 'ml-6' : 'mr-6'}>
            <p className="text-sm font-semibold">
              {tx(message.authorAlias)} {message.isMine ? <span className="font-normal text-hust-mute">{t('groups.you')}</span> : null}
            </p>
            <div className={message.isMine ? 'rounded-2xl bg-[#FFF3C4] px-3 py-2' : 'rounded-2xl border border-hust-line bg-white px-3 py-2'}>
              <p className="whitespace-pre-wrap leading-relaxed">{tx(message.content)}</p>
            </div>
            <p className="text-xs text-hust-mute">{ago(message.createdAt)}</p>
          </li>
        ))}
        {group.messages.length === 0 ? <li className="text-sm text-hust-mute">{t('groups.empty')}</li> : null}
      </ul>
      {group.joined ? (
        <form onSubmit={submit} className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-4 border-t border-hust-line bg-hust-paper px-4 py-3 md:bottom-0 lg:mx-0 lg:rounded-2xl lg:border lg:px-4">
          <label className="block">
            <span className="sr-only">{t('groups.message')}</span>
            <textarea
              className={`${fieldClass} min-h-16`}
              value={text}
              maxLength={2000}
              placeholder={t('groups.placeholder')}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  submit(event);
                }
              }}
            />
          </label>
          <Button type="submit" className="mt-2" disabled={!text.trim()}>{t('groups.send')}</Button>
        </form>
      ) : (
        <Button
          className="mt-4 w-full"
          onClick={() => {
            joinGroup(group.id);
            notify(t('groups.joined'));
          }}
        >
          {t('groups.join')}
        </Button>
      )}
      </div>
      </div>
    </div>
  );
}
