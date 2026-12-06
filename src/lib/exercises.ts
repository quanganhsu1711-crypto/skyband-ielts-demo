/**
 * Kho bài tập và bài được giao: nhãn hiển thị, tự chấm, quy đổi band, nhập câu hỏi từ Excel.
 * Không phụ thuộc giao diện để bản chính thức chuyển sang server (Supabase Edge Function) dễ dàng.
 */
import type { Assignment, AutoResult, DB, Exercise, ExerciseKind, QuizItem, Submission, User } from './types';

export const KIND_LABEL: Record<ExerciseKind, string> = {
  writing: 'Writing',
  speaking: 'Speaking',
  reading: 'Reading',
  listening: 'Listening',
  vocab: 'Từ vựng, ngữ pháp',
};

export const SUBTYPES: Record<ExerciseKind, string[]> = {
  writing: ['Task 1', 'Task 2'],
  speaking: ['Part 1', 'Part 2', 'Part 3'],
  reading: ['Passage 1', 'Passage 2', 'Passage 3'],
  listening: ['Section 1', 'Section 2', 'Section 3', 'Section 4'],
  vocab: ['Từ vựng', 'Ngữ pháp'],
};

export const LEVEL_LABEL: Record<Exercise['level'], string> = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };
export const ITEM_LABEL: Record<QuizItem['kind'], string> = { mcq: 'Trắc nghiệm', tfng: 'True / False / Not Given', fill: 'Điền từ' };
export const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];
export const YNNG = ['YES', 'NO', 'NOT GIVEN'];
export const LETTERS = 'ABCDEF';
export const BANDS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8];

/** Reading, Listening, từ vựng: máy chấm ngay khi nộp. Writing, Speaking: giáo viên chấm. */
export const isAuto = (k: ExerciseKind) => k === 'reading' || k === 'listening' || k === 'vocab';
export const minWords = (e: Pick<Exercise, 'kind' | 'subtype'>) => (e.kind !== 'writing' ? 0 : e.subtype === 'Task 1' ? 150 : 250);
export const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export const tfngOptions = (it: QuizItem) => it.options?.length ? it.options : TFNG;

// ---------- Tự chấm ----------
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?;:"'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function isCorrect(item: QuizItem, given?: string) {
  if (!given?.trim()) return false;
  if (item.kind === 'fill') return item.answer.split('/').some((a) => norm(a) === norm(given));
  return given.trim().toUpperCase() === item.answer.trim().toUpperCase();
}

/** Đáp án đúng ở dạng dễ đọc, ví dụ "B. can reach shops…" hoặc "soil" */
export function answerText(item: QuizItem) {
  if (item.kind === 'mcq') {
    const i = LETTERS.indexOf(item.answer.toUpperCase());
    return `${item.answer.toUpperCase()}. ${item.options?.[i] ?? ''}`;
  }
  if (item.kind === 'fill') return item.answer.split('/').map((x) => x.trim()).join(' hoặc ');
  return item.answer;
}

// Bảng quy đổi điểm thô (trên 40 câu) sang band của IELTS Academic
const LISTENING: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 2]];
const READING: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 2]];

export function bandOf(kind: ExerciseKind, correct: number, total: number) {
  if (!total || (kind !== 'reading' && kind !== 'listening')) return undefined;
  const raw = Math.round((correct / total) * 40);
  return (kind === 'listening' ? LISTENING : READING).find(([min]) => raw >= min)![1];
}

export function autoResult(e: Exercise, answers: Record<string, string>): AutoResult {
  const items = e.items ?? [];
  const correct = items.filter((it) => isCorrect(it, answers[it.id])).length;
  return { correct, total: items.length, band: bandOf(e.kind, correct, items.length) };
}

// ---------- Bài được giao ----------
/** Học viên thuộc phạm vi một lần giao bài (đang học khóa và nằm trong danh sách, nếu giao riêng) */
export const targetIds = (db: DB, a: Assignment) =>
  db.enrollments.filter((en) => en.courseId === a.courseId && (!a.studentIds || a.studentIds.includes(en.userId))).map((en) => en.userId);

