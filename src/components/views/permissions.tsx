'use client';

import { Check, Minus, ShieldCheck, X } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar } from '@/components/site/art';
import { cn, Container, PageHead, Panel } from '@/components/site/kit';
import { can, MATRIX, ROLE_LABEL } from '@/lib/permissions';
import { useStore } from '@/lib/store';

const Cell = ({ v }: { v: string }) =>
  v === 'yes' ? (
    <span className="inline-grid size-[26px] place-items-center rounded-full bg-ok-soft text-ok" aria-label="Được phép">
      <Check className="size-4" />
    </span>
  ) : v === 'no' ? (
    <span className="inline-grid size-[26px] place-items-center rounded-full bg-[#eef0f4] text-[#9aa3b5]" aria-label="Không được phép">
      <X className="size-[15px]" />
    </span>
  ) : (
    <span className="whitespace-nowrap rounded-full bg-hl-soft px-2.5 py-0.5 text-xs font-medium text-[#6b4f00]">{v === 'own' ? 'Khóa mình' : v}</span>
  );

export function PermissionsView() {
  const { db, user } = useStore();
  const writing = db.courses.find((c) => c.id === 'c-writing')!;
  const lr = db.courses.find((c) => c.id === 'c-lr')!;
  const draft = db.courses.find((c) => c.id === 'c-intensive')!;
  const sub = db.submissions.find((s) => s.id === 'sb2');
  const readingTask = db.assignments.find((a) => a.id === 'as-r1');
  const col = !user ? 'guest' : user.role;

  const checks: { label: string; ok: boolean }[] = [
    { label: `Xem toàn bộ video khóa "${writing.title}"`, ok: can.watchLesson(db, user, writing) },
    { label: `Xem toàn bộ video khóa "${lr.title}"`, ok: can.watchLesson(db, user, lr) },
    { label: `Đặt câu hỏi trong khóa "${writing.title}"`, ok: can.askQuestion(db, user, writing) },
    { label: `Trả lời câu hỏi trong khóa "${writing.title}"`, ok: can.answerQuestion(db, user, writing) },
    { label: 'Xem bài nộp của học viên Đỗ Đăng Khoa', ok: !!sub && can.viewSubmission(db, user, sub) },
    { label: 'Chấm bài của học viên Đỗ Đăng Khoa (khóa Writing)', ok: !!sub && can.grade(db, user, sub) },
    { label: `Thêm, sửa bài giảng khóa "${lr.title}"`, ok: can.editCourseContent(db, user, lr) },
    { label: 'Xem kho bài tập của trung tâm', ok: can.bankArea(db, user) },
    { label: `Giao bài cho khóa "${lr.title}"`, ok: can.assign(db, user, lr) },
    { label: 'Duyệt bài giáo viên đề xuất vào kho chung', ok: can.approveExercise(db, user) },
    { label: `Làm bài Reading được giao trong khóa "${lr.title}"`, ok: !!readingTask && can.doAssignment(db, user, readingTask) },
    { label: `Xem khóa nháp "${draft.title}"`, ok: can.viewCourse(db, user, draft) },
    { label: 'Ẩn bình luận bị báo cáo', ok: can.moderate(db, user) },
    { label: 'Hoàn tiền đơn hàng', ok: can.manageOrders(db, user) },
    { label: 'Cấp quyền giáo viên, khóa tài khoản', ok: can.manageUsers(db, user) },
  ];
  const cols: { key: 'guest' | 'student' | 'studentNo' | 'teacher' | 'admin'; label: string; hl: boolean }[] = [
    { key: 'guest', label: 'Khách', hl: col === 'guest' },
    { key: 'student', label: 'Học viên (đã mua)', hl: col === 'student' },
    { key: 'studentNo', label: 'Học viên (chưa mua)', hl: false },
    { key: 'teacher', label: 'Giáo viên', hl: col === 'teacher' },
    { key: 'admin', label: 'Quản trị viên', hl: col === 'admin' },
  ];

  return (
    <>
      <PageHead title="Phân quyền hệ thống" sub="Mỗi vai trò chỉ thấy và thao tác được đúng phạm vi của mình. Quy tắc được kiểm tra ở tầng dữ liệu." />
      <Container className="flex flex-col gap-5 pb-16 pt-7">
        <Panel className="p-[22px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {user ? <Avatar name={user.name} v={user.avatar} size={44} /> : <ShieldCheck className="size-10 text-ink" />}
              <div>
                <small className="text-muted-foreground">Đang kiểm tra với tài khoản</small>
                <h3 className="m-0 flex flex-wrap items-center gap-2 text-lg">
                  {user ? user.name : 'Khách (chưa đăng nhập)'} <Badge variant="blue">{ROLE_LABEL[col]}</Badge>
                </h3>
                {user?.role === 'student' && (
                  <small className="text-muted-foreground">
                    Đã mua: {db.enrollments.filter((e) => e.userId === user.id).map((e) => db.courses.find((c) => c.id === e.courseId)?.title).join(', ') || 'chưa có khóa nào'}
                  </small>
                )}
                {user?.role === 'teacher' && <small className="text-muted-foreground">Phụ trách: {db.courses.filter((c) => c.teacherId === user.id).map((c) => c.title).join(', ')}</small>}
              </div>
            </div>
            <p className="m-0 max-w-xs text-[13.5px] text-muted-foreground">Đổi tài khoản ở thanh &quot;Bản demo&quot; phía trên để thấy kết quả thay đổi theo vai trò.</p>
          </div>
          <div className="mt-[18px] grid gap-2 md:grid-cols-2">
            {checks.map((c) => (
              <div key={c.label} className={cn('flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm', c.ok ? 'bg-ok-soft text-[#1b5e3a]' : 'bg-pen-soft text-[#8a1222]')}>
                {c.ok ? <Check className="size-4 shrink-0" /> : <X className="size-4 shrink-0" />}
                <span className="flex-1">{c.label}</span>
                <b className="whitespace-nowrap text-[12.5px] font-medium">{c.ok ? 'Được phép' : 'Bị chặn'}</b>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-tint">
              <TableRow>
                <TableHead>Chức năng</TableHead>
                {cols.map((c) => (
                  <TableHead key={c.key} className={cn('text-center', c.hl && 'bg-hl-soft text-ink')}>
                    {c.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {MATRIX.map((r) => (
                <TableRow key={r.label}>
                  <TableCell className="whitespace-normal">{r.label}</TableCell>
                  {cols.map((c) => (
                    <TableCell key={c.key} className={cn('text-center', c.hl && 'bg-hl-paper')}>
                      <Cell v={r[c.key]} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>

        <div className="grid gap-[18px] md:grid-cols-3">
          {[
            { icon: <ShieldCheck />, t: 'Kiểm tra ở tầng dữ liệu', d: 'Bản chính thức dùng Row Level Security của PostgreSQL: dù gọi API trực tiếp cũng không đọc được dữ liệu ngoài quyền.' },
            { icon: <Minus />, t: 'Phạm vi theo khóa học', d: 'Giáo viên chỉ quản lý khóa được phân công. Học viên chỉ xem khóa đã mua và bài nộp của chính mình.' },
          ].map((f) => (
            <Panel key={f.t} className="p-[22px]">
              <span className="mb-3 inline-grid size-10 place-items-center rounded-lg bg-tint text-ink">{f.icon}</span>
              <h4 className="text-base">{f.t}</h4>
              <p className="m-0 text-sm text-graphite">{f.d}</p>
            </Panel>
          ))}
          <Panel className="p-[22px]">
            <span className="mb-3 inline-grid size-10 place-items-center rounded-lg bg-tint text-ink">
              <Check />
            </span>
            <h4 className="text-base">Ghi nhật ký</h4>
            <p className="m-0 text-sm text-graphite">
              Đổi quyền, chấm điểm, hoàn tiền, ẩn bình luận đều được ghi lại. Xem tại <Link href="/admin?tab=logs">Nhật ký quản trị</Link>.
            </p>
          </Panel>
        </div>
      </Container>
    </>
  );
}
