import type { Course, DB, Exercise, Module, User } from './types';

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
  },
];

/** Kho bài tập mẫu. Bài đọc, bài nghe và câu hỏi đều viết riêng cho bản demo. */
const exercises: Exercise[] = [
  {
    id: 'ex-w1', kind: 'writing', subtype: 'Task 2', title: 'Opinion essay: Universities and employment', band: 6.5, level: 'medium', topic: 'Giáo dục',
    prompt: 'Some people believe that universities should focus on providing academic skills, while others think they should prepare students for employment. Discuss both views and give your own opinion. (Viết ít nhất 250 từ)',
    ownerId: 'u-lan', scope: 'shared', createdAt: d(-60),
  },
  {
    id: 'ex-w2', kind: 'writing', subtype: 'Task 1', title: 'Line graph: International students', band: 6, level: 'medium', topic: 'Giáo dục',
    prompt: 'The graph shows the number of international students in three countries from 2010 to 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. (Viết ít nhất 150 từ)',
    ownerId: 'u-lan', scope: 'shared', createdAt: d(-58),
  },
  {
    id: 'ex-w3', kind: 'writing', subtype: 'Task 2', title: 'Problem & Solution: Traffic congestion', band: 6.5, level: 'hard', topic: 'Đô thị',
    prompt: 'In many cities, traffic congestion is becoming a serious problem. What are the main causes of this problem, and what measures could be taken to solve it? (Viết ít nhất 250 từ)',
    ownerId: 'u-lan', scope: 'private', createdAt: d(-12),
  },
  {
    id: 'ex-s1', kind: 'speaking', subtype: 'Part 2', title: 'Describe a place that impressed you', band: 6.5, level: 'medium', topic: 'Du lịch',
    prompt: 'Describe a place you visited that left a strong impression on you. You should say: where it is, when you went there, what you did there, and explain why it impressed you. (Ghi âm 1–2 phút)',
    ownerId: 'u-emily', scope: 'shared', createdAt: d(-50),
  },
  {
    id: 'ex-s2', kind: 'speaking', subtype: 'Part 1', title: 'Hometown', band: 5.5, level: 'easy', topic: 'Quê hương',
    prompt: 'Answer these questions in one recording (2–3 minutes):\n1. Where is your hometown?\n2. What do you like most about it?\n3. Has it changed much in recent years?\n4. Would you like to live there in the future? Why?',
    ownerId: 'u-emily', scope: 'shared', createdAt: d(-44),
  },
  {
    id: 'ex-r1', kind: 'reading', subtype: 'Passage 1', title: 'Farms on the rooftops', band: 6.5, level: 'medium', topic: 'Môi trường',
    prompt: 'Đọc đoạn văn và trả lời 8 câu hỏi. Câu 1–3: True / False / Not Given. Câu 4–6: chọn đáp án đúng. Câu 7–8: điền MỘT từ lấy trong bài.',
    passage: 'In many crowded cities, flat roofs were once regarded as wasted space. Over the past fifteen years, however, a growing number of building owners have turned them into small farms. The first commercial rooftop farm in New York opened in 2009 on top of a former industrial building, and within a decade similar projects had appeared in Singapore, Montreal and Ho Chi Minh City.\n\nSupporters argue that rooftop farms bring several benefits. Because vegetables are grown only a few floors above the shops that sell them, they can be harvested in the morning and sold the same afternoon, which reduces both transport costs and food waste. A layer of soil and plants also acts as insulation: a study in Toronto found that buildings with green roofs needed up to 20 per cent less energy for air conditioning in summer.\n\nCritics, however, point out that the amount of food produced is small. Most rooftop farms grow leafy greens and herbs, which are light and fast-growing, rather than staple crops such as rice or potatoes. Building owners must also check that the roof can carry the extra weight of wet soil, and this inspection can be expensive.\n\nDespite these limits, city governments are increasingly interested. Some now offer tax reductions to owners who install green roofs, seeing them less as a solution to food shortages than as a way to make cities cooler and more pleasant to live in.',
    items: [
      { id: 'r1q1', kind: 'tfng', text: 'The first commercial rooftop farm in New York was built on an old factory building.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'TRUE', explain: '"a former industrial building" = an old factory building.' },
      { id: 'r1q2', kind: 'tfng', text: 'Rooftop farms in Singapore are larger than those in Montreal.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'NOT GIVEN', explain: 'Bài chỉ nhắc tên hai thành phố, không so sánh kích thước.' },
      { id: 'r1q3', kind: 'tfng', text: 'Green roofs increase the energy needed to cool buildings in summer.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'FALSE', explain: 'Bài nói tòa nhà có mái xanh cần ít năng lượng hơn tới 20%.' },
      { id: 'r1q4', kind: 'mcq', text: 'According to supporters, vegetables from rooftop farms', options: ['are cheaper to grow than other vegetables.', 'can reach shops on the same day they are picked.', 'are mainly sold to other cities.', 'need less water than field crops.'], answer: 'B', explain: '"harvested in the morning and sold the same afternoon".' },
      { id: 'r1q5', kind: 'mcq', text: 'Most rooftop farms grow', options: ['rice and potatoes.', 'fruit trees.', 'leafy greens and herbs.', 'flowers for sale.'], answer: 'C' },
      { id: 'r1q6', kind: 'mcq', text: 'City governments mainly support green roofs because they', options: ['solve food shortages.', 'make cities cooler and more pleasant.', 'lower the price of buildings.', 'create new jobs.'], answer: 'B', explain: '"less as a solution to food shortages than as a way to make cities cooler".' },
      { id: 'r1q7', kind: 'fill', text: 'Owners must check that the roof can carry the weight of wet ______.', answer: 'soil' },
      { id: 'r1q8', kind: 'fill', text: 'A study in ______ measured the energy savings of green roofs.', answer: 'Toronto' },
    ],
    ownerId: 'u-huy', scope: 'shared', createdAt: d(-40),
  },
  {
    id: 'ex-l1', kind: 'listening', subtype: 'Section 1', title: 'Booking a trial class', band: 6, level: 'easy', topic: 'Đời sống',
    prompt: 'Nghe cuộc gọi đặt lịch học thử và trả lời 7 câu hỏi. Điền KHÔNG QUÁ HAI TỪ VÀ/HOẶC MỘT SỐ cho mỗi chỗ trống.',
    transcript: 'Receptionist: Good morning, Riverside Language Centre. How can I help you?\nCaller: Hi, I would like to book a trial speaking class, please.\nReceptionist: Of course. Can I take your name?\nCaller: Yes, it is Daniel Harper. That is H, A, R, P, E, R.\nReceptionist: Thank you, Mr Harper. And a contact number?\nCaller: It is 0412 558 930.\nReceptionist: Great. We have trial classes on Tuesday and Thursday evenings. Which would suit you?\nCaller: Thursday is better, because I work late on Tuesdays.\nReceptionist: No problem. The class starts at half past six and lasts ninety minutes. It is on the third floor, in Room 12.\nCaller: Is there anything I need to bring?\nReceptionist: Just a notebook. All the books are provided. The trial class is free, but the full course is 180 dollars a month.\nCaller: And is there parking at the centre?\nReceptionist: I am afraid not, but the number 9 bus stops right outside.\nCaller: Perfect. Thanks very much.',
    items: [
      { id: 'l1q1', kind: 'fill', text: 'Caller’s surname: ______', answer: 'Harper' },
      { id: 'l1q2', kind: 'fill', text: 'Phone number: ______', answer: '0412 558 930/0412558930' },
      { id: 'l1q3', kind: 'mcq', text: 'Which day will the caller attend the trial class?', options: ['Tuesday', 'Wednesday', 'Thursday'], answer: 'C', explain: 'Người gọi làm muộn vào thứ Ba nên chọn thứ Năm.' },
      { id: 'l1q4', kind: 'fill', text: 'The class starts at: ______', answer: '6.30/6:30/half past six/630' },
      { id: 'l1q5', kind: 'fill', text: 'Room number: ______', answer: '12/twelve' },
      { id: 'l1q6', kind: 'fill', text: 'The caller only needs to bring a ______.', answer: 'notebook' },
      { id: 'l1q7', kind: 'mcq', text: 'How should the caller travel to the centre?', options: ['by car', 'by bus', 'on foot'], answer: 'B', explain: 'Trung tâm không có chỗ đỗ xe, xe buýt số 9 dừng ngay trước cửa.' },
    ],
    ownerId: 'u-huy', scope: 'shared', createdAt: d(-35),
  },
  {
    id: 'ex-v1', kind: 'vocab', subtype: 'Từ vựng', title: 'Collocations chủ đề Education', band: 5.5, level: 'easy', topic: 'Giáo dục',
    prompt: 'Chọn hoặc điền từ đúng để hoàn thành câu. Đây là các cụm từ hay dùng trong Writing Task 2 chủ đề giáo dục.',
    items: [
      { id: 'v1q1', kind: 'mcq', text: 'Students who want to ____ a degree must study for at least three years.', options: ['make', 'earn', 'take', 'do'], answer: 'B', explain: 'earn a degree: lấy bằng.' },
      { id: 'v1q2', kind: 'mcq', text: 'Many universities now ____ online courses for working adults.', options: ['offer', 'give out', 'open up', 'hold'], answer: 'A' },
      { id: 'v1q3', kind: 'fill', text: 'He dropped ____ of university to start his own business.', answer: 'out', explain: 'drop out of: bỏ học giữa chừng.' },
      { id: 'v1q4', kind: 'mcq', text: 'Learning a trade through practical work is called ____ training.', options: ['vocational', 'vacation', 'vocal', 'virtual'], answer: 'A' },
      { id: 'v1q5', kind: 'fill', text: 'Tuition ____ have risen sharply in many countries.', answer: 'fees' },
      { id: 'v1q6', kind: 'mcq', text: 'Critical ____ is the ability to analyse information carefully.', options: ['thinking', 'thought', 'thinker', 'think'], answer: 'A' },
    ],
    ownerId: 'u-lan', scope: 'shared', createdAt: d(-30),
  },
  {
    id: 'ex-v2', kind: 'vocab', subtype: 'Ngữ pháp', title: 'Present perfect hay Past simple?', band: 4.5, level: 'easy', topic: 'Ngữ pháp',
    prompt: 'Chia động từ trong ngoặc ở thì hiện tại hoàn thành hoặc quá khứ đơn.',
    items: [
      { id: 'v2q1', kind: 'fill', text: 'I ____ (live) in Da Nang since 2019.', answer: 'have lived/ve lived' },
      { id: 'v2q2', kind: 'fill', text: 'She ____ (visit) London last summer.', answer: 'visited' },
      { id: 'v2q3', kind: 'mcq', text: '____ you ever ____ sushi?', options: ['Did / eat', 'Have / eaten', 'Do / eat'], answer: 'B' },
      { id: 'v2q4', kind: 'fill', text: 'They ____ (not finish) the project yet.', answer: 'have not finished/havent finished' },
    ],
    ownerId: 'u-huy', scope: 'private', createdAt: d(-8),
  },
  {
    id: 'ex-r2', kind: 'reading', subtype: 'Passage 1', title: 'Sleep and memory', band: 6, level: 'medium', topic: 'Khoa học',
    prompt: 'Đọc đoạn văn và chọn TRUE, FALSE hoặc NOT GIVEN cho mỗi câu.',
    passage: 'Scientists have long suspected that sleep helps us remember what we learn. In one experiment, two groups of students learned a list of forty word pairs in the evening. One group then slept for eight hours, while the other stayed awake. The next morning, the students who had slept recalled about 20 per cent more word pairs. Researchers believe that during deep sleep the brain replays new information and moves it into long-term memory. Short daytime naps may also help, although the effect appears to be smaller.',
    items: [
      { id: 'r2q1', kind: 'tfng', text: 'Both groups of students learned the word pairs in the morning.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'FALSE' },
      { id: 'r2q2', kind: 'tfng', text: 'The students who slept remembered more word pairs.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'TRUE' },
      { id: 'r2q3', kind: 'tfng', text: 'The experiment took place at a university in Japan.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'NOT GIVEN' },
      { id: 'r2q4', kind: 'tfng', text: 'Daytime naps improve memory more than a night of sleep.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 'FALSE' },
    ],
    ownerId: 'u-huy', scope: 'pending', createdAt: d(-1, 16),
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
    exercises: structuredClone(exercises),
    // Giữ mã t-w1, t-w2, t-s1 của bài tập cũ để bài nộp và thông báo cũ vẫn trỏ đúng
    assignments: [
      { id: 't-w1', exerciseId: 'ex-w1', courseId: 'c-writing', studentIds: null, due: d(3, 23), maxAttempts: 2, timeLimit: 40, assignedBy: 'u-lan', createdAt: d(-7) },
      { id: 't-w2', exerciseId: 'ex-w2', courseId: 'c-writing', studentIds: null, due: d(6, 23), maxAttempts: 2, assignedBy: 'u-lan', createdAt: d(-6) },
      { id: 'as-v1', exerciseId: 'ex-v1', courseId: 'c-writing', studentIds: null, due: d(5, 23), maxAttempts: 3, timeLimit: 8, note: 'Làm trước buổi học Task 2 để quen các cụm từ nhé.', assignedBy: 'u-lan', createdAt: d(-1, 8) },
      { id: 'as-w3', exerciseId: 'ex-w3', courseId: 'c-writing', studentIds: ['u-khoa'], due: d(8, 23), maxAttempts: 1, note: 'Bài bổ sung riêng cho Khoa: luyện thêm dạng Problem & Solution.', assignedBy: 'u-lan', createdAt: d(-1, 9) },
      { id: 't-s1', exerciseId: 'ex-s1', courseId: 'c-speaking', studentIds: null, due: d(4, 23), maxAttempts: 3, assignedBy: 'u-emily', createdAt: d(-5) },
      { id: 'as-r1', exerciseId: 'ex-r1', courseId: 'c-lr', studentIds: null, due: d(2, 23), maxAttempts: 2, timeLimit: 15, assignedBy: 'u-huy', createdAt: d(-4) },
      { id: 'as-l1', exerciseId: 'ex-l1', courseId: 'c-lr', studentIds: null, due: d(5, 23), maxAttempts: 1, timeLimit: 10, assignedBy: 'u-huy', createdAt: d(-2) },
    ],
    submissions: [
      {
        id: 'sb3', courseId: 'c-lr', assignmentId: 'as-r1', userId: 'u-baongoc', type: 'reading', date: d(-2, 21), status: 'graded', seconds: 742,
        answers: { r1q1: 'TRUE', r1q2: 'FALSE', r1q3: 'FALSE', r1q4: 'B', r1q5: 'C', r1q6: 'A', r1q7: 'soil', r1q8: 'Torronto' },
        auto: { correct: 5, total: 8, band: 6 },
      },
      {
        id: 'sb1', courseId: 'c-writing', assignmentId: 't-w1', userId: 'u-minhanh', type: 'writing', date: d(-5),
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
        id: 'sb2', courseId: 'c-writing', assignmentId: 't-w2', userId: 'u-khoa', type: 'writing', date: d(-1),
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
      { id: 'n7', userId: 'u-minhanh', text: 'Cô Thu Lan giao bài mới: "Collocations chủ đề Education"', link: '/bai-tap?mo=as-v1', read: false, date: d(-1, 8) },
      { id: 'n8', userId: 'u-admin', text: 'Thầy Quốc Huy đề xuất đưa bài "Sleep and memory" vào kho bài tập chung', link: '/admin?tab=bank', read: false, date: d(-1, 16) },
      { id: 'n9', userId: 'u-baongoc', text: 'Thầy Quốc Huy giao bài mới: "Booking a trial class"', link: '/bai-tap?mo=as-l1', read: false, date: d(-2) },
    ],
    logs: [
      { id: 'lg1', userId: 'u-admin', action: 'Cấp quyền giáo viên cho Emily Carter', date: d(-100) },
      { id: 'lg2', userId: 'u-lan', action: 'Chấm bài sb1 của Lê Minh Anh: 6.5', date: d(-4) },
      { id: 'lg3', userId: 'u-admin', action: 'Chuyển khóa "IELTS Intensive 7.5" sang trạng thái Nháp', date: d(-2) },
      { id: 'lg4', userId: 'u-huy', action: 'Giao bài "Booking a trial class" cho cả lớp – IELTS Listening & Reading 7.0+', date: d(-2) },
      { id: 'lg5', userId: 'u-lan', action: 'Giao bài "Problem & Solution: Traffic congestion" cho 1 học viên – IELTS Writing 6.5+', date: d(-1, 9) },
      { id: 'lg6', userId: 'u-huy', action: 'Đề xuất bài "Sleep and memory" vào kho bài tập chung', date: d(-1, 16) },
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
  // Nhật ký và thông báo hiển thị mới nhất trước
  db.logs.sort((a, b) => b.date.localeCompare(a.date));
  db.notifications.sort((a, b) => b.date.localeCompare(a.date));
  return db;
}
