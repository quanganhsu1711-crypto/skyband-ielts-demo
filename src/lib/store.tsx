'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast as sonner } from 'sonner';
import { createSeed, DEMO_PASSWORD } from './seed';
import { can } from './permissions';
import type { Annotation, DB, Grade, Lesson, Role, User } from './types';

const KEY = 'skyband-demo-v3';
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

    // ---------- Bài tập ----------
    submit(courseId: string, taskId: string, payload: { text?: string; audio?: string }): Result {
      const u = userRef.current;
      const c = courseOf(courseId);
      const task = c?.tasks.find((t) => t.id === taskId);
      if (!c || !task || !can.submitTask(dbRef.current, u, c)) return DENIED;
      if (task.type === 'writing' && (payload.text ?? '').trim().split(/\s+/).filter(Boolean).length < 20) return fail('Bài viết quá ngắn (tối thiểu 20 từ cho bản demo).');
      if (task.type === 'speaking' && !payload.audio) return fail('Vui lòng ghi âm trước khi nộp.');
      mutate(
        (db) => db.submissions.unshift({ id: uid('sb'), courseId, taskId, userId: u!.id, type: task.type, text: payload.text, audio: payload.audio, date: now(), status: 'pending' }),
        `Nộp bài "${task.title}"`,
        [{ userId: c.teacherId, text: `${u!.name} vừa nộp bài "${task.title}"`, link: '/giao-vien-panel?tab=grade' }],
      );
      return { ok: true };
    },
    grade(submissionId: string, criteria: Record<string, number>, comment: string, annotations: Annotation[] = []): Result {
      const u = userRef.current;
      const s = dbRef.current.submissions.find((x) => x.id === submissionId);
      if (!s || !can.grade(dbRef.current, u, s)) return DENIED;
      if (comment.trim().length < 5) return fail('Viết nhận xét chung cho học viên trước khi gửi điểm.');
      const vals = Object.values(criteria);
      const overall = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2;
      const task = courseOf(s.courseId)?.tasks.find((t) => t.id === s.taskId);
      const grade: Grade = { criteria, overall, comment: comment.trim(), teacherId: u!.id, date: now(), annotations };
      mutate(
        (db) => {
          const ss = db.submissions.find((x) => x.id === submissionId)!;
          ss.status = 'graded';
          ss.grade = grade;
        },
        `Chấm bài của ${name(s.userId)}: ${overall.toFixed(1)}`,
        [{ userId: s.userId, text: `${shortTeacher(u!.id) || u!.name} đã chấm bài "${task?.title}": ${overall.toFixed(1)}`, link: '/bai-tap' }],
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
