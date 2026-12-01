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

export interface Task {
  id: string;
  type: 'writing' | 'speaking';
  title: string;
  prompt: string;
  due?: string; // hạn nộp (ISO)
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
  tasks: Task[];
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

export interface Submission {
  id: string;
  courseId: string;
  taskId: string;
  userId: string;
  type: 'writing' | 'speaking';
  text?: string;
  audio?: string; // data URL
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
  submissions: Submission[];
  notifications: Notification[];
  logs: LogEntry[];
}
