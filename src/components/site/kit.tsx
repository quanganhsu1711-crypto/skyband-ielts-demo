'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import type { Course, User } from '@/lib/types';
import { EmptyArt, LockArt } from './art';

export { cn };

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1200px] px-4 md:px-6', className)}>{children}</div>;
}

export function Panel({ children, className = '', as: Tag = 'section' }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' }) {
  return <Tag className={cn('rounded-xl border border-line bg-white', className)}>{children}</Tag>;
}

export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-tint pb-7 pt-8">
      <Container className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="mb-1 text-[25px] md:text-[31px]">{title}</h1>
          {sub && <p className="m-0 text-graphite">{sub}</p>}
        </div>
        {children}
      </Container>
    </div>
  );
}

/** Thanh tab gạch chân bút đỏ, dựng trên Tabs của shadcn */
export function LineTabs<T extends string>({ tabs }: { tabs: { id: T; label: ReactNode }[] }) {
  return (
    <TabsList variant="line" className="no-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-line p-0">
      {tabs.map((t) => (
        <TabsTrigger
          key={t.id}
          value={t.id}
          className="h-auto flex-none rounded-none px-3.5 py-2.5 text-[15px] text-muted-foreground after:bottom-[-1px] after:bg-pen hover:text-ink data-active:text-ink"
        >
          {t.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

export function TabCount({ n }: { n: number }) {
  return n > 0 ? <span className="rounded-full bg-pen px-1.5 text-[11px] leading-[18px] text-white">{n}</span> : null;
}

export function ProgressBar({ value }: { value: number }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="h-1.5 min-w-[80px] flex-1 overflow-hidden rounded-full bg-[#e4e8f0]" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <span className="block h-full rounded-full bg-ok transition-[width] duration-500" style={{ width: `${v}%` }} />
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-4 py-11 text-center text-muted-foreground">
      <EmptyArt />
      <h4 className="mt-1.5 text-base">{title}</h4>
      {text && <p className="max-w-md">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Forbidden({ text }: { text?: string }) {
  const { user, ready } = useStore();
  if (!ready) return <div className="min-h-[50vh]" />;
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-2 px-5 py-[72px] text-center">
      <LockArt />
      <h2 className="text-2xl">Bạn không có quyền truy cập</h2>
      <p className="max-w-[56ch] text-muted-foreground">{text ?? 'Trang này chỉ dành cho tài khoản có quyền phù hợp. Hệ thống chặn ở tầng dữ liệu, không chỉ ẩn nút trên giao diện.'}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {!user && (
          <Button asChild>
            <Link href="/dang-nhap">Đăng nhập</Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/">Về trang chủ</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/phan-quyen">Xem bảng phân quyền</Link>
        </Button>
      </div>
    </div>
  );
}

/** Chờ nạp dữ liệu đã lưu trước khi kiểm tra quyền, tránh nháy trang "không có quyền" */
export function Gate({ allow, text, children }: { allow: boolean; text?: string; children: ReactNode }) {
  const { ready } = useStore();
  if (!ready) return <div className="min-h-[50vh]" />;
  return allow ? <>{children}</> : <Forbidden text={text} />;
}

export function Stat({ icon, value, label, onClick }: { icon: ReactNode; value: ReactNode; label: ReactNode; onClick?: () => void }) {
  const cls = cn('flex flex-col gap-0.5 rounded-xl border border-line bg-white p-[18px] text-left', onClick && 'hover:border-ink');
  const body = (
    <>
      <span className="mb-2 text-ink">{icon}</span>
      <b className="text-[25px] font-semibold text-ink">{value}</b>
      <span className="text-[13.5px] text-muted-foreground">{label}</span>
    </>
  );
  return onClick ? (
    <button className={cls} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export const listRow = 'flex items-center gap-3 border-b border-line py-3 text-foreground no-underline last:border-b-0';
export const fieldLabel = 'flex flex-col gap-1.5 text-sm font-medium text-graphite';
export const alertErr = 'rounded-lg border border-[#f4c3ca] bg-pen-soft px-3.5 py-2.5 text-sm text-[#8a1222]';
export const alertInfo = 'rounded-lg border border-rule bg-tint px-3.5 py-3 text-sm text-ink';
export const chipCls = (active = false, small = false) =>
  cn(
    'rounded-lg border font-medium no-underline transition-colors',
    small ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
    active ? 'border-ink bg-ink text-white' : 'border-input bg-white text-graphite hover:border-ink hover:text-ink',
  );

export function useTeacher(id: string): User | undefined {
  const { db } = useStore();
  return db.users.find((u) => u.id === id);
}

export function courseProgress(course: Course, completed: string[]) {
  const all = course.modules.flatMap((m) => m.lessons);
  if (!all.length) return 0;
  return (all.filter((l) => completed.includes(l.id)).length / all.length) * 100;
}

export function useVisibleCourses() {
  const { db, user } = useStore();
  return db.courses.filter((c) => can.viewCourse(db, user, c));
}

export const STATUS_LABEL: Record<Course['status'], { label: string; tone: 'green' | 'amber' | 'gray' }> = {
  open: { label: 'Đang mở', tone: 'green' },
  draft: { label: 'Nháp', tone: 'amber' },
  closed: { label: 'Đã đóng', tone: 'gray' },
};

export const credential = (b?: string) => (b && /\d/.test(b) ? `IELTS ${b}` : `Chứng chỉ ${b ?? ''}`);
export const bandFrom = (s: string) => {
  const m = s.match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
};
