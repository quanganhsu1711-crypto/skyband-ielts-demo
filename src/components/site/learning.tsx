'use client';

import { CircleCheck, Flag, Maximize2, MessageCircle, Mic, Pause, PenLine, Pin, Play, Send, Square, Trash2, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { can } from '@/lib/permissions';
import { fmtTime, useStore } from '@/lib/store';
import type { Annotation, Course, Grade, Lesson, Question } from '@/lib/types';
import { Avatar } from './art';
import { alertErr, alertInfo, cn, Empty } from './kit';

const toSec = (d: string) => {
  const [m, s] = d.split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
};
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SPEEDS = ['0.75', '1', '1.25', '1.5', '2'];
const linkBtn = 'inline-flex items-center gap-1 text-[13.5px] font-medium text-ink underline decoration-rule underline-offset-[3px] hover:decoration-pen disabled:opacity-50';

/** Trình phát mô phỏng: slide nội dung, tốc độ phát, tiến độ, watermark chống quay lén */
export function VideoPlayer({ lesson, course, onEnded }: { lesson: Lesson; course: Course; onEnded?: () => void }) {
  const { user, shortTeacher } = useStore();
  const total = toSec(lesson.duration);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState('1');
  const [wm, setWm] = useState({ x: 12, y: 14 });
  const ended = useRef(false);

  useEffect(() => {
    setT(0);
    setPlaying(false);
    ended.current = false;
  }, [lesson.id]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setT((v) => {
        const nv = Math.min(total, v + 12 * Number(speed)); // tua nhanh để demo
        if (nv >= total && !ended.current) {
          ended.current = true;
          setPlaying(false);
          onEnded?.();
        }
        return nv;
      });
    }, 400);
    return () => clearInterval(id);
  }, [playing, total, onEnded, speed]);

  useEffect(() => {
    const id = setInterval(() => setWm({ x: 8 + Math.random() * 55, y: 10 + Math.random() * 70 }), 4000);
    return () => clearInterval(id);
  }, []);

  const pointIdx = Math.min(lesson.points.length - 1, Math.floor((t / Math.max(1, total)) * lesson.points.length));

  return (
    <div className="overflow-hidden rounded-xl bg-ink-deep">
      <div className="relative aspect-video cursor-pointer select-none overflow-hidden bg-ink" onClick={() => setPlaying((p) => !p)}>
        <div className="absolute inset-0 flex flex-col bg-[repeating-linear-gradient(to_bottom,transparent_0_47px,rgba(255,255,255,.05)_47px_48px)] px-[7%] py-[6%] text-white">
          <span className="text-[clamp(12px,1.4vw,14px)] text-[#b9c4dd]">{course.title}</span>
          <h2 className="mb-[18px] mt-2.5 max-w-[80%] text-[clamp(18px,3vw,34px)] text-white">{lesson.title}</h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {lesson.points.map((p, i) => {
              const on = t > 0 && i <= pointIdx;
              return (
                <li key={p} className={cn('relative pl-[26px] text-[clamp(13px,1.8vw,19px)] transition-colors duration-500', on ? 'text-white' : 'text-[#8d9bbd]')}>
                  <span className={cn('absolute left-0 top-[0.6em] h-[3px] w-3 rounded-sm transition-colors duration-500', on ? 'bg-hl' : 'bg-[#3a4a80]')} />
                  {p}
                </li>
              );
            })}
          </ul>
          <span className="mt-auto font-hand text-[clamp(16px,2vw,22px)] text-pen-light">{shortTeacher(course.teacherId)}</span>
        </div>
        <AnimatePresence>
          {!playing && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.15 }}
              className="absolute left-1/2 top-1/2 flex size-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-pen pl-1.5"
              aria-hidden
            >
              <Play className="size-[34px]" fill="#fff" color="#fff" />
            </motion.span>
          )}
        </AnimatePresence>
        {user && (
          <span className="pointer-events-none absolute whitespace-nowrap text-[13px] font-medium text-white/20 transition-[left,top] duration-1000" style={{ left: `${wm.x}%`, top: `${wm.y}%` }}>
            {user.name}, {user.email}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 bg-ink-deep px-3.5 py-2.5 text-[#c3cce2]">
        <button className="flex size-[34px] items-center justify-center rounded-full bg-[#1f2b57] text-white" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Tạm dừng' : 'Phát'}>
          {playing ? <Pause className="size-[18px]" /> : <Play className="size-[18px]" />}
        </button>
        <input
          type="range"
          min={0}
          max={total}
          value={t}
          onChange={(e) => setT(Number(e.target.value))}
          className="seek"
          aria-label="Tua video"
          style={{ ['--p' as string]: `${(t / Math.max(1, total)) * 100}%` }}
        />
        <span className="whitespace-nowrap text-[12.5px] tabular-nums">
          {mmss(t)} / {lesson.duration}
        </span>
        <Select value={speed} onValueChange={setSpeed}>
          <SelectTrigger aria-label="Tốc độ phát" size="sm" className="w-[72px] border-[#2c3a6e] bg-[#1a2550] text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SPEEDS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}x
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Volume2 className="hidden size-[18px] sm:block" />
        <Maximize2 className="hidden size-4 sm:block" />
      </div>
    </div>
  );
}

function QuestionItem({ q, course }: { q: Question; course: Course }) {
  const { db, user, actions, toast } = useStore();
  const author = db.users.find((u) => u.id === q.userId);
  const [reply, setReply] = useState('');
  const [open, setOpen] = useState(false);
  const isStaff = can.answerQuestion(db, user, course);
  const canReply = isStaff || user?.id === q.userId;

  const send = () => {
    const r = actions.answer(q.id, reply);
    if (!r.ok) return toast(r.error, 'err');
    setReply('');
    toast(isStaff ? 'Đã gửi câu trả lời. Học viên sẽ nhận được thông báo.' : 'Đã gửi câu hỏi thêm. Giáo viên sẽ nhận được thông báo.');
  };

  return (
    <motion.div layout className={cn('rounded-xl border p-4', q.pinned ? 'border-[#e7cf6a] bg-[#fffcea]' : 'border-line bg-white')}>
      <div className="flex items-start gap-2.5">
        <Avatar name={author?.name} v={author?.avatar} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <b className="font-semibold text-ink">{author?.name}</b>
            <small className="text-muted-foreground">{fmtTime(q.date)}</small>
            {q.pinned && (
              <Badge variant="violet">
                <Pin /> Đã ghim
              </Badge>
            )}
            {q.resolved ? <Badge variant="green">Đã trả lời</Badge> : <Badge variant="amber">Chờ giáo viên</Badge>}
          </div>
          <p className="mb-2 mt-1.5 whitespace-pre-wrap">{q.text}</p>
          <div className="flex flex-wrap gap-3.5">
            {canReply && (
              <button className={linkBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                <MessageCircle className="size-3.5" /> {isStaff ? 'Trả lời' : 'Hỏi thêm'}
              </button>
            )}
            {isStaff && (
              <>
                <button className={linkBtn} onClick={() => actions.togglePin(q.id)}>
                  <Pin className="size-3.5" /> {q.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                </button>
                <button className={linkBtn} onClick={() => actions.toggleResolved(q.id)}>
                  <CircleCheck className="size-3.5" /> {q.resolved ? 'Mở lại' : 'Đánh dấu đã xong'}
                </button>
              </>
            )}
            {can.reportQuestion(db, user, q) && !isStaff && (
              <button className={cn(linkBtn, 'text-muted-foreground')} onClick={() => actions.report(q.id)} disabled={q.reported}>
                <Flag className="size-3.5" /> {q.reported ? 'Đã báo cáo' : 'Báo cáo'}
              </button>
            )}
          </div>
          {q.answers.map((a) => {
            const au = db.users.find((u) => u.id === a.userId);
            const staff = au?.role !== 'student';
            return (
              <div key={a.id} className={cn('mt-3 flex gap-2.5 rounded-lg p-3', staff ? 'border border-l-[3px] border-line border-l-pen bg-white' : 'bg-tint')}>
                <Avatar name={au?.name} v={au?.avatar} size={30} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="font-semibold text-ink">{au?.name}</b>
                    {staff && <Badge variant="blue">{au?.role === 'admin' ? 'Quản trị viên' : 'Giáo viên'}</Badge>}
                    <small className="text-muted-foreground">{fmtTime(a.date)}</small>
                  </div>
                  <p className="mb-0 mt-1">{a.text}</p>
                </div>
              </div>
            );
          })}
          <AnimatePresence initial={false}>
            {open && canReply && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-3 flex flex-col items-stretch gap-2 sm:flex-row sm:items-end">
                  <Textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={isStaff ? 'Viết câu trả lời cho học viên' : 'Hỏi thêm giáo viên'} aria-label="Nội dung trả lời" />
                  <Button size="sm" onClick={send}>
                    <Send /> Gửi
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

export function QAPanel({ course, lessonId }: { course: Course; lessonId: string }) {
  const { db, user, actions, toast } = useStore();
  const [text, setText] = useState('');
  const [scope, setScope] = useState<'lesson' | 'all'>(lessonId ? 'lesson' : 'all');
  const list = db.questions
    .filter((q) => q.courseId === course.id && !q.hidden && (scope === 'all' || q.lessonId === lessonId))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));
  const canAsk = can.askQuestion(db, user, course);

  const ask = () => {
    const r = actions.ask(course.id, lessonId, text);
    if (!r.ok) return toast(r.error, 'err');
    setText('');
    toast('Đã gửi câu hỏi. Giáo viên sẽ nhận được thông báo.');
  };

  return (
    <div className="flex flex-col gap-3">
      {canAsk ? (
        <div className="flex gap-3 rounded-xl border border-line bg-white p-3.5">
          <Avatar name={user?.name} v={user?.avatar} size={36} />
          <div className="min-w-0 flex-1">
            <Textarea className="mb-2" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Bạn chưa hiểu phần nào? Đặt câu hỏi cho giáo viên" aria-label="Câu hỏi cho giáo viên" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <small className="text-muted-foreground">Giáo viên phụ trách sẽ nhận thông báo ngay.</small>
              <Button size="sm" onClick={ask} disabled={!text.trim()}>
                <Send /> Gửi câu hỏi
              </Button>
            </div>
          </div>
        </div>
      ) : (
        !can.answerQuestion(db, user, course) && <div className={alertInfo}>Đăng ký khóa học để đặt câu hỏi cho giáo viên.</div>
      )}
      <div className="mt-1.5 flex items-center justify-between">
        <b className="text-ink">{list.length} câu hỏi</b>
        {lessonId && (
          <div className="flex gap-1.5" role="group" aria-label="Phạm vi câu hỏi">
            {(['lesson', 'all'] as const).map((s) => (
              <button
                key={s}
                aria-pressed={scope === s}
                className={cn('rounded-lg border px-2.5 py-1 text-xs font-medium', scope === s ? 'border-ink bg-ink text-white' : 'border-input bg-white text-graphite')}
                onClick={() => setScope(s)}
              >
                {s === 'lesson' ? 'Bài này' : 'Cả khóa'}
              </button>
            ))}
          </div>
        )}
      </div>
      {list.length === 0 ? <Empty title="Chưa có câu hỏi nào" text="Hãy là người đầu tiên đặt câu hỏi cho bài học này." /> : list.map((q) => <QuestionItem key={q.id} q={q} course={course} />)}
    </div>
  );
}

/** Ghi âm bằng MediaRecorder của trình duyệt */
export function Recorder({ onDone }: { onDone: (dataUrl: string | null) => void }) {
  const [state, setState] = useState<'idle' | 'rec' | 'done'>('idle');
  const [url, setUrl] = useState<string | null>(null);
  const [sec, setSec] = useState(0);
  const [err, setErr] = useState('');
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const stop = () => {
    clearInterval(timer.current);
    if (rec.current?.state === 'recording') rec.current.stop();
  };
  const start = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const reader = new FileReader();
        reader.onload = () => {
          setUrl(reader.result as string);
          onDone(reader.result as string);
        };
        reader.readAsDataURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
        setState('done');
      };
      mr.start();
      rec.current = mr;
      setSec(0);
      setState('rec');
      timer.current = window.setInterval(() => setSec((s) => s + 1), 1000);
    } catch {
      setErr('Không truy cập được micro. Cho phép trình duyệt dùng micro, hoặc dùng bản ghi mẫu.');
    }
  };
  useEffect(() => {
    if (sec >= 180) stop();
  }, [sec]);
  useEffect(() => () => clearInterval(timer.current), []);

  const useSample = () => {
    const sample = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    setUrl(sample);
    setState('done');
    onDone(sample);
  };

  return (
    <div className="rounded-lg border border-line bg-tint p-3.5">
      {state === 'idle' && (
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="pen" onClick={start}>
            <Mic /> Bắt đầu ghi âm
          </Button>
          <button className={linkBtn} onClick={useSample}>
            Dùng bản ghi mẫu (máy không có micro)
          </button>
        </div>
      )}
      {state === 'rec' && (
        <div className="flex flex-wrap items-center gap-4">
          <span className="size-3 animate-blink rounded-full bg-pen" />
          <b className="text-ink">Đang ghi âm {mmss(sec)}</b>
          <span className="flex h-7 items-center gap-[3px]" aria-hidden>
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className="h-full w-1 animate-wave rounded-sm bg-ink" style={{ animationDelay: `${i * 0.07}s` }} />
            ))}
          </span>
          <Button variant="outline" size="sm" onClick={stop}>
            <Square /> Dừng ghi
          </Button>
        </div>
      )}
      {state === 'done' && url && (
        <div className="flex flex-wrap items-center gap-4">
          <audio controls src={url} />
          <button
            className={linkBtn}
            onClick={() => {
              setUrl(null);
              setState('idle');
              onDone(null);
            }}
          >
            <Trash2 className="size-3.5" /> Ghi lại
          </button>
        </div>
      )}
      {err && <div className={cn(alertErr, 'mt-2.5')}>{err}</div>}
    </div>
  );
}

