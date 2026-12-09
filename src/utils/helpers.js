export function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export function formatAgo(iso, locale = 'vi') {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const mins = Math.round((Date.now() - time) / 60000);
  if (locale === 'ja') {
    if (mins < 1) return 'たった今';
    if (mins < 60) return `${mins}分前`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours}時間前`;
    const days = Math.round(hours / 24);
    return `${days}日前`;
  }
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  return `${days} ngày trước`;
}

export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function normalize(input) {
  return String(input || '')
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function slugify(input) {
  const slug = normalize(input).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug || 'chu-de';
}

export function keywordHit(blob, keyword) {
  const key = normalize(keyword);
  if (!key) return false;
  if (key.length <= 3) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(blob);
  }
  return blob.includes(key);
}

const TOPIC_RULES = [
  ['tcp-udp', ['tcp', 'udp', 'bat tay', 'handshake']],
  ['overfitting', ['overfitting', 'qua khop', 'regularization', 'chinh quy']],
  ['js-async', ['bat dong bo', 'event loop', 'async', 'await', 'promise', 'microtask']],
  ['pk-fk', ['khoa chinh', 'khoa ngoai', 'primary key', 'foreign key', 'pk', 'fk']],
];

export function inferTopicKey(title, content = '') {
  const blob = normalize(`${title} ${content}`);
  for (const [key, words] of TOPIC_RULES) {
    if (words.some((word) => keywordHit(blob, word))) return key;
  }
  return slugify(title);
}

export function defaultSteps() {
  return [
    {
      id: uid('st'),
      title: 'Đọc lại phần chưa hiểu và ghi ý chính',
      durationMins: 10,
      completed: false,
      isExplainStep: false,
      quizStepIndex: 0,
    },
    {
      id: uid('st'),
      title: 'Làm một ví dụ nhỏ hoặc một bài tập ngắn',
      durationMins: 15,
      completed: false,
      isExplainStep: false,
      quizStepIndex: 1,
    },
    {
      id: uid('st'),
      title: 'Thử giải thích bằng lời của bạn',
      durationMins: 10,
      completed: false,
      isExplainStep: true,
      quizStepIndex: 2,
    },
  ];
}

export function matchGroups(note, groups) {
  const blob = normalize(`${note.title} ${note.content} ${note.topicKey}`);
  return (groups || []).filter((group) => {
    if (group.topicKey && group.topicKey === note.topicKey) return true;
    return (group.keywords || []).some((keyword) => keywordHit(blob, keyword));
  });
}

export function bestGroup(matches, note) {
  return [...matches].sort((a, b) => {
    const exactA = a.topicKey === note.topicKey ? 1 : 0;
    const exactB = b.topicKey === note.topicKey ? 1 : 0;
    return exactB - exactA || (b.memberCount || 0) - (a.memberCount || 0);
  })[0];
}

export function selectReminders(state) {
  if (!state.settings?.reminderEnabled) return [];
  const days = state.settings.reminderDays || 3;
  const limit = days * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const seen = new Set(state.settings.seenReminderIds || []);
  const items = [];

  for (const note of state.notes || []) {
    if (note.status !== 'chua_hieu' && note.status !== 'dang_tim_hieu') continue;
    const updated = new Date(note.updatedAt).getTime();
    if (Number.isNaN(updated) || now - updated <= limit) continue;
    const id = `note:${note.id}`;
    if (seen.has(id)) continue;
    items.push({
      id,
      kind: 'stale',
      noteId: note.id,
      title: note.title,
      days,
    });
  }

  for (const question of state.questions || []) {
    if (!question.isMine || !question.hasNewAnswer) continue;
    const id = `q:${question.id}`;
    if (seen.has(id)) continue;
    items.push({
      id,
      kind: 'answer',
      questionId: question.id,
      title: question.topic,
    });
  }

  return items;
}

export function sortAnswers(answers) {
  return [...(answers || [])].sort((a, b) => {
    if ((b.helpfulCount || 0) !== (a.helpfulCount || 0)) return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    const voteDelta = new Date(b.lastVotedAt || 0).getTime() - new Date(a.lastVotedAt || 0).getTime();
    if (voteDelta) return voteDelta;
    return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
  });
}

export function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxEdge = 960;
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('image'));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
