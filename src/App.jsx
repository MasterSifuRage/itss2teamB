import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { useApp } from './context/AppContext.jsx';
import { useI18n } from './i18n/I18nContext.jsx';
import { bestGroup, matchGroups } from './utils/helpers.js';
import { AuthScreen } from './components/AuthScreen.jsx';
import { GroupList, GroupRoom } from './components/Groups.jsx';
import { Layout } from './components/Layout.jsx';
import { NoteDetail } from './components/NoteDetail.jsx';
import { NoteForm } from './components/NoteForm.jsx';
import { Notebook } from './components/Notebook.jsx';
import { ProgressView } from './components/ProgressView.jsx';
import { QuestionComposer, QuestionDetail, QuestionList } from './components/Questions.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { Button, Modal } from './components/ui.jsx';

function tabOf(view) {
  if (view.name === 'qa' || view.name === 'question' || (view.name === 'ask' && !view.noteId)) return 'qa';
  if (view.name === 'groups' || view.name === 'group') return 'groups';
  if (view.name === 'progress') return 'progress';
  return 'notes';
}

export default function App() {
  const { user } = useAuth();
  const { t, tx } = useI18n();
  const {
    state,
    reminders,
    toast,
    storageError,
    notify,
    reset,
    seeReminder,
    clearNewAnswer,
    joinGroup,
    createGroupFromNote,
  } = useApp();
  const [view, setView] = useState({ name: 'notes' });
  const [bellOpen, setBellOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    document.title = `${t(`tab.${tabOf(view)}`)} · AHaHust`;
  }, [view, t]);

  if (!user) return <AuthScreen />;

  function goTab(id) {
    setBellOpen(false);
    setView({ name: id });
  }

  function openReminder(item) {
    seeReminder(item.id);
    setBellOpen(false);
    if (item.kind === 'stale') setView({ name: 'note', id: item.noteId });
    if (item.kind === 'answer') {
      clearNewAnswer(item.questionId);
      setView({ name: 'question', id: item.questionId, from: 'bell' });
    }
  }

  function handleSaved(note) {
    const matches = matchGroups(note, state.groups);
    if (matches.length) setPending({ type: 'hit', note, group: bestGroup(matches, note) });
    else {
      setPending({
        type: 'miss',
        note,
        suggestions: state.groups.filter((group) => group.subjectId === note.subjectId).slice(0, 3),
      });
    }
    setView({ name: 'note', id: note.id });
  }

  function openGroup(group) {
    if (!group.joined) joinGroup(group.id);
    setPending(null);
    setView({ name: 'group', id: group.id });
    notify(group.joined ? t('groups.already') : t('groups.joined'));
  }

  function confirmReset() {
    reset();
    setResetOpen(false);
    setSettingsOpen(false);
    setPending(null);
    setView({ name: 'notes' });
    notify(t('reset.done'));
  }

  const tab = tabOf(view);

  return (
    <Layout
      tab={tab}
      onTab={goTab}
      reminders={reminders}
      bellOpen={bellOpen}
      onToggleBell={() => setBellOpen((value) => !value)}
      onCloseBell={() => setBellOpen(false)}
      onOpenReminder={openReminder}
      onOpenSettings={() => { setBellOpen(false); setSettingsOpen(true); }}
      onCreate={view.name === 'notes' ? () => setView({ name: 'form' }) : null}
    >
      {storageError ? <p className="mb-3 rounded-2xl bg-[#FDE8E6] px-4 py-3 text-sm" role="alert">{t('storage.full')}</p> : null}
      {view.name === 'notes' ? (
        <Notebook
          onCreate={() => setView({ name: 'form' })}
          onOpen={(id) => setView({ name: 'note', id })}
          onOpenSample={() => setView({ name: 'note', id: 'note-tcp', autoQuiz: true })}
          onOpenQa={() => setView({ name: 'qa' })}
          onRequestReset={() => setResetOpen(true)}
          onOpenReminder={openReminder}
        />
      ) : null}
      {view.name === 'form' ? <NoteForm onCancel={() => setView({ name: 'notes' })} onSaved={handleSaved} /> : null}
      {view.name === 'note' ? (
        <NoteDetail
          key={`${view.id}-${view.autoQuiz ? 'quiz' : 'note'}`}
          noteId={view.id}
          autoQuiz={Boolean(view.autoQuiz)}
          onBack={() => {
            if (view.from === 'question' && view.questionId) setView({ name: 'question', id: view.questionId, from: 'qa' });
            else setView({ name: 'notes' });
          }}
          onAsk={() => setView({ name: 'ask', noteId: view.id })}
          onOpenQuestion={(id) => setView({ name: 'question', id, from: 'note', noteId: view.id })}
          onShowProgress={() => setView({ name: 'progress' })}
        />
      ) : null}
      {view.name === 'qa' ? (
        <QuestionList
          onOpen={(id) => setView({ name: 'question', id, from: 'qa' })}
          onCompose={() => setView({ name: 'ask' })}
        />
      ) : null}
      {view.name === 'question' ? (
        <QuestionDetail
          questionId={view.id}
          onBack={() => {
            if (view.from === 'note' && view.noteId) setView({ name: 'note', id: view.noteId });
            else if (view.from === 'qa') setView({ name: 'qa' });
            else setView({ name: 'notes' });
          }}
          onOpenNote={(noteId) => setView({ name: 'note', id: noteId, from: 'question', questionId: view.id })}
        />
      ) : null}
      {view.name === 'ask' ? (
        <QuestionComposer
          noteId={view.noteId || null}
          onCancel={() => setView(view.noteId ? { name: 'note', id: view.noteId } : { name: 'qa' })}
          onDone={() => setView(view.noteId ? { name: 'note', id: view.noteId } : { name: 'qa' })}
        />
      ) : null}
      {view.name === 'groups' ? <GroupList onOpen={(id) => setView({ name: 'group', id })} /> : null}
      {view.name === 'group' ? <GroupRoom groupId={view.id} onBack={() => setView({ name: 'groups' })} /> : null}
      {view.name === 'progress' ? <ProgressView /> : null}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} onRequestReset={() => setResetOpen(true)} />

      {resetOpen ? (
        <Modal title={t('reset.title')} onClose={() => setResetOpen(false)}>
          <p className="leading-relaxed">{t('reset.body')}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button variant="ghost" onClick={() => setResetOpen(false)}>{t('reset.keep')}</Button>
            <Button onClick={confirmReset}>{t('set.reset')}</Button>
          </div>
        </Modal>
      ) : null}

      {pending?.type === 'hit' ? (
        <Modal title={t('match.hitTitle')} onClose={() => setPending(null)}>
          <p className="leading-relaxed">{t('match.hitBody', { count: pending.group.memberCount, topic: tx(pending.group.topicTitle) })}</p>
          <div className="mt-4 grid gap-2">
            <Button onClick={() => openGroup(pending.group)}>
              {pending.group.joined ? t('match.open') : t('match.join')}
            </Button>
            <Button variant="ghost" onClick={() => setPending(null)}>{t('later')}</Button>
          </div>
        </Modal>
      ) : null}

      {pending?.type === 'miss' ? (
        <Modal title={t('match.missTitle')} onClose={() => setPending(null)}>
          <p className="leading-relaxed">{t('match.missBody')}</p>
          <div className="mt-4 grid gap-2">
            <Button onClick={() => {
              const id = createGroupFromNote(pending.note);
              setPending(null);
              setView({ name: 'group', id });
              notify(t('match.created'));
            }}
            >
              {t('match.create')}
            </Button>
            {pending.suggestions.map((group) => (
              <Button key={group.id} variant="ghost" onClick={() => openGroup(group)}>
                {t('match.suggest', { title: tx(group.topicTitle), count: group.memberCount })}
              </Button>
            ))}
            <Button variant="quiet" onClick={() => setPending(null)}>{t('later')}</Button>
          </div>
        </Modal>
      ) : null}

      {toast ? (
        <div role="status" className="fixed bottom-24 left-1/2 z-[60] w-[min(24rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl bg-hust-ink px-4 py-3 text-sm text-white shadow-pop md:bottom-6">
          {toast}
        </div>
      ) : null}
    </Layout>
  );
}
