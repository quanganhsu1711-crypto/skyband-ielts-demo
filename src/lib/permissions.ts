/**
 * Toàn bộ quy tắc phân quyền nằm tại đây (mô phỏng Row Level Security ở tầng dữ liệu).
 * Giao diện chỉ gọi các hàm này; không tự kiểm tra role rải rác trong component.
 * Khi lên bản thật, các quy tắc này được viết lại thành policy trong PostgreSQL/Supabase.
 */
import type { Course, DB, Question, Submission, User } from './types';

export const ROLE_LABEL: Record<string, string> = {
  guest: 'Khách',
  student: 'Học viên',
  teacher: 'Giáo viên',
  admin: 'Quản trị viên',
};

const isAdmin = (u?: User | null) => !!u && u.role === 'admin' && !u.locked;
const isTeacherOf = (u: User | null | undefined, c: Course) => !!u && u.role === 'teacher' && !u.locked && c.teacherId === u.id;
export const isEnrolled = (db: DB, u: User | null | undefined, courseId: string) =>
  !!u && !u.locked && db.enrollments.some((e) => e.userId === u.id && e.courseId === courseId);

export const can = {
  /** Khóa nháp chỉ admin và giáo viên phụ trách thấy */
  viewCourse: (db: DB, u: User | null | undefined, c: Course) => c.status !== 'draft' || isAdmin(u) || isTeacherOf(u, c),
  /** Xem video: admin, giáo viên phụ trách, học viên đã mua. Bài học thử ai cũng xem được. */
  watchLesson: (db: DB, u: User | null | undefined, c: Course, free = false) =>
    free || isAdmin(u) || isTeacherOf(u, c) || isEnrolled(db, u, c.id),
  buyCourse: (db: DB, u: User | null | undefined, c: Course) =>
    c.status === 'open' && (!u || (u.role === 'student' && !isEnrolled(db, u, c.id))),
  askQuestion: (db: DB, u: User | null | undefined, c: Course) => isEnrolled(db, u, c.id),
  answerQuestion: (db: DB, u: User | null | undefined, c: Course) => isAdmin(u) || isTeacherOf(u, c),
  /** Học viên chỉ thấy bài nộp của chính mình; giáo viên thấy bài của khóa mình; admin thấy tất cả */
  viewSubmission: (db: DB, u: User | null | undefined, s: Submission) => {
    const c = db.courses.find((x) => x.id === s.courseId);
    return !!u && (s.userId === u.id || isAdmin(u) || (!!c && isTeacherOf(u, c)));
  },
  submitTask: (db: DB, u: User | null | undefined, c: Course) => isEnrolled(db, u, c.id),
  grade: (db: DB, u: User | null | undefined, s: Submission) => {
    const c = db.courses.find((x) => x.id === s.courseId);
    return isAdmin(u) || (!!c && isTeacherOf(u, c));
  },
  editCourseContent: (db: DB, u: User | null | undefined, c: Course) => isAdmin(u) || isTeacherOf(u, c),
  viewCourseStudents: (db: DB, u: User | null | undefined, c: Course) => isAdmin(u) || isTeacherOf(u, c),
  /** Ai cũng có thể báo cáo; chỉ admin ẩn được */
  reportQuestion: (db: DB, u: User | null | undefined, q: Question) => !!u && q.userId !== u.id,
  moderate: (db: DB, u: User | null | undefined) => isAdmin(u),
  manageUsers: (db: DB, u: User | null | undefined) => isAdmin(u),
  manageOrders: (db: DB, u: User | null | undefined) => isAdmin(u),
  manageCourses: (db: DB, u: User | null | undefined) => isAdmin(u),
  teacherArea: (db: DB, u: User | null | undefined) => !!u && u.role === 'teacher' && !u.locked,
  studentArea: (db: DB, u: User | null | undefined) => !!u && u.role === 'student' && !u.locked,
};

/** Dữ liệu cho bảng ma trận quyền hiển thị trên trang /phan-quyen */
export const MATRIX: { label: string; guest: string; student: string; studentNo: string; teacher: string; admin: string }[] = [
  { label: 'Xem trang khóa học công khai', guest: 'yes', student: 'yes', studentNo: 'yes', teacher: 'yes', admin: 'yes' },
  { label: 'Xem bài học thử miễn phí', guest: 'yes', student: 'yes', studentNo: 'yes', teacher: 'yes', admin: 'yes' },
  { label: 'Xem toàn bộ video bài giảng', guest: 'no', student: 'yes', studentNo: 'no', teacher: 'own', admin: 'yes' },
  { label: 'Đặt câu hỏi, bình luận', guest: 'no', student: 'yes', studentNo: 'no', teacher: 'Trả lời', admin: 'Trả lời' },
  { label: 'Nộp bài Writing / Speaking', guest: 'no', student: 'yes', studentNo: 'no', teacher: 'Chỉ xem', admin: 'Chỉ xem' },
  { label: 'Xem bài nộp của học viên khác', guest: 'no', student: 'no', studentNo: 'no', teacher: 'own', admin: 'yes' },
  { label: 'Chấm bài, phản hồi', guest: 'no', student: 'no', studentNo: 'no', teacher: 'own', admin: 'yes' },
  { label: 'Thêm, sửa bài giảng', guest: 'no', student: 'no', studentNo: 'no', teacher: 'own', admin: 'yes' },
  { label: 'Xem danh sách học viên', guest: 'no', student: 'no', studentNo: 'no', teacher: 'own', admin: 'yes' },
  { label: 'Xem khóa nháp của giáo viên khác', guest: 'no', student: 'no', studentNo: 'no', teacher: 'no', admin: 'yes' },
  { label: 'Ẩn bình luận vi phạm', guest: 'no', student: 'no', studentNo: 'no', teacher: 'no', admin: 'yes' },
  { label: 'Quản lý đơn hàng, hoàn tiền', guest: 'no', student: 'no', studentNo: 'no', teacher: 'no', admin: 'yes' },
  { label: 'Cấp / thu quyền giáo viên, khóa tài khoản', guest: 'no', student: 'no', studentNo: 'no', teacher: 'no', admin: 'yes' },
];
