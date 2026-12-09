import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { buildSeed } from '../data/data.js';
import { reducer } from '../state/reducer.js';
import { defaultSteps, nowIso, selectReminders, uid } from '../utils/helpers.js';
import { loadState, saveState } from '../utils/storage.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState() || buildSeed());
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      saveState(state);
      setStorageError('');
    } catch {
      setStorageError('full');
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message) => setToast(message), []);

  const api = useMemo(() => {
    const reset = () => dispatch({ type: 'RESET', state: buildSeed() });
    const updateSettings = (patch) => dispatch({ type: 'UPDATE_SETTINGS', patch });
    const rememberSubject = (majorId, subjectId) => dispatch({ type: 'REMEMBER_SUBJECT', majorId, subjectId });
    const addNote = (partial) => {
      const note = {
        images: [],
        formula: '',
        steps: defaultSteps(),
        linkedQuestionId: null,
        status: 'chua_hieu',
        understoodAt: null,
        understandPromptSeen: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
        ...partial,
        id: uid('note'),
      };
      dispatch({ type: 'ADD_NOTE', note });
      return note;
    };
    const toggleStep = (noteId, stepId) => dispatch({ type: 'TOGGLE_STEP', noteId, stepId });
    const completeStep = (noteId, stepId) => dispatch({ type: 'COMPLETE_STEP', noteId, stepId });
    const markPromptSeen = (noteId) => dispatch({ type: 'MARK_PROMPT_SEEN', noteId });
    const markUnderstood = (noteId) => dispatch({ type: 'MARK_UNDERSTOOD', noteId });
    const setStatus = (noteId, status) => dispatch({ type: 'SET_STATUS', noteId, status });
    const addQuestion = (partial) => {
      const id = uid('q');
      dispatch({ type: 'ADD_QUESTION', question: { ...partial, id } });
      return { ...partial, id, authorAlias: state.settings.myAlias, isMine: true, status: 'chua_tra_loi' };
    };
    const addAnswer = (questionId, content) => dispatch({ type: 'ADD_ANSWER', questionId, content });
    const toggleHelpful = (questionId, answerId) => dispatch({ type: 'TOGGLE_HELPFUL', questionId, answerId });
    const resolveQuestion = (questionId) => dispatch({ type: 'RESOLVE_QUESTION', questionId });
    const seeReminder = (id) => dispatch({ type: 'SEE_REMINDER', id });
    const clearNewAnswer = (questionId) => dispatch({ type: 'CLEAR_NEW_ANSWER', questionId });
    const joinGroup = (groupId) => dispatch({ type: 'JOIN_GROUP', groupId });
    const sendMessage = (groupId, content) => dispatch({ type: 'SEND_MESSAGE', groupId, content });
    const createGroupFromNote = (note) => {
      const id = uid('grp');
      dispatch({ type: 'CREATE_GROUP', note, id });
      return id;
    };
    const addOvercome = (info) => dispatch({ type: 'ADD_OVERCOME', ...info });
    return {
      state,
      reminders: selectReminders(state),
      toast,
      storageError,
      notify,
      reset,
      updateSettings,
      rememberSubject,
      addNote,
      toggleStep,
      completeStep,
      markPromptSeen,
      markUnderstood,
      setStatus,
      addQuestion,
      addAnswer,
      toggleHelpful,
      resolveQuestion,
      seeReminder,
      clearNewAnswer,
      joinGroup,
      sendMessage,
      createGroupFromNote,
      addOvercome,
    };
  }, [notify, state, storageError, toast]);

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp nằm ngoài AppProvider');
  return ctx;
}
