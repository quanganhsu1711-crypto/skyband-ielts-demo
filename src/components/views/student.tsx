'use client';

import { BookOpen, CalendarClock, ChevronLeft, Circle, CircleCheck, CirclePlay, ClipboardList, FileText, Lock, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { CoursePhoto } from '@/components/site/art';
import { alertInfo, cn, Container, courseProgress, Empty, Forbidden, Gate, LineTabs, listRow, PageHead, Panel, ProgressBar, Stat } from '@/components/site/kit';
import { QAPanel, VideoPlayer } from '@/components/site/learning';
import { can, isEnrolled } from '@/lib/permissions';
import { fmtDate, fmtTime, useStore } from '@/lib/store';
import { dueLabel, exerciseOfSubmission, studentAssignments } from '@/lib/exercises';
import { AssignmentPanel, KindIcon, StudentAssignments } from './exercises';

export function StudentDashboardView() {
  const { db, user } = useStore();
  return (
    <Gate allow={can.studentArea(db, user)} text="Trang này dành cho tài khoản học viên.">
      <Dashboard />
    </Gate>
  );
}

function Dashboard() {
  const { db, user, shortTeacher } = useStore();
  const mine = db.enrollments.filter((e) => e.userId === user!.id);
  const subs = db.submissions.filter((s) => s.userId === user!.id);
  const qs = db.questions.filter((q) => q.userId === user!.id);
  const lastGraded = subs.find((s) => s.grade || s.auto);
  const todo = studentAssignments(db, user).filter(({ a }) => !subs.some((s) => s.assignmentId === a.id));

  // Khóa đang học dở gần nhất làm thẻ "Tiếp tục học"
  const current = mine.find((e) => e.lastLesson) ?? mine[0];
  const cc = current && db.courses.find((c) => c.id === current.courseId);
  const lessons = cc?.modules.flatMap((m) => m.lessons) ?? [];
  const next = lessons.find((l) => l.id === current?.lastLesson) ?? lessons[0];

  return (
    <>
      <PageHead title={`Chào ${user!.name.split(' ').pop()}, học tiếp nhé`} sub="Tiến độ, bài tập và phản hồi của giáo viên nằm hết ở đây." />
      <Container className="pb-16 pt-7">
        {cc && current && next && (
          <section className="mb-6 grid overflow-hidden rounded-xl bg-ink text-white md:grid-cols-[320px_1fr]">
            <CoursePhoto skill={cc.skill} alt={cc.title} className="aspect-[16/9] md:aspect-auto md:h-full" sizes="320px" />
            <div className="flex flex-col gap-3 p-6">
              <span className="text-sm text-[#b9c4dd]">Tiếp tục khóa {cc.title}</span>
              <h2 className="m-0 text-2xl text-white">{next.title}</h2>
              <div className="flex items-center gap-3">
                <ProgressBar value={courseProgress(cc, current.completed)} />
                <span className="text-sm text-[#dfe5f3]">{Math.round(courseProgress(cc, current.completed))}% khóa học</span>
              </div>
              <p className="m-0 text-sm text-[#c3cce2]">
                Giáo viên phụ trách {shortTeacher(cc.teacherId)}. Bài dài {next.duration}.
              </p>
              <div>
                <Button asChild size="lg" variant="light">
                  <Link href={`/hoc/${cc.slug}?bai=${next.id}`}>
                    <CirclePlay /> Tiếp tục học
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon={<BookOpen />} value={mine.length} label="Khóa học đang học" />
          <Stat icon={<CircleCheck />} value={mine.reduce((s, e) => s + e.completed.length, 0)} label="Bài đã hoàn thành" />
          <Stat icon={<ClipboardList />} value={todo.length} label="Bài tập chưa nộp" />
          <Stat icon={<MessageCircle />} value={`${qs.filter((q) => q.resolved).length}/${qs.length}`} label="Câu hỏi đã được trả lời" />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Panel className="min-w-0 p-[22px]">
            <div className="mb-1 flex items-center justify-between">
              <h3 className="m-0 text-lg">Bài tập cần nộp</h3>
              <Link href="/bai-tap" className="text-sm">
                Xem tất cả
              </Link>
            </div>
            {todo.length === 0 && <p className="text-sm text-muted-foreground">Bạn đã nộp hết bài tập.</p>}
            {todo.slice(0, 4).map(({ a, e, c }) => {
              const due = dueLabel(a.due);
              return (
                <Link href={`/bai-tap?mo=${a.id}`} key={a.id} className={listRow}>
                  <KindIcon kind={e.kind} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-medium">{e.title}</b>
                    <small className="text-muted-foreground">
                      {e.kind === 'writing' || e.kind === 'speaking' ? `${e.subtype}, giáo viên chấm` : 'Máy chấm ngay'} · {c.title}
                    </small>
                  </span>
                  {due && (
                    <Badge variant={due.tone}>
                      <CalendarClock /> {due.text}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </Panel>
          <Panel className="min-w-0 p-[22px]">
            <div className="mb-1 flex items-center justify-between">
              <h3 className="m-0 text-lg">Điểm gần nhất</h3>
              <Link href="/bai-tap" className="text-sm">
                Xem chi tiết
              </Link>
            </div>
            {lastGraded?.auto ? (
              <div className="mt-2 flex items-start gap-4">
                <div className="flex size-20 shrink-0 -rotate-[4deg] flex-col items-center justify-center rounded-full border-2 border-pen">
                  <small className="text-[11px] text-muted-foreground">Đúng</small>
                  <b className="font-hand text-[26px] font-normal leading-none text-pen">
                    {lastGraded.auto.correct}/{lastGraded.auto.total}
                  </b>
                </div>
                <div className="min-w-0">
                  <b className="font-medium text-ink">{exerciseOfSubmission(db, lastGraded)?.title}</b>
                  <p className="mb-1 mt-1 text-sm">
                    {lastGraded.auto.band !== undefined ? (
                      <>
                        Band ước tính <b className="font-hand text-xl font-normal text-pen">{lastGraded.auto.band.toFixed(1)}</b>, máy chấm ngay khi nộp.
                      </>
                    ) : (
                      'Máy chấm ngay khi nộp. Xem lại đáp án và giải thích trong trang Bài tập.'
                    )}
                  </p>
                  <small className="text-muted-foreground">{fmtTime(lastGraded.date)}</small>
                </div>
              </div>
            ) : lastGraded?.grade ? (
              <div className="mt-2 flex items-start gap-4">
                <div className="flex size-20 shrink-0 -rotate-[4deg] flex-col items-center justify-center rounded-full border-2 border-pen">
                  <small className="text-[11px] text-muted-foreground">Overall</small>
                  <b className="font-hand text-[28px] font-normal leading-none text-pen">{lastGraded.grade.overall.toFixed(1)}</b>
                </div>
                <div className="min-w-0">
                  <b className="font-medium text-ink">{exerciseOfSubmission(db, lastGraded)?.title}</b>
                  <p className="mb-1 mt-1 font-hand text-lg leading-snug text-pen">
                    {lastGraded.grade.comment.slice(0, 120)}
                    {lastGraded.grade.comment.length > 120 ? '…' : ''}
                  </p>
                  <small className="text-muted-foreground">
                    {shortTeacher(lastGraded.grade.teacherId)}, {fmtTime(lastGraded.grade.date)}
                  </small>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có bài được chấm. Làm bài được giao trong trang Bài tập.</p>
            )}
          </Panel>
        </div>

        <h2 className="mb-3.5 mt-9 text-2xl">Khóa học của tôi</h2>
        {mine.length === 0 ? (
          <Empty
            title="Bạn chưa đăng ký khóa học nào"
            action={
              <Button asChild>
                <Link href="/kiem-tra-dau-vao">Làm test để chọn khóa phù hợp</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-2">
            {mine.map((e) => {
              const c = db.courses.find((x) => x.id === e.courseId)!;
              const p = courseProgress(c, e.completed);
              const nx = c.modules.flatMap((m) => m.lessons).find((l) => l.id === e.lastLesson) ?? c.modules[0]?.lessons[0];
              return (
                <Panel as="article" key={c.id} className="flex min-w-0 flex-col overflow-hidden sm:flex-row">
                  <CoursePhoto skill={c.skill} alt={c.title} className="aspect-video sm:aspect-auto sm:w-[190px] sm:shrink-0" sizes="190px" />
                  <div className="flex flex-1 flex-col gap-2 p-[18px]">
                    <h3 className="m-0 text-lg">{c.title}</h3>
                    <p className="m-0 text-[13.5px] text-muted-foreground">
                      {shortTeacher(c.teacherId)}, đăng ký ngày {fmtDate(e.date)}
                    </p>
                    <div className="flex items-center gap-2.5">
                      <ProgressBar value={p} />
                      <b className="text-[13.5px] text-ink">{Math.round(p)}%</b>
                    </div>
                    {nx && (
                      <p className="m-0 text-[13.5px]">
                        Bài tiếp theo: <b className="font-medium text-ink">{nx.title}</b>
                      </p>
                    )}
                    <Button asChild size="sm" className="mt-1 self-start">
                      <Link href={`/hoc/${c.slug}${nx ? `?bai=${nx.id}` : ''}`}>{p > 0 ? 'Học tiếp' : 'Bắt đầu học'}</Link>
                    </Button>
                  </div>
                </Panel>
              );
            })}
          </div>
        )}
      </Container>
    </>
  );
}

export function LearnView() {
  const { slug } = useParams<{ slug: string }>();
  const lessonId = useSearchParams().get('bai');
  const { db, user, actions, ready } = useStore();
  const router = useRouter();
  const c = db.courses.find((x) => x.slug === slug);
  const [tab, setTab] = useState('qa');
  const [sideOpen, setSideOpen] = useState(true);

  const lessons = c?.modules.flatMap((m) => m.lessons) ?? [];
  const enrolled = c ? isEnrolled(db, user, c.id) : false;
  const enrollment = db.enrollments.find((e) => e.userId === user?.id && e.courseId === c?.id);
  // Không chỉ định bài: mở bài đang học dở
  const lesson = lessons.find((l) => l.id === (lessonId ?? enrollment?.lastLesson)) ?? lessons[0];
  const canWatch = c && lesson ? can.watchLesson(db, user, c, lesson.free) : false;
  const go = (id: string) => router.push(`/hoc/${slug}?bai=${id}`);

  useEffect(() => {
    if (c && lesson && enrolled) actions.setLastLesson(c.id, lesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id, lesson?.id, enrolled]);

  const onEnded = useCallback(() => {
    if (c && lesson && enrolled && !enrollment?.completed.includes(lesson.id)) actions.toggleLesson(c.id, lesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id, lesson?.id, enrolled, enrollment?.completed.length]);

  if (!ready) return <div className="min-h-screen bg-tint" />;
  if (!c || !can.viewCourse(db, user, c)) return <Forbidden text="Khóa học không tồn tại hoặc bạn không có quyền xem." />;
  if (!lesson) return <Empty title="Khóa học chưa có bài giảng" />;
  if (!canWatch) return <Forbidden text={user ? 'Đăng ký khóa học này để xem bài giảng. Bài học thử miễn phí vẫn xem được.' : 'Đăng nhập và đăng ký khóa học để xem bài giảng này.'} />;

  const idx = lessons.findIndex((l) => l.id === lesson.id);
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const done = enrollment?.completed ?? [];
  const progress = courseProgress(c, done);
  const staffView = !enrolled && can.editCourseContent(db, user, c);
  // Học viên thấy bài được giao cho mình; giáo viên phụ trách và quản trị thấy mọi bài của khóa
  const courseAssignments = staffView ? db.assignments.filter((a) => a.courseId === c.id) : studentAssignments(db, user, c.id).map((x) => x.a);

  return (
    <div className="min-h-screen bg-tint">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button asChild variant="ghost" size="icon">
            <Link href={enrolled ? '/hoc-vien' : `/khoa-hoc/${c.slug}`} aria-label="Quay lại">
              <ChevronLeft />
            </Link>
          </Button>
          <b className="truncate font-semibold text-ink">{c.title}</b>
          {staffView && <Badge variant="violet">Quyền {user?.role === 'admin' ? 'quản trị' : 'giáo viên'}</Badge>}
          {!enrolled && !staffView && <Badge variant="green">Học thử</Badge>}
        </div>
        {enrolled && (
          <div className="hidden w-[260px] items-center gap-2.5 md:flex">
            <ProgressBar value={progress} />
            <small className="whitespace-nowrap text-muted-foreground">{Math.round(progress)}% hoàn thành</small>
          </div>
        )}
        <Button variant="outline" size="sm" className="hidden lg:inline-flex" onClick={() => setSideOpen((s) => !s)} aria-expanded={sideOpen}>
          {sideOpen ? 'Ẩn danh sách bài' : 'Hiện danh sách bài'}
        </Button>
      </div>
      <div className={cn('grid', sideOpen ? 'lg:grid-cols-[1fr_340px]' : 'grid-cols-1')}>
        <div className="mx-auto w-full min-w-0 max-w-[1060px] px-3 pb-14 pt-4 md:px-6 md:pt-[22px]">
          <VideoPlayer lesson={lesson} course={c} onEnded={onEnded} />
          <div className="my-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="m-0 text-[22px]">{lesson.title}</h2>
              <p className="m-0 text-[13.5px] text-muted-foreground">
                Bài {idx + 1}/{lessons.length}, dài {lesson.duration}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {enrolled && (
                <Button variant={done.includes(lesson.id) ? 'success' : 'outline'} size="sm" onClick={() => actions.toggleLesson(c.id, lesson.id)}>
                  <CircleCheck /> {done.includes(lesson.id) ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                </Button>
              )}
              <Button variant="outline" size="sm" disabled={!prev} onClick={() => prev && go(prev.id)}>
                Bài trước
              </Button>
              <Button size="sm" disabled={!next} onClick={() => next && go(next.id)}>
                Bài tiếp
              </Button>
            </div>
          </div>
          <Tabs value={tab} onValueChange={setTab} className="gap-0">
            <LineTabs
              tabs={[
                { id: 'qa', label: <><MessageCircle /> Hỏi đáp</> },
                { id: 'tasks', label: <><ClipboardList /> Bài tập ({enrolled || staffView ? courseAssignments.length : db.assignments.filter((a) => a.courseId === c.id && !a.studentIds).length})</> },
                { id: 'notes', label: <><FileText /> Tài liệu</> },
              ]}
            />
            <TabsContent value="qa" className="pt-[22px] text-[15.5px]">
              <QAPanel course={c} lessonId={lesson.id} />
            </TabsContent>
            <TabsContent value="tasks" className="pt-[22px] text-[15.5px]">
              {!enrolled && !staffView ? (
                <div className={alertInfo}>Đăng ký khóa học để làm bài tập giáo viên giao và nhận chấm chữa.</div>
              ) : courseAssignments.length === 0 ? (
                <Empty title="Chưa có bài tập được giao" text={staffView ? 'Giao bài từ Kho bài tập trong khu vực giáo viên.' : 'Khi giáo viên giao bài, bài sẽ hiện ở đây và bạn nhận được thông báo.'} />
              ) : (
                <div className="flex flex-col gap-4">
                  {staffView && <div className={alertInfo}>Bạn đang xem đề bài với quyền giáo viên hoặc quản trị. Theo dõi bài nộp ở mục Giao bài và Chấm bài.</div>}
                  {courseAssignments.map((a) => (
                    <AssignmentPanel key={a.id} a={a} />
                  ))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="notes" className="pt-[22px] text-[15.5px]">
              <Panel className="p-[22px]">
                <h4 className="text-base">Tóm tắt bài học</h4>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {lesson.points.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <CircleCheck className="mt-1 size-4 shrink-0 text-pen" /> {p}
                    </li>
                  ))}
                </ul>
                <p className="mb-0 mt-3 text-[13.5px] text-muted-foreground">Bản chính thức: giáo viên đính kèm slide PDF và tài liệu, chỉ học viên đã mua mới tải được.</p>
              </Panel>
            </TabsContent>
          </Tabs>
        </div>
        {sideOpen && (
          <aside className="border-t border-line bg-white lg:sticky lg:top-[58px] lg:max-h-[calc(100vh-100px)] lg:overflow-y-auto lg:border-l lg:border-t-0" aria-label="Danh sách bài giảng">
            {c.modules.map((m) => (
              <div key={m.id}>
                <div className="border-b border-line bg-tint px-4 pb-2 pt-3.5 text-sm font-semibold text-ink">{m.title}</div>
                {m.lessons.map((l) => {
                  const w = can.watchLesson(db, user, c, l.free);
                  const isDone = done.includes(l.id);
                  const cur = l.id === lesson.id;
                  return (
                    <button
                      key={l.id}
                      aria-current={cur ? 'true' : undefined}
                      className={cn('flex w-full items-center gap-2.5 border-b border-line px-4 py-3 text-left text-sm disabled:opacity-60', cur ? 'bg-hl-paper font-medium shadow-[inset_3px_0_0_#D2263A]' : 'bg-white hover:bg-tint')}
                      disabled={!w}
                      onClick={() => go(l.id)}
                    >
                      {!w ? <Lock className="size-[15px] shrink-0 text-muted-foreground" /> : isDone ? <CircleCheck className="size-4 shrink-0 text-ok" /> : cur ? <CirclePlay className="size-4 shrink-0 text-ink" /> : <Circle className="size-4 shrink-0 text-muted-foreground" />}
                      <span className="min-w-0 flex-1">{l.title}</span>
                      <small className="text-muted-foreground">{l.duration}</small>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>
        )}
      </div>
    </div>
  );
}

export function MySubmissionsView() {
  const { db, user } = useStore();
  return (
    <Gate allow={can.studentArea(db, user)} text="Trang này dành cho tài khoản học viên.">
      <Submissions />
    </Gate>
  );
}

function Submissions() {
  return (
    <>
      <PageHead title="Bài tập và phản hồi" sub="Làm bài giáo viên giao: Reading, Listening, từ vựng được chấm ngay; Writing, Speaking có chú thích bút đỏ của giáo viên." />
      <Container className="pb-16 pt-7">
        <StudentAssignments />
      </Container>
    </>
  );
}
