import { normalize, nowIso, uid } from '../utils/helpers.js';

function bump(history, key, delta) {
  if (!delta) return history;
  return history.map((week, index, all) => {
    if (index !== all.length - 1) return week;
    return { ...week, [key]: Math.max(0, (week[key] || 0) + delta) };
  });
}

function toggleStep(state, action) {
  let delta = 0;
  const notes = state.notes.map((note) => {
    if (note.id !== action.noteId) return note;
    const steps = note.steps.map((step) => {
      if (step.id !== action.stepId) return step;
      delta = step.completed ? -1 : 1;
      return { ...step, completed: !step.completed };
    });
    return {
      ...note,
      updatedAt: nowIso(),
      steps,
      understandPromptSeen: delta < 0 ? false : note.understandPromptSeen,
    };
  });
  return {
    ...state,
    notes,
    progress: { ...state.progress, weeklyHistory: bump(state.progress.weeklyHistory, 'stepsCompleted', delta) },
  };
}

function completeStep(state, action) {
  let delta = 0;
  const notes = state.notes.map((note) => {
    if (note.id !== action.noteId) return note;
    const steps = note.steps.map((step) => {
      if (step.id !== action.stepId || step.completed) return step;
      delta = 1;
      return { ...step, completed: true };
    });
    return { ...note, updatedAt: nowIso(), steps };
  });
  return {
    ...state,
    notes,
    progress: { ...state.progress, weeklyHistory: bump(state.progress.weeklyHistory, 'stepsCompleted', delta) },
  };
}

function markUnderstood(state, noteId) {
  const prev = state.notes.find((note) => note.id === noteId);
  if (!prev) return state;
  const notes = state.notes.map((note) => (
    note.id === noteId
      ? {
        ...note,
        status: 'da_hieu',
        understoodAt: note.understoodAt || nowIso(),
        updatedAt: nowIso(),
        understandPromptSeen: true,
      }
      : note
  ));
  if (prev.status === 'da_hieu') return { ...state, notes };
  const already = state.progress.overcomeLogs.some((log) => log.kind === 'understood' && log.noteId === noteId);
  if (already) return { ...state, notes };
  return {
    ...state,
    notes,
    progress: {
      ...state.progress,
      weeklyHistory: bump(state.progress.weeklyHistory, 'understoodCount', 1),
      overcomeLogs: [
        { id: uid('log'), kind: 'understood', noteId, noteTitle: prev.title, topic: prev.title, at: nowIso() },
        ...state.progress.overcomeLogs,
      ],
    },
  };
}

function addQuestion(state, question) {
  const id = question.id || uid('q');
  const full = {
    formula: '',
    noteId: null,
    session: '',
    topic: '',
    content: '',
    subjectId: '',
    createdAt: nowIso(),
    ...question,
    id,
    answers: [],
    status: 'chua_tra_loi',
    hasNewAnswer: false,
    isMine: true,
    authorAlias: state.settings.myAlias,
  };
  const notes = full.noteId
    ? state.notes.map((note) => (
      note.id === full.noteId ? { ...note, linkedQuestionId: id, updatedAt: nowIso() } : note
    ))
    : state.notes;
  return { ...state, notes, questions: [full, ...state.questions] };
}

function addAnswer(state, action) {
  const content = String(action.content || '').trim();
  if (!content) return state;
  const answer = {
    id: uid('ans'),
    authorAlias: state.settings.myAlias,
    content,
    helpfulCount: 0,
    votedByMe: false,
    createdAt: nowIso(),
  };
  return {
    ...state,
    questions: state.questions.map((question) => {
      if (question.id !== action.questionId) return question;
      const status = question.status === 'chua_tra_loi' ? 'da_tra_loi' : question.status;
      return { ...question, status, answers: [...(question.answers || []), answer] };
    }),
  };
}

function toggleHelpful(state, action) {
  return {
    ...state,
    questions: state.questions.map((question) => {
      if (question.id !== action.questionId) return question;
      return {
        ...question,
        answers: (question.answers || []).map((answer) => {
          if (answer.id !== action.answerId) return answer;
          const voted = !answer.votedByMe;
          return {
            ...answer,
            votedByMe: voted,
            helpfulCount: Math.max(0, (answer.helpfulCount || 0) + (voted ? 1 : -1)),
            lastVotedAt: voted ? nowIso() : answer.lastVotedAt,
          };
        }),
      };
    }),
  };
}

