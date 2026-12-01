'use client';

import { Check, CircleCheck, Copy, CreditCard, LoaderCircle, QrCode, ShieldCheck, ShoppingCart, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState, type FormEvent, type JSX, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, CoursePhoto, Logo, Photo } from '@/components/site/art';
import { alertErr, cn, Container, Empty, PageHead, Panel } from '@/components/site/kit';
import { PHOTOS } from '@/lib/images';
import { can, ROLE_LABEL } from '@/lib/permissions';
import { DEMO_PASSWORD } from '@/lib/seed';
import { fmtDate, fmtTime, useStore, vnd } from '@/lib/store';
import { useCartCourses } from './public';

const homeFor = (role?: string) => (role === 'admin' ? '/admin' : role === 'teacher' ? '/giao-vien-panel' : '/hoc-vien');

/** Bố cục trang tài khoản: ảnh bên trái (màn hình lớn), biểu mẫu bên phải */
function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-104px)] bg-tint lg:grid-cols-[1fr_minmax(480px,560px)]">
      <div className="relative hidden lg:block">
        <Photo src={PHOTOS.hero} alt="Học viên viết bài bên cửa sổ" className="absolute! inset-0" position="center 35%" sizes="50vw" priority />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-deep/85 to-transparent p-10 text-white">
          <p className="m-0 max-w-md font-hand text-[26px] leading-snug text-white">&quot;Mỗi bài Writing đều được cô chữa từng câu. Mình biết chính xác mình mất điểm ở đâu.&quot;</p>
          <span className="mt-2 block text-sm text-[#c3cce2]">Hoàng Yến, band 5.5 lên 7.0 (nhận xét minh họa)</span>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <Panel className="flex w-full max-w-[440px] flex-col gap-4 p-8">{children}</Panel>
      </div>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-graphite">
        {label}
      </Label>
      {children}
    </div>
  );
}

export function LoginView() {
  const { db, actions } = useStore();
  const router = useRouter();
  const back = useSearchParams().get('next');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = actions.login(email, pw);
    if (!r.ok) return setErr(r.error);
    const u = db.users.find((x) => x.id === r.id);
    router.push(back || homeFor(u?.role));
  };
  const demo = ['u-minhanh', 'u-lan', 'u-huy', 'u-admin'].map((id) => db.users.find((u) => u.id === id)!).filter(Boolean);

  return (
    <AuthShell>
      <div className="text-center">
        <Logo size={44} className="mx-auto" />
        <h2 className="mt-3 text-2xl">Đăng nhập</h2>
        <p className="text-muted-foreground">Chào mừng bạn quay lại SkyBand IELTS</p>
      </div>
      <Button variant="outline" className="w-full" type="button" onClick={() => setErr('Đăng nhập Google sẽ hoạt động ở bản chính thức. Dùng tài khoản demo bên dưới.')}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Tiếp tục với Google
      </Button>
      <div className="flex items-center gap-3 text-[13px] text-muted-foreground before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">hoặc</div>
      <form onSubmit={submit} className="flex flex-col gap-3.5">
        <Field id="email" label="Email">
          <Input id="email" className="h-10" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@vidu.com" required />
        </Field>
        <Field id="pw" label="Mật khẩu">
          <Input id="pw" className="h-10" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mật khẩu của bạn" required />
        </Field>
        {err && (
          <div className={alertErr} role="alert">
            {err}
          </div>
        )}
        <Button size="lg" className="w-full">
          Đăng nhập
        </Button>
      </form>
      <p className="m-0 text-center text-sm">
        Chưa có tài khoản? <Link href="/dang-ky">Đăng ký miễn phí</Link>
      </p>
      <div className="flex flex-col gap-1.5 border-t border-line pt-3.5">
        <p className="text-[13.5px]">
          <b>Tài khoản demo.</b> Bấm một tài khoản để điền sẵn, mật khẩu chung là <code>{DEMO_PASSWORD}</code>.
        </p>
        {demo.map((u) => (
          <button
            key={u.id}
            type="button"
            className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-2.5 py-2 text-left hover:border-ink"
            onClick={() => {
              setEmail(u.email);
              setPw(DEMO_PASSWORD);
              setErr('');
            }}
          >
            <Avatar name={u.name} v={u.avatar} size={30} />
            <span className="flex flex-col text-[13.5px] leading-tight">
              <b className="font-medium text-ink">{u.name}</b>
              <small className="text-xs text-muted-foreground">
                {ROLE_LABEL[u.role]}, {u.email}
              </small>
            </span>
          </button>
        ))}
      </div>
    </AuthShell>
  );
}

