'use client';

import { BookOpen, DollarSign, EyeOff, Lock, LockOpen, PhoneCall, TriangleAlert, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Avatar } from '@/components/site/art';
import { chipCls, cn, Container, Empty, Gate, LineTabs, listRow, PageHead, Panel, Stat, TabCount } from '@/components/site/kit';
import { can, ROLE_LABEL } from '@/lib/permissions';
import { AssignmentTracker, ExerciseBank } from './exercises';
import { fmtDate, fmtTime, useStore, vnd } from '@/lib/store';
import type { Role } from '@/lib/types';

type Tab = 'overview' | 'leads' | 'users' | 'courses' | 'bank' | 'orders' | 'moderation' | 'logs';

function RevenueChart() {
  const { db } = useStore();
  // Số liệu nền là minh họa; đơn hàng phát sinh trong demo được cộng vào tháng tương ứng
  const now = new Date();
  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { label: `T${d.getMonth() + 1}`, y: d.getFullYear(), m: d.getMonth() };
  });
  const sample = [38, 52, 47, 66, 74, 29];
  const values = months.map((mo, i) => {
    const real = db.orders.filter((o) => o.status === 'paid' && new Date(o.date).getFullYear() === mo.y && new Date(o.date).getMonth() === mo.m).reduce((s, o) => s + o.total, 0);
    return Math.round((sample[i] + real / 1e6) * 10) / 10;
  });
  const max = Math.max(...values, 1) * 1.15;
  const W = 560;
  const H = 200;
  const bw = 46;
  const gap = (W - 40 - bw * 6) / 5;
  return (
    <svg viewBox={`0 0 ${W} ${H + 30}`} className="h-auto w-full font-sans" role="img" aria-label="Doanh thu 6 tháng (triệu đồng)">
      {[0, 0.25, 0.5, 0.75, 1].map((p) => (
        <g key={p}>
          <line x1="34" x2={W} y1={H - p * H + 10} y2={H - p * H + 10} stroke="#DFE4EE" strokeDasharray="3 4" />
          <text x="28" y={H - p * H + 14} textAnchor="end" fontSize="12" fill="#6A7386">
            {Math.round(max * p)}
          </text>
        </g>
      ))}
      {values.map((v, i) => {
        const h = (v / max) * H;
        const x = 44 + i * (bw + gap);
        const last = i === values.length - 1;
        return (
          <g key={i}>
            <rect x={x} y={H - h + 10} width={bw} height={h} rx="6" fill={last ? '#13204A' : '#C9D3E6'}>
              <title>{`${months[i].label}: ${v} triệu đồng`}</title>
            </rect>
            <text x={x + bw / 2} y={H - h + 2} textAnchor="middle" fontSize="12" fontWeight="600" fill="#13204A">
              {v}
            </text>
            <text x={x + bw / 2} y={H + 26} textAnchor="middle" fontSize="12" fill="#6A7386">
              {months[i].label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function MiniSelect({ value, onChange, label, children, disabled }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode; disabled?: boolean }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} size="sm" className="min-w-[150px] bg-white">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}

export function AdminView() {
  const { db, user } = useStore();
  return (
    <Gate allow={can.manageUsers(db, user)} text="Trang quản trị chỉ dành cho quản trị viên.">
      <AdminPanel />
    </Gate>
  );
}

function AdminPanel() {
  const { db, user, actions, toast } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const tab = (params.get('tab') as Tab) || 'overview';
  const setTab = (t: string) => router.replace(`/admin?tab=${t}`, { scroll: false });
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [q, setQ] = useState('');
  const [bankView, setBankView] = useState<'bank' | 'assigned'>('bank');

  const run = (r: { ok: boolean; error?: string }, okText: string) => toast(r.ok ? okText : (r as { error: string }).error, r.ok ? 'ok' : 'err');
  const paid = db.orders.filter((o) => o.status === 'paid');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const reported = db.questions.filter((x) => x.reported);
  const newLeads = db.leads.filter((l) => l.status === 'new');
  const pendingEx = db.exercises.filter((e) => e.scope === 'pending');
  const teachers = db.users.filter((u) => u.role === 'teacher');
  const users = db.users.filter((u) => (roleFilter === 'all' || u.role === roleFilter) && (u.name + u.email).toLowerCase().includes(q.toLowerCase()));
  const tc = 'pt-[22px] text-[15.5px]';

  return (
    <>
      <PageHead title="Trang quản trị" sub="Quản lý tư vấn, người dùng, phân quyền, khóa học, đơn hàng và nội dung." />
      <Container className="pb-16 pt-7">
        <Tabs value={tab} onValueChange={setTab} className="gap-0">
          <LineTabs
            tabs={[
              { id: 'overview', label: 'Tổng quan' },
              { id: 'leads', label: <>Cần tư vấn <TabCount n={newLeads.length} /></> },
              { id: 'users', label: 'Người dùng và phân quyền' },
              { id: 'courses', label: 'Khóa học' },
              { id: 'bank', label: <>Kho bài tập <TabCount n={pendingEx.length} /></> },
              { id: 'orders', label: 'Đơn hàng' },
              { id: 'moderation', label: <>Kiểm duyệt <TabCount n={reported.length} /></> },
              { id: 'logs', label: 'Nhật ký' },
            ]}
          />

          <TabsContent value="overview" className={tc}>
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat icon={<DollarSign />} value={vnd(revenue)} label="Doanh thu (đơn đã thanh toán)" />
                <Stat icon={<PhoneCall />} value={newLeads.length} label="Người cần gọi tư vấn" onClick={() => setTab('leads')} />
                <Stat icon={<Users />} value={db.users.filter((u) => u.role === 'student').length} label={`Học viên, cùng ${teachers.length} giáo viên`} onClick={() => setTab('users')} />
                <Stat icon={<TriangleAlert />} value={reported.length} label="Nội dung bị báo cáo" onClick={() => setTab('moderation')} />
              </div>
              <div className="grid gap-5 lg:grid-cols-2">
                <Panel className="p-[22px]">
                  <h3 className="text-lg">Doanh thu 6 tháng (triệu đồng)</h3>
                  <RevenueChart />
                  <p className="m-0 text-[12.5px] text-muted-foreground">Số liệu nền là minh họa; đơn hàng phát sinh trong demo được cộng vào tháng tương ứng (cột đậm là tháng hiện tại).</p>
                </Panel>
                <Panel className="p-[22px]">
                  <h3 className="text-lg">Hoạt động gần đây</h3>
                  {db.logs.slice(0, 6).map((l) => {
                    const u = db.users.find((x) => x.id === l.userId);
                    return (
                      <div className={listRow} key={l.id}>
                        <Avatar name={u?.name} v={u?.avatar} size={28} />
                        <span className="min-w-0 flex-1 text-[13.5px]">{l.action}</span>
                        <small className="whitespace-nowrap text-muted-foreground">{fmtTime(l.date)}</small>
                      </div>
                    );
                  })}
                </Panel>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="leads" className={tc}>
            {db.leads.length === 0 ? (
              <Empty title="Chưa có người để lại thông tin" text="Khi khách làm bài test đầu vào và gửi số điện thoại, họ sẽ hiện ở đây." />
            ) : (
              <Panel className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-tint">
                    <TableRow>
                      <TableHead>Khách</TableHead>
                      <TableHead>Mục tiêu</TableHead>
                      <TableHead>Band test</TableHead>
                      <TableHead>Khóa gợi ý</TableHead>
                      <TableHead>Thời gian</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {db.leads.map((l) => (
                      <TableRow key={l.id} className={cn(l.status === 'new' && 'bg-hl-paper')}>
                        <TableCell>
                          <b className="block font-medium text-ink">{l.name}</b>
                          <small className="text-muted-foreground">{l.phone}</small>
                        </TableCell>
                        <TableCell>{l.goal}</TableCell>
                        <TableCell>
                          <b className="font-hand text-xl font-normal text-pen">{l.band.toFixed(1)}</b>
                        </TableCell>
                        <TableCell className="text-[13.5px]">{db.courses.find((c) => c.id === l.courseId)?.title ?? 'Chưa rõ'}</TableCell>
                        <TableCell className="text-[13.5px]">{fmtTime(l.date)}</TableCell>
                        <TableCell>{l.status === 'new' ? <Badge variant="amber">Chưa gọi</Badge> : <Badge variant="green">Đã tư vấn</Badge>}</TableCell>
                        <TableCell>
                          <Button variant={l.status === 'new' ? 'default' : 'outline'} size="sm" onClick={() => actions.setLeadStatus(l.id, l.status === 'new' ? 'contacted' : 'new')}>
                            {l.status === 'new' ? (
                              <>
                                <PhoneCall /> Đánh dấu đã gọi
                              </>
                            ) : (
                              'Đặt lại chưa gọi'
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Panel>
            )}
          </TabsContent>

          <TabsContent value="users" className={tc}>
            <div className="mb-[22px] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo vai trò">
                {(['all', 'student', 'teacher', 'admin'] as const).map((r) => (
                  <button key={r} className={chipCls(roleFilter === r)} aria-pressed={roleFilter === r} onClick={() => setRoleFilter(r)}>
                    {r === 'all' ? 'Tất cả' : ROLE_LABEL[r]}
                  </button>
                ))}
              </div>
              <Input className="h-10 sm:max-w-[280px]" placeholder="Tìm tên hoặc email" aria-label="Tìm người dùng" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Panel className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-tint">
                  <TableRow>
                    <TableHead>Người dùng</TableHead>
                    <TableHead>Vai trò</TableHead>
                    <TableHead>Phạm vi</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const scope =
                      u.role === 'teacher'
                        ? db.courses.filter((c) => c.teacherId === u.id).map((c) => c.title).join(', ') || 'Chưa phân công'
                        : u.role === 'student'
                          ? `${db.enrollments.filter((e) => e.userId === u.id).length} khóa học`
                          : 'Toàn hệ thống';
                    return (
                      <TableRow key={u.id} className={cn(u.locked && 'bg-[#fdf3f4] opacity-60')}>
                        <TableCell>
                          <span className="flex items-center gap-2.5">
                            <Avatar name={u.name} v={u.avatar} size={30} />
                            <span>
                              <b className="block font-medium">{u.name}</b>
                              <small className="text-muted-foreground">{u.email}</small>
                            </span>
                          </span>
                        </TableCell>
                        <TableCell>
                          <MiniSelect value={u.role} label={`Vai trò của ${u.name}`} disabled={u.id === user!.id} onChange={(v) => run(actions.setRole(u.id, v as Role), `Đã đổi quyền ${u.name}.`)}>
                            <SelectItem value="student">Học viên</SelectItem>
                            <SelectItem value="teacher">Giáo viên</SelectItem>
                            <SelectItem value="admin">Quản trị viên</SelectItem>
                          </MiniSelect>
                        </TableCell>
                        <TableCell className="max-w-[220px] whitespace-normal text-[13.5px]">{scope}</TableCell>
                        <TableCell className="text-[13.5px]">{fmtDate(u.createdAt)}</TableCell>
                        <TableCell>{u.locked ? <Badge variant="red">Đã khóa</Badge> : <Badge variant="green">Hoạt động</Badge>}</TableCell>
                        <TableCell>
                          {u.id !== user!.id && (
                            <Button variant="outline" size="sm" onClick={() => run(actions.toggleLock(u.id), u.locked ? `Đã mở khóa ${u.name}.` : `Đã khóa ${u.name}.`)}>
                              {u.locked ? <LockOpen /> : <Lock />} {u.locked ? 'Mở khóa' : 'Khóa'}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Panel>
            <p className="mt-2 text-[12.5px] text-muted-foreground">Giáo viên không tự đăng ký: quản trị viên đổi vai trò tài khoản thành Giáo viên rồi phân công khóa học ở tab Khóa học. Mọi thay đổi được ghi vào Nhật ký.</p>
          </TabsContent>

          <TabsContent value="courses" className={tc}>
            <Panel className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-tint">
                  <TableRow>
                    <TableHead>Khóa học</TableHead>
                    <TableHead>Giáo viên phụ trách</TableHead>
                    <TableHead>Giá (đ)</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Học viên</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {db.courses.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <b className="block font-medium">{c.title}</b>
                        <small className="text-muted-foreground">Khai giảng {fmtDate(c.startDate)}</small>
                      </TableCell>
                      <TableCell>
                        <MiniSelect value={c.teacherId} label="Giáo viên phụ trách" onChange={(v) => run(actions.updateCourse(c.id, { teacherId: v }), 'Đã phân công giáo viên. Giáo viên mới đã nhận thông báo.')}>
                          {teachers.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </MiniSelect>
                      </TableCell>
                      <TableCell>
                        <Input className="h-8 w-[120px]" type="number" step={10000} defaultValue={c.price} onBlur={(e) => run(actions.updateCourse(c.id, { price: Number(e.target.value) }), 'Đã lưu giá mới.')} aria-label={`Giá ${c.title}`} />
                      </TableCell>
                      <TableCell>
                        <MiniSelect value={c.status} label="Trạng thái" onChange={(v) => run(actions.updateCourse(c.id, { status: v as 'open' }), 'Đã đổi trạng thái khóa học.')}>
                          <SelectItem value="open">Đang mở</SelectItem>
                          <SelectItem value="draft">Nháp</SelectItem>
                          <SelectItem value="closed">Đã đóng</SelectItem>
                        </MiniSelect>
                      </TableCell>
                      <TableCell>{db.enrollments.filter((e) => e.courseId === c.id).length}</TableCell>
                      <TableCell>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/hoc/${c.slug}`}>
                            <BookOpen /> Nội dung
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>

          <TabsContent value="bank" className={tc}>
            <div className="mb-[22px] flex flex-wrap gap-2" role="group" aria-label="Chọn mục">
              <button className={chipCls(bankView === 'bank')} aria-pressed={bankView === 'bank'} onClick={() => setBankView('bank')}>
                Kho bài tập{pendingEx.length ? ` (${pendingEx.length} chờ duyệt)` : ''}
              </button>
              <button className={chipCls(bankView === 'assigned')} aria-pressed={bankView === 'assigned'} onClick={() => setBankView('assigned')}>
                Bài đã giao ({db.assignments.length})
              </button>
            </div>
            {bankView === 'bank' ? <ExerciseBank onAssigned={() => setBankView('assigned')} /> : <AssignmentTracker courseIds={db.courses.map((c) => c.id)} onPick={() => setBankView('bank')} />}
          </TabsContent>

          <TabsContent value="orders" className={tc}>
            <Panel className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-tint">
                  <TableRow>
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Học viên</TableHead>
                    <TableHead>Khóa học</TableHead>
                    <TableHead>Tổng tiền</TableHead>
                    <TableHead>Phương thức</TableHead>
                    <TableHead>Ngày</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {db.orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-semibold">{o.id}</TableCell>
                      <TableCell>{db.users.find((u) => u.id === o.userId)?.name}</TableCell>
                      <TableCell className="text-[13.5px]">{o.items.map((id) => db.courses.find((c) => c.id === id)?.title).join(', ')}</TableCell>
                      <TableCell>{vnd(o.total)}</TableCell>
                      <TableCell>{o.method === 'qr' ? 'Chuyển khoản QR' : 'Thẻ'}</TableCell>
                      <TableCell className="text-[13.5px]">{fmtDate(o.date)}</TableCell>
                      <TableCell>{o.status === 'paid' ? <Badge variant="green">Đã thanh toán</Badge> : <Badge>Đã hoàn tiền</Badge>}</TableCell>
                      <TableCell>
                        {o.status === 'paid' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Hoàn tiền đơn ${o.id}? Học viên sẽ mất quyền truy cập khóa học.`)) run(actions.refund(o.id), `Đã hoàn tiền đơn ${o.id}.`);
                            }}
                          >
                            Hoàn tiền
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </TabsContent>

          <TabsContent value="moderation" className={tc}>
            {reported.length === 0 ? (
              <Empty title="Không có nội dung bị báo cáo" text="Khi học viên báo cáo bình luận vi phạm, nội dung sẽ xuất hiện ở đây." />
            ) : (
              <div className="flex flex-col gap-4">
                {reported.map((x) => {
                  const au = db.users.find((u) => u.id === x.userId);
                  const c = db.courses.find((cc) => cc.id === x.courseId);
                  return (
                    <Panel className="p-[22px]" key={x.id}>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={au?.name} v={au?.avatar} size={34} />
                        <span className="min-w-0 flex-1">
                          <b className="font-medium">{au?.name}</b>{' '}
                          <small className="text-muted-foreground">
                            trong {c?.title}, {fmtTime(x.date)}
                          </small>
                        </span>
                        <Badge variant="red">Bị báo cáo</Badge>
                      </div>
                      <p className="my-3">{x.text}</p>
                      <div className="flex gap-2">
                        <Button variant="destructive" size="sm" onClick={() => actions.moderate(x.id, true)}>
                          <EyeOff /> Ẩn bình luận
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => actions.moderate(x.id, false)}>
                          Giữ lại
                        </Button>
                      </div>
                    </Panel>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="logs" className={tc}>
            <Panel>
              {db.logs.map((l) => {
                const u = db.users.find((x) => x.id === l.userId);
                return (
                  <div className={cn(listRow, 'px-[18px]')} key={l.id}>
                    <Avatar name={u?.name} v={u?.avatar} size={28} />
                    <span className="min-w-0 flex-1">
                      <b className="font-medium">{u?.name}</b> <small className="text-muted-foreground">({u ? ROLE_LABEL[u.role] : ''})</small>: {l.action}
                    </span>
                    <small className="whitespace-nowrap text-muted-foreground">{fmtTime(l.date)}</small>
                  </div>
                );
              })}
            </Panel>
          </TabsContent>
        </Tabs>
      </Container>
    </>
  );
}