function joinGroup(state, groupId) {
  return {
    ...state,
    groups: state.groups.map((group) => {
      if (group.id !== groupId || group.joined) return group;
      return {
        ...group,
        joined: true,
        myAlias: state.settings.myAlias,
        memberCount: (group.memberCount || 0) + 1,
      };
    }),
  };
}

function sendMessage(state, action) {
  const content = String(action.content || '').trim();
  if (!content) return state;
  const group = state.groups.find((item) => item.id === action.groupId);
  if (!group?.joined) return state;
  const message = {
    id: uid('msg'),
    authorAlias: state.settings.myAlias,
    isMine: true,
    content,
    createdAt: nowIso(),
  };
  return {
    ...state,
    groups: state.groups.map((item) => (
      item.id === action.groupId ? { ...item, messages: [...(item.messages || []), message] } : item
    )),
  };
}

function createGroup(state, action) {
  const note = action.note;
  const words = normalize(note.title).split(/[^a-z0-9]+/).filter((word) => word.length > 2).slice(0, 6);
  const group = {
    id: action.id,
    subjectId: note.subjectId,
    topicKey: note.topicKey,
    topicTitle: note.title,
    keywords: Array.from(new Set([note.topicKey, note.title, ...words].filter(Boolean))),
    memberCount: 1,
    joined: true,
    myAlias: state.settings.myAlias,
    messages: [],
  };
  return { ...state, groups: [group, ...state.groups] };
}

function addOvercome(state, action) {
  return {
    ...state,
    progress: {
      ...state.progress,
      overcomeCount: (state.progress.overcomeCount || 0) + 1,
      weeklyHistory: bump(state.progress.weeklyHistory, 'overcomeCount', 1),
      overcomeLogs: [
        {
          id: uid('log'),
          kind: 'overcome',
          noteId: action.noteId || null,
          noteTitle: action.noteTitle || '',
          topic: action.topic || '',
          at: nowIso(),
        },
        ...state.progress.overcomeLogs,
      ],
    },
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return action.state;
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'REMEMBER_SUBJECT':
      return {
        ...state,
        settings: {
          ...state.settings,
          lastMajorId: action.majorId || '',
          lastSubjectId: action.subjectId || '',
        },
      };
    case 'ADD_NOTE':
      return { ...state, notes: [action.note, ...state.notes] };
    case 'TOGGLE_STEP':
      return toggleStep(state, action);
    case 'COMPLETE_STEP':
      return completeStep(state, action);
    case 'MARK_PROMPT_SEEN':
      return {
        ...state,
        notes: state.notes.map((note) => (
          note.id === action.noteId ? { ...note, understandPromptSeen: true } : note
        )),
      };
    case 'MARK_UNDERSTOOD':
      return markUnderstood(state, action.noteId);
    case 'SET_STATUS':
      if (action.status === 'da_hieu') return markUnderstood(state, action.noteId);
      return {
        ...state,
        notes: state.notes.map((note) => (
          note.id === action.noteId ? { ...note, status: action.status, updatedAt: nowIso() } : note
        )),
      };
    case 'ADD_QUESTION':
      return addQuestion(state, action.question);
    case 'ADD_ANSWER':
      return addAnswer(state, action);
    case 'TOGGLE_HELPFUL':
      return toggleHelpful(state, action);
    case 'RESOLVE_QUESTION':
      return {
        ...state,
        questions: state.questions.map((question) => (
          question.id === action.questionId
            ? { ...question, status: 'da_giai_quyet', hasNewAnswer: false }
            : question
        )),
      };
    case 'SEE_REMINDER': {
      const seen = state.settings.seenReminderIds || [];
      if (seen.includes(action.id)) return state;
      return { ...state, settings: { ...state.settings, seenReminderIds: [...seen, action.id] } };
    }
    case 'CLEAR_NEW_ANSWER':
      return {
        ...state,
        questions: state.questions.map((question) => (
          question.id === action.questionId ? { ...question, hasNewAnswer: false } : question
        )),
      };
    case 'JOIN_GROUP':
      return joinGroup(state, action.groupId);
    case 'SEND_MESSAGE':
      return sendMessage(state, action);
    case 'CREATE_GROUP':
      return createGroup(state, action);
    case 'ADD_OVERCOME':
      return addOvercome(state, action);
    default:
      return state;
  }
}