export function RegisterView() {
  const { actions } = useStore();
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', pw: '', agree: false });
  const [err, setErr] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.agree) return setErr('Đánh dấu đồng ý với điều khoản và chính sách bảo mật để tiếp tục.');
    const r = actions.register(f.name, f.email, f.pw);
    if (!r.ok) return setErr(r.error);
    router.push('/khoa-hoc');
  };
  return (
    <AuthShell>
      <div className="text-center">
        <Logo size={44} className="mx-auto" />
        <h2 className="mt-3 text-2xl">Tạo tài khoản học viên</h2>
        <p className="text-muted-foreground">Miễn phí, học thử bài đầu tiên của mọi khóa học</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3.5">
        <Field id="name" label="Họ và tên">
          <Input id="name" className="h-10" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nguyễn Văn A" />
        </Field>
        <Field id="email" label="Email">
          <Input id="email" className="h-10" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="email@vidu.com" />
        </Field>
        <Field id="pw" label="Mật khẩu">
          <Input id="pw" className="h-10" type="password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} placeholder="Tối thiểu 6 ký tự" />
        </Field>
        <div className="flex items-start gap-2.5 text-[13.5px]">
          <Checkbox id="agree" className="mt-0.5" checked={f.agree} onCheckedChange={(v) => setF({ ...f, agree: v === true })} />
          <Label htmlFor="agree" className="block font-normal leading-relaxed">
            Tôi đồng ý với <Link href="/chinh-sach">Điều khoản sử dụng</Link> và <Link href="/chinh-sach">Chính sách bảo mật</Link> (theo Nghị định 13/2023/NĐ-CP).
          </Label>
        </div>
        {err && (
          <div className={alertErr} role="alert">
            {err}
          </div>
        )}
        <Button size="lg" className="w-full">
          Tạo tài khoản
        </Button>
      </form>
      <p className="m-0 text-center text-sm">
        Đã có tài khoản? <Link href="/dang-nhap">Đăng nhập</Link>
      </p>
      <p className="m-0 text-center text-[12.5px] text-muted-foreground">Giáo viên không tự đăng ký: tài khoản giáo viên do quản trị viên cấp quyền.</p>
    </AuthShell>
  );
}

function FakeQR({ seed }: { seed: string }) {
  // Mô phỏng mã VietQR (không quét được)
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: JSX.Element[] = [];
  const n = 25;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (finder) continue;
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >> 16) & 1) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  const Finder = ({ x, y }: { x: number; y: number }) => (
    <g>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width="188" height="188" className="rounded-lg border border-line" aria-label="Mã QR chuyển khoản (mô phỏng)">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" />
      <g fill="#13204A">
        {cells}
        <Finder x={0} y={0} />
        <Finder x={n - 7} y={0} />
        <Finder x={0} y={n - 7} />
      </g>
    </svg>
  );
}

function CopyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <div className="min-w-0">
        <small className="block text-[12.5px] text-muted-foreground">{label}</small>
        <b className={cn('font-semibold text-ink', mono && 'tracking-wide')}>{value}</b>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(done && 'border-ok text-ok')}
        onClick={() => {
          navigator.clipboard?.writeText(value).catch(() => {});
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? <Check /> : <Copy />} {done ? 'Đã chép' : 'Sao chép'}
      </Button>
    </div>
  );
}

