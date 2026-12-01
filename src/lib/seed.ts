import type { Course, DB, Module, User } from './types';

const d = (offsetDays: number, hour = 9) => {
  const t = new Date();
  t.setDate(t.getDate() + offsetDays);
  t.setHours(hour, 15, 0, 0);
  return t.toISOString();
};

export const DEMO_PASSWORD = 'demo123';

const users: User[] = [
  { id: 'u-admin', name: 'Quản trị viên', email: 'admin@demo.vn', role: 'admin', avatar: 5, createdAt: d(-120) },
  {
    id: 'u-lan', name: 'Nguyễn Thu Lan', email: 'co.lan@demo.vn', role: 'teacher', avatar: 1,
    title: 'Giáo viên Writing & Speaking', band: '8.5',
    bio: '9 năm luyện thi IELTS, thạc sĩ TESOL. Chuyên sửa bài Writing Task 2 theo 4 tiêu chí chấm.',
    createdAt: d(-110),
  },
  {
    id: 'u-huy', name: 'Trần Quốc Huy', email: 'thay.huy@demo.vn', role: 'teacher', avatar: 2,
    title: 'Giáo viên Listening & Reading', band: '8.0',
    bio: 'Từng là giám khảo kỳ thi tiếng Anh nội bộ đại học, mạnh về chiến thuật làm bài và quản lý thời gian.',
    createdAt: d(-108),
  },
  {
    id: 'u-emily', name: 'Emily Carter', email: 'emily@demo.vn', role: 'teacher', avatar: 3,
    title: 'Giáo viên bản ngữ dạy Speaking', band: 'CELTA',
    bio: 'Giáo viên bản ngữ, 6 năm dạy tại Việt Nam. Tập trung phát âm, ngữ điệu và độ trôi chảy.',
    createdAt: d(-100),
  },
  { id: 'u-minhanh', name: 'Lê Minh Anh', email: 'hocvien@demo.vn', role: 'student', avatar: 4, createdAt: d(-30) },
  { id: 'u-baongoc', name: 'Phạm Bảo Ngọc', email: 'hocvien2@demo.vn', role: 'student', avatar: 6, createdAt: d(-21) },
  { id: 'u-khoa', name: 'Đỗ Đăng Khoa', email: 'khoa@demo.vn', role: 'student', avatar: 7, createdAt: d(-12) },
];

let lessonSeq = 0;
const mod = (prefix: string, title: string, lessons: [string, string, string[], boolean?][]): Module => ({
  id: `${prefix}-m${++lessonSeq}`,
  title,
  lessons: lessons.map(([t, dur, points, free], i) => ({
    id: `${prefix}-l${lessonSeq}-${i + 1}`,
    title: t,
    duration: dur,
    points,
    free,
  })),
});

