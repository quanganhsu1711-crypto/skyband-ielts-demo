'use client';

import { Bell, BookOpen, ChevronDown, FlaskConical, GraduationCap, LayoutDashboard, LogOut, Menu, RotateCcw, Shield, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ROLE_LABEL } from '@/lib/permissions';
import { fmtTime, useStore } from '@/lib/store';
import { Avatar, Logo } from './art';
import { cn, Container } from './kit';

const DEMO_ACCOUNTS = [
  { id: 'guest', label: 'Khách' },
  { id: 'u-minhanh', label: 'Học viên: Minh Anh' },
  { id: 'u-baongoc', label: 'Học viên: Bảo Ngọc' },
  { id: 'u-lan', label: 'Giáo viên: Cô Thu Lan' },
  { id: 'u-huy', label: 'Giáo viên: Thầy Quốc Huy' },
  { id: 'u-emily', label: 'Giáo viên: Ms. Emily' },
  { id: 'u-admin', label: 'Quản trị viên' },
];
const TEACHERS = ['u-lan', 'u-huy', 'u-emily'];

export function DemoBar() {
  const { user, actions } = useStore();
  const router = useRouter();
  return (
    <div className="bg-ink-deep py-[7px] text-[13px] text-[#d5dcec]">
      <Container className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="flex items-center gap-2.5">
          <FlaskConical className="size-[15px]" />
          <b>Bản demo</b>
          <span className="hidden md:inline">Dữ liệu chỉ lưu trên trình duyệt này. Đổi tài khoản để xem từng vai trò:</span>
        </span>
        <span className="flex items-center gap-2">
          <Select
            value={user?.id ?? 'guest'}
            onValueChange={(id) => {
              if (id === 'guest') actions.logout();
              else actions.quickLogin(id);
              router.push(id === 'u-admin' ? '/admin' : TEACHERS.includes(id) ? '/giao-vien-panel' : id !== 'guest' ? '/hoc-vien' : '/');
            }}
          >
            <SelectTrigger aria-label="Đổi tài khoản demo" size="sm" className="w-[200px] border-[#2c3a6e] bg-[#1a2550] text-white md:w-[240px] [&_svg]:text-[#9eabca]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEMO_ACCOUNTS.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.label}
                </SelectItem>
              ))}
              {user && !DEMO_ACCOUNTS.some((a) => a.id === user.id) && <SelectItem value={user.id}>{user.name}</SelectItem>}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            className="border-[#2c3a6e] bg-[#1a2550] text-[#d5dcec] hover:bg-[#24316a]"
            onClick={() => {
              if (confirm('Khôi phục toàn bộ dữ liệu demo về ban đầu?')) {
                actions.resetDemo();
                router.push('/');
              }
            }}
          >
            <RotateCcw /> <span className="hidden md:inline">Khôi phục</span>
          </Button>
        </span>
      </Container>
    </div>
  );
}