const STEPS = ['Chọn khóa học', 'Thanh toán', 'Ngân hàng xác nhận', 'Kích hoạt khóa học'];

function Stepper({ step }: { step: number }) {
  return (
    <ol className="m-0 mb-6 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm">
      {STEPS.map((s, i) => (
        <li key={s} className={cn('flex items-center gap-2', i <= step ? 'text-ink' : 'text-muted-foreground')} aria-current={i === step ? 'step' : undefined}>
          <span className={cn('grid size-6 place-items-center rounded-full text-xs font-semibold transition-colors', i < step ? 'bg-ok text-white' : i === step ? 'bg-ink text-white' : 'border border-line bg-white')}>
            {i < step ? <Check className="size-3.5" /> : i + 1}
          </span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export function CartView() {
  const { db, user, actions } = useStore();
  const items = useCartCourses();
  const router = useRouter();
  const [method, setMethod] = useState<'qr' | 'card'>('qr');
  const [step, setStep] = useState<'cart' | 'pay' | 'wait' | 'done'>('cart');
  const [err, setErr] = useState('');
  const [orderId, setOrderId] = useState('');
  const owned = items.filter((c) => user && !can.buyCourse(db, user, c));
  const payable = items.filter((c) => !owned.includes(c));
  const total = payable.reduce((s, c) => s + c.price, 0);
  // Mã đơn tạm, dùng làm nội dung chuyển khoản để ngân hàng đối soát tự động
  const pendingCode = useMemo(() => `DH${1048 + db.orders.length}`, [db.orders.length]);
  const transferNote = `SKB ${pendingCode}`;
  const stepIdx = step === 'cart' ? 0 : step === 'pay' ? 1 : step === 'wait' ? 2 : 3;

  if (step === 'done') {
    const order = db.orders.find((o) => o.id === orderId);
    return (
      <Container className="max-w-2xl py-16 text-center">
        <Stepper step={3} />
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="mx-auto mb-3 grid size-24 place-items-center rounded-full bg-ok-soft text-ok">
          <CircleCheck className="size-14" />
        </motion.div>
        <h2 className="text-2xl">Thanh toán thành công</h2>
        <p className="text-muted-foreground">
          Đơn hàng <b className="text-ink">{orderId}</b> trị giá {order && vnd(order.total)}. Khóa học đã được kích hoạt và email xác nhận đã được gửi tới {user?.email}.
        </p>
        <Button asChild size="lg">
          <Link href="/hoc-vien">Vào học ngay</Link>
        </Button>
      </Container>
    );
  }

  return (
    <>
      <PageHead title={step === 'cart' ? 'Giỏ hàng' : 'Thanh toán'} sub={step === 'cart' ? `${items.length} khóa học trong giỏ` : 'Chuyển khoản QR được xác nhận tự động trong vài giây'} />
      <Container className="pb-16 pt-7">
        {items.length > 0 && <Stepper step={stepIdx} />}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_370px]">
          <div className="min-w-0">
            {items.length === 0 ? (
              <Empty
                title="Giỏ hàng trống"
                text="Chưa biết chọn khóa nào? Làm bài test 5 phút để được gợi ý."
                action={
                  <Button asChild>
                    <Link href="/kiem-tra-dau-vao">Làm bài test đầu vào</Link>
                  </Button>
                }
              />
            ) : step === 'cart' ? (
              <Panel>
                <AnimatePresence initial={false}>
                  {items.map((c) => (
                    <motion.div key={c.id} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-4 overflow-hidden border-b border-line px-[18px] py-4 last:border-b-0">
                      <CoursePhoto skill={c.skill} className="aspect-[3/2] w-[84px] shrink-0 rounded-lg sm:w-[120px]" sizes="120px" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/khoa-hoc/${c.slug}`} className="font-semibold">
                          {c.title}
                        </Link>
                        <p className="m-0 text-[13.5px] text-muted-foreground">
                          Khai giảng {fmtDate(c.startDate)}, {c.schedule.toLowerCase()}
                        </p>
                        {owned.includes(c) && <Badge variant="amber">Bạn đã sở hữu khóa học này</Badge>}
                      </div>
                      <b className="whitespace-nowrap text-ink">{vnd(c.price)}</b>
                      <Button variant="ghost" size="icon" className="hover:bg-pen-soft hover:text-pen" aria-label={`Xóa ${c.title} khỏi giỏ`} onClick={() => actions.removeFromCart(c.id)}>
                        <Trash2 />
                      </Button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Panel>
            ) : (
              <Panel className="p-[22px]">
                <div className="mb-[18px] grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Phương thức thanh toán">
                  {(
                    [
                      ['qr', <QrCode key="q" />, 'Chuyển khoản QR', 'Mọi ngân hàng, xác nhận tự động'],
                      ['card', <CreditCard key="c" />, 'Thẻ ATM, Visa, Master', 'Qua cổng thanh toán'],
                    ] as const
                  ).map(([id, icon, t, d]) => (
                    <button
                      key={id}
                      role="radio"
                      aria-checked={method === id}
                      className={cn('flex items-center gap-3 rounded-xl border-[1.5px] p-3.5 text-left transition-colors', method === id ? 'border-ink bg-tint' : 'border-line bg-white hover:border-input')}
                      onClick={() => setMethod(id)}
                      disabled={step === 'wait'}
                    >
                      <span className="shrink-0 text-ink">{icon}</span>
                      <span className="flex flex-col">
                        <b className="font-semibold text-ink">{t}</b>
                        <small className="text-[12.5px] text-muted-foreground">{d}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  {method === 'qr' ? (
                    <motion.div key="qr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-wrap items-start gap-6 rounded-xl bg-tint p-5">
                      <div className="flex flex-col items-center gap-2">
                        <FakeQR seed={transferNote} />
                        <small className="text-[12.5px] text-muted-foreground">Quét bằng app ngân hàng</small>
                      </div>
                      <div className="min-w-[220px] flex-1">
                        <CopyField label="Ngân hàng" value="Ngân hàng ABC (minh họa)" />
                        <CopyField label="Số tài khoản" value="0000 1234 5678" mono />
                        <CopyField label="Số tiền" value={vnd(total)} />
                        <CopyField label="Nội dung chuyển khoản (bắt buộc)" value={transferNote} mono />
                        <p className="mb-0 mt-2 text-[12.5px] text-muted-foreground">Giữ nguyên nội dung chuyển khoản để hệ thống đối soát. Bản chính thức nhận tín hiệu từ PayOS hoặc SePay và kích hoạt khóa học tự động.</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-2.5 rounded-lg border border-rule bg-tint px-3.5 py-3 text-sm text-ink">
                      <ShieldCheck className="mt-0.5 size-[18px] shrink-0" /> Bạn sẽ được chuyển sang trang bảo mật của cổng thanh toán (VNPay hoặc Stripe) để nhập thông tin thẻ. Website không lưu thông tin thẻ.
                    </motion.div>
                  )}
                </AnimatePresence>
                {step === 'wait' && (
                  <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#f1df8a] bg-hl-paper px-3.5 py-3 text-sm text-[#5c4a00]" role="status">
                    <LoaderCircle className="size-[18px] animate-spin" /> Đang chờ ngân hàng xác nhận giao dịch {transferNote}…
                  </div>
                )}
                {err && <div className={cn(alertErr, 'mt-3')}>{err}</div>}
              </Panel>
            )}
          </div>

          {items.length > 0 && (
            <Panel as="div" className="flex flex-col gap-2.5 p-[22px] lg:sticky lg:top-[84px]">
              <h3 className="text-lg">Tóm tắt đơn hàng</h3>
              {step !== 'cart' && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mã đơn</span>
                  <b className="text-ink">{pendingCode}</b>
                </div>
              )}
              {payable.map((c) => (
                <div className="flex justify-between gap-3 text-sm" key={c.id}>
                  <span>{c.title}</span>
                  <span className="whitespace-nowrap">{vnd(c.price)}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Giảm giá</span>
                <span>0đ</span>
              </div>
              <hr className="my-1 border-line" />
              <div className="flex justify-between text-lg">
                <b className="font-semibold text-ink">Tổng cộng</b>
                <b className="font-semibold text-ink">{vnd(total)}</b>
              </div>
              {step === 'cart' ? (
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!payable.length}
                  onClick={() => {
                    if (!user) return router.push('/dang-nhap?next=/gio-hang');
                    if (user.role !== 'student') return setErr('Chỉ tài khoản học viên mới mua được khóa học.');
                    setStep('pay');
                  }}
                >
                  <ShoppingCart /> Thanh toán
                </Button>
              ) : (
                <>
                  <Button
                    size="lg"
                    className="w-full"
                    disabled={step === 'wait'}
                    onClick={() => {
                      setErr('');
                      setStep('wait');
                      setTimeout(() => {
                        const r = actions.checkout(method);
                        if (!r.ok) {
                          setErr(r.error);
                          setStep('pay');
                        } else {
                          setOrderId(r.id!);
                          setStep('done');
                        }
                      }, 1800);
                    }}
                  >
                    {step === 'wait' ? (
                      <>
                        <LoaderCircle className="animate-spin" /> Đang xác nhận
                      </>
                    ) : method === 'qr' ? (
                      'Tôi đã chuyển khoản (mô phỏng)'
                    ) : (
                      'Thanh toán qua cổng (mô phỏng)'
                    )}
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => setStep('cart')} disabled={step === 'wait'}>
                    Quay lại giỏ hàng
                  </Button>
                </>
              )}
              {err && step === 'cart' && <div className={alertErr}>{err}</div>}
              <p className="m-0 text-[12.5px] text-muted-foreground">Hoàn tiền 100% trong 7 ngày nếu chưa học quá 20% khóa học.</p>
            </Panel>
          )}
        </div>
      </Container>
    </>
  );
}

export function NotificationsView() {
  const { db, user, actions, ready } = useStore();
  const router = useRouter();
  if (!ready) return <div className="min-h-[50vh]" />;
  if (!user)
    return (
      <Container className="py-20">
        <Empty
          title="Đăng nhập để xem thông báo"
          action={
            <Button asChild>
              <Link href="/dang-nhap?next=/thong-bao">Đăng nhập</Link>
            </Button>
          }
        />
      </Container>
    );
  const mine = db.notifications.filter((n) => n.userId === user.id);
  return (
    <>
      <PageHead title="Thông báo" sub={`${mine.filter((n) => !n.read).length} chưa đọc`}>
        <Button variant="outline" onClick={() => actions.markRead()}>
          Đánh dấu tất cả đã đọc
        </Button>
      </PageHead>
      <Container className="max-w-[760px] pb-16 pt-7">
        {mine.length === 0 ? (
          <Empty title="Chưa có thông báo" />
        ) : (
          <Panel>
            {mine.map((n) => (
              <button
                key={n.id}
                className={cn('flex w-full items-center gap-3 border-b border-line px-[18px] py-3.5 text-left last:border-b-0 hover:bg-tint', !n.read && 'bg-hl-paper')}
                onClick={() => {
                  actions.markRead(n.id);
                  router.push(n.link);
                }}
              >
                <span className={cn('size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-pen')} />
                <span className="min-w-0 flex-1">{n.text}</span>
                <small className="whitespace-nowrap text-muted-foreground">{fmtTime(n.date)}</small>
              </button>
            ))}
          </Panel>
        )}
      </Container>
    </>
  );
}