const courses: Course[] = [
  {
    id: 'c-writing', slug: 'ielts-writing-6-5', title: 'IELTS Writing 6.5+',
    short: 'Chinh phục Task 1 và Task 2 với dàn ý chuẩn, sửa bài 1–1 theo tiêu chí giám khảo.',
    description: 'Khóa học tập trung vào kỹ năng khó nhất của IELTS. Học viên được học cấu trúc bài, cách phát triển ý, từ vựng học thuật và được giáo viên chấm chữa chi tiết từng bài theo 4 tiêu chí: Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy.',
    skill: 'writing', level: 'Từ 5.0', target: '6.5+', price: 2490000, oldPrice: 3200000,
    teacherId: 'u-lan', status: 'open', startDate: d(10), schedule: 'Tối thứ 2 và thứ 4, 19:30',
    outcomes: ['Viết Task 2 hoàn chỉnh trong 40 phút', 'Mô tả biểu đồ Task 1 chính xác, đủ ý', '300+ từ vựng học thuật theo chủ đề', '8 bài được giáo viên chấm chữa chi tiết'],
    rating: 4.9, students: 386,
    modules: [
      mod('w', 'Nền tảng Writing', [
        ['Tổng quan bài thi Writing & 4 tiêu chí chấm', '12:40', ['Cấu trúc 2 task, thời gian, số từ tối thiểu', 'Giám khảo chấm theo 4 tiêu chí, mỗi tiêu chí 25%', 'Lỗi khiến bài bị giới hạn ở band 5.5'], true],
        ['Phân tích đề và lập dàn ý trong 5 phút', '18:05', ['Gạch chân keyword, xác định dạng đề', 'Khung dàn ý 4 đoạn', 'Thực hành với 3 đề thật']],
      ]),
      mod('w', 'Writing Task 1', [
        ['Line graph & Bar chart', '21:30', ['Overview là câu quan trọng nhất', 'Nhóm số liệu theo xu hướng', 'Từ vựng mô tả tăng – giảm']],
        ['Process & Map', '19:10', ['Dùng câu bị động cho quy trình', 'Giới từ chỉ vị trí trên bản đồ', 'Mẫu câu so sánh trước – sau']],
      ]),
      mod('w', 'Writing Task 2', [
        ['Opinion essay', '24:00', ['Nêu quan điểm rõ ngay mở bài', 'Mỗi đoạn thân bài 1 ý chính + ví dụ', 'Tránh lặp từ bằng paraphrase']],
        ['Discussion & Problem–Solution', '22:45', ['Cân bằng 2 quan điểm', 'Liên kết nguyên nhân – giải pháp', 'Câu kết luận không thêm ý mới']],
        ['Nâng band với ngữ pháp phức', '17:20', ['Mệnh đề quan hệ, câu điều kiện', 'Đảo ngữ dùng đúng chỗ', 'Kiểm soát lỗi mạo từ và số ít/nhiều']],
      ]),
    ],
    tasks: [
      { id: 't-w1', type: 'writing', due: d(3, 23), title: 'Task 2 – Opinion essay', prompt: 'Some people believe that universities should focus on providing academic skills, while others think they should prepare students for employment. Discuss both views and give your own opinion. (Viết ít nhất 250 từ)' },
      { id: 't-w2', type: 'writing', due: d(6, 23), title: 'Task 1 – Line graph', prompt: 'The graph shows the number of international students in three countries from 2010 to 2025. Summarise the information by selecting and reporting the main features. (Viết ít nhất 150 từ)' },
    ],
  },
  {
    id: 'c-speaking', slug: 'ielts-speaking-7-0', title: 'IELTS Speaking 7.0',
    short: 'Luyện nói với giáo viên bản ngữ, ghi âm bài nói ngay trên web và nhận phản hồi.',
    description: 'Khóa học giúp bạn tự tin ở cả 3 phần thi Speaking. Bạn ghi âm câu trả lời trực tiếp trên website, giáo viên nghe và chấm theo 4 tiêu chí: Fluency & Coherence, Lexical Resource, Grammatical Range, Pronunciation.',
    skill: 'speaking', level: 'Từ 5.5', target: '7.0', price: 2190000, oldPrice: 2800000,
    teacherId: 'u-emily', status: 'open', startDate: d(6), schedule: 'Tối thứ 3 và thứ 5, 20:00',
    outcomes: ['Trả lời Part 1 tự nhiên, không học thuộc', 'Nói Part 2 đủ 2 phút có cấu trúc', 'Phát âm rõ, ngữ điệu tự nhiên', 'Ghi âm và nhận phản hồi trực tiếp'],
    rating: 4.8, students: 254,
    modules: [
      mod('s', 'Speaking Part 1', [
        ['Mở rộng câu trả lời với công thức A-R-E', '14:20', ['Answer – Reason – Example', 'Tránh trả lời Yes/No cụt', 'Luyện 20 chủ đề phổ biến'], true],
        ['Phát âm: âm cuối và nối âm', '16:00', ['Âm cuối /s/, /t/, /d/', 'Nối phụ âm – nguyên âm', 'Shadowing 5 phút mỗi ngày']],
      ]),
      mod('s', 'Speaking Part 2 & 3', [
        ['Lập dàn ý cue card trong 1 phút', '19:30', ['Ghi từ khóa thay vì câu', 'Kể chuyện theo trình tự thời gian', 'Kết thúc bằng cảm nhận cá nhân']],
        ['Part 3: trả lời câu hỏi trừu tượng', '21:15', ['So sánh quá khứ – hiện tại', 'Đưa ra quan điểm và lập luận', 'Từ nối học thuật khi nói']],
      ]),
    ],
    tasks: [
      { id: 't-s1', type: 'speaking', due: d(4, 23), title: 'Part 2 – Describe a place', prompt: 'Describe a place you visited that left a strong impression on you. You should say: where it is, when you went there, what you did there, and explain why it impressed you. (Ghi âm 1–2 phút)' },
    ],
  },
  {
    id: 'c-lr', slug: 'ielts-listening-reading-7-0', title: 'IELTS Listening & Reading 7.0+',
    short: 'Chiến thuật làm từng dạng câu hỏi, luyện đề có tính giờ và chữa đề chi tiết.',
    description: 'Hai kỹ năng "dễ ăn điểm" nhất nếu nắm chắc chiến thuật. Khóa học hướng dẫn cách xử lý từng dạng câu hỏi, kỹ thuật skimming – scanning, bẫy thường gặp trong Listening và luyện đề sát thi thật.',
    skill: 'listening', level: 'Từ 5.0', target: '7.0+', price: 1990000, oldPrice: 2500000,
    teacherId: 'u-huy', status: 'open', startDate: d(14), schedule: 'Sáng thứ 7 và chủ nhật, 9:00',
    outcomes: ['Xử lý 11 dạng câu hỏi Reading', 'Nhận diện bẫy paraphrase trong Listening', 'Hoàn thành đề trong thời gian quy định', '6 đề luyện có chữa chi tiết'],
    rating: 4.8, students: 412,
    modules: [
      mod('lr', 'Listening', [
        ['Form & Note completion', '15:45', ['Đọc trước câu hỏi, đoán loại từ', 'Bẫy đánh vần tên và số', 'Kiểm tra chính tả khi chép đáp án'], true],
        ['Multiple choice & Map labelling', '18:30', ['Đáp án thường bị paraphrase', 'Theo dõi hướng đi trên bản đồ', 'Loại trừ phương án gây nhiễu']],
      ]),
      mod('lr', 'Reading', [
        ['Skimming & Scanning', '17:10', ['Đọc câu đầu mỗi đoạn', 'Tìm tên riêng, số liệu', 'Không dịch từng chữ']],
        ['True / False / Not Given', '22:00', ['Phân biệt False và Not Given', 'So khớp từ khóa đã paraphrase', 'Luyện 30 câu có giải thích']],
        ['Matching headings', '20:40', ['Đọc heading trước', 'Tìm ý chính, bỏ qua chi tiết', 'Loại dần heading đã dùng']],
      ]),
    ],
    tasks: [],
  },
  {
    id: 'c-foundation', slug: 'ielts-foundation-0-4-5', title: 'IELTS Foundation 0 → 4.5',
    short: 'Lộ trình cho người mất gốc: ngữ pháp, từ vựng, phát âm và làm quen 4 kỹ năng.',
    description: 'Dành cho người mới bắt đầu hoặc mất gốc. Khóa học xây nền ngữ pháp, 1.000 từ vựng thông dụng, phát âm chuẩn IPA và làm quen format 4 kỹ năng IELTS.',
    skill: 'foundation', level: 'Mất gốc', target: '4.5', price: 1490000, oldPrice: 1900000,
    teacherId: 'u-huy', status: 'open', startDate: d(3), schedule: 'Tối thứ 2 đến thứ 6, 18:30',
    outcomes: ['Nắm chắc 12 thì và cấu trúc câu cơ bản', '1.000 từ vựng thông dụng', 'Phát âm chuẩn theo bảng IPA', 'Làm quen format đề IELTS'],
    rating: 4.7, students: 528,
    modules: [
      mod('f', 'Ngữ pháp nền tảng', [
        ['Các thì hiện tại', '16:20', ['Hiện tại đơn và tiếp diễn', 'Dấu hiệu nhận biết', 'Bài tập áp dụng'], true],
        ['Các thì quá khứ', '17:00', ['Quá khứ đơn và hoàn thành', 'Động từ bất quy tắc', 'Kể lại một trải nghiệm']],
      ]),
      mod('f', 'Từ vựng & phát âm', [
        ['Bảng phiên âm IPA', '20:10', ['Nguyên âm đơn, nguyên âm đôi', 'Phụ âm vô thanh – hữu thanh', 'Trọng âm từ']],
        ['Từ vựng chủ đề Education', '13:50', ['30 từ vựng cốt lõi', 'Collocation thường gặp', 'Đặt câu với từ mới']],
      ]),
    ],
    tasks: [],
  },
  {
    id: 'c-intensive', slug: 'ielts-intensive-7-5', title: 'IELTS Intensive 7.5 (sắp mở)',
    short: 'Khóa tổng hợp cường độ cao cho học viên đã đạt 6.5, mục tiêu 7.5+.',
    description: 'Khóa học đang được hoàn thiện nội dung, dự kiến mở lớp trong quý tới.',
    skill: 'intensive', level: 'Từ 6.5', target: '7.5+', price: 4990000,
    teacherId: 'u-lan', status: 'draft', startDate: d(45), schedule: 'Đang cập nhật',
    outcomes: ['Luyện đề full test hằng tuần', 'Chấm chữa Writing & Speaking không giới hạn'],
    rating: 0, students: 0,
    modules: [mod('i', 'Đang soạn', [['Giới thiệu khóa học', '05:00', ['Nội dung đang được giáo viên cập nhật']]])],
    tasks: [],
  },
];