/** Tính vị trí ký tự của vùng bôi đen so với đầu khối văn bản */
function selectionOffsets(container: HTMLElement): { start: number; end: number } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) return null;
  const pre = document.createRange();
  pre.selectNodeContents(container);
  pre.setEnd(range.startContainer, range.startOffset);
  const start = pre.toString().length;
  const end = start + range.toString().length;
  return end > start ? { start, end } : null;
}

/**
 * Bài viết của học viên trên giấy kẻ dòng, kèm chú thích bút đỏ của giáo viên.
 * Ở chế độ chấm (editable), giáo viên bôi đen một đoạn rồi ghi chú.
 */
export function AnnotatedEssay({
  text,
  annotations,
  editable = false,
  onAdd,
  onRemove,
}: {
  text: string;
  annotations: Annotation[];
  editable?: boolean;
  onAdd?: (a: Omit<Annotation, 'id'>) => void;
  onRemove?: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<{ start: number; end: number } | null>(null);
  const [note, setNote] = useState('');
  const [active, setActive] = useState<string | null>(null);
  const sorted = [...annotations].sort((a, b) => a.start - b.start);

  const segments: { text: string; a?: Annotation; n?: number }[] = [];
  let pos = 0;
  sorted.forEach((a, i) => {
    if (a.start > pos) segments.push({ text: text.slice(pos, a.start) });
    segments.push({ text: text.slice(a.start, a.end), a, n: i + 1 });
    pos = a.end;
  });
  if (pos < text.length) segments.push({ text: text.slice(pos) });

  const onMouseUp = () => {
    if (!editable || !ref.current) return;
    const off = selectionOffsets(ref.current);
    if (!off) return;
    if (annotations.some((a) => off.start < a.end && off.end > a.start)) return setPending(null);
    setPending(off);
    setNote('');
  };

  const add = () => {
    if (!pending || note.trim().length < 2) return;
    onAdd?.({ ...pending, note: note.trim() });
    setPending(null);
    setNote('');
    window.getSelection()?.removeAllRanges();
  };

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_minmax(180px,34%)]">
      <div
        ref={ref}
        onMouseUp={onMouseUp}
        className={cn(
          'relative max-h-[440px] overflow-y-auto whitespace-pre-wrap rounded-[3px] border border-line bg-white bg-ruled-sm bg-local bg-[position:0_6px] py-1.5 pl-[26px] pr-4 font-serif text-[15px] leading-[30px]',
          'before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-margin',
          editable && 'cursor-text',
        )}
      >
        {segments.map((s, i) =>
          s.a ? (
            <mark key={i} data-n={s.n} data-active={active === s.a.id} className="anno" onMouseEnter={() => setActive(s.a!.id)} onMouseLeave={() => setActive(null)}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </div>
      <div className="flex flex-col gap-2.5">
        {editable && (
          <div className="rounded-lg border border-dashed border-input p-3 text-[13.5px] text-graphite">
            {pending ? (
                <motion.div key="form" initial={{ y: 4 }} animate={{ y: 0 }} className="flex flex-col gap-2">
                  <span>
                    Ghi chú cho đoạn: <i className="font-serif text-ink">&quot;{text.slice(pending.start, pending.end).slice(0, 60)}&quot;</i>
                  </span>
                  <Textarea autoFocus className="font-hand text-[17px] text-pen" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: Dùng 'are' vì chủ ngữ số nhiều" aria-label="Ghi chú bút đỏ" />
                  <div className="flex gap-2">
                    <Button variant="pen" size="sm" onClick={add} disabled={note.trim().length < 2}>
                      <PenLine /> Thêm ghi chú
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setPending(null)}>
                      Bỏ qua
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <span>Bôi đen một đoạn trong bài để ghi chú bút đỏ.</span>
              )}
          </div>
        )}
        {sorted.length === 0 && !editable && <p className="text-[13.5px] text-muted-foreground">Giáo viên chưa ghi chú trên bài.</p>}
        <AnimatePresence initial={false}>
          {sorted.map((a, i) => (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className={cn('flex items-start gap-2 rounded-lg px-2.5 py-2 transition-colors', active === a.id ? 'bg-hl-paper' : 'bg-transparent')}
              onMouseEnter={() => setActive(a.id)}
              onMouseLeave={() => setActive(null)}
            >
              <span className="font-hand text-lg leading-tight text-pen">{i + 1}.</span>
              <div className="min-w-0 flex-1">
                <i className="block truncate font-serif text-[13px] text-graphite">&quot;{text.slice(a.start, a.end)}&quot;</i>
                <p className="m-0 font-hand text-[18px] leading-tight text-pen">{a.note}</p>
              </div>
              {editable && (
                <button className="text-muted-foreground hover:text-pen" aria-label="Xóa ghi chú" onClick={() => onRemove?.(a.id)}>
                  <X className="size-[15px]" />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function GradeView({ grade, text }: { grade: Grade; text?: string }) {
  const { shortTeacher } = useStore();
  return (
    <div className="mt-2 flex flex-col gap-4 rounded-xl border border-line bg-white p-4">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex size-[88px] shrink-0 -rotate-[4deg] flex-col items-center justify-center rounded-full border-2 border-pen">
          <small className="text-[11px] text-muted-foreground">Overall</small>
          <b className="font-hand text-[30px] font-normal leading-none text-pen">{grade.overall.toFixed(1)}</b>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-col gap-2">
            {Object.entries(grade.criteria).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[1fr_70px_30px] items-center gap-2.5 text-[13.5px] sm:grid-cols-[210px_1fr_34px]">
                <span>{k}</span>
                <div className="h-1.5 overflow-hidden rounded bg-[#e4e8f0]">
                  <span className="block h-full rounded bg-ink" style={{ width: `${(v / 9) * 100}%` }} />
                </div>
                <b className="font-semibold tabular-nums text-ink">{v.toFixed(1)}</b>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-[#fffcea] px-3.5 py-3 text-sm">
            <b className="font-medium text-ink">Nhận xét của {shortTeacher(grade.teacherId)}:</b>
            <p className="my-1 font-hand text-[19px] leading-snug text-pen">{grade.comment}</p>
            <small className="text-muted-foreground">{fmtTime(grade.date)}</small>
          </div>
        </div>
      </div>
      {text && (grade.annotations?.length ?? 0) > 0 && (
        <div>
          <b className="mb-2 block text-sm text-ink">Bài làm có chú thích bút đỏ ({grade.annotations!.length})</b>
          <AnnotatedEssay text={text} annotations={grade.annotations!} />
        </div>
      )}
    </div>
  );
}

export const CRITERIA = {
  writing: ['Task Response', 'Coherence & Cohesion', 'Lexical Resource', 'Grammatical Range & Accuracy'],
  speaking: ['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range & Accuracy', 'Pronunciation'],
};
