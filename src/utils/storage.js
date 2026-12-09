import { buildSeed } from '../data/data.js';

export const STATE_KEY = 'hust_aha_phase2_state';

function sanitizeNote(note) {
  return {
    formula: '',
    linkedQuestionId: null,
    status: 'chua_hieu',
    understandPromptSeen: false,
    understoodAt: null,
    images: [],
    steps: [],
    ...note,
    images: Array.isArray(note.images) ? note.images : [],
    steps: Array.isArray(note.steps) ? note.steps : [],
  };
}

function sanitizeQuestion(question) {
  return {
    formula: '',
    noteId: null,
    answers: [],
    hasNewAnswer: false,
    ...question,
    answers: Array.isArray(question.answers) ? question.answers : [],
  };
}

function sanitizeGroup(group) {
  return {
    keywords: [],
    messages: [],
    joined: false,
    memberCount: 0,
    ...group,
    keywords: Array.isArray(group.keywords) ? group.keywords : [],
    messages: Array.isArray(group.messages) ? group.messages : [],
  };
}

export function normalizeState(parsed) {
  const seed = buildSeed();
  if (!parsed || !Array.isArray(parsed.notes) || !Array.isArray(parsed.questions) || !Array.isArray(parsed.groups)) {
    return seed;
  }
  const weekly = parsed.progress?.weeklyHistory;
  return {
    notes: parsed.notes.map(sanitizeNote),
    questions: parsed.questions.map(sanitizeQuestion),
    groups: parsed.groups.map(sanitizeGroup),
    progress: {
      ...seed.progress,
      ...(parsed.progress || {}),
      weeklyHistory: Array.isArray(weekly) && weekly.length === 4 ? weekly : seed.progress.weeklyHistory,
      overcomeLogs: Array.isArray(parsed.progress?.overcomeLogs) ? parsed.progress.overcomeLogs : [],
    },
    settings: {
      ...seed.settings,
      ...(parsed.settings || {}),
      seenReminderIds: Array.isArray(parsed.settings?.seenReminderIds) ? parsed.settings.seenReminderIds : [],
      myAlias: parsed.settings?.myAlias || seed.settings.myAlias,
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    return normalizeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveState(state) {
  const payload = {
    notes: state.notes,
    questions: state.questions,
    groups: state.groups,
    progress: state.progress,
    settings: state.settings,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify(payload));
}