const wFirst = courses[0].modules.flatMap((m) => m.lessons).map((l) => l.id);
const lrFirst = courses[2].modules.flatMap((m) => m.lessons).map((l) => l.id);

export function createSeed(): DB {
  const db: DB = {
    leads: [
      { id: 'ld1', name: 'Nguyễn Hoàng Nam', phone: '0900 000 111', goal: 'Du học, cần IELTS 6.5', band: 5.5, courseId: 'c-writing', date: d(-1, 10), status: 'new' },
      { id: 'ld2', name: 'Trần Thị Mai', phone: '0900 000 222', goal: 'Chuẩn đầu ra đại học, cần 5.5', band: 4, courseId: 'c-foundation', date: d(-2, 15), status: 'contacted' },
    ],
    users: structuredClone(users),
    courses: structuredClone(courses),
    enrollments: [
      { userId: 'u-minhanh', courseId: 'c-writing', date: d(-25), completed: wFirst.slice(0, 3), lastLesson: wFirst[3] },
      { userId: 'u-minhanh', courseId: 'c-speaking', date: d(-10), completed: [] },
      { userId: 'u-baongoc', courseId: 'c-lr', date: d(-18), completed: lrFirst.slice(0, 2), lastLesson: lrFirst[2] },
      { userId: 'u-khoa', courseId: 'c-writing', date: d(-9), completed: wFirst.slice(0, 1), lastLesson: wFirst[1] },
    ],
    orders: [
      { id: 'DH1024', userId: 'u-minhanh', items: ['c-writing'], total: 2490000, method: 'qr', status: 'paid', date: d(-25) },
      { id: 'DH1031', userId: 'u-baongoc', items: ['c-lr'], total: 1990000, method: 'card', status: 'paid', date: d(-18) },
      { id: 'DH1042', userId: 'u-minhanh', items: ['c-speaking'], total: 2190000, method: 'qr', status: 'paid', date: d(-10) },
      { id: 'DH1047', userId: 'u-khoa', items: ['c-writing'], total: 2490000, method: 'qr', status: 'paid', date: d(-9) },
    ],
    questions: [
      {
        id: 'q1', courseId: 'c-writing', lessonId: wFirst[1], userId: 'u-minhanh',
        text: 'Cô ơi, phần mở bài Task 2 em có nên paraphrase lại toàn bộ đề không hay chỉ cần nêu quan điểm ạ?',
        date: d(-6, 21), resolved: true, pinned: true, reported: false, hidden: false,
        answers: [{ id: 'a1', userId: 'u-lan', text: 'Em paraphrase 1 câu ngắn gọn để giới thiệu chủ đề, sau đó nêu quan điểm rõ ràng ở câu thứ 2. Không cần viết quá 2–3 câu cho mở bài nhé.', date: d(-6, 22) }],
      },
      {
        id: 'q2', courseId: 'c-writing', lessonId: wFirst[2], userId: 'u-khoa',
        text: 'Line graph có nhiều đường quá thì em nên nhóm thế nào cho đủ ý mà không quá dài ạ?',
        date: d(-1, 20), resolved: false, pinned: false, reported: false, hidden: false, answers: [],
      },
      {
        id: 'q3', courseId: 'c-lr', lessonId: lrFirst[0], userId: 'u-baongoc',
        text: 'Thầy cho em hỏi nếu nghe sót 1 câu thì nên bỏ qua luôn hay cố đoán ạ?',
        date: d(-2, 19), resolved: false, pinned: false, reported: false, hidden: false, answers: [],
      },
      {
        id: 'q4', courseId: 'c-writing', lessonId: wFirst[0], userId: 'u-khoa',
        text: 'Ai cần tài liệu giải đề giá rẻ inbox mình nhé!!!',
        date: d(-3, 23), resolved: false, pinned: false, reported: true, hidden: false, answers: [],
      },
    ],
    submissions: [
      {
        id: 'sb1', courseId: 'c-writing', taskId: 't-w1', userId: 'u-minhanh', type: 'writing', date: d(-5),
        text: 'In recent years, the role of universities has become a controversial topic. While some people argue that higher education should concentrate on academic knowledge, others believe it should equip students with practical skills for their future careers. In my opinion, universities should balance both purposes...\n\nOn the one hand, academic skills such as critical thinking and research ability are the foundation of any profession...\n\nOn the other hand, the job market is increasingly competitive...',
        status: 'graded',
        grade: {
          criteria: { 'Task Response': 6.5, 'Coherence & Cohesion': 6.5, 'Lexical Resource': 6, 'Grammatical Range & Accuracy': 6 },
          overall: 6.5,
          comment: 'Bài có quan điểm rõ ràng và bố cục tốt. Cần bổ sung ví dụ cụ thể hơn ở đoạn 2, và chú ý lỗi mạo từ (the job market → a competitive job market). Thử dùng thêm câu điều kiện loại 2 để tăng điểm ngữ pháp.',
          teacherId: 'u-lan', date: d(-4),
        },
      },
      {
        id: 'sb2', courseId: 'c-writing', taskId: 't-w2', userId: 'u-khoa', type: 'writing', date: d(-1),
        text: 'The line graph illustrates the number of international students in the UK, Canada and Australia between 2010 and 2025. Overall, all three countries saw an upward trend, with Canada experiencing the most dramatic increase...',
        status: 'pending',
      },
    ],
    notifications: [
      { id: 'n1', userId: 'u-minhanh', text: 'Cô Thu Lan đã chấm bài "Task 2 – Opinion essay": 6.5', link: '/bai-tap', read: false, date: d(-4) },
      { id: 'n2', userId: 'u-minhanh', text: 'Cô Thu Lan đã trả lời câu hỏi của bạn', link: '/hoc/ielts-writing-6-5', read: true, date: d(-6, 22) },
      { id: 'n3', userId: 'u-lan', text: 'Đỗ Đăng Khoa vừa nộp bài "Task 1 – Line graph"', link: '/giao-vien-panel?tab=grade', read: false, date: d(-1) },
      { id: 'n4', userId: 'u-lan', text: 'Câu hỏi mới trong khóa IELTS Writing 6.5+', link: '/giao-vien-panel?tab=qa', read: false, date: d(-1, 20) },
      { id: 'n5', userId: 'u-huy', text: 'Câu hỏi mới trong khóa IELTS Listening & Reading 7.0+', link: '/giao-vien-panel?tab=qa', read: false, date: d(-2, 19) },
      { id: 'n6', userId: 'u-admin', text: 'Có 1 bình luận bị báo cáo vi phạm', link: '/admin?tab=moderation', read: false, date: d(-3, 23) },
    ],
    logs: [
      { id: 'lg1', userId: 'u-admin', action: 'Cấp quyền giáo viên cho Emily Carter', date: d(-100) },
      { id: 'lg2', userId: 'u-lan', action: 'Chấm bài sb1 của Lê Minh Anh: 6.5', date: d(-4) },
      { id: 'lg3', userId: 'u-admin', action: 'Chuyển khóa "IELTS Intensive 7.5" sang trạng thái Nháp', date: d(-2) },
    ],
  };

  // Chú thích bút đỏ mẫu trên bài đã chấm (tính vị trí theo nội dung bài)
  const sb1 = db.submissions.find((x) => x.id === 'sb1');
  if (sb1?.text && sb1.grade) {
    const mark = (phrase: string, note: string, i: number) => {
      const start = sb1.text!.indexOf(phrase);
      return start < 0 ? null : { id: `an${i}`, start, end: start + phrase.length, note };
    };
    sb1.grade.annotations = [
      mark('has become a controversial topic', 'Cụm này hơi chung chung. Thử: has sparked considerable debate', 1),
      mark('universities should balance both purposes', 'Quan điểm nêu rõ ngay mở bài, tốt!', 2),
      mark('the job market is increasingly competitive', 'Cần một ví dụ hoặc số liệu cụ thể để chứng minh', 3),
    ].filter(Boolean) as NonNullable<ReturnType<typeof mark>>[];
  }
  return db;
}
