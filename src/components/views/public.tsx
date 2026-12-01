'use client';

import { BookOpenCheck, Calendar, CircleCheck, CirclePlay, ClipboardList, Clock, Lock, Mic, ShieldCheck, Star, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, CoursePhoto, EssaySheet, Photo } from '@/components/site/art';
import { bandFrom, chipCls, cn, Container, credential, Empty, PageHead, Panel, STATUS_LABEL, useTeacher, useVisibleCourses } from '@/components/site/kit';
import { PHOTOS } from '@/lib/images';
import { can, isEnrolled } from '@/lib/permissions';
import { fmtDate, useStore, vnd } from '@/lib/store';
import type { Course } from '@/lib/types';

const sectionHead = 'mb-8 grid items-end gap-3 lg:grid-cols-2 lg:gap-8';
const h2 = 'm-0 text-[25px] leading-tight md:text-[30px]';
const lede = 'm-0 max-w-[52ch] text-graphite';

export function CourseCard({ c }: { c: Course }) {
  const t = useTeacher(c.teacherId);
  const lessons = c.modules.reduce((s, m) => s + m.lessons.length, 0);
  return (
    <Link href={`/khoa-hoc/${c.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white text-foreground no-underline transition-colors hover:border-ink">
      <div className="relative aspect-[3/2]">
        <CoursePhoto skill={c.skill} alt={c.title} className="absolute inset-0" />
        <span className="absolute bottom-3 left-3 rounded-md bg-white px-2 py-1 text-[13px] font-semibold text-ink">Band {c.target}</span>
        {c.status !== 'open' && (
          <span className="absolute left-3 top-3">
            <Badge variant={STATUS_LABEL[c.status].tone}>{STATUS_LABEL[c.status].label}</Badge>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-[18px] pb-[18px] pt-4">
        <h3 className="m-0 text-lg">{c.title}</h3>
        <p className="m-0 line-clamp-2 text-sm text-muted-foreground">{c.short}</p>
        <dl className="mt-1.5 grid grid-cols-[auto_auto] justify-start gap-x-5 gap-y-2">
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Giáo viên</dt>
            <dd className="m-0 text-[13.5px] font-medium text-ink">{t?.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Đầu vào</dt>
            <dd className="m-0 text-[13.5px] font-medium text-ink">{c.level}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Bài giảng</dt>
            <dd className="m-0 text-[13.5px] font-medium text-ink">{lessons} bài</dd>
          </div>
        </dl>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
          <span className="flex flex-wrap items-baseline gap-2">
            <b className="text-lg font-semibold text-ink">{vnd(c.price)}</b>
            {c.oldPrice && <s className="text-[13px] text-muted-foreground">{vnd(c.oldPrice)}</s>}
          </span>
          {c.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-[13.5px] text-[#a26a00]">
              <Star className="size-3.5" fill="currentColor" /> {c.rating}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Thước band 0–9: mỗi khóa là một đoạn từ band đầu vào tới band mục tiêu */
export function BandRuler({ courses, highlight }: { courses: Course[]; highlight?: number }) {
  const router = useRouter();
  const sorted = [...courses].sort((a, b) => bandFrom(a.level) - bandFrom(b.level));
  return (
    <div className="border-t-2 border-ink" role="list">
      <div className="relative h-[34px] border-b border-line md:ml-[304px]" aria-hidden>
        {Array.from({ length: 10 }, (_, t) => (
          <span key={t} className="absolute top-2 -translate-x-1/2 text-[13px] tabular-nums text-graphite" style={{ left: `${(t / 9) * 100}%` }}>
            {t}
          </span>
        ))}
        {highlight !== undefined && <span className="absolute -bottom-px h-[3px] w-3 -translate-x-1/2 rounded bg-pen" style={{ left: `${(highlight / 9) * 100}%` }} />}
      </div>
      {sorted.map((c) => {
        const from = c.level.includes('Mất gốc') ? 0 : bandFrom(c.level);
        const to = bandFrom(c.target);
        const fits = highlight !== undefined && highlight >= from - 0.25 && highlight < to;
        return (
          <button
            key={c.id}
            role="listitem"
            className={cn('group grid w-full items-center gap-2 border-b border-line py-4 text-left hover:bg-tint md:grid-cols-[280px_1fr] md:gap-6', fits && 'bg-hl-paper')}
            onClick={() => router.push(`/khoa-hoc/${c.slug}`)}
          >
            <span>
              <b className="block text-base font-semibold text-ink">
                {c.title.replace(' (sắp mở)', '')} {fits && <Badge variant="amber">Phù hợp với bạn</Badge>}
              </b>
              <small className="text-[13.5px] text-muted-foreground">
                {c.level} lên {c.target}
                {c.status !== 'open' ? ', sắp mở' : ''}
              </small>
            </span>
            <span className="ruler-track relative h-7 border-r border-line">
              <span
                className={cn(
                  'absolute top-1 flex h-5 min-w-[46px] items-center justify-between rounded px-[7px] text-xs tabular-nums transition-colors',
                  c.status === 'draft' ? 'border-[1.5px] border-dashed border-ink text-ink' : 'bg-ink text-white group-hover:bg-pen',
                )}
                style={{ left: `${(from / 9) * 100}%`, width: `${((to - from) / 9) * 100}%` }}
              >
                <i className="not-italic">{from}</i>
                <i className="not-italic">{to}</i>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function CriteriaBars({ rows }: { rows: [string, number][] }) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[1fr_90px_32px] items-center gap-2.5 text-[13.5px]">
          <span>{k}</span>
          <span className="h-1.5 overflow-hidden rounded bg-[#e4e8f0]">
            <span className="block h-full rounded bg-ink" style={{ width: `${(v / 9) * 100}%` }} />
          </span>
          <b className="font-semibold tabular-nums text-ink">{v.toFixed(1)}</b>
        </div>
      ))}
    </div>
  );
}

export function HomeView() {
  const courses = useVisibleCourses();
  const open = courses.filter((c) => c.status === 'open');
  const { db } = useStore();
  const teachers = db.users.filter((u) => u.role === 'teacher');
  return (
    <>
      <section className="overflow-hidden border-b border-line pb-12 pt-9 lg:pb-[88px] lg:pt-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div>
            <h1 className="mb-[22px] max-w-[17ch] text-[36px] leading-[1.08] tracking-[-0.028em] lg:text-[52px]">Học IELTS online, bài nào cũng có giáo viên chữa.</h1>
            <p className="mb-7 max-w-[46ch] text-[16.5px] leading-relaxed text-graphite lg:text-lg">
              Xem bài giảng theo lộ trình, hỏi giáo viên ngay dưới từng bài, nộp bài Writing và ghi âm Speaking để được chấm theo 4 tiêu chí của giám khảo.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/kiem-tra-dau-vao">
                  <ClipboardList /> Làm bài test đầu vào
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/khoa-hoc">Xem các khóa học</Link>
              </Button>
            </div>
            <p className="mt-6 max-w-[46ch] text-sm text-muted-foreground">Test 10 câu, khoảng 5 phút, biết ngay band ước tính và khóa phù hợp. Hơn 1.500 học viên đã học, band đầu ra trung bình 7.0.</p>
          </div>
          <div className="relative lg:min-h-[650px]">
            <Photo src={PHOTOS.hero} alt="Học viên viết bài luận bằng bút đỏ bên cửa sổ" priority sizes="(max-width: 1024px) 0px, 360px" className="absolute! right-0 top-0 hidden aspect-[4/5] w-[62%] rounded-xl lg:block" position="center 30%" />
            {/* Giữ cố định 440px để các ghi chú bút đỏ khớp đúng dòng */}
            <EssaySheet className="w-full max-w-[440px] lg:absolute lg:bottom-0 lg:left-0 lg:w-[440px]" />
          </div>
        </Container>
      </section>

      <section className="py-14 lg:py-20">
        <Container>
          <div className={sectionHead}>
            <h2 className={h2}>Bạn đang ở band nào?</h2>
            <p className={lede}>
              Mỗi khóa học bắt đầu từ một mức band và đưa bạn tới mục tiêu cụ thể. Chưa biết band của mình? <Link href="/kiem-tra-dau-vao">Làm bài test 5 phút</Link>.
            </p>
          </div>
          <BandRuler courses={courses} />
        </Container>
      </section>

      <section className="bg-tint py-14 lg:py-20">
        <Container>
          <div className={sectionHead}>
            <h2 className={h2}>Bạn hỏi, giáo viên trả lời. Bạn nộp bài, giáo viên chấm.</h2>
            <p className={lede}>Mọi trao đổi diễn ra ngay trên website và được lưu lại, nên bạn luôn xem lại được giáo viên đã góp ý những gì.</p>
          </div>
          <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr]">
            <figure className="m-0">
              <div className="flex min-h-[236px] flex-col gap-3 rounded-xl border border-line bg-white p-[18px]">
                <div className="max-w-[92%] rounded-xl rounded-bl bg-tint px-3 py-2.5">
                  <b className="text-[13px] font-semibold text-ink">Minh Anh</b>
                  <p className="mb-0 mt-1 text-[14.5px]">Cô ơi, mở bài Task 2 có cần paraphrase lại cả đề không ạ?</p>
                </div>
                <div className="max-w-[92%] self-end rounded-xl rounded-tl border border-l-[3px] border-line border-l-pen bg-white px-3 py-2.5">
                  <b className="text-[13px] font-semibold text-ink">Cô Thu Lan</b>
                  <p className="mb-0 mt-1 text-[14.5px]">Em paraphrase một câu ngắn để giới thiệu chủ đề, câu thứ hai nêu quan điểm. Mở bài 2–3 câu là đủ.</p>
                </div>
              </div>
              <figcaption className="mt-3.5 max-w-[36ch] text-[14.5px] text-graphite">Hỏi ngay dưới bài giảng. Giáo viên phụ trách nhận thông báo và trả lời trong ngày.</figcaption>
            </figure>
            <figure className="m-0">
              <div className="min-h-[236px] rounded-xl border border-line bg-white p-[18px]">
                <CriteriaBars rows={[['Task Response', 6.5], ['Coherence & Cohesion', 7], ['Lexical Resource', 6.5], ['Grammar', 6]]} />
                <p className="mb-0 mt-3.5 font-hand text-[19px] leading-tight text-pen">Ý rõ, bố cục tốt. Sửa lỗi mạo từ là lên 7.0!</p>
              </div>
              <figcaption className="mt-3.5 max-w-[36ch] text-[14.5px] text-graphite">Bài Writing được chấm theo 4 tiêu chí như phòng thi, kèm chú thích bút đỏ ngay trên từng câu.</figcaption>
            </figure>
            <figure className="m-0">
              <div className="min-h-[236px] rounded-xl border border-line bg-white p-[18px]">
                <div className="mb-3 flex items-center gap-3 rounded-full border border-line px-3 py-2.5">
                  <span className="grid size-[38px] shrink-0 place-items-center rounded-full bg-pen text-white">
                    <Mic className="size-[18px]" />
                  </span>
                  <span className="flex h-8 flex-1 items-center gap-[3px]" aria-hidden>
                    {[8, 14, 22, 12, 26, 18, 30, 16, 24, 10, 20, 28, 14, 22, 9, 17, 25, 12, 19, 8].map((h, i) => (
                      <i key={i} className="w-[3.5px] rounded-sm bg-ink" style={{ height: h }} />
                    ))}
                  </span>
                  <span className="text-[13px] tabular-nums text-graphite">1:48</span>
                </div>
                <p className="text-[13.5px] text-muted-foreground">Part 2: Describe a place you visited</p>
                <p className="mb-0 mt-3.5 font-hand text-[19px] leading-tight text-pen">Ngữ điệu tự nhiên hơn rồi. Chú ý âm cuối /s/ ở &quot;places&quot;.</p>
              </div>
              <figcaption className="mt-3.5 max-w-[36ch] text-[14.5px] text-graphite">Ghi âm Speaking ngay trên trình duyệt. Giáo viên nghe lại và góp ý phát âm.</figcaption>
            </figure>
          </div>
        </Container>
      </section>

      <section className="py-14 lg:py-20">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className={h2}>Khóa học đang mở đăng ký</h2>
            <Button asChild variant="outline">
              <Link href="/khoa-hoc">Xem tất cả khóa học</Link>
            </Button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {open.slice(0, 4).map((c) => (
              <CourseCard key={c.id} c={c} />
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-tint py-14 lg:py-20">
        <Container>
          <div className={sectionHead}>
            <h2 className={h2}>Mỗi khóa có một giáo viên phụ trách</h2>
            <p className={lede}>Người dạy bạn cũng là người trả lời câu hỏi và chấm bài cho bạn, từ buổi đầu đến buổi cuối.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {teachers.map((t) => (
              <article key={t.id} className="flex flex-col gap-4 border-t-2 border-ink pt-5 sm:flex-row">
                <Avatar name={t.name} v={t.avatar} size={72} />
                <div>
                  <h3 className="m-0 text-lg">{t.name}</h3>
                  <p className="mb-2.5 mt-0.5 text-sm text-graphite">
                    {t.title}, {credential(t.band)}
                  </p>
                  <p className="m-0">{t.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 lg:py-20">
        <Container>
          <h2 className={cn(h2, 'mb-8')}>Học viên kể lại</h2>
          <div className="mb-4 grid gap-8 md:grid-cols-3">
            {[
              { n: 'Hoàng Yến', b: '5.5 lên 7.0', q: 'Mỗi bài Writing đều được cô chữa từng câu. Mình biết chính xác mình mất điểm ở đâu.' },
              { n: 'Quang Minh', b: '6.0 lên 7.5', q: 'Hỏi gì dưới bài giảng cũng được thầy trả lời trong ngày, không phải đợi đến buổi sau.' },
              { n: 'Thảo Vy', b: '5.0 lên 6.5', q: 'Ghi âm Speaking rất tiện. Mình luyện lúc nào rảnh rồi gửi cho cô nghe.' },
            ].map((q) => (
              <figure key={q.n} className="m-0 border-l-2 border-rule pl-[18px]">
                <blockquote className="m-0 font-serif text-lg italic leading-relaxed text-ink">{q.q}</blockquote>
                <figcaption className="mt-3 flex flex-wrap gap-2 text-sm">
                  <b className="font-semibold text-ink">{q.n}</b>
                  <span className="text-muted-foreground">Band {q.b}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="text-[12.5px] text-muted-foreground">Nhận xét minh họa cho bản demo.</p>
        </Container>
      </section>

      <section className="bg-ink text-white">
        <Container className="grid items-center gap-12 py-12 md:grid-cols-[1fr_0.9fr] md:py-16">
          <div>
            <h2 className="max-w-[18ch] text-[28px] text-white md:text-[32px]">Học thử miễn phí trước khi đăng ký</h2>
            <p className="mb-6 max-w-[44ch] text-[#c3cce2]">Tạo tài khoản là xem được bài giảng đầu tiên của mọi khóa học. Không cần thanh toán.</p>
            <Button asChild size="lg" variant="light">
              <Link href="/dang-ky">Tạo tài khoản miễn phí</Link>
            </Button>
          </div>
          <Photo src={PHOTOS.student} alt="Học viên luyện Speaking với micro và tai nghe" className="hidden aspect-[4/3] rounded-xl md:block" />
        </Container>
      </section>
    </>
  );
}

export function CoursesView() {
  const all = useVisibleCourses();
  const [skill, setSkill] = useState('all');
  const [q, setQ] = useState('');
  const list = all.filter((c) => (skill === 'all' || c.skill === skill) && c.title.toLowerCase().includes(q.toLowerCase()));
  const skills = [
    ['all', 'Tất cả'],
    ['foundation', 'Nền tảng'],
    ['writing', 'Writing'],
    ['speaking', 'Speaking'],
    ['listening', 'Listening & Reading'],
    ['intensive', 'Intensive'],
  ];
  return (
    <>
      <PageHead title="Khóa học IELTS" sub="Bài giảng đầu tiên của mỗi khóa đều học thử được miễn phí." />
      <Container className="pb-16 pt-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo kỹ năng">
            {skills.map(([id, label]) => (
              <button key={id} className={chipCls(skill === id)} aria-pressed={skill === id} onClick={() => setSkill(id)}>
                {label}
              </button>
            ))}
          </div>
          <Input className="h-10 sm:max-w-[280px]" placeholder="Tìm theo tên khóa học" aria-label="Tìm khóa học" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((c) => (
              <CourseCard key={c.id} c={c} />
            ))}
          </div>
        ) : (
          <Empty title="Không có khóa học khớp bộ lọc" text="Chọn kỹ năng khác hoặc xóa từ khóa tìm kiếm." />
        )}
      </Container>
    </>
  );
}

export function CourseDetailView() {
  const { slug } = useParams<{ slug: string }>();
  const { db, user, cart, actions, toast, ready } = useStore();
  const router = useRouter();
  const c = db.courses.find((x) => x.slug === slug);
  const t = useTeacher(c?.teacherId ?? '');

  if (!c || !can.viewCourse(db, user, c)) {
    if (!ready) return <div className="min-h-[60vh]" />;
    return (
      <Container className="py-20">
        <Empty
          title="Không tìm thấy khóa học"
          text="Khóa học không tồn tại hoặc chưa được công khai."
          action={
            <Button asChild>
              <Link href="/khoa-hoc">Xem khóa học khác</Link>
            </Button>
          }
        />
      </Container>
    );
  }
  const lessons = c.modules.flatMap((m) => m.lessons);
  const enrolled = isEnrolled(db, user, c.id);
  const canManage = can.editCourseContent(db, user, c);
  const firstFree = lessons.find((l) => l.free);

  const buy = () => {
    if (user && user.role !== 'student') return toast('Chỉ tài khoản học viên mới mua được khóa học.', 'err');
    actions.addToCart(c.id);
    router.push('/gio-hang');
  };

  return (
    <>
      <section className="bg-ink pb-12 pt-10 text-white">
        <Container>
          <div className="max-w-[700px]">
            <div className="mb-3 text-[13.5px] text-[#9eabca]">
              <Link href="/khoa-hoc" className="text-[#dfe5f3]">
                Khóa học
              </Link>{' '}
              / <span>{c.title}</span>
            </div>
            <h1 className="text-[28px] tracking-[-0.025em] text-white md:text-[38px]">{c.title}</h1>
            <p className="mb-6 text-[16.5px] text-[#c3cce2] md:text-lg">{c.short}</p>
            <ul className="m-0 flex list-none flex-wrap gap-x-[22px] gap-y-2 p-0 text-sm text-[#dfe5f3]">
              {c.rating > 0 && (
                <li className="inline-flex items-center gap-1.5">
                  <Star className="size-4" fill="currentColor" /> {c.rating} điểm đánh giá
                </li>
              )}
              <li className="inline-flex items-center gap-1.5">
                <Users className="size-4" /> {c.students} học viên
              </li>
              <li className="inline-flex items-center gap-1.5">
                <BookOpenCheck className="size-4" /> {lessons.length} bài giảng
              </li>
              <li>
                Đầu vào {c.level.toLowerCase()}, mục tiêu {c.target}
              </li>
            </ul>
            <div className="mt-[22px] flex items-center gap-3">
              <Avatar name={t?.name} v={t?.avatar} size={40} />
              <span>
                Giáo viên phụ trách <b>{t?.name}</b>
                <small className="block text-[#9eabca]">{t?.title}</small>
              </span>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid items-start gap-7 pb-16 pt-7 lg:grid-cols-[1fr_370px]">
        <div className="flex flex-col gap-[18px]">
          <Panel className="p-6">
            <h3 className="text-[19px]">Bạn sẽ đạt được</h3>
            <ul className="m-0 grid list-none gap-x-6 gap-y-2.5 p-0 sm:grid-cols-2">
              {c.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2">
                  <CircleCheck className="mt-[3px] size-[18px] shrink-0 text-pen" /> {o}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel className="p-6">
            <h3 className="text-[19px]">Giới thiệu khóa học</h3>
            <p className="m-0 max-w-[68ch]">{c.description}</p>
          </Panel>
          <Panel className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[19px]">Nội dung khóa học</h3>
              <span className="text-[13.5px] text-muted-foreground">
                {c.modules.length} chương, {lessons.length} bài
              </span>
            </div>
            <Accordion type="single" collapsible defaultValue={c.modules[0]?.id} className="mt-3.5 overflow-hidden rounded-lg border border-line">
              {c.modules.map((m) => (
                <AccordionItem key={m.id} value={m.id} className="border-line">
                  <AccordionTrigger className="rounded-none bg-tint px-4 py-3.5 text-[15px] text-ink hover:bg-[#e9eef6] hover:no-underline">
                    <span className="flex flex-1 items-center justify-between pr-2">
                      <b className="font-semibold">{m.title}</b>
                      <span className="text-[13.5px] font-normal text-muted-foreground">{m.lessons.length} bài</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-2 pt-1">
                    <ul className="m-0 list-none p-0">
                      {m.lessons.map((l) => {
                        const watchable = can.watchLesson(db, user, c, l.free);
                        return (
                          <li key={l.id} className="flex items-center justify-between gap-2.5 border-b border-line py-2.5 text-[14.5px] last:border-b-0">
                            <span className="flex flex-wrap items-center gap-2.5">
                              {watchable ? <CirclePlay className="size-4 text-ink" /> : <Lock className="size-[15px] text-muted-foreground" />}
                              {watchable ? <Link href={`/hoc/${c.slug}?bai=${l.id}`}>{l.title}</Link> : l.title}
                              {l.free && <Badge variant="green">Học thử</Badge>}
                            </span>
                            <span className="text-[13.5px] text-muted-foreground">{l.duration}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Panel>
          {t && (
            <Panel className="flex flex-col gap-[18px] p-6 sm:flex-row">
              <Avatar name={t.name} v={t.avatar} size={80} />
              <div>
                <h3 className="m-0 text-[19px]">{t.name}</h3>
                <p className="mb-2.5 mt-0.5 text-sm text-graphite">
                  {t.title}, {credential(t.band)}
                </p>
                <p className="m-0 max-w-[68ch]">{t.bio}</p>
              </div>
            </Panel>
          )}
        </div>

        <aside className="-order-1 lg:sticky lg:top-[84px] lg:order-none lg:-mt-[190px]">
          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-lift sm:grid sm:grid-cols-[minmax(0,300px)_1fr] lg:block">
            <CoursePhoto skill={c.skill} alt={c.title} className="aspect-video sm:aspect-auto sm:h-full lg:aspect-[16/10] lg:h-auto" />
            <div className="p-[22px]">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <b className="text-[30px] font-semibold tracking-tight text-ink">{vnd(c.price)}</b>
                {c.oldPrice && <s className="text-[15px] text-muted-foreground">{vnd(c.oldPrice)}</s>}
              </div>
              {c.oldPrice && <p className="mt-0.5 text-[13.5px] text-ok">Tiết kiệm {vnd(c.oldPrice - c.price)} khi đăng ký trước khai giảng</p>}
              <ul className="my-4 flex list-none flex-col gap-2 p-0 text-sm text-graphite">
                <li className="flex items-start gap-2">
                  <Calendar className="mt-[3px] size-4 shrink-0 text-ink" /> Khai giảng {fmtDate(c.startDate)}
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="mt-[3px] size-4 shrink-0 text-ink" /> {c.schedule}
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-[3px] size-4 shrink-0 text-ink" /> Hoàn tiền trong 7 ngày nếu chưa học quá 20%
                </li>
              </ul>
              <div className="flex flex-col gap-2">
                {enrolled ? (
                  <Button asChild size="lg" className="w-full">
                    <Link href={`/hoc/${c.slug}`}>Vào học</Link>
                  </Button>
                ) : canManage ? (
                  <Button asChild size="lg" className="w-full">
                    <Link href={`/hoc/${c.slug}`}>Xem nội dung khóa học</Link>
                  </Button>
                ) : c.status !== 'open' ? (
                  <Button size="lg" variant="secondary" className="w-full" disabled>
                    Chưa mở đăng ký
                  </Button>
                ) : (
                  <>
                    <Button size="lg" className="w-full" onClick={buy}>
                      {cart.includes(c.id) ? 'Mở giỏ hàng' : 'Đăng ký khóa học'}
                    </Button>
                    {firstFree && (
                      <Button asChild variant="outline" className="w-full">
                        <Link href={`/hoc/${c.slug}?bai=${firstFree.id}`}>
                          <CirclePlay /> Học thử bài đầu tiên
                        </Link>
                      </Button>
                    )}
                  </>
                )}
              </div>
              {canManage && !enrolled && <p className="mt-2 text-[12.5px] text-muted-foreground">Bạn đang xem với quyền {user?.role === 'admin' ? 'quản trị viên' : 'giáo viên phụ trách'}.</p>}
            </div>
          </div>
        </aside>
      </Container>
    </>
  );
}

export function TeachersView() {
  const { db } = useStore();
  const teachers = db.users.filter((u) => u.role === 'teacher');
  return (
    <>
      <PageHead title="Đội ngũ giáo viên" sub="Mỗi khóa học có một giáo viên phụ trách trả lời câu hỏi và chấm bài cho bạn." />
      <Container className="flex flex-col gap-[18px] pb-16 pt-7">
        {teachers.map((t) => {
          const courses = db.courses.filter((c) => c.teacherId === t.id && c.status === 'open');
          return (
            <Panel as="article" key={t.id} className="flex flex-col gap-[18px] p-6 sm:flex-row">
              <Avatar name={t.name} v={t.avatar} size={88} />
              <div className="min-w-0 flex-1">
                <h3 className="m-0 text-[19px]">{t.name}</h3>
                <p className="mb-2.5 mt-0.5 text-sm text-graphite">
                  {t.title}, {credential(t.band)}
                </p>
                <p className="max-w-[68ch]">{t.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {courses.map((c) => (
                    <Link key={c.id} href={`/khoa-hoc/${c.slug}`} className={chipCls()}>
                      {c.title}
                    </Link>
                  ))}
                </div>
              </div>
            </Panel>
          );
        })}
        <p className="text-[12.5px] text-muted-foreground">Ảnh chân dung giáo viên sẽ được thay bằng ảnh thật do trung tâm cung cấp.</p>
      </Container>
    </>
  );
}

export function PolicyView() {
  return (
    <>
      <PageHead title="Chính sách và điều khoản" sub="Nội dung mẫu, sẽ được thay bằng văn bản chính thức của trung tâm." />
      <Container className="max-w-[760px] pb-16 pt-7 [&_h3]:mt-6 [&_h3]:text-[19px] [&_p]:max-w-[68ch] [&_p]:text-graphite">
        <h3>Điều khoản sử dụng</h3>
        <p>Tài khoản chỉ dành cho một người sử dụng. Không chia sẻ tài khoản, ghi hình hoặc phát tán bài giảng. Video được đóng dấu thông tin học viên để bảo vệ bản quyền.</p>
        <h3>Chính sách hoàn tiền</h3>
        <p>Học viên được hoàn 100% học phí trong 7 ngày kể từ ngày thanh toán nếu đã học chưa quá 20% nội dung khóa học. Sau khi hoàn tiền, quyền truy cập khóa học bị thu hồi.</p>
        <h3>Bảo mật thông tin</h3>
        <p>Dữ liệu cá nhân được thu thập và xử lý theo Nghị định 13/2023/NĐ-CP. Học viên có quyền yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu của mình bất cứ lúc nào.</p>
      </Container>
    </>
  );
}

export function useCartCourses() {
  const { db, cart } = useStore();
  return useMemo(() => cart.map((id) => db.courses.find((c) => c.id === id)).filter(Boolean) as Course[], [db.courses, cart]);
}