function CountDot({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-pen px-1 text-[11px] font-semibold text-white">{n}</span>;
}

function NotificationBell() {
  const { db, user, actions } = useStore();
  const router = useRouter();
  if (!user) return null;
  const mine = db.notifications.filter((n) => n.userId === user.id);
  const unread = mine.filter((n) => !n.read).length;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Thông báo, ${unread} chưa đọc`}>
          <Bell />
          <CountDot n={unread} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[360px] max-w-[calc(100vw-32px)] p-1.5">
        <div className="flex items-center justify-between px-2.5 py-2">
          <b className="text-ink">Thông báo</b>
          {unread > 0 && (
            <button className="text-[13.5px] font-medium text-ink underline decoration-rule underline-offset-[3px] hover:decoration-pen" onClick={() => actions.markRead()}>
              Đánh dấu đã đọc
            </button>
          )}
        </div>
        {mine.length === 0 && <p className="px-3 py-2 text-muted-foreground">Chưa có thông báo.</p>}
        {mine.slice(0, 7).map((n) => (
          <DropdownMenuItem
            key={n.id}
            className={cn('flex flex-col items-start gap-0.5 rounded-lg p-2.5 text-sm', !n.read && 'bg-hl-paper')}
            onSelect={() => {
              actions.markRead(n.id);
              router.push(n.link);
            }}
          >
            <span className="flex items-start gap-2">
              {!n.read && <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-pen" />}
              {n.text}
            </span>
            <small className="text-muted-foreground">{fmtTime(n.date)}</small>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-center font-medium" onSelect={() => router.push('/thong-bao')}>
          Xem tất cả thông báo
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu() {
  const { user, actions } = useStore();
  const router = useRouter();
  if (!user) return null;
  const item = 'gap-2.5 px-2.5 py-2 text-sm';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full border border-line bg-white p-[3px] hover:border-input md:pr-2.5" aria-label="Tài khoản">
          <Avatar name={user.name} v={user.avatar} size={34} />
          <span className="hidden flex-col items-start text-[13.5px] leading-tight md:flex">
            <b className="font-medium text-ink">{user.name.length <= 15 ? user.name : user.name.split(' ').slice(-2).join(' ')}</b>
            <small className="text-[11.5px] text-muted-foreground">{ROLE_LABEL[user.role]}</small>
          </span>
          <ChevronDown className="hidden size-4 text-graphite md:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[230px] p-1.5">
        <DropdownMenuLabel className="font-normal text-muted-foreground">{user.email}</DropdownMenuLabel>
        {user.role === 'student' && (
          <>
            <DropdownMenuItem className={item} onSelect={() => router.push('/hoc-vien')}>
              <BookOpen /> Khóa học của tôi
            </DropdownMenuItem>
            <DropdownMenuItem className={item} onSelect={() => router.push('/bai-tap')}>
              <GraduationCap /> Bài tập và phản hồi
            </DropdownMenuItem>
          </>
        )}
        {user.role === 'teacher' && (
          <DropdownMenuItem className={item} onSelect={() => router.push('/giao-vien-panel')}>
            <LayoutDashboard /> Khu vực giáo viên
          </DropdownMenuItem>
        )}
        {user.role === 'admin' && (
          <DropdownMenuItem className={item} onSelect={() => router.push('/admin')}>
            <Shield /> Trang quản trị
          </DropdownMenuItem>
        )}
        <DropdownMenuItem className={item} onSelect={() => router.push('/thong-bao')}>
          <Bell /> Thông báo
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className={item}
          onSelect={() => {
            actions.logout();
            router.push('/');
          }}
        >
          <LogOut /> Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function useLinks() {
  const { user } = useStore();
  const links: { href: string; label: string }[] = [
    { href: '/khoa-hoc', label: 'Khóa học' },
    { href: '/kiem-tra-dau-vao', label: 'Test đầu vào' },
    { href: '/giao-vien', label: 'Giáo viên' },
    { href: '/phan-quyen', label: 'Phân quyền' },
  ];
  if (user?.role === 'student') links.push({ href: '/hoc-vien', label: 'Học tập' });
  if (user?.role === 'teacher') links.push({ href: '/giao-vien-panel', label: 'Khu giáo viên' });
  if (user?.role === 'admin') links.push({ href: '/admin', label: 'Quản trị' });
  return links;
}

export function Header() {
  const { user, cart } = useStore();
  const pathname = usePathname();
  const links = useLinks();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center border-b border-line bg-white">
      <Container className="flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-ink no-underline">
          <Logo />
          <span>
            SkyBand<span className="ml-1 text-[15px] font-normal tracking-normal text-graphite">IELTS</span>
          </span>
        </Link>
        <nav className="hidden gap-1.5 lg:flex" aria-label="Điều hướng chính">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={cn('px-3 py-2 text-[15px] font-medium no-underline', isActive(l.href) ? 'text-ink shadow-[inset_0_-2px_0_#D2263A]' : 'text-graphite hover:text-ink')}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-0.5 sm:gap-2">
          {(!user || user.role === 'student') && (
            <Button asChild variant="ghost" size="icon" className="relative">
              <Link href="/gio-hang" aria-label={`Giỏ hàng, ${cart.length} khóa`}>
                <ShoppingCart />
                <CountDot n={cart.length} />
              </Link>
            </Button>
          )}
          <NotificationBell />
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                <Link href="/dang-nhap">Đăng nhập</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/dang-ky">Đăng ký</Link>
              </Button>
            </>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Mở menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Logo size={24} /> SkyBand IELTS
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Điều hướng chính">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={cn('rounded-lg px-3 py-2.5 text-base font-medium no-underline', isActive(l.href) ? 'bg-hl-paper text-ink shadow-[inset_3px_0_0_#D2263A]' : 'text-graphite hover:bg-tint')}
                  >
                    {l.label}
                  </Link>
                ))}
                {!user && (
                  <Link href="/dang-nhap" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-base font-medium text-graphite no-underline hover:bg-tint">
                    Đăng nhập
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}

export function Footer() {
  const col = 'flex flex-col gap-2';
  const a = 'text-[#a9b4cf] no-underline hover:text-white';
  return (
    <footer className="bg-ink-deep pt-14 text-sm text-[#a9b4cf]">
      <Container className="grid gap-8 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className={col}>
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-semibold text-white no-underline">
            <Logo />
            <span>
              SkyBand<span className="ml-1 text-[15px] font-normal text-[#b9c4dd]">IELTS</span>
            </span>
          </Link>
          <p className="max-w-xs">Học IELTS online với bài giảng video, hỏi đáp trực tiếp với giáo viên và chấm chữa Writing, Speaking.</p>
        </div>
        <div className={col}>
          <h5 className="mb-1.5 font-medium text-white">Khóa học</h5>
          <Link className={a} href="/khoa-hoc/ielts-foundation-0-4-5">Foundation 0 → 4.5</Link>
          <Link className={a} href="/khoa-hoc/ielts-writing-6-5">Writing 6.5+</Link>
          <Link className={a} href="/khoa-hoc/ielts-speaking-7-0">Speaking 7.0</Link>
          <Link className={a} href="/khoa-hoc/ielts-listening-reading-7-0">Listening & Reading</Link>
        </div>
        <div className={col}>
          <h5 className="mb-1.5 font-medium text-white">Hỗ trợ</h5>
          <Link className={a} href="/kiem-tra-dau-vao">Làm bài test đầu vào</Link>
          <Link className={a} href="/chinh-sach">Chính sách hoàn tiền</Link>
          <Link className={a} href="/chinh-sach">Bảo mật thông tin</Link>
          <Link className={a} href="/phan-quyen">Phân quyền hệ thống</Link>
        </div>
        <div className={col}>
          <h5 className="mb-1.5 font-medium text-white">Liên hệ</h5>
          <span>Hotline: 0900 000 000</span>
          <span>Email: hotro@example.com</span>
          <span>Địa chỉ: cập nhật theo thông tin trung tâm</span>
        </div>
      </Container>
      <Container className="mt-10 border-t border-[#1f2b57] py-4 text-[12.5px]">© 2026 SkyBand IELTS. Bản demo: tên thương hiệu, hình ảnh và số liệu là minh họa.</Container>
    </footer>
  );
}
