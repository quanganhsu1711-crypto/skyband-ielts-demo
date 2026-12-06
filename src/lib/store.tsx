'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast as sonner } from 'sonner';
import { createSeed, DEMO_PASSWORD } from './seed';
import { can } from './permissions';
import { autoResult, countWords, isAuto, LETTERS, shortDate, targetIds } from './exercises';
import type { Annotation, Assignment, DB, Exercise, Grade, Lesson, Role, User } from './types';

const KEY = 'skyband-demo-v4';
const SESSION_KEY = 'skyband-demo-session';
const CART_KEY = 'skyband-demo-cart';

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const now = () => new Date().toISOString();

function load<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* trình duyệt chặn bộ nhớ: dùng dữ liệu mặc định */
  }
  return fallback();
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* bỏ qua: bộ nhớ đầy hoặc bị chặn */
  }
}

type ToastKind = 'ok' | 'err' | 'info';

/** Dữ liệu form tạo, sửa bài tập; `share` là đề xuất đưa vào kho chung */
export type ExerciseInput = Omit<Exercise, 'id' | 'ownerId' | 'scope' | 'createdAt'> & { id?: string; share: boolean };

type Result = { ok: true; id?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
const DENIED_MSG = 'Bạn không có quyền thực hiện thao tác này.';
const DENIED = fail(DENIED_MSG);

function useStoreValue() {
  // Server và lần render đầu ở trình duyệt dùng cùng dữ liệu mẫu; localStorage chỉ đọc sau khi mount
  // để tránh lệch HTML khi hydrate. `ready` báo đã nạp xong dữ liệu đã lưu.
  const [db, setDb] = useState<DB>(createSeed);
  const [userId, setUserId] = useState<string | null>(null);
  const [cart, setCart] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    setDb(load(KEY, createSeed));
    setUserId(load<string | null>(SESSION_KEY, () => null));
    setCart(load<string[]>(CART_KEY, () => []));
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) save(KEY, db);
  }, [db, ready]);
  useEffect(() => {
    if (ready) save(SESSION_KEY, userId);
  }, [userId, ready]);
  useEffect(() => {
    if (ready) save(CART_KEY, cart);
  }, [cart, ready]);

  const user = useMemo(() => db.users.find((u) => u.id === userId) ?? null, [db.users, userId]);
  const userRef = useRef(user);
  userRef.current = user;

  const toast = useCallback((text: string, kind: ToastKind = 'ok') => {
    if (kind === 'err') sonner.error(text);
    else if (kind === 'info') sonner.info(text);
    else sonner.success(text);
  }, []);

  /** Cập nhật DB kèm ghi nhật ký và gửi thông báo */
  const mutate = useCallback(
    (fn: (draft: DB) => void, log?: string, notify?: { userId: string; text: string; link: string }[]) => {
      setDb((prev) => {
        const draft: DB = structuredClone(prev);
        fn(draft);
        const actor = userRef.current;
        if (log && actor) draft.logs.unshift({ id: uid('lg'), userId: actor.id, action: log, date: now() });
        notify?.forEach((n) => {
          if (n.userId !== actor?.id) draft.notifications.unshift({ id: uid('n'), read: false, date: now(), ...n });
        });
        return draft;
      });
    },
    [],
  );

  const name = (id: string) => dbRef.current.users.find((u) => u.id === id)?.name ?? 'Người dùng';
  const shortTeacher = (id: string) => {
    const u = dbRef.current.users.find((x) => x.id === id);
    if (!u) return '';
    return u.id === 'u-emily' ? 'Ms. Emily' : u.id === 'u-lan' ? 'Cô Thu Lan' : u.id === 'u-huy' ? 'Thầy Quốc Huy' : u.name;
  };
  const courseOf = (id: string) => dbRef.current.courses.find((c) => c.id === id);
  const adminIds = () => dbRef.current.users.filter((u) => u.role === 'admin').map((u) => u.id);

  const actions = {
    // ---------- Tài khoản ----------
    login(email: string, password: string): Result {
      const u = dbRef.current.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || password !== DEMO_PASSWORD) return fail('Email hoặc mật khẩu không đúng.');
      if (u.locked) return fail('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
      setUserId(u.id);
      return { ok: true, id: u.id };
    },
    quickLogin(id: string) {
      const u = dbRef.current.users.find((x) => x.id === id);
      if (u?.locked) return toast('Tài khoản này đang bị khóa.', 'err');
      setUserId(id);
    },
    logout() {
      setUserId(null);
    },
    register(fullName: string, email: string, password: string): Result {
      if (fullName.trim().length < 2) return fail('Vui lòng nhập họ tên.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Email không hợp lệ.');
      if (password.length < 6) return fail('Mật khẩu tối thiểu 6 ký tự.');
      if (dbRef.current.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return fail('Email này đã được đăng ký.');
      const id = uid('u');
      const u: User = { id, name: fullName.trim(), email: email.trim(), role: 'student', avatar: Math.floor(Math.random() * 7) + 1, createdAt: now() };
      mutate((db) => db.users.push(u), undefined, adminIds().map((a) => ({ userId: a, text: `Học viên mới đăng ký: ${u.name}`, link: '/admin?tab=users' })));
      setUserId(id);
      return { ok: true, id };
    },

    // ---------- Giỏ hàng & thanh toán ----------
    addToCart(courseId: string) {
      setCart((c) => (c.includes(courseId) ? c : [...c, courseId]));
    },
    removeFromCart(courseId: string) {
      setCart((c) => c.filter((x) => x !== courseId));
    },
    checkout(method: 'qr' | 'card'): Result {
      const u = userRef.current;
      if (!u) return fail('Vui lòng đăng nhập để thanh toán.');
      if (u.role !== 'student') return fail('Chỉ tài khoản học viên mới mua được khóa học.');
      const items = cart.filter((id) => {
        const c = courseOf(id);
        return c && can.buyCourse(dbRef.current, u, c);
      });
      if (!items.length) return fail('Giỏ hàng trống hoặc bạn đã sở hữu các khóa học này.');
      const total = items.reduce((s, id) => s + (courseOf(id)?.price ?? 0), 0);
      const orderId = `DH${1048 + dbRef.current.orders.length}`;
      mutate(
        (db) => {
          db.orders.unshift({ id: orderId, userId: u.id, items, total, method, status: 'paid', date: now() });
          items.forEach((cid) => {
            db.enrollments.push({ userId: u.id, courseId: cid, date: now(), completed: [] });
            const c = db.courses.find((x) => x.id === cid);
            if (c) c.students += 1;
          });
          db.notifications.unshift({ id: uid('n'), userId: u.id, text: `Thanh toán thành công đơn ${orderId}. Khóa học đã được kích hoạt!`, link: '/hoc-vien', read: false, date: now() });
        },
        `Thanh toán đơn ${orderId}`,
        [
          ...adminIds().map((a) => ({ userId: a, text: `Đơn hàng mới ${orderId} từ ${u.name}`, link: '/admin?tab=orders' })),
          ...items.map((cid) => ({ userId: courseOf(cid)!.teacherId, text: `${u.name} vừa đăng ký khóa ${courseOf(cid)!.title}`, link: '/giao-vien-panel?tab=students' })),
        ],
      );
      setCart([]);
      return { ok: true, id: orderId };
    },

    // ---------- Học tập ----------
    toggleLesson(courseId: string, lessonId: string) {
      const u = userRef.current;
      if (!u) return;
      mutate((db) => {
        const e = db.enrollments.find((x) => x.userId === u.id && x.courseId === courseId);
        if (!e) return;
        e.completed = e.completed.includes(lessonId) ? e.completed.filter((x) => x !== lessonId) : [...e.completed, lessonId];
      });
    },
    setLastLesson(courseId: string, lessonId: string) {
      const u = userRef.current;
      if (!u) return;
      const e = dbRef.current.enrollments.find((x) => x.userId === u.id && x.courseId === courseId);
      if (!e || e.lastLesson === lessonId) return;
      mutate((db) => {
        const en = db.enrollments.find((x) => x.userId === u.id && x.courseId === courseId);
        if (en) en.lastLesson = lessonId;
      });
    },

    // ---------- Hỏi đáp ----------
    ask(courseId: string, lessonId: string, text: string): Result {
      const u = userRef.current;
      const c = courseOf(courseId);
      if (!c || !can.askQuestion(dbRef.current, u, c)) return DENIED;
      if (text.trim().length < 5) return fail('Câu hỏi quá ngắn.');
      mutate(
        (db) => db.questions.unshift({ id: uid('q'), courseId, lessonId, userId: u!.id, text: text.trim(), date: now(), answers: [], resolved: false, pinned: false, reported: false, hidden: false }),
        undefined,
        [{ userId: c.teacherId, text: `${u!.name} đặt câu hỏi mới trong khóa ${c.title}`, link: '/giao-vien-panel?tab=qa' }],
      );
      return { ok: true };
    },
    answer(questionId: string, text: string): Result {
      const u = userRef.current;
      const q = dbRef.current.questions.find((x) => x.id === questionId);
      const c = q && courseOf(q.courseId);
      if (!q || !c) return fail('Không tìm thấy câu hỏi.');
      const isOwner = u?.id === q.userId;
      if (!can.answerQuestion(dbRef.current, u, c) && !isOwner) return DENIED;
      if (text.trim().length < 2) return fail('Nội dung trả lời quá ngắn.');
      const teacherAnswer = can.answerQuestion(dbRef.current, u, c);
      mutate(
        (db) => {
          const qq = db.questions.find((x) => x.id === questionId)!;
          qq.answers.push({ id: uid('a'), userId: u!.id, text: text.trim(), date: now() });
          if (teacherAnswer) qq.resolved = true;
        },
        teacherAnswer ? `Trả lời câu hỏi của ${name(q.userId)}` : undefined,
        teacherAnswer
          ? [{ userId: q.userId, text: `${shortTeacher(u!.id) || u!.name} đã trả lời câu hỏi của bạn`, link: `/hoc/${c.slug}?bai=${q.lessonId}` }]
          : [{ userId: c.teacherId, text: `${u!.name} hỏi thêm trong khóa ${c.title}`, link: '/giao-vien-panel?tab=qa' }],
      );
      return { ok: true };
    },
    toggleResolved(questionId: string) {
      const q = dbRef.current.questions.find((x) => x.id === questionId);
      const c = q && courseOf(q.courseId);
      if (!q || !c || !can.answerQuestion(dbRef.current, userRef.current, c)) return toast(DENIED_MSG, 'err');
      mutate((db) => {
        const qq = db.questions.find((x) => x.id === questionId)!;
        qq.resolved = !qq.resolved;
      });
    },
    togglePin(questionId: string) {
      const q = dbRef.current.questions.find((x) => x.id === questionId);
      const c = q && courseOf(q.courseId);
      if (!q || !c || !can.answerQuestion(dbRef.current, userRef.current, c)) return toast(DENIED_MSG, 'err');
      mutate((db) => {
        const qq = db.questions.find((x) => x.id === questionId)!;
        qq.pinned = !qq.pinned;
      });
    },
    report(questionId: string) {
      const u = userRef.current;
      const q = dbRef.current.questions.find((x) => x.id === questionId);
      if (!q || !can.reportQuestion(dbRef.current, u, q)) return toast(DENIED_MSG, 'err');
      mutate(
        (db) => {
          db.questions.find((x) => x.id === questionId)!.reported = true;
        },
        undefined,
        adminIds().map((a) => ({ userId: a, text: 'Có bình luận mới bị báo cáo vi phạm', link: '/admin?tab=moderation' })),
      );
      toast('Đã gửi báo cáo tới quản trị viên.');
    },
    moderate(questionId: string, hide: boolean) {
      if (!can.moderate(dbRef.current, userRef.current)) return toast(DENIED_MSG, 'err');
      const q = dbRef.current.questions.find((x) => x.id === questionId);
      mutate(
        (db) => {
          const qq = db.questions.find((x) => x.id === questionId)!;
          qq.hidden = hide;
          qq.reported = false;
        },
        hide ? `Ẩn bình luận của ${name(q?.userId ?? '')}` : `Giữ lại bình luận của ${name(q?.userId ?? '')}`,
        hide && q ? [{ userId: q.userId, text: 'Một bình luận của bạn đã bị ẩn do vi phạm quy định cộng đồng', link: '/thong-bao' }] : [],
      );
    },

    // ---------- Kho bài tập ----------
    saveExercise(input: ExerciseInput): Result {
      const u = userRef.current;
      const db0 = dbRef.current;
      if (!can.bankArea(db0, u)) return DENIED;
      const old = input.id ? db0.exercises.find((x) => x.id === input.id) : undefined;
      if (input.id && (!old || !can.editExercise(db0, u, old))) return DENIED;
      if (input.title.trim().length < 3) return fail('Đặt tên bài tập (tối thiểu 3 ký tự).');
      if (input.topic.trim().length < 2) return fail('Nhập chủ đề để giáo viên khác tìm được bài.');
      if (input.prompt.trim().length < 10) return fail('Đề bài hoặc hướng dẫn làm bài quá ngắn.');
      if (input.kind === 'reading' && (input.passage ?? '').trim().length < 50) return fail('Dán bài đọc (tối thiểu 50 ký tự).');
      if (input.kind === 'listening' && (input.transcript ?? '').trim().length < 30) return fail('Nhập lời thoại để học viên nghe.');
      const items = isAuto(input.kind) ? (input.items ?? []) : [];
      if (isAuto(input.kind)) {
        if (!items.length) return fail('Thêm ít nhất một câu hỏi để máy tự chấm.');
        const bad = items.findIndex(
          (it) => !it.text.trim() || !it.answer.trim() || (it.kind === 'mcq' && ((it.options ?? []).filter((o) => o.trim()).length < 2 || LETTERS.indexOf(it.answer) >= (it.options ?? []).length)),
        );
        if (bad >= 0) return fail(`Câu ${bad + 1} còn thiếu nội dung, phương án hoặc đáp án đúng.`);
      }
      const admin = u!.role === 'admin';
      // Giáo viên đề xuất dùng chung thì chờ quản trị viên duyệt; sửa bài đã duyệt cũng phải duyệt lại
      const scope: Exercise['scope'] = !input.share ? 'private' : admin ? 'shared' : 'pending';
      const askReview = scope === 'pending' && old?.scope !== 'pending';
      const id = old?.id ?? uid('ex');
      const { share: _share, ...fields } = input;
      void _share;
      const ex: Exercise = {
        ...fields,
        id,
        title: input.title.trim(),
        topic: input.topic.trim(),
        prompt: input.prompt.trim(),
        passage: input.kind === 'reading' ? input.passage?.trim() : undefined,
        transcript: input.kind === 'listening' ? input.transcript?.trim() : undefined,
        items: isAuto(input.kind) ? items.map((it) => ({ ...it, text: it.text.trim(), answer: it.answer.trim(), options: it.kind === 'fill' ? undefined : it.options?.map((o) => o.trim()).filter(Boolean) })) : undefined,
        ownerId: old?.ownerId ?? u!.id,
        scope,
        createdAt: old?.createdAt ?? now(),
      };
      mutate(
        (db) => {
          if (old) db.exercises = db.exercises.map((x) => (x.id === id ? ex : x));
          else db.exercises.unshift(ex);
        },
        `${old ? 'Sửa' : 'Tạo'} bài tập "${ex.title}"${askReview ? ', đề xuất vào kho chung' : ''}`,
        askReview ? adminIds().map((a) => ({ userId: a, text: `${shortTeacher(u!.id) || u!.name} đề xuất đưa bài "${ex.title}" vào kho bài tập chung`, link: '/admin?tab=bank' })) : [],
      );
      return { ok: true, id };
    },
    shareExercise(id: string): Result {
      const u = userRef.current;
      const e = dbRef.current.exercises.find((x) => x.id === id);
      if (!e || !can.editExercise(dbRef.current, u, e)) return DENIED;
      if (e.scope !== 'private') return fail('Bài này đã ở trong kho chung hoặc đang chờ duyệt.');
      if (u!.role === 'admin') return actions.reviewExercise(id, true);
      mutate(
        (db) => {
          db.exercises.find((x) => x.id === id)!.scope = 'pending';
        },
        `Đề xuất bài "${e.title}" vào kho bài tập chung`,
        adminIds().map((a) => ({ userId: a, text: `${shortTeacher(u!.id) || u!.name} đề xuất đưa bài "${e.title}" vào kho bài tập chung`, link: '/admin?tab=bank' })),
      );
      return { ok: true };
    },
    reviewExercise(id: string, approve: boolean): Result {
      const u = userRef.current;
      if (!can.approveExercise(dbRef.current, u)) return DENIED;
      const e = dbRef.current.exercises.find((x) => x.id === id);
      if (!e) return fail('Không tìm thấy bài tập.');
      mutate(
        (db) => {
          db.exercises.find((x) => x.id === id)!.scope = approve ? 'shared' : 'private';
        },
        `${approve ? 'Duyệt' : 'Trả lại'} bài "${e.title}" ${approve ? 'vào' : 'khỏi'} kho bài tập chung`,
        [{ userId: e.ownerId, text: approve ? `Bài "${e.title}" đã được duyệt vào kho bài tập chung` : `Bài "${e.title}" chưa được duyệt vào kho chung, vẫn là bài riêng của bạn`, link: '/giao-vien-panel?tab=bank' }],
      );
      return { ok: true };
    },
    deleteExercise(id: string): Result {
      const e = dbRef.current.exercises.find((x) => x.id === id);
      if (!e || !can.editExercise(dbRef.current, userRef.current, e)) return DENIED;
      if (dbRef.current.assignments.some((a) => a.exerciseId === id)) return fail('Bài đang được giao cho lớp. Thu hồi các lần giao trước khi xóa.');
      mutate((db) => {
        db.exercises = db.exercises.filter((x) => x.id !== id);
      }, `Xóa bài tập "${e.title}"`);
      return { ok: true };
    },

    // ---------- Giao bài ----------
    assign(input: Omit<Assignment, 'id' | 'assignedBy' | 'createdAt'>): Result {
      const u = userRef.current;
      const db0 = dbRef.current;
      const c = courseOf(input.courseId);
      const e = db0.exercises.find((x) => x.id === input.exerciseId);
      if (!c || !e || !can.assign(db0, u, c) || !can.viewExercise(db0, u, e)) return DENIED;
      if (input.studentIds && !input.studentIds.length) return fail('Chọn ít nhất một học viên, hoặc giao cho cả lớp.');
      if (input.due && new Date(input.due).getTime() < Date.now()) return fail('Hạn nộp phải sau thời điểm hiện tại.');
      if (input.timeLimit !== undefined && (input.timeLimit < 1 || input.timeLimit > 180)) return fail('Thời gian làm bài từ 1 đến 180 phút.');
      const a: Assignment = { ...input, note: input.note?.trim() || undefined, id: uid('as'), assignedBy: u!.id, createdAt: now() };
      const targets = targetIds(db0, a);
      const due = a.due ? `, hạn ${shortDate(a.due)}` : '';
      mutate(
        (db) => db.assignments.unshift(a),
        `Giao bài "${e.title}" cho ${a.studentIds ? `${a.studentIds.length} học viên` : 'cả lớp'} – ${c.title}`,
        targets.map((t) => ({ userId: t, text: `${shortTeacher(u!.id) || u!.name} giao bài mới: "${e.title}"${due}`, link: `/bai-tap?mo=${a.id}` })),
      );
      return { ok: true, id: a.id };
    },
    unassign(id: string): Result {
      const a = dbRef.current.assignments.find((x) => x.id === id);
      const c = a && courseOf(a.courseId);
      if (!a || !c || !can.assign(dbRef.current, userRef.current, c)) return DENIED;
      if (dbRef.current.submissions.some((s) => s.assignmentId === id)) return fail('Đã có học viên nộp bài này nên không thể thu hồi.');
      const e = dbRef.current.exercises.find((x) => x.id === a.exerciseId);
      mutate((db) => {
        db.assignments = db.assignments.filter((x) => x.id !== id);
      }, `Thu hồi bài "${e?.title}" – ${c.title}`);
      return { ok: true };
    },
    remind(id: string): Result {
      const u = userRef.current;
      const db0 = dbRef.current;
      const a = db0.assignments.find((x) => x.id === id);
      const c = a && courseOf(a.courseId);
      if (!a || !c || !can.assign(db0, u, c)) return DENIED;
      const e = db0.exercises.find((x) => x.id === a.exerciseId);
      const missing = targetIds(db0, a).filter((t) => !db0.submissions.some((s) => s.assignmentId === id && s.userId === t));
      if (!missing.length) return fail('Tất cả học viên đã nộp bài.');
      mutate(
        () => {},
        `Nhắc ${missing.length} học viên nộp bài "${e?.title}"`,
        missing.map((t) => ({ userId: t, text: `Nhắc nhở: bạn chưa nộp bài "${e?.title}"`, link: `/bai-tap?mo=${id}` })),
      );
      return { ok: true, id: String(missing.length) };
    },

    // ---------- Làm bài và chấm bài ----------
    submit(assignmentId: string, payload: { text?: string; audio?: string; answers?: Record<string, string>; seconds?: number }): Result {
      const u = userRef.current;
      const db0 = dbRef.current;
      const a = db0.assignments.find((x) => x.id === assignmentId);
      const e = a && db0.exercises.find((x) => x.id === a.exerciseId);
      const c = a && courseOf(a.courseId);
      if (!a || !e || !c || !can.doAssignment(db0, u, a)) return DENIED;
      const used = db0.submissions.filter((s) => s.assignmentId === a.id && s.userId === u!.id).length;
      if (a.maxAttempts && used >= a.maxAttempts) return fail(`Bạn đã dùng hết ${a.maxAttempts} lượt làm bài này.`);
      if (e.kind === 'writing' && countWords(payload.text ?? '') < 20) return fail('Bài viết quá ngắn (tối thiểu 20 từ cho bản demo).');
      if (e.kind === 'speaking' && !payload.audio) return fail('Vui lòng ghi âm trước khi nộp.');
      const id = uid('sb');
      const late = !!a.due && Date.now() > new Date(a.due).getTime();
      const base = { id, courseId: c.id, assignmentId: a.id, userId: u!.id, type: e.kind, date: now(), seconds: payload.seconds, late };
      if (isAuto(e.kind)) {
        const auto = autoResult(e, payload.answers ?? {});
        mutate(
          (db) => db.submissions.unshift({ ...base, answers: payload.answers ?? {}, auto, status: 'graded' }),
          `Làm bài "${e.title}": ${auto.correct}/${auto.total} câu đúng`,
        );
        return { ok: true, id };
      }
      mutate(
        (db) => db.submissions.unshift({ ...base, text: payload.text, audio: payload.audio, status: 'pending' }),
        `Nộp bài "${e.title}"`,
        [{ userId: c.teacherId, text: `${u!.name} vừa nộp bài "${e.title}"`, link: '/giao-vien-panel?tab=grade' }],
      );
      return { ok: true, id };
    },
    grade(submissionId: string, criteria: Record<string, number>, comment: string, annotations: Annotation[] = []): Result {
      const u = userRef.current;
      const s = dbRef.current.submissions.find((x) => x.id === submissionId);
      if (!s || !can.grade(dbRef.current, u, s) || isAuto(s.type)) return DENIED;
      if (comment.trim().length < 5) return fail('Viết nhận xét chung cho học viên trước khi gửi điểm.');
      const vals = Object.values(criteria);
      const overall = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2;
      const a = dbRef.current.assignments.find((x) => x.id === s.assignmentId);
      const title = dbRef.current.exercises.find((x) => x.id === a?.exerciseId)?.title;
      const grade: Grade = { criteria, overall, comment: comment.trim(), teacherId: u!.id, date: now(), annotations };
      mutate(
        (db) => {
          const ss = db.submissions.find((x) => x.id === submissionId)!;
          ss.status = 'graded';
          ss.grade = grade;
        },
        `Chấm bài của ${name(s.userId)}: ${overall.toFixed(1)}`,
        [{ userId: s.userId, text: `${shortTeacher(u!.id) || u!.name} đã chấm bài "${title}": ${overall.toFixed(1)}`, link: `/bai-tap?mo=${s.assignmentId}` }],
      );
      return { ok: true };
    },

    // ---------- Quản lý nội dung (giáo viên phụ trách / admin) ----------
    saveLesson(courseId: string, moduleId: string, lesson: Omit<Lesson, 'id'> & { id?: string }): Result {
      const c = courseOf(courseId);
      if (!c || !can.editCourseContent(dbRef.current, userRef.current, c)) return DENIED;
      if (lesson.title.trim().length < 3) return fail('Tiêu đề bài giảng quá ngắn.');
      const isNew = !lesson.id;
      mutate(
        (db) => {
          const m = db.courses.find((x) => x.id === courseId)!.modules.find((x) => x.id === moduleId);
          if (!m) return;
          if (isNew) m.lessons.push({ ...lesson, id: uid('l') } as Lesson);
          else m.lessons = m.lessons.map((l) => (l.id === lesson.id ? ({ ...l, ...lesson } as Lesson) : l));
        },
        `${isNew ? 'Thêm' : 'Sửa'} bài giảng "${lesson.title}" – ${c.title}`,
        isNew
          ? dbRef.current.enrollments.filter((e) => e.courseId === courseId).map((e) => ({ userId: e.userId, text: `Bài giảng mới: "${lesson.title}" trong khóa ${c.title}`, link: `/hoc/${c.slug}` }))
          : [],
      );
      return { ok: true };
    },
    deleteLesson(courseId: string, moduleId: string, lessonId: string): Result {
      const c = courseOf(courseId);
      if (!c || !can.editCourseContent(dbRef.current, userRef.current, c)) return DENIED;
      const title = c.modules.find((m) => m.id === moduleId)?.lessons.find((l) => l.id === lessonId)?.title;
      mutate((db) => {
        const m = db.courses.find((x) => x.id === courseId)!.modules.find((x) => x.id === moduleId);
        if (m) m.lessons = m.lessons.filter((l) => l.id !== lessonId);
      }, `Xóa bài giảng "${title}" – ${c.title}`);
      return { ok: true };
    },
    addModule(courseId: string, title: string): Result {
      const c = courseOf(courseId);
      if (!c || !can.editCourseContent(dbRef.current, userRef.current, c)) return DENIED;
      if (title.trim().length < 3) return fail('Tên chương quá ngắn.');
      mutate((db) => {
        db.courses.find((x) => x.id === courseId)!.modules.push({ id: uid('m'), title: title.trim(), lessons: [] });
      }, `Thêm chương "${title}" – ${c.title}`);
      return { ok: true };
    },

    // ---------- Quản trị ----------
    setRole(targetId: string, role: Role): Result {
      if (!can.manageUsers(dbRef.current, userRef.current)) return DENIED;
      if (targetId === userRef.current?.id) return fail('Không thể tự đổi quyền của chính mình.');
      if (role !== 'teacher' && dbRef.current.courses.some((c) => c.teacherId === targetId)) return fail('Người này đang phụ trách khóa học. Hãy chuyển khóa cho giáo viên khác trước.');
      mutate(
        (db) => {
          const u = db.users.find((x) => x.id === targetId)!;
          u.role = role;
          if (role === 'teacher' && !u.title) u.title = 'Giáo viên';
        },
        `Đổi quyền ${name(targetId)} thành ${role === 'teacher' ? 'Giáo viên' : role === 'admin' ? 'Quản trị viên' : 'Học viên'}`,
        [{ userId: targetId, text: `Tài khoản của bạn đã được đổi quyền thành ${role === 'teacher' ? 'Giáo viên' : role === 'admin' ? 'Quản trị viên' : 'Học viên'}`, link: '/thong-bao' }],
      );
      return { ok: true };
    },
    toggleLock(targetId: string): Result {
      if (!can.manageUsers(dbRef.current, userRef.current)) return DENIED;
      if (targetId === userRef.current?.id) return fail('Không thể tự khóa tài khoản của mình.');
      const u = dbRef.current.users.find((x) => x.id === targetId);
      mutate((db) => {
        const t = db.users.find((x) => x.id === targetId)!;
        t.locked = !t.locked;
      }, `${u?.locked ? 'Mở khóa' : 'Khóa'} tài khoản ${u?.name}`);
      return { ok: true };
    },
    updateCourse(courseId: string, patch: { teacherId?: string; status?: 'draft' | 'open' | 'closed'; price?: number }): Result {
      if (!can.manageCourses(dbRef.current, userRef.current)) return DENIED;
      const c = courseOf(courseId);
      if (!c) return fail('Không tìm thấy khóa học.');
      const parts: string[] = [];
      if (patch.teacherId && patch.teacherId !== c.teacherId) parts.push(`giáo viên → ${name(patch.teacherId)}`);
      if (patch.status && patch.status !== c.status) parts.push(`trạng thái → ${patch.status === 'open' ? 'Đang mở' : patch.status === 'draft' ? 'Nháp' : 'Đã đóng'}`);
      if (patch.price !== undefined && patch.price !== c.price) parts.push(`giá → ${patch.price.toLocaleString('vi-VN')}đ`);
      if (!parts.length) return { ok: true };
      mutate(
        (db) => Object.assign(db.courses.find((x) => x.id === courseId)!, patch),
        `Cập nhật "${c.title}": ${parts.join(', ')}`,
        patch.teacherId && patch.teacherId !== c.teacherId ? [{ userId: patch.teacherId, text: `Bạn được phân công phụ trách khóa ${c.title}`, link: '/giao-vien-panel' }] : [],
      );
      return { ok: true };
    },
    refund(orderId: string): Result {
      if (!can.manageOrders(dbRef.current, userRef.current)) return DENIED;
      const o = dbRef.current.orders.find((x) => x.id === orderId);
      if (!o || o.status !== 'paid') return fail('Đơn hàng không hợp lệ.');
      mutate(
        (db) => {
          db.orders.find((x) => x.id === orderId)!.status = 'refunded';
          db.enrollments = db.enrollments.filter((e) => !(e.userId === o.userId && o.items.includes(e.courseId)));
        },
        `Hoàn tiền đơn ${orderId} (${o.total.toLocaleString('vi-VN')}đ)`,
        [{ userId: o.userId, text: `Đơn ${orderId} đã được hoàn tiền. Quyền truy cập khóa học đã được thu hồi.`, link: '/thong-bao' }],
      );
      return { ok: true };
    },

    // ---------- Bài test đầu vào & tư vấn ----------
    addLead(lead: { name: string; phone: string; goal: string; band: number; courseId?: string }): Result {
      if (lead.name.trim().length < 2) return fail('Nhập họ tên để trung tâm biết cách xưng hô.');
      if (!/^[0-9 +.]{9,15}$/.test(lead.phone.trim())) return fail('Số điện thoại chưa đúng. Ví dụ: 0900 000 111');
      const id = uid('ld');
      mutate(
        (db) => db.leads.unshift({ id, ...lead, name: lead.name.trim(), phone: lead.phone.trim(), date: now(), status: 'new' }),
        undefined,
        adminIds().map((a) => ({ userId: a, text: `${lead.name.trim()} vừa làm bài test (band ước tính ${lead.band.toFixed(1)}) và cần tư vấn`, link: '/admin?tab=leads' })),
      );
      return { ok: true, id };
    },
    setLeadStatus(id: string, status: 'new' | 'contacted') {
      if (!can.manageUsers(dbRef.current, userRef.current)) return toast(DENIED_MSG, 'err');
      const l = dbRef.current.leads.find((x) => x.id === id);
      mutate((db) => {
        const x = db.leads.find((y) => y.id === id);
        if (x) x.status = status;
      }, status === 'contacted' ? `Đã gọi tư vấn cho ${l?.name}` : `Đánh dấu chưa liên hệ: ${l?.name}`);
    },

    // ---------- Thông báo ----------
    markRead(id?: string) {
      const u = userRef.current;
      if (!u) return;
      mutate((db) => db.notifications.forEach((n) => n.userId === u.id && (!id || n.id === id) && (n.read = true)));
    },

    resetDemo() {
      setDb(createSeed());
      setCart([]);
      setUserId(null);
      toast('Đã khôi phục dữ liệu demo ban đầu.', 'info');
    },
  };

  return { db, user, cart, ready, toast, actions, shortTeacher };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore phải nằm trong StoreProvider');
  return v;
}

export const vnd = (n: number) => n.toLocaleString('vi-VN') + 'đ';
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtTime = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} ngày trước`;
  return fmtDate(iso);
};
