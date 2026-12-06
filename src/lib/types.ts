export type Role = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: number; // biến thể ảnh minh họa
  title?: string; // chức danh giáo viên
  band?: string; // điểm IELTS của giáo viên
  bio?: string;
  locked?: boolean;
  createdAt: string;
}

export type Skill = 'foundation' | 'writing' | 'speaking' | 'listening' | 'reading' | 'intensive';

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  points: string[];
  free?: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  short: string;
  description: string;
  skill: Skill;
  level: string;
  target: string;
  price: number;
  oldPrice?: number;
  teacherId: string;
  status: 'draft' | 'open' | 'closed';
  startDate: string;
  schedule: string;
  outcomes: string[];
  modules: Module[];
  rating: number;
  students: number;
}

export interface Enrollment {
  userId: string;
  courseId: string;
  date: string;
  completed: string[]; // id bài giảng đã hoàn thành
  lastLesson?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: string[];
  total: number;
  method: 'qr' | 'card';
  status: 'paid' | 'refunded';
  date: string;
}

export interface Answer {
  id: string;
  userId: string;
  text: string;
  date: string;
}

export interface Question {
  id: string;
  courseId: string;
  lessonId: string;
  userId: string;
  text: string;
  date: string;
  answers: Answer[];
  resolved: boolean;
  pinned: boolean;
  reported: boolean;
  hidden: boolean;
}

/** Chú thích bút đỏ giáo viên gắn vào một đoạn trong bài viết (vị trí ký tự) */
export interface Annotation {
  id: string;
  start: number;
  end: number;
  note: string;
}

export interface Grade {
  criteria: Record<string, number>;
  overall: number;
  comment: string;
  teacherId: string;
  date: string;
  annotations?: Annotation[];
}

/** Dạng bài trong kho: Writing/Speaking do giáo viên chấm, còn lại máy tự chấm */
export type ExerciseKind = 'writing' | 'speaking' | 'reading' | 'listening' | 'vocab';

/** Một câu hỏi tự chấm: trắc nghiệm, True/False/Not Given hoặc điền từ */
export interface QuizItem {
  id: string;
  kind: 'mcq' | 'tfng' | 'fill';
  text: string;
  options?: string[]; // mcq: các phương án; tfng: TRUE/FALSE/NOT GIVEN hoặc YES/NO/NOT GIVEN
  answer: string; // mcq: chữ cái A, B, C…; tfng: nhãn; fill: các cách viết đúng, cách nhau bởi "/"
  explain?: string;
}

export interface Exercise {
  id: string;
  title: string;
  kind: ExerciseKind;
  subtype: string; // Task 1, Part 2, Section 1, Passage 1, Từ vựng…
  band: number; // band mục tiêu
  level: 'easy' | 'medium' | 'hard';
  topic: string;
  prompt: string; // đề bài hoặc hướng dẫn làm bài
  passage?: string; // bài đọc (Reading)
  transcript?: string; // lời thoại (Listening), mỗi dòng "Người nói: lời thoại"
  items?: QuizItem[];
  ownerId: string;
  /** private: chỉ người tạo; pending: chờ quản trị viên duyệt vào kho chung; shared: mọi giáo viên dùng được */
  scope: 'private' | 'pending' | 'shared';
  createdAt: string;
}

/** Một lần giao bài từ kho cho cả khóa hoặc cho một số học viên */
export interface Assignment {
  id: string;
  exerciseId: string;
  courseId: string;
  studentIds: string[] | null; // null: cả lớp
  due?: string;
  maxAttempts: number; // 0: không giới hạn
  timeLimit?: number; // phút
  note?: string;
  assignedBy: string;
  createdAt: string;
}

export interface AutoResult {
  correct: number;
  total: number;
  band?: number; // Reading/Listening quy đổi theo thang 40 câu
}

export interface Submission {
  id: string;
  courseId: string;
  assignmentId: string;
  userId: string;
  type: ExerciseKind;
  text?: string;
  audio?: string; // data URL
  answers?: Record<string, string>;
  auto?: AutoResult;
  seconds?: number; // thời gian làm bài
  late?: boolean;
  date: string;
  status: 'pending' | 'graded';
  grade?: Grade;
}

export interface Notification {
  id: string;
  userId: string;
  text: string;
  link: string;
  read: boolean;
  date: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  action: string;
  date: string;
}

/** Người để lại thông tin sau bài test đầu vào */
export interface Lead {
  id: string;
  name: string;
  phone: string;
  goal: string;
  band: number;
  courseId?: string;
  date: string;
  status: 'new' | 'contacted';
}

export interface DB {
  leads: Lead[];
  users: User[];
  courses: Course[];
  enrollments: Enrollment[];
  orders: Order[];
  questions: Question[];
  exercises: Exercise[];
  assignments: Assignment[];
  submissions: Submission[];
  notifications: Notification[];
  logs: LogEntry[];
}