export const attemptsOf = (db: DB, userId: string | undefined, assignmentId: string) =>
  db.submissions.filter((s) => s.assignmentId === assignmentId && s.userId === userId);

/** Bài tập được giao cho học viên, kèm đề trong kho và khóa học */
export function studentAssignments(db: DB, u: User | null | undefined, courseId?: string) {
  if (!u) return [];
  return db.assignments
    .filter((a) => (!courseId || a.courseId === courseId) && targetIds(db, a).includes(u.id))
    .map((a) => ({ a, e: db.exercises.find((x) => x.id === a.exerciseId)!, c: db.courses.find((x) => x.id === a.courseId)! }))
    .filter((x) => x.e && x.c)
    .sort((x, y) => (x.a.due ?? '9').localeCompare(y.a.due ?? '9'));
}

export function exerciseOfSubmission(db: DB, s: Submission) {
  const a = db.assignments.find((x) => x.id === s.assignmentId);
  return a ? db.exercises.find((x) => x.id === a.exerciseId) : undefined;
}

export const daysLeft = (iso?: string) => (iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000) : null);
export const shortDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export function dueLabel(iso?: string) {
  const d = daysLeft(iso);
  if (d === null) return null;
  if (d < 0) return { text: 'Quá hạn', tone: 'red' as const };
  if (d === 0) return { text: 'Hạn hôm nay', tone: 'red' as const };
  if (d <= 3) return { text: `Còn ${d} ngày`, tone: 'amber' as const };
  return { text: `Hạn ${shortDate(iso!)}`, tone: 'gray' as const };
}

// ---------- Nhập câu hỏi từ Excel ----------
export const IMPORT_SAMPLE = [
  'The word "crucial" is closest in meaning to | casual | very important | rare | sudden | B',
  'Tuition fees have fallen in most countries. | FALSE',
  'Students who finish a course receive a ____. | certificate',
].join('\n');

/**
 * Mỗi dòng một câu, các cột cách nhau bằng Tab (dán thẳng từ Excel) hoặc dấu |
 *   Câu hỏi | A | B | C | D | Đáp án   → trắc nghiệm (2 đến 6 phương án)
 *   Câu hỏi | TRUE / FALSE / NOT GIVEN  → True/False/Not Given (YES/NO cũng được)
 *   Câu hỏi | đáp án                    → điền từ (nhiều đáp án cách nhau bằng /)
 */
export function parseImport(text: string, makeId: () => string) {
  const items: QuizItem[] = [];
  const errors: number[] = [];
  text.split(/\r?\n/).forEach((line, n) => {
    if (!line.trim()) return;
    const cells = (line.includes('\t') ? line.split('\t') : line.split('|')).map((c) => c.trim());
    while (cells.length && !cells[cells.length - 1]) cells.pop();
    if (cells.length < 2 || !cells[0]) return errors.push(n + 1);
    const [q, ...rest] = cells;
    if (cells.length === 2) {
      const a = rest[0].toUpperCase();
      if (TFNG.includes(a)) items.push({ id: makeId(), kind: 'tfng', text: q, options: TFNG, answer: a });
      else if (YNNG.includes(a)) items.push({ id: makeId(), kind: 'tfng', text: q, options: YNNG, answer: a });
      else items.push({ id: makeId(), kind: 'fill', text: q, answer: rest[0] });
      return;
    }
    const options = rest.slice(0, -1);
    const last = rest[rest.length - 1];
    let letter = last.length === 1 ? last.toUpperCase() : '';
    if (!letter) {
      const i = options.findIndex((o) => o.toLowerCase() === last.toLowerCase());
      letter = i >= 0 ? LETTERS[i] : '';
    }
    const idx = LETTERS.indexOf(letter);
    if (options.length < 2 || options.length > 6 || idx < 0 || idx >= options.length) return errors.push(n + 1);
    items.push({ id: makeId(), kind: 'mcq', text: q, options, answer: letter });
  });
  return { items, errors };
}
