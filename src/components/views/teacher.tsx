'use client';

import { BookOpen, ClipboardCheck, ClipboardList, Eye, MessageCircle, Mic, PenLine, Plus, SquarePen, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/site/art';
import { alertInfo, chipCls, cn, Container, courseProgress, Empty, Gate, LineTabs, listRow, PageHead, Panel, ProgressBar, Stat, STATUS_LABEL, TabCount } from '@/components/site/kit';
import { AnnotatedEssay, CRITERIA, GradeView, QAPanel } from '@/components/site/learning';
import { exerciseOfSubmission, isAuto } from '@/lib/exercises';
import { can } from '@/lib/permissions';
import { fmtDate, fmtTime, useStore } from '@/lib/store';
import type { Annotation, Course, Lesson, Submission } from '@/lib/types';
import { AssignmentTracker, ExerciseBank } from './exercises';

type Tab = 'overview' | 'qa' | 'grade' | 'bank' | 'assigned' | 'content' | 'students';

function GradeDialog({ s, onClose }: { s: Submission; onClose: () => void }) {
  const { db, actions, toast } = useStore();
  const student = db.users.find((u) => u.id === s.userId);
  const task = exerciseOfSubmission(db, s);
  const keys = CRITERIA[s.type === 'speaking' ? 'speaking' : 'writing'];
  const [scores, setScores] = useState<Record<string, number>>(() => s.grade?.criteria ?? Object.fromEntries(keys.map((k) => [k, 6])));
  const [comment, setComment] = useState(s.grade?.comment ?? '');
  const [annos, setAnnos] = useState<Annotation[]>(s.grade?.annotations ?? []);
  const vals = Object.values(scores);
  const overall = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2;

  const save = () => {
    const r = actions.grade(s.id, scores, comment, annos);
    if (!r.ok) return toast(r.error, 'err');
    toast(`Đã gửi điểm cho ${student?.name}. Học viên đã nhận thông báo.`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100vh-32px)] overflow-y-auto sm:max-w-[1040px]">
        <DialogHeader>
          <DialogTitle className="text-lg">Chấm bài: {task?.title}</DialogTitle>
          <DialogDescription>
            {student?.name} nộp {fmtTime(s.date)}. Bôi đen đoạn văn để ghi chú bút đỏ ngay trên bài.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div className="min-w-0">
            <p className="mb-3 rounded-lg border border-[#f1df8a] bg-hl-paper px-3.5 py-2.5 font-serif text-sm leading-relaxed text-[#3d3410]">{task?.prompt}</p>
            {s.text && (
              <AnnotatedEssay
                text={s.text}
                annotations={annos}
                editable
                onAdd={(a) => setAnnos((x) => [...x, { ...a, id: `an${Date.now()}` }])}
                onRemove={(id) => setAnnos((x) => x.filter((a) => a.id !== id))}
              />
            )}
            {s.audio && <audio controls src={s.audio} />}
          </div>
          <div>
            <h4 className="text-base">Điểm theo 4 tiêu chí</h4>
            {keys.map((k) => (
              <div key={k} className="grid grid-cols-[1fr_120px_34px] items-center gap-2.5 py-2 text-[13.5px]">
                <span id={`lb-${k}`}>{k}</span>
                <Slider aria-labelledby={`lb-${k}`} min={3} max={9} step={0.5} value={[scores[k]]} onValueChange={([v]) => setScores({ ...scores, [k]: v })} className="[&_[data-slot=slider-range]]:bg-pen" />
                <b className="tabular-nums text-ink">{scores[k].toFixed(1)}</b>
              </div>
            ))}
            <div className="my-3 rounded-lg bg-tint px-3.5 py-2.5">
              Overall (làm tròn 0.5): <b className="font-hand text-2xl font-normal text-pen">{overall.toFixed(1)}</b>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="comment" className="text-sm font-medium text-graphite">
                Nhận xét chung cho học viên
              </Label>
              <Textarea id="comment" className="font-hand text-lg leading-snug text-pen md:text-lg" rows={5} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Điểm mạnh, lỗi cần sửa, gợi ý cải thiện" />
            </div>
            <p className="mt-2 text-[12.5px] text-muted-foreground">{annos.length} chú thích bút đỏ trên bài. Học viên thấy chúng ngay trên đoạn văn tương ứng.</p>
            <Button className="w-full" onClick={save}>
              {s.status === 'graded' ? 'Cập nhật điểm' : 'Gửi điểm cho học viên'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LessonDialog({ course, moduleId, lesson, onClose }: { course: Course; moduleId: string; lesson?: Lesson; onClose: () => void }) {
  const { actions, toast } = useStore();
  const [title, setTitle] = useState(lesson?.title ?? '');
  const [duration, setDuration] = useState(lesson?.duration ?? '15:00');
  const [points, setPoints] = useState(lesson?.points.join('\n') ?? '');
  const [free, setFree] = useState(lesson?.free ?? false);
  const [file, setFile] = useState('');
  const save = () => {
    const r = actions.saveLesson(course.id, moduleId, { id: lesson?.id, title: title.trim(), duration, points: points.split('\n').map((x) => x.trim()).filter(Boolean), free });
    if (!r.ok) return toast(r.error, 'err');
    toast(lesson ? 'Đã lưu bài giảng.' : 'Đã thêm bài giảng. Học viên của khóa đã nhận thông báo.');
    onClose();
  };
  const lb = 'text-sm font-medium text-graphite';
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-lg">{lesson ? 'Sửa bài giảng' : 'Thêm bài giảng mới'}</DialogTitle>
          <DialogDescription>{course.title}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ls-title" className={lb}>
              Tiêu đề bài giảng
            </Label>
            <Input id="ls-title" className="h-10" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Writing Task 2, dạng Advantages & Disadvantages" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ls-video" className={lb}>
              Video bài giảng
            </Label>
            <div className="flex flex-col gap-1.5 rounded-lg border-[1.5px] border-dashed border-input p-3.5">
              <input id="ls-video" type="file" accept="video/*" onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')} />
              <small className="text-muted-foreground">{file ? `Đã chọn: ${file} (bản demo không tải lên thật)` : 'Bản chính thức: video tải lên Bunny Stream, tự mã hóa và đóng dấu tên học viên.'}</small>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ls-dur" className={lb}>
              Thời lượng (phút:giây)
            </Label>
            <Input id="ls-dur" className="h-10" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ls-points" className={lb}>
              Ý chính của bài (mỗi dòng một ý)
            </Label>
            <Textarea id="ls-points" rows={4} value={points} onChange={(e) => setPoints(e.target.value)} />
          </div>
          <div className="flex items-center gap-2.5 text-[13.5px]">
            <Checkbox id="ls-free" checked={free} onCheckedChange={(v) => setFree(v === true)} />
            <Label htmlFor="ls-free" className="font-normal">
              Cho phép học thử miễn phí
            </Label>
          </div>
          <Button className="w-full" onClick={save}>
            Lưu bài giảng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ContentManager({ course }: { course: Course }) {
  const { actions, toast } = useStore();
  const [edit, setEdit] = useState<{ moduleId: string; lesson?: Lesson } | null>(null);
  const [newMod, setNewMod] = useState('');
  return (
    <div className="flex flex-col gap-4">
      {course.modules.map((m) => (
        <Panel key={m.id}>
          <div className="flex items-center justify-between px-4 py-3">
            <b className="font-semibold text-ink">{m.title}</b>
            <Button variant="outline" size="sm" onClick={() => setEdit({ moduleId: m.id })}>
              <Plus /> Thêm bài
            </Button>
          </div>
          {m.lessons.map((l) => (
            <div className={cn(listRow, 'border-t px-[18px] last:border-b-0')} key={l.id}>
              <BookOpen className="size-4 shrink-0" />
              <span className="min-w-0 flex-1">
                {l.title} {l.free && <Badge variant="green">Học thử</Badge>}
              </span>
              <small className="text-muted-foreground">{l.duration}</small>
              <Button asChild variant="ghost" size="icon">
                <Link href={`/hoc/${course.slug}?bai=${l.id}`} aria-label={`Xem ${l.title}`}>
                  <Eye />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" aria-label={`Sửa ${l.title}`} onClick={() => setEdit({ moduleId: m.id, lesson: l })}>
                <SquarePen />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-pen-soft hover:text-pen"
                aria-label={`Xóa ${l.title}`}
                onClick={() => {
                  if (!confirm(`Xóa bài giảng "${l.title}"?`)) return;
                  const r = actions.deleteLesson(course.id, m.id, l.id);
                  toast(r.ok ? 'Đã xóa bài giảng.' : r.error, r.ok ? 'ok' : 'err');
                }}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          {m.lessons.length === 0 && <p className="px-4 pb-3 text-[13.5px] text-muted-foreground">Chương chưa có bài giảng.</p>}
        </Panel>
      ))}
      <div className="flex gap-2.5">
        <Input className="h-10" value={newMod} onChange={(e) => setNewMod(e.target.value)} placeholder="Tên chương mới" aria-label="Tên chương mới" />
        <Button
          variant="outline"
          onClick={() => {
            const r = actions.addModule(course.id, newMod);
            if (!r.ok) return toast(r.error, 'err');
            setNewMod('');
            toast('Đã thêm chương mới.');
          }}
        >
          <Plus /> Thêm chương
        </Button>
      </div>
      {edit && <LessonDialog course={course} moduleId={edit.moduleId} lesson={edit.lesson} onClose={() => setEdit(null)} />}
    </div>
  );
}

export function TeacherView() {
  const { db, user } = useStore();
  return (
    <Gate allow={can.teacherArea(db, user)} text="Khu vực này chỉ dành cho giáo viên. Quản trị viên quản lý nội dung tại trang Quản trị.">
      <TeacherPanel />
    </Gate>
  );
}

function TeacherPanel() {
  const { db, user } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (params.get('tab') as Tab) || 'overview';
  const setTab = (t: string) => router.replace(`/giao-vien-panel?tab=${t}`, { scroll: false });
  const [courseId, setCourseId] = useState('all');
  const [grading, setGrading] = useState<Submission | null>(null);
  const [subFilter, setSubFilter] = useState<'pending' | 'graded'>('pending');

  // Chỉ lấy khóa giáo viên được phân công: dữ liệu khóa khác không bao giờ được tải vào trang này
  const myCourses = db.courses.filter((c) => can.editCourseContent(db, user, c) && c.teacherId === user!.id);
  const scoped = courseId === 'all' ? myCourses : myCourses.filter((c) => c.id === courseId);
  const ids = scoped.map((c) => c.id);
  const questions = db.questions.filter((q) => ids.includes(q.courseId) && !q.hidden);
  const pendingQ = questions.filter((q) => !q.resolved);
  // Tab Chấm bài chỉ gồm Writing và Speaking; bài Reading, Listening, từ vựng đã được máy chấm
  const subs = db.submissions.filter((s) => ids.includes(s.courseId) && !isAuto(s.type) && can.viewSubmission(db, user, s));
  const activeAssignments = db.assignments.filter((a) => ids.includes(a.courseId));
  const pendingS = subs.filter((s) => s.status === 'pending');
  const students = db.enrollments.filter((e) => ids.includes(e.courseId));

  return (
    <>
      <PageHead title="Khu vực giáo viên" sub={`${user!.name}, phụ trách ${myCourses.length} khóa học`}>
        <Select value={courseId} onValueChange={setCourseId}>
          <SelectTrigger aria-label="Chọn khóa học" className="h-10! min-w-[220px] bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả khóa của tôi</SelectItem>
            {myCourses.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHead>
      <Container className="pb-16 pt-7">
        <Tabs value={tab} onValueChange={setTab} className="gap-0">
          <LineTabs
            tabs={[
              { id: 'overview', label: 'Tổng quan' },
              { id: 'qa', label: <>Hỏi đáp <TabCount n={pendingQ.length} /></> },
              { id: 'grade', label: <>Chấm bài <TabCount n={pendingS.length} /></> },
              { id: 'bank', label: 'Kho bài tập' },
              { id: 'assigned', label: 'Giao bài' },
              { id: 'content', label: 'Bài giảng' },
              { id: 'students', label: 'Học viên' },
            ]}
          />
          <TabsContent value="overview" className="pt-[22px] text-[15.5px]">
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat icon={<MessageCircle />} value={pendingQ.length} label="Câu hỏi chờ trả lời" onClick={() => setTab('qa')} />
                <Stat icon={<ClipboardCheck />} value={pendingS.length} label="Bài chờ chấm" onClick={() => setTab('grade')} />
                <Stat icon={<ClipboardList />} value={activeAssignments.length} label="Bài tập đã giao" onClick={() => setTab('assigned')} />
                <Stat icon={<Users />} value={students.length} label="Học viên" onClick={() => setTab('students')} />
              </div>
              <Panel className="p-[22px]">
                <h3 className="text-lg">Khóa học được phân công</h3>
                {myCourses.map((c) => (
                  <div className={listRow} key={c.id}>
                    <BookOpen className="size-[18px] shrink-0" />
                    <span className="min-w-0 flex-1">
                      <b className="font-medium">{c.title}</b>
                      <small className="text-muted-foreground">, khai giảng {fmtDate(c.startDate)}</small>
                    </span>
                    <Badge variant={STATUS_LABEL[c.status].tone}>{STATUS_LABEL[c.status].label}</Badge>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/hoc/${c.slug}`}>Xem trang học</Link>
                    </Button>
                  </div>
                ))}
              </Panel>
              <div className={alertInfo}>Phân quyền: bạn chỉ thấy câu hỏi, bài nộp và học viên của các khóa mình phụ trách, và chỉ giao bài cho các khóa đó. Trong kho bài tập, bạn thấy bài ở kho chung và bài của chính mình; bài riêng của giáo viên khác không hiển thị.</div>
            </div>
          </TabsContent>

          <TabsContent value="qa" className="pt-[22px] text-[15.5px]">
            {scoped.length === 0 ? (
              <Empty title="Chưa được phân công khóa học" />
            ) : (
              <div className="flex flex-col gap-4">
                {scoped.map((c) => (
                  <Panel className="p-[22px]" key={c.id}>
                    <h3 className="text-lg">{c.title}</h3>
                    <QAPanel course={c} lessonId="" />
                  </Panel>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="grade" className="pt-[22px] text-[15.5px]">
            <div className="flex flex-col gap-4">
              <div className="flex gap-2" role="group" aria-label="Lọc bài nộp">
                <button className={chipCls(subFilter === 'pending')} aria-pressed={subFilter === 'pending'} onClick={() => setSubFilter('pending')}>
                  Chờ chấm ({pendingS.length})
                </button>
                <button className={chipCls(subFilter === 'graded')} aria-pressed={subFilter === 'graded'} onClick={() => setSubFilter('graded')}>
                  Đã chấm ({subs.length - pendingS.length})
                </button>
              </div>
              {subs.filter((s) => s.status === subFilter).length === 0 ? (
                <Empty title={subFilter === 'pending' ? 'Không còn bài chờ chấm' : 'Chưa có bài đã chấm'} />
              ) : (
                <Panel>
                  {subs
                    .filter((s) => s.status === subFilter)
                    .map((s) => {
                      const st = db.users.find((u) => u.id === s.userId);
                      const c = db.courses.find((x) => x.id === s.courseId)!;
                      const t = exerciseOfSubmission(db, s);
                      return (
                        <div className={cn(listRow, 'px-[18px]')} key={s.id}>
                          {s.type === 'writing' ? <PenLine className="size-[18px] shrink-0" /> : <Mic className="size-[18px] shrink-0" />}
                          <Avatar name={st?.name} v={st?.avatar} size={30} />
                          <span className="min-w-0 flex-1">
                            <b className="font-medium">{st?.name}</b>: {t?.title}
                            <small className="block text-muted-foreground">
                              {c.title}, {fmtTime(s.date)}
                            </small>
                          </span>
                          {s.grade && <Badge variant="green">{s.grade.overall.toFixed(1)}</Badge>}
                          <Button variant={s.status === 'pending' ? 'default' : 'outline'} size="sm" onClick={() => setGrading(s)}>
                            {s.status === 'pending' ? 'Chấm bài' : 'Xem và sửa'}
                          </Button>
                        </div>
                      );
                    })}
                </Panel>
              )}
              {subFilter === 'graded' &&
                subs
                  .filter((s) => s.status === 'graded')
                  .slice(0, 1)
                  .map((s) => (
                    <Panel className="p-[22px]" key={s.id}>
                      <small className="text-muted-foreground">Học viên sẽ thấy kết quả như sau:</small>
                      {s.grade && <GradeView grade={s.grade} text={s.text} />}
                    </Panel>
                  ))}
            </div>
          </TabsContent>

          <TabsContent value="bank" className="pt-[22px] text-[15.5px]">
            <ExerciseBank onAssigned={() => setTab('assigned')} />
          </TabsContent>

          <TabsContent value="assigned" className="pt-[22px] text-[15.5px]">
            <AssignmentTracker courseIds={ids} onGrade={setGrading} onPick={() => setTab('bank')} />
          </TabsContent>

          <TabsContent value="content" className="pt-[22px] text-[15.5px]">
            {scoped.length === 0 ? (
              <Empty title="Chưa được phân công khóa học" />
            ) : (
              <div className="flex flex-col gap-6">
                {scoped.map((c) => (
                  <div key={c.id}>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="m-0 text-lg">{c.title}</h3>
                      <Badge variant={STATUS_LABEL[c.status].tone}>{STATUS_LABEL[c.status].label}</Badge>
                    </div>
                    <ContentManager course={c} />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="students" className="pt-[22px] text-[15.5px]">
            <Panel className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-tint">
                  <TableRow>
                    <TableHead>Học viên</TableHead>
                    <TableHead>Khóa học</TableHead>
                    <TableHead>Ngày đăng ký</TableHead>
                    <TableHead>Tiến độ</TableHead>
                    <TableHead>Bài nộp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((e) => {
                    const st = db.users.find((u) => u.id === e.userId);
                    const c = db.courses.find((x) => x.id === e.courseId)!;
                    const p = courseProgress(c, e.completed);
                    return (
                      <TableRow key={e.userId + e.courseId}>
                        <TableCell>
                          <span className="flex items-center gap-2.5">
                            <Avatar name={st?.name} v={st?.avatar} size={28} />
                            <span>
                              <b className="block font-medium">{st?.name}</b>
                              <small className="text-muted-foreground">{st?.email}</small>
                            </span>
                          </span>
                        </TableCell>
                        <TableCell>{c.title}</TableCell>
                        <TableCell>{fmtDate(e.date)}</TableCell>
                        <TableCell>
                          <span className="flex min-w-[140px] items-center gap-2.5">
                            <ProgressBar value={p} /> <small>{Math.round(p)}%</small>
                          </span>
                        </TableCell>
                        <TableCell>{db.submissions.filter((s) => s.userId === e.userId && s.courseId === c.id).length}</TableCell>
                      </TableRow>
                    );
                  })}
                  {students.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Chưa có học viên.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>
        </Tabs>
      </Container>
      {grading && <GradeDialog s={grading} onClose={() => setGrading(null)} />}
    </>
  );
}
