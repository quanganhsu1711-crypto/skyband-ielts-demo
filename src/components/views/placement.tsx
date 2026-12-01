'use client';

import { CircleCheck, ClipboardList, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { bandFrom, cn, Container, PageHead, Panel, useVisibleCourses } from '@/components/site/kit';
import { useStore } from '@/lib/store';
import { BandRuler, CourseCard } from './public';

interface Q {
  part: string;
  text: string;
  passage?: string;
  options: string[];
  answer: number;
}

const PASSAGE = 'Online learning allows students to study at their own pace and review lessons as many times as they need. However, it requires strong self-discipline, because there is no teacher in the room to keep learners on track.';

const QUESTIONS: Q[] = [
  { part: 'Ngữ pháp', text: 'She ___ to school by bus every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1 },
  { part: 'Ngữ pháp', text: 'If I ___ more free time, I would learn another language.', options: ['have', 'had', 'will have', 'having'], answer: 1 },
  { part: 'Từ vựng', text: 'The number of international students increased ___ between 2015 and 2020.', options: ['dramatic', 'drama', 'dramatically', 'dramatize'], answer: 2 },
  { part: 'Từ vựng', text: 'Chọn từ gần nghĩa nhất với "essential".', options: ['optional', 'necessary', 'expensive', 'unusual'], answer: 1 },
  { part: 'Ngữ pháp', text: 'By the time we arrived at the cinema, the film ___.', options: ['already started', 'has already started', 'had already started', 'starts'], answer: 2 },
  { part: 'Ngữ pháp', text: 'Many people argue ___ technology has made our lives easier.', options: ['what', 'that', 'which', 'who'], answer: 1 },
  { part: 'Từ vựng', text: 'Chọn cụm từ đúng: ___ a decision', options: ['do', 'make', 'take up', 'get on'], answer: 1 },
  { part: 'Reading', passage: PASSAGE, text: 'According to the passage, what does online learning require?', options: ['A fixed timetable', 'Strong self-discipline', 'Expensive equipment', 'A large classroom'], answer: 1 },
  { part: 'Reading', passage: PASSAGE, text: 'True, False hay Not Given: "Online learning is cheaper than classroom learning."', options: ['True', 'False', 'Not Given'], answer: 2 },
  {
    part: 'Writing',
    text: 'Câu nào phù hợp nhất với văn phong học thuật của IELTS Writing?',
    options: ['Kids today are glued to their phones.', 'Children nowadays spend a considerable amount of time on mobile devices.', 'Kids use phones a lot, you know.', 'Phones are, like, everywhere now.'],
    answer: 1,
  },
];

const toBand = (score: number) => [3, 3, 3.5, 4, 4, 4.5, 5, 5.5, 6, 6.5, 7][score];

export function PlacementView() {
  const { user, actions, toast } = useStore();
  const reduce = useReducedMotion();
  const courses = useVisibleCourses().filter((c) => c.status === 'open');
  const [i, setI] = useState(-1); // -1: màn hình giới thiệu
  const [answers, setAnswers] = useState<number[]>([]);
  const [lead, setLead] = useState({ name: user?.name ?? '', phone: '', goal: 'Du học' });
  const [sent, setSent] = useState(false);

  const finished = answers.length === QUESTIONS.length;
  const score = answers.reduce((s, a, idx) => s + (a === QUESTIONS[idx].answer ? 1 : 0), 0);
  const band = toBand(score);
  const fit = courses.filter((c) => {
    const from = c.level.includes('Mất gốc') ? 0 : bandFrom(c.level);
    return band >= from - 0.25 && band < bandFrom(c.target);
  });
  const recommended = (fit.length ? fit : courses).slice(0, 2);

  // Khóa thao tác trong lúc chuyển câu: câu cũ còn trên màn hình khi đang trượt ra,
  // nếu không khóa thì một lần bấm nhanh có thể ghi đáp án sai câu.
  const busy = useRef(false);
  const choose = (qIdx: number, opt: number) => {
    if (busy.current) return;
    busy.current = true;
    setAnswers((a) => [...a.slice(0, qIdx), opt]);
    setTimeout(() => {
      setI(qIdx + 1);
      busy.current = false;
    }, 260);
  };
  const q = i >= 0 && i < QUESTIONS.length ? QUESTIONS[i] : null;
  const restart = () => {
    setAnswers([]);
    setI(-1);
    setSent(false);
  };
  const submitLead = (e: FormEvent) => {
    e.preventDefault();
    const r = actions.addLead({ ...lead, band, courseId: recommended[0]?.id });
    if (!r.ok) return toast(r.error, 'err');
    setSent(true);
  };
  const slide = reduce ? {} : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.22 } };

  return (
    <>
      <PageHead title="Bài test đầu vào" sub="10 câu, khoảng 5 phút. Biết ngay band ước tính và khóa học phù hợp." />
      <Container className="max-w-[880px] pb-16 pt-8">
        <AnimatePresence mode="wait">
          {i === -1 && (
            <motion.div key="intro" {...slide}>
              <Panel className="grid gap-6 p-7 md:grid-cols-[1fr_220px]">
                <div>
                  <h2 className="text-2xl">Bạn đang ở mức band nào?</h2>
                  <p className="max-w-[56ch] text-graphite">Bài test gồm ngữ pháp, từ vựng, một đoạn Reading ngắn và một câu về văn phong Writing. Kết quả là band ước tính để chọn lộ trình, không thay thế bài thi thật.</p>
                  <ul className="mb-6 flex list-none flex-col gap-2 p-0 text-sm">
                    {['Không cần đăng nhập', 'Có kết quả ngay sau câu cuối', 'Gợi ý khóa học theo band của bạn'].map((x) => (
                      <li key={x} className="flex items-center gap-2">
                        <CircleCheck className="size-4 text-pen" /> {x}
                      </li>
                    ))}
                  </ul>
                  <Button size="lg" onClick={() => setI(0)}>
                    <ClipboardList /> Bắt đầu làm bài
                  </Button>
                </div>
                <div className="hidden flex-col items-center justify-center rounded-xl bg-tint p-5 md:flex">
                  <span className="font-hand text-[64px] leading-none text-pen">?</span>
                  <span className="mt-2 text-center text-sm text-graphite">Band ước tính sẽ hiện ở đây</span>
                </div>
              </Panel>
            </motion.div>
          )}

          {q && !finished && (
            <motion.div key={`q${i}`} {...slide}>
              <Panel className="p-7">
                <div className="mb-5 flex items-center justify-between gap-4 text-sm text-muted-foreground">
                  <span>
                    Câu {i + 1}/{QUESTIONS.length}, phần {q.part}
                  </span>
                  <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#e4e8f0]" role="progressbar" aria-valuenow={i} aria-valuemax={QUESTIONS.length} aria-label="Tiến độ bài test">
                    <motion.span className="block h-full rounded-full bg-ink" initial={false} animate={{ width: `${(i / QUESTIONS.length) * 100}%` }} />
                  </div>
                </div>
                {q.passage && <p className="mb-4 rounded-lg border border-[#f1df8a] bg-hl-paper px-4 py-3 font-serif text-[15px] leading-relaxed text-[#3d3410]">{q.passage}</p>}
                <h2 id={`q-${i}`} className="mb-5 font-serif text-xl font-normal leading-snug text-ink">
                  {q.text}
                </h2>
                <RadioGroup aria-labelledby={`q-${i}`} value={answers[i] !== undefined ? String(answers[i]) : ''} onValueChange={(v) => choose(i, Number(v))} className="grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((o, idx) => {
                    const id = `q${i}-o${idx}`;
                    const on = answers[i] === idx;
                    return (
                      <Label
                        key={o}
                        htmlFor={id}
                        className={cn('flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-[15.5px] font-normal transition-colors', on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink')}
                      >
                        <RadioGroupItem id={id} value={String(idx)} className={cn('shrink-0', on && 'border-white')} />
                        <span className="font-serif">{o}</span>
                      </Label>
                    );
                  })}
                </RadioGroup>
                <div className="mt-6 flex justify-between">
                  <Button variant="outline" size="sm" disabled={i === 0} onClick={() => !busy.current && setI((x) => Math.max(0, x - 1))}>
                    Câu trước
                  </Button>
                  <small className="text-muted-foreground">Chọn một đáp án để sang câu tiếp</small>
                </div>
              </Panel>
            </motion.div>
          )}

          {finished && (
            <motion.div key="result" {...slide} className="flex flex-col gap-6">
              <Panel className="grid items-center gap-6 p-7 md:grid-cols-[150px_1fr]">
                <motion.div
                  initial={reduce ? false : { scale: 0.7, rotate: -12, opacity: 0 }}
                  animate={{ scale: 1, rotate: -4, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.15 }}
                  className="mx-auto flex size-[120px] flex-col items-center justify-center rounded-full border-[2.5px] border-pen"
                >
                  <small className="text-xs text-muted-foreground">Band ước tính</small>
                  <b className="font-hand text-[48px] font-normal leading-none text-pen">{band.toFixed(1)}</b>
                </motion.div>
                <div>
                  <h2 className="text-2xl">
                    Bạn trả lời đúng {score}/{QUESTIONS.length} câu
                  </h2>
                  <p className="max-w-[60ch] text-graphite">
                    {band < 4.5
                      ? 'Bạn nên bắt đầu với nền tảng ngữ pháp, từ vựng và phát âm trước khi luyện đề.'
                      : band < 6
                        ? 'Bạn đã có nền tảng. Bước tiếp theo là chiến thuật làm bài và luyện kỹ năng Writing, Speaking có giáo viên chữa.'
                        : 'Bạn đã khá vững. Tập trung vào Writing và Speaking để kéo band lên 7.0 trở lên.'}
                  </p>
                  <Button variant="outline" size="sm" onClick={restart}>
                    <RotateCcw /> Làm lại bài test
                  </Button>
                </div>
              </Panel>

              <section>
                <h3 className="mb-3 text-xl">Vị trí của bạn trên thước band</h3>
                <BandRuler courses={courses} highlight={band} />
              </section>

              <section>
                <h3 className="mb-3 text-xl">Khóa học gợi ý cho bạn</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  {recommended.map((c) => (
                    <CourseCard key={c.id} c={c} />
                  ))}
                </div>
              </section>

              <Panel className="p-7">
                {sent ? (
                  <div className="flex items-start gap-3" role="status">
                    <CircleCheck className="size-7 shrink-0 text-ok" />
                    <div>
                      <h3 className="m-0 text-xl">Đã gửi yêu cầu tư vấn</h3>
                      <p className="mb-0 mt-1 text-graphite">Trung tâm sẽ gọi cho {lead.name} trong giờ làm việc để tư vấn lộ trình từ band {band.toFixed(1)}. Trong lúc chờ, bạn có thể học thử bài đầu tiên của khóa gợi ý.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submitLead} className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
                    <div className="md:col-span-4">
                      <h3 className="m-0 text-xl">Nhận tư vấn lộ trình miễn phí</h3>
                      <p className="mb-0 mt-1 text-sm text-graphite">Giáo viên xem kết quả test và gọi lại để gợi ý lịch học phù hợp với mục tiêu của bạn.</p>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="lead-name" className="text-sm font-medium text-graphite">
                        Họ và tên
                      </Label>
                      <Input id="lead-name" className="h-10" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} placeholder="Nguyễn Văn A" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="lead-phone" className="text-sm font-medium text-graphite">
                        Số điện thoại
                      </Label>
                      <Input id="lead-phone" className="h-10" inputMode="tel" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} placeholder="0900 000 111" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="lead-goal" className="text-sm font-medium text-graphite">
                        Mục tiêu
                      </Label>
                      <Select value={lead.goal} onValueChange={(v) => setLead({ ...lead, goal: v })}>
                        <SelectTrigger id="lead-goal" className="h-10! w-full bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {['Du học', 'Định cư', 'Chuẩn đầu ra đại học', 'Công việc', 'Khác'].map((g) => (
                            <SelectItem key={g} value={g}>
                              {g}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit">Gửi yêu cầu tư vấn</Button>
                    <p className="m-0 text-[12.5px] text-muted-foreground md:col-span-4">
                      Thông tin chỉ dùng để tư vấn khóa học, xử lý theo <Link href="/chinh-sach">chính sách bảo mật</Link>.
                    </p>
                  </form>
                )}
              </Panel>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </>
  );
}
