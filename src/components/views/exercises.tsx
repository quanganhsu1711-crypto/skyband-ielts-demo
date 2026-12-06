'use client';

import { BellRing, BookOpenText, CalendarClock, Check, ChevronDown, CircleCheck, Clock, Eye, FileSpreadsheet, Headphones, Languages, Mic, PenLine, Play, Plus, Search, Send, Share2, Square, SquarePen, Timer, Trash2, Undo2, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/site/art';
import { alertInfo, chipCls, cn, Empty, Panel, ProgressBar } from '@/components/site/kit';
import { GradeView, Recorder } from '@/components/site/learning';
import {
  answerText, attemptsOf, autoResult, BANDS, countWords, dueLabel, IMPORT_SAMPLE, isAuto, isCorrect, ITEM_LABEL, KIND_LABEL, LETTERS, LEVEL_LABEL,
  minWords, parseImport, studentAssignments, SUBTYPES, targetIds, TFNG, tfngOptions, YNNG,
} from '@/lib/exercises';
import { can } from '@/lib/permissions';
import { fmtTime, useStore, type ExerciseInput } from '@/lib/store';
import type { Assignment, Exercise, ExerciseKind, QuizItem, Submission } from '@/lib/types';

// ---------- Mảnh dùng chung ----------
const KIND_ICON: Record<ExerciseKind, typeof PenLine> = { writing: PenLine, speaking: Mic, reading: BookOpenText, listening: Headphones, vocab: Languages };
const SCOPE: Record<Exercise['scope'], { label: string; tone: 'green' | 'amber' | 'gray' }> = {
  shared: { label: 'Kho chung', tone: 'green' },
  pending: { label: 'Chờ duyệt', tone: 'amber' },
  private: { label: 'Bài riêng', tone: 'gray' },
};
const promptBox = 'm-0 whitespace-pre-line rounded-lg border border-[#f1df8a] bg-hl-paper px-3.5 py-3 font-serif text-[15px] leading-relaxed text-[#3d3410]';
const essayBox = 'm-0 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-[3px] border border-line bg-ruled-sm bg-local px-4 py-1.5 font-serif text-[15px] leading-[30px]';
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const rid = () => `qi${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const correctMap = (e: Exercise) => Object.fromEntries((e.items ?? []).map((it) => [it.id, it.kind === 'fill' ? it.answer.split('/')[0] : it.answer]));

export function KindIcon({ kind, className }: { kind: ExerciseKind; className?: string }) {
  const I = KIND_ICON[kind];
  return <I aria-hidden className={cn('size-[18px] shrink-0', kind === 'speaking' ? 'text-pen' : 'text-ink', className)} />;
}

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-graphite">
        {label}
      </Label>
      {children}
      {hint && <small className="text-[12.5px] leading-snug text-muted-foreground">{hint}</small>}
    </div>
  );
}

/** Danh sách câu hỏi tự chấm. `reveal` hiện đúng/sai, đáp án và lời giải. */
function QuizItems({ items, answers, onChange, reveal }: { items: QuizItem[]; answers: Record<string, string>; onChange?: (id: string, v: string) => void; reveal?: boolean }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((it, i) => {
        const given = answers[it.id] ?? '';
        const ok = reveal && isCorrect(it, given);
        const opts = it.kind === 'mcq' ? (it.options ?? []) : it.kind === 'tfng' ? tfngOptions(it) : [];
        const qid = `qi-${it.id}`;
        return (
          <li key={it.id} className={cn('rounded-lg border px-3.5 py-3', !reveal ? 'border-line bg-white' : ok ? 'border-[#bfe0cb] bg-ok-soft/60' : 'border-[#f4c3ca] bg-pen-soft/50')}>
            <div className="flex items-start gap-2.5">
              <b className="mt-px w-5 shrink-0 tabular-nums text-ink">{i + 1}.</b>
              <span id={qid} className="flex-1 font-serif text-[15px] leading-relaxed text-ink">
                {it.text}
              </span>
              {reveal && (ok ? <CircleCheck className="size-5 shrink-0 text-ok" aria-label="Đúng" /> : <X className="size-5 shrink-0 text-pen" aria-label="Sai" />)}
            </div>
            <div className="mt-2 pl-[30px]">
              {it.kind === 'fill' ? (
                <Input
                  aria-labelledby={qid}
                  className="h-9 max-w-xs bg-white font-serif"
                  value={given}
                  readOnly={!onChange}
                  onChange={(e) => onChange?.(it.id, e.target.value)}
                  placeholder={onChange ? 'Nhập đáp án' : '(bỏ trống)'}
                />
              ) : (
                <RadioGroup aria-labelledby={qid} value={given} onValueChange={(v) => onChange?.(it.id, v)} className={cn('gap-1.5', it.kind === 'tfng' ? 'flex flex-wrap' : 'grid')}>
                  {opts.map((o, oi) => {
                    const val = it.kind === 'mcq' ? LETTERS[oi] : o;
                    const id = `${it.id}-${oi}${reveal ? '-r' : ''}`;
                    const on = given === val;
                    const right = reveal && val.toUpperCase() === it.answer.toUpperCase();
                    return (
                      <Label
                        key={id}
                        htmlFor={id}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[14.5px] font-normal transition-colors',
                          on ? 'border-ink bg-ink text-white' : 'border-line bg-white',
                          onChange ? 'cursor-pointer hover:border-ink' : 'cursor-default',
                          right && !on && 'border-ok text-ok',
                        )}
                      >
                        <RadioGroupItem id={id} value={val} className={cn(on && 'border-white')} />
                        {it.kind === 'mcq' && <b className="font-semibold">{LETTERS[oi]}.</b>}
                        <span className="font-serif">{o}</span>
                      </Label>
                    );
                  })}
                </RadioGroup>
              )}
              {reveal && !ok && (
                <p className="mb-0 mt-2 text-sm text-ok">
                  Đáp án đúng: <b className="font-semibold">{answerText(it)}</b>
                </p>
              )}
              {reveal && it.explain && <p className="mb-0 mt-1 font-hand text-[17px] leading-snug text-pen">{it.explain}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Đọc lời thoại bằng giọng máy để thử bài nghe. Bản chính thức phát file ghi âm giáo viên tải lên. */
function ListenPlayer({ transcript }: { transcript: string }) {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    const ok = 'speechSynthesis' in window;
    setSupported(ok);
    return () => {
      if (ok) window.speechSynthesis.cancel();
    };
  }, []);
  const stop = () => {
    window.speechSynthesis.cancel();
    setPlaying(false);
  };
  const play = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const all = synth.getVoices().filter((v) => v.lang.startsWith('en'));
    const voices = [...all.filter((v) => v.lang === 'en-GB'), ...all.filter((v) => v.lang !== 'en-GB')];
    const speakers: string[] = [];
    const lines = transcript.split('\n').map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const m = line.match(/^([^:]{1,24}):\s*(.*)$/);
      const who = m ? m[1] : '';
      if (who && !speakers.includes(who)) speakers.push(who);
      const u = new SpeechSynthesisUtterance(m ? m[2] : line);
      u.lang = 'en-GB';
      u.rate = 0.92;
      if (voices.length) u.voice = voices[Math.max(0, speakers.indexOf(who)) % voices.length];
      if (i === lines.length - 1) u.onend = u.onerror = () => setPlaying(false);
      synth.speak(u);
    });
    setPlaying(true);
  };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-ink px-4 py-3 text-white">
      <Headphones className={cn('size-5 text-hl', playing && 'motion-safe:animate-pulse')} aria-hidden />
      <span className="min-w-0 flex-1 text-sm">
        <b className="block font-medium">Đoạn ghi âm</b>
        <small className="text-[#b9c4dd]">
          {supported ? 'Bản demo đọc lời thoại bằng giọng máy. Bản chính thức phát file ghi âm giáo viên tải lên.' : 'Trình duyệt này không đọc được thành tiếng. Bản chính thức phát file ghi âm.'}
        </small>
      </span>
      <Button variant="light" size="sm" disabled={!supported} onClick={playing ? stop : play}>
        {playing ? (
          <>
            <Square /> Dừng
          </>
        ) : (
          <>
            <Play /> Nghe
          </>
        )}
      </Button>
    </div>
  );
}

/** Phần đề của bài tự chấm: bài đọc, đoạn nghe và câu hỏi */
function ExerciseBody({ e, answers, onChange, reveal }: { e: Exercise; answers: Record<string, string>; onChange?: (id: string, v: string) => void; reveal?: boolean }) {
  if (!isAuto(e.kind)) return null;
  const quiz = <QuizItems items={e.items ?? []} answers={answers} onChange={onChange} reveal={reveal} />;
  if (e.kind === 'reading')
    return (
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <article className="max-h-[560px] overflow-y-auto rounded-lg border border-line bg-white px-5 py-4 font-serif text-[15.5px] leading-[1.8] text-ink" aria-label="Bài đọc">
          <h5 className="mb-2 font-sans text-base">{e.title}</h5>
          {e.passage?.split(/\n\s*\n/).map((p, i) => (
            <p key={i} className="mb-3 last:mb-0">
              {p}
            </p>
          ))}
        </article>
        {quiz}
      </div>
    );
  if (e.kind === 'listening')
    return (
      <div className="flex flex-col gap-3">
        <ListenPlayer transcript={e.transcript ?? ''} />
        {reveal && (
          <details className="rounded-lg border border-line bg-white px-4 py-2.5">
            <summary className="cursor-pointer text-sm font-medium text-ink">Xem lời thoại</summary>
            <p className="mb-1 mt-2 whitespace-pre-line font-serif text-[14.5px] leading-relaxed">{e.transcript}</p>
          </details>
        )}
        {quiz}
      </div>
    );
  return quiz;
}

function ScoreStamp({ s }: { s: Submission }) {
  const r = s.auto!;
  return (
    <div className="flex items-center gap-4">
      <div className="flex size-[78px] shrink-0 -rotate-[4deg] flex-col items-center justify-center rounded-full border-2 border-pen">
        <b className="font-hand text-[27px] font-normal leading-none text-pen">
          {r.correct}/{r.total}
        </b>
        <small className="text-[10.5px] text-muted-foreground">câu đúng</small>
      </div>
      <div className="text-sm">
        {r.band !== undefined ? (
          <p className="m-0">
            Band ước tính <b className="font-hand text-[26px] font-normal leading-none text-pen">{r.band.toFixed(1)}</b>
          </p>
        ) : (
          <p className="m-0">
            Đúng <b className="font-hand text-[26px] font-normal leading-none text-pen">{Math.round((r.correct / Math.max(1, r.total)) * 100)}%</b>
          </p>
        )}
        <small className="text-muted-foreground">
          {r.band !== undefined && 'Máy chấm và quy đổi theo thang 40 câu của IELTS. '}
          {s.seconds ? `Làm trong ${clock(s.seconds)}.` : ''}
        </small>
      </div>
    </div>
  );
}

// ---------- Học viên làm bài ----------
/** Một bài được giao: học viên làm và nộp bài, giáo viên hoặc quản trị xem trước đề kèm đáp án */
export function AssignmentPanel({ a }: { a: Assignment }) {
  const { db } = useStore();
  const e = db.exercises.find((x) => x.id === a.exerciseId);
  if (!e) return null;
  return <AssignmentWork a={a} e={e} />;
}

function AssignmentWork({ a, e }: { a: Assignment; e: Exercise }) {
  const { db, user, actions, toast, shortTeacher } = useStore();
  const course = db.courses.find((c) => c.id === a.courseId);
  const mine = attemptsOf(db, user?.id, a.id);
  const canDo = can.doAssignment(db, user, a);
  const staff = !canDo && !!course && can.assign(db, user, course);
  const left = a.maxAttempts ? a.maxAttempts - mine.length : Infinity;
  const timed = !!a.timeLimit;

  const [text, setText] = useState('');
  const [audio, setAudio] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recKey, setRecKey] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const fired = useRef(false);

  const working = canDo && left > 0 && (!timed || startedAt !== null);
  const remaining = timed && startedAt !== null ? Math.max(0, a.timeLimit! * 60 - Math.floor((tick - startedAt) / 1000)) : null;
  const words = countWords(text);
  const target = minWords(e);
  const total = e.items?.length ?? 0;
  const answered = (e.items ?? []).filter((it) => answers[it.id]?.trim()).length;
  const due = dueLabel(a.due);

  useEffect(() => {
    if (startedAt === null) return;
    const t = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt]);

  const reset = () => {
    setText('');
    setAudio(null);
    setAnswers({});
    setRecKey((k) => k + 1);
    setStartedAt(null);
    fired.current = false;
  };

  const submit = (timeout = false) => {
    if (isAuto(e.kind) && !timeout && answered < total && !confirm(`Còn ${total - answered} câu chưa trả lời. Vẫn nộp bài?`)) return;
    const seconds = startedAt !== null ? Math.round((Date.now() - startedAt) / 1000) : undefined;
    const r = actions.submit(a.id, { text, audio: audio ?? undefined, answers, seconds });
    if (!r.ok) return toast(timeout ? `Hết giờ làm bài. ${r.error}` : r.error, 'err');
    if (isAuto(e.kind)) {
      const res = autoResult(e, answers);
      toast(`${timeout ? 'Hết giờ, bài đã tự nộp. ' : ''}Máy đã chấm: ${res.correct}/${res.total} câu đúng${res.band !== undefined ? `, band ước tính ${res.band.toFixed(1)}` : ''}.`);
    } else toast(timeout ? 'Hết giờ, bài đã tự nộp cho giáo viên.' : 'Đã nộp bài. Giáo viên sẽ nhận được thông báo để chấm.');
    reset();
  };

  useEffect(() => {
    if (remaining === 0 && !fired.current) {
      fired.current = true;
      submit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const targets = staff ? targetIds(db, a) : [];
  const doneCount = staff ? targets.filter((t) => db.submissions.some((s) => s.assignmentId === a.id && s.userId === t)).length : 0;

  return (
    <Panel className="flex scroll-mt-24 flex-col gap-3.5 p-[22px]">
      <div className="flex flex-wrap items-center gap-2">
        <KindIcon kind={e.kind} />
        <h4 className="m-0 mr-1 text-base">{e.title}</h4>
        <Badge variant="outline">
          {KIND_LABEL[e.kind]}, {e.subtype}
        </Badge>
        {due && (
          <Badge variant={due.tone}>
            <CalendarClock /> {due.text}
          </Badge>
        )}
        {timed && (
          <Badge variant="blue">
            <Timer /> {a.timeLimit} phút
          </Badge>
        )}
        <Badge variant="gray">{a.maxAttempts ? `Lượt làm ${Math.min(mine.length, a.maxAttempts)}/${a.maxAttempts}` : 'Không giới hạn lượt'}</Badge>
        {a.studentIds && <Badge variant="violet">Giao riêng</Badge>}
        {isAuto(e.kind) && <Badge variant="green">Máy tự chấm</Badge>}
      </div>
      {a.note && (
        <p className="m-0 font-hand text-lg leading-snug text-pen">
          {shortTeacher(a.assignedBy)}: {a.note}
        </p>
      )}
      <p className={promptBox}>{e.prompt}</p>

      {staff && (
        <>
          <div className={alertInfo}>
            Bạn đang xem trước với quyền {user?.role === 'admin' ? 'quản trị' : 'giáo viên'}: {doneCount}/{targets.length} học viên đã nộp. Học viên chỉ thấy đáp án sau khi nộp bài.
          </div>
          {isAuto(e.kind) && <ExerciseBody e={e} answers={correctMap(e)} reveal />}
        </>
      )}

      {canDo && left > 0 && timed && startedAt === null && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-rule bg-tint px-4 py-3">
          <Timer className="size-5 shrink-0 text-ink" aria-hidden />
          <span className="min-w-0 flex-1 text-sm">
            Bài giới hạn {a.timeLimit} phút. Đồng hồ chạy khi bạn bấm bắt đầu, hết giờ bài tự nộp{isAuto(e.kind) ? ' và máy chấm ngay' : ''}.
          </span>
          <Button
            size="sm"
            onClick={() => {
              setStartedAt(Date.now());
              setTick(Date.now());
            }}
          >
            <Play /> Bắt đầu làm bài
          </Button>
        </div>
      )}

      {working && (
        <>
          {remaining !== null && (
            <div role="timer" aria-label="Thời gian còn lại" className={cn('sticky top-[70px] z-10 flex items-center justify-between rounded-lg px-4 py-2 text-sm font-medium text-white', remaining <= 60 ? 'bg-pen' : 'bg-ink')}>
              <span className="flex items-center gap-2">
                <Clock className="size-4" /> Thời gian còn lại
              </span>
              <b className="text-base tabular-nums">{clock(remaining)}</b>
            </div>
          )}
          {e.kind === 'writing' && (
            <>
              <Textarea className="font-serif text-base leading-[1.75]" rows={9} value={text} onChange={(ev) => setText(ev.target.value)} placeholder="Viết bài của bạn tại đây" aria-label={`Bài làm ${e.title}`} />
              <div className="flex justify-between text-[13.5px] text-muted-foreground">
                <span className={cn(words >= target && 'font-medium text-ok')}>
                  {words} / {target} từ
                </span>
                <span>Bản demo không tự lưu nháp</span>
              </div>
            </>
          )}
          {e.kind === 'speaking' && <Recorder key={recKey} onDone={setAudio} />}
          {isAuto(e.kind) && <ExerciseBody e={e} answers={answers} onChange={(id, v) => setAnswers((x) => ({ ...x, [id]: v }))} />}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => submit()} disabled={e.kind === 'writing' ? words === 0 : e.kind === 'speaking' ? !audio : false}>
              <Send /> {isAuto(e.kind) ? 'Nộp bài và xem điểm' : 'Nộp bài cho giáo viên'}
            </Button>
            {isAuto(e.kind) && (
              <small className="text-muted-foreground">
                Đã trả lời {answered}/{total} câu
              </small>
            )}
          </div>
        </>
      )}
      {canDo && left <= 0 && <div className={alertInfo}>Bạn đã dùng hết {a.maxAttempts} lượt làm bài này. Kết quả các lần làm ở bên dưới.</div>}

      {mine.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line pt-3.5">
          <b className="text-[13.5px] text-ink">Bài đã nộp ({mine.length})</b>
          {mine.map((s, i) => (
            <div key={s.id} className="flex flex-col gap-2.5 rounded-lg border border-line p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <small className="text-muted-foreground">
                  Lần {mine.length - i}, nộp {fmtTime(s.date)}
                  {s.late ? ', sau hạn' : ''}
                </small>
                {s.auto ? <Badge variant="green">Máy đã chấm</Badge> : s.status === 'graded' ? <Badge variant="green">Đã chấm</Badge> : <Badge variant="amber">Chờ giáo viên chấm</Badge>}
              </div>
              {s.auto && <ScoreStamp s={s} />}
              {s.auto && (
                <details className="group">
                  <summary className="cursor-pointer text-sm font-medium text-ink">Xem lại bài làm, đáp án và giải thích</summary>
                  <div className="mt-3">
                    <ExerciseBody e={e} answers={s.answers ?? {}} reveal />
                  </div>
                </details>
              )}
              {s.text && !s.grade?.annotations?.length && <p className={essayBox}>{s.text}</p>}
              {s.audio && <audio controls src={s.audio} />}
              {s.grade && <GradeView grade={s.grade} text={s.text} />}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

/** Trang Bài tập của học viên: bài cần làm và bài đã nộp, mở thẳng một bài qua ?mo=<mã bài giao> */
export function StudentAssignments() {
  const { db, user } = useStore();
  const target = useSearchParams().get('mo');
  const [open, setOpen] = useState<string | null>(target);
  const list = studentAssignments(db, user);

  useEffect(() => {
    if (!target) return;
    setOpen(target);
    const t = setTimeout(() => document.getElementById(`as-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [target]);

  const groups = [
    { title: 'Cần làm', rows: list.filter((x) => !attemptsOf(db, user?.id, x.a.id).length) },
    { title: 'Đã nộp', rows: list.filter((x) => attemptsOf(db, user?.id, x.a.id).length) },
  ];

  if (!list.length) return <Empty title="Chưa có bài tập được giao" text="Khi giáo viên giao bài, bài sẽ hiện ở đây và bạn nhận được thông báo." />;

  return (
    <div className="flex flex-col gap-7">
      {groups.map((g) => (
        <section key={g.title} className="flex flex-col gap-3">
          <h2 className="m-0 text-xl">
            {g.title} <span className="text-base font-normal text-muted-foreground">({g.rows.length})</span>
          </h2>
          {g.rows.length === 0 && <p className="m-0 text-sm text-muted-foreground">{g.title === 'Cần làm' ? 'Bạn đã làm hết bài được giao.' : 'Chưa nộp bài nào.'}</p>}
          {g.rows.map(({ a, e, c }) => {
            const subs = attemptsOf(db, user?.id, a.id);
            const last = subs[0];
            const due = dueLabel(a.due);
            const isOpen = open === a.id;
            return (
              <div key={a.id} id={`as-${a.id}`} className="scroll-mt-24">
                <button
                  className={cn('flex w-full items-center gap-3 rounded-xl border bg-white px-4 py-3.5 text-left transition-colors hover:border-ink', isOpen ? 'border-ink' : 'border-line')}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : a.id)}
                >
                  <KindIcon kind={e.kind} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-medium text-ink">{e.title}</b>
                    <small className="text-muted-foreground">
                      {KIND_LABEL[e.kind]}, {e.subtype} · {c.title}
                    </small>
                  </span>
                  {last?.auto ? (
                    <Badge variant="green">
                      {last.auto.correct}/{last.auto.total} câu{last.auto.band !== undefined ? `, band ${last.auto.band.toFixed(1)}` : ''}
                    </Badge>
                  ) : last?.grade ? (
                    <Badge variant="green">Band {last.grade.overall.toFixed(1)}</Badge>
                  ) : last ? (
                    <Badge variant="amber">Chờ chấm</Badge>
                  ) : (
                    due && (
                      <Badge variant={due.tone}>
                        <CalendarClock /> {due.text}
                      </Badge>
                    )
                  )}
                  <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} aria-hidden />
                </button>
                {isOpen && (
                  <div className="mt-2">
                    <AssignmentPanel a={a} />
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

// ---------- Kho bài tập (giáo viên, quản trị viên) ----------
export function ExerciseBank({ onAssigned }: { onAssigned?: () => void }) {
  const { db, user, actions, toast, shortTeacher } = useStore();
  const admin = user?.role === 'admin';
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<'all' | ExerciseKind>('all');
  const [band, setBand] = useState('all');
  const [scope, setScope] = useState<string>('all');
  const [editing, setEditing] = useState<Exercise | 'new' | null>(null);
  const [assigning, setAssigning] = useState<Exercise | null>(null);
  const [preview, setPreview] = useState<Exercise | null>(null);

  const run = (r: { ok: boolean; error?: string }, okText: string) => toast(r.ok ? okText : (r as { error: string }).error, r.ok ? 'ok' : 'err');
  const visible = db.exercises.filter((e) => can.viewExercise(db, user, e));
  const pending = visible.filter((e) => e.scope === 'pending');
  const canAssignSomewhere = db.courses.some((c) => can.assign(db, user, c) && c.status !== 'closed');
  const scopes: [string, string][] = admin
    ? [['all', 'Tất cả'], ['shared', 'Kho chung'], ['pending', `Chờ duyệt (${pending.length})`], ['private', 'Bài riêng của giáo viên']]
    : [['all', 'Tất cả'], ['shared', 'Kho chung'], ['mine', 'Bài của tôi'], ['pending', 'Đang chờ duyệt']];
  const needle = q.trim().toLowerCase();
  const list = visible
    .filter(
      (e) =>
        (kind === 'all' || e.kind === kind) &&
        (band === 'all' || (band === 'low' ? e.band <= 5 : band === 'mid' ? e.band > 5 && e.band < 7 : e.band >= 7)) &&
        (scope === 'all' || (scope === 'mine' ? e.ownerId === user?.id : e.scope === scope)) &&
        `${e.title} ${e.topic} ${e.subtype} ${KIND_LABEL[e.kind]}`.toLowerCase().includes(needle),
    )
    .sort((x, y) => (admin ? Number(y.scope === 'pending') - Number(x.scope === 'pending') : 0) || y.createdAt.localeCompare(x.createdAt));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg">Kho bài tập</h3>
          <p className="m-0 text-[13.5px] text-muted-foreground">
            {visible.length} bài, {visible.filter((e) => e.scope === 'shared').length} trong kho chung
            {pending.length ? `, ${pending.length} chờ duyệt` : ''}. Lọc theo kỹ năng, band, chủ đề rồi giao cho lớp.
          </p>
        </div>
        <Button onClick={() => setEditing('new')}>
          <Plus /> Tạo bài tập
        </Button>
      </div>

      {admin && pending.length > 0 && scope !== 'pending' && (
        <div className={cn(alertInfo, 'flex flex-wrap items-center justify-between gap-2 border-[#f1df8a] bg-hl-paper')}>
          <span>Có {pending.length} bài giáo viên đề xuất đưa vào kho chung, cần bạn duyệt.</span>
          <Button size="sm" variant="outline" onClick={() => setScope('pending')}>
            Xem và duyệt
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3.5">
        <div className="flex flex-wrap gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input className="h-10 pl-9" placeholder="Tìm theo tên bài, chủ đề, dạng bài" aria-label="Tìm bài tập" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={band} onValueChange={setBand}>
            <SelectTrigger aria-label="Lọc theo band" className="h-10! min-w-[170px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Mọi band</SelectItem>
              <SelectItem value="low">Band đến 5.0</SelectItem>
              <SelectItem value="mid">Band 5.5 đến 6.5</SelectItem>
              <SelectItem value="high">Band 7.0 trở lên</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo kỹ năng">
            {(['all', 'writing', 'speaking', 'reading', 'listening', 'vocab'] as const).map((k) => (
              <button key={k} className={chipCls(kind === k, true)} aria-pressed={kind === k} onClick={() => setKind(k)}>
                {k === 'all' ? 'Mọi kỹ năng' : KIND_LABEL[k]}
              </button>
            ))}
          </div>
          <span className="mx-1.5 hidden h-5 w-px bg-line sm:block" aria-hidden />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo phạm vi">
            {scopes.map(([k, label]) => (
              <button key={k} className={chipCls(scope === k, true)} aria-pressed={scope === k} onClick={() => setScope(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <Empty title="Không có bài phù hợp" text="Thử bỏ bớt bộ lọc, hoặc tạo bài mới cho kho." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((e) => {
            const uses = new Set(db.assignments.filter((a) => a.exerciseId === e.id).map((a) => a.courseId)).size;
            const editable = can.editExercise(db, user, e);
            return (
              <Panel as="article" key={e.id} className={cn('flex min-w-0 flex-col gap-2 p-[18px]', e.scope === 'pending' && admin && 'border-[#f1df8a] bg-hl-paper/40')}>
                <div className="flex items-start gap-2 text-[13px] text-muted-foreground">
                  <KindIcon kind={e.kind} className="mt-0.5 size-4" />
                  <span className="min-w-0 leading-snug">
                    <b className="font-medium text-ink">{KIND_LABEL[e.kind]}</b> · {e.subtype} · Band {e.band.toFixed(1)} · {LEVEL_LABEL[e.level]}
                  </span>
                  <Badge variant={SCOPE[e.scope].tone} className="ml-auto shrink-0">
                    {SCOPE[e.scope].label}
                  </Badge>
                </div>
                <h4 className="m-0 text-[16.5px] leading-snug">{e.title}</h4>
                <p className="m-0 line-clamp-2 text-[13.5px] text-graphite">{e.prompt}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
                  <span>Chủ đề: {e.topic}</span>
                  <span>{isAuto(e.kind) ? `${e.items?.length ?? 0} câu, máy tự chấm` : e.kind === 'writing' ? `Tối thiểu ${minWords(e)} từ, giáo viên chấm` : 'Ghi âm, giáo viên chấm'}</span>
                  <span>Tạo bởi {e.ownerId === user?.id ? 'bạn' : shortTeacher(e.ownerId)}</span>
                  {uses > 0 && <span>Đang giao ở {uses} khóa</span>}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
                  <Button size="sm" variant="outline" onClick={() => setPreview(e)}>
                    <Eye /> Xem trước
                  </Button>
                  {canAssignSomewhere && (
                    <Button size="sm" onClick={() => setAssigning(e)}>
                      <Send /> Giao bài
                    </Button>
                  )}
                  {admin && e.scope === 'pending' && (
                    <>
                      <Button size="sm" variant="success" onClick={() => run(actions.reviewExercise(e.id, true), `Đã duyệt "${e.title}" vào kho chung. Giáo viên đã nhận thông báo.`)}>
                        <Check /> Duyệt
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => run(actions.reviewExercise(e.id, false), `Đã trả lại "${e.title}" cho giáo viên.`)}>
                        Trả lại
                      </Button>
                    </>
                  )}
                  {!admin && e.ownerId === user?.id && e.scope === 'private' && (
                    <Button size="sm" variant="ghost" onClick={() => run(actions.shareExercise(e.id), 'Đã gửi đề xuất. Quản trị viên duyệt xong bài sẽ vào kho chung.')}>
                      <Share2 /> Đề xuất dùng chung
                    </Button>
                  )}
                  {editable && (
                    <span className="ml-auto flex">
                      <Button variant="ghost" size="icon-sm" aria-label={`Sửa ${e.title}`} onClick={() => setEditing(e)}>
                        <SquarePen />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:bg-pen-soft hover:text-pen"
                        aria-label={`Xóa ${e.title}`}
                        onClick={() => {
                          if (confirm(`Xóa bài "${e.title}" khỏi kho?`)) run(actions.deleteExercise(e.id), 'Đã xóa bài tập.');
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </span>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {editing && <ExerciseEditor initial={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {assigning && <AssignDialog e={assigning} onClose={() => setAssigning(null)} onDone={onAssigned} />}
      {preview && <PreviewDialog e={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

function PreviewDialog({ e, onClose }: { e: Exercise; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100vh-32px)] overflow-y-auto sm:max-w-[980px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <KindIcon kind={e.kind} /> {e.title}
          </DialogTitle>
          <DialogDescription>
            {KIND_LABEL[e.kind]}, {e.subtype} · Band {e.band.toFixed(1)} · {LEVEL_LABEL[e.level]} · Chủ đề {e.topic}. {isAuto(e.kind) ? 'Đang hiện kèm đáp án đúng.' : 'Giáo viên chấm theo 4 tiêu chí IELTS.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3.5">
          <p className={promptBox}>{e.prompt}</p>
          {e.kind === 'writing' && <p className="m-0 text-sm text-muted-foreground">Học viên viết tối thiểu {minWords(e)} từ ngay trên website. Giáo viên chấm điểm và ghi chú bút đỏ trên bài.</p>}
          {e.kind === 'speaking' && <p className="m-0 text-sm text-muted-foreground">Học viên ghi âm câu trả lời trên website. Giáo viên nghe và chấm theo 4 tiêu chí Speaking.</p>}
          <ExerciseBody e={e} answers={correctMap(e)} reveal />
        </div>
      </DialogContent>
    </Dialog>
  );
}

const blankItem = (kind: QuizItem['kind']): QuizItem => ({
  id: rid(),
  kind,
  text: '',
  options: kind === 'mcq' ? ['', '', '', ''] : kind === 'tfng' ? TFNG : undefined,
  answer: kind === 'mcq' ? 'A' : kind === 'tfng' ? 'TRUE' : '',
});

function ExerciseEditor({ initial, onClose }: { initial?: Exercise; onClose: () => void }) {
  const { user, actions, toast } = useStore();
  const admin = user?.role === 'admin';
  const [f, setF] = useState<ExerciseInput>(() => {
    if (!initial) return { kind: 'vocab', subtype: 'Từ vựng', title: '', band: 6, level: 'medium', topic: '', prompt: '', passage: '', transcript: '', items: [blankItem('mcq')], share: false };
    const { ownerId: _o, scope, createdAt: _c, ...rest } = structuredClone(initial);
    void _o;
    void _c;
    return { ...rest, share: scope !== 'private' };
  });
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const items = f.items ?? [];
  const set = <K extends keyof ExerciseInput>(k: K, v: ExerciseInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const setItems = (next: QuizItem[]) => set('items', next);
  const setItem = (id: string, patch: Partial<QuizItem>) => setItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const setKind = (k: ExerciseKind) =>
    setF((x) => ({ ...x, kind: k, subtype: SUBTYPES[k][0], items: isAuto(k) && !x.items?.length ? [blankItem(k === 'reading' ? 'tfng' : k === 'listening' ? 'fill' : 'mcq')] : x.items }));

  const removeOption = (it: QuizItem, oi: number) => {
    const idx = LETTERS.indexOf(it.answer);
    const answer = idx === oi ? 'A' : idx > oi ? LETTERS[idx - 1] : it.answer;
    setItem(it.id, { options: it.options!.filter((_, j) => j !== oi), answer });
  };
  const doImport = () => {
    const r = parseImport(importText, rid);
    if (!r.items.length) return toast(r.errors.length ? `Không đọc được dòng ${r.errors.join(', ')}. Kiểm tra lại định dạng.` : 'Chưa có dữ liệu để nhập.', 'err');
    setItems([...items.filter((it) => it.text.trim()), ...r.items]);
    setImportText('');
    setImportOpen(false);
    toast(`Đã nhập ${r.items.length} câu hỏi${r.errors.length ? `. Bỏ qua dòng ${r.errors.join(', ')} vì sai định dạng` : ''}.`, r.errors.length ? 'info' : 'ok');
  };
  const save = () => {
    const r = actions.saveExercise(f);
    if (!r.ok) return toast(r.error, 'err');
    toast(f.share && !admin ? 'Đã lưu. Bài đang chờ quản trị viên duyệt vào kho chung.' : 'Đã lưu bài tập vào kho.');
    onClose();
  };
  const promptLabel = f.kind === 'writing' ? 'Đề bài' : f.kind === 'speaking' ? 'Câu hỏi hoặc cue card' : 'Hướng dẫn làm bài';

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100vh-32px)] overflow-y-auto sm:max-w-[880px]">
        <DialogHeader>
          <DialogTitle className="text-lg">{initial ? 'Sửa bài tập' : 'Tạo bài tập mới'}</DialogTitle>
          <DialogDescription>Bài lưu vào kho rồi giao cho một hay nhiều lớp. Reading, Listening và từ vựng được máy chấm ngay khi học viên nộp.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Kỹ năng" htmlFor="ex-kind">
              <Select value={f.kind} onValueChange={(v) => setKind(v as ExerciseKind)}>
                <SelectTrigger id="ex-kind" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(KIND_LABEL) as ExerciseKind[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {KIND_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Dạng bài" htmlFor="ex-sub">
              <Select value={f.subtype} onValueChange={(v) => set('subtype', v)}>
                <SelectTrigger id="ex-sub" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBTYPES[f.kind].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Band mục tiêu" htmlFor="ex-band">
              <Select value={String(f.band)} onValueChange={(v) => set('band', Number(v))}>
                <SelectTrigger id="ex-band" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BANDS.map((b) => (
                    <SelectItem key={b} value={String(b)}>
                      {b.toFixed(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Độ khó" htmlFor="ex-level">
              <Select value={f.level} onValueChange={(v) => set('level', v as Exercise['level'])}>
                <SelectTrigger id="ex-level" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(LEVEL_LABEL) as Exercise['level'][]).map((l) => (
                    <SelectItem key={l} value={l}>
                      {LEVEL_LABEL[l]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_230px]">
            <Field label="Tên bài" htmlFor="ex-title">
              <Input id="ex-title" className="h-10" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Ví dụ: Matching headings, chủ đề Technology" />
            </Field>
            <Field label="Chủ đề" htmlFor="ex-topic">
              <Input id="ex-topic" className="h-10" value={f.topic} onChange={(e) => set('topic', e.target.value)} placeholder="Giáo dục, Môi trường…" />
            </Field>
          </div>
          <Field label={promptLabel} htmlFor="ex-prompt">
            <Textarea id="ex-prompt" rows={3} className="font-serif" value={f.prompt} onChange={(e) => set('prompt', e.target.value)} />
          </Field>
          {f.kind === 'reading' && (
            <Field label="Bài đọc" htmlFor="ex-passage" hint="Để một dòng trống giữa các đoạn.">
              <Textarea id="ex-passage" rows={8} className="font-serif" value={f.passage ?? ''} onChange={(e) => set('passage', e.target.value)} />
            </Field>
          )}
          {f.kind === 'listening' && (
            <Field label="Lời thoại" htmlFor="ex-transcript" hint='Mỗi dòng một lượt nói, dạng "Người nói: lời thoại". Bản demo đọc bằng giọng máy để thử; bản chính thức tải file ghi âm mp3.'>
              <Textarea id="ex-transcript" rows={7} className="font-serif" value={f.transcript ?? ''} onChange={(e) => set('transcript', e.target.value)} placeholder={'Receptionist: Good morning, how can I help you?\nCaller: Hi, I would like to book a class.'} />
            </Field>
          )}

          {isAuto(f.kind) && (
            <section className="flex flex-col gap-3 rounded-xl border border-line bg-tint/50 p-3.5" aria-label="Câu hỏi">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-[15px] text-ink">Câu hỏi ({items.length})</b>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" variant={importOpen ? 'default' : 'outline'} aria-expanded={importOpen} onClick={() => setImportOpen((o) => !o)}>
                    <FileSpreadsheet /> Dán từ Excel
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setItems([...items, blankItem('mcq')])}>
                    <Plus /> Trắc nghiệm
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setItems([...items, blankItem('tfng')])}>
                    <Plus /> T/F/NG
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setItems([...items, blankItem('fill')])}>
                    <Plus /> Điền từ
                  </Button>
                </div>
              </div>
              {importOpen && (
                <div className="flex flex-col gap-2 rounded-lg border border-dashed border-rule bg-white p-3">
                  <p className="m-0 text-[13px] leading-relaxed text-graphite">
                    Chọn các ô trong Excel rồi dán vào đây, mỗi dòng một câu (cột cách nhau bằng Tab hoặc dấu |).
                    <br />
                    Trắc nghiệm: <code className="rounded bg-tint px-1">Câu hỏi | A | B | C | D | Đáp án</code> · True/False/Not Given: <code className="rounded bg-tint px-1">Câu hỏi | TRUE</code> · Điền từ:{' '}
                    <code className="rounded bg-tint px-1">Câu hỏi | đáp án</code>
                  </p>
                  <Textarea rows={4} className="font-mono text-[13px]" value={importText} onChange={(e) => setImportText(e.target.value)} aria-label="Dữ liệu dán từ Excel" />
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={doImport}>
                      Nhập vào danh sách
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setImportText(IMPORT_SAMPLE)}>
                      Điền dữ liệu mẫu
                    </Button>
                  </div>
                </div>
              )}
              {items.map((it, i) => (
                <div key={it.id} className="flex flex-col gap-2 rounded-lg border border-line bg-white p-3">
                  <div className="flex items-center gap-2">
                    <b className="text-sm text-ink">Câu {i + 1}</b>
                    <Badge variant="outline">{ITEM_LABEL[it.kind]}</Badge>
                    <Button variant="ghost" size="icon-sm" className="ml-auto hover:bg-pen-soft hover:text-pen" aria-label={`Xóa câu ${i + 1}`} onClick={() => setItems(items.filter((x) => x.id !== it.id))}>
                      <Trash2 />
                    </Button>
                  </div>
                  <Input
                    className="h-10 font-serif"
                    value={it.text}
                    onChange={(e) => setItem(it.id, { text: e.target.value })}
                    placeholder={it.kind === 'fill' ? 'Câu có chỗ trống, ví dụ: The museum opened in ____.' : it.kind === 'tfng' ? 'Nhận định cần đối chiếu với bài' : 'Nội dung câu hỏi'}
                    aria-label={`Nội dung câu ${i + 1}`}
                  />
                  {it.kind === 'mcq' && (
                    <div className="flex flex-col gap-1.5">
                      {(it.options ?? []).map((o, oi) => {
                        const on = it.answer === LETTERS[oi];
                        return (
                          <div key={oi} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setItem(it.id, { answer: LETTERS[oi] })}
                              aria-pressed={on}
                              aria-label={`Đặt ${LETTERS[oi]} là đáp án đúng của câu ${i + 1}`}
                              className={cn('grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold transition-colors', on ? 'border-ok bg-ok text-white' : 'border-input text-graphite hover:border-ink')}
                            >
                              {on ? <Check className="size-4" /> : LETTERS[oi]}
                            </button>
                            <Input
                              className="h-9"
                              value={o}
                              onChange={(e) => setItem(it.id, { options: it.options!.map((x, j) => (j === oi ? e.target.value : x)) })}
                              placeholder={`Phương án ${LETTERS[oi]}`}
                              aria-label={`Câu ${i + 1}, phương án ${LETTERS[oi]}`}
                            />
                            {(it.options?.length ?? 0) > 2 && (
                              <Button variant="ghost" size="icon-sm" aria-label={`Bỏ phương án ${LETTERS[oi]}`} onClick={() => removeOption(it, oi)}>
                                <X />
                              </Button>
                            )}
                          </div>
                        );
                      })}
                      <div className="flex flex-wrap items-center gap-3">
                        {(it.options?.length ?? 0) < 6 && (
                          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setItem(it.id, { options: [...(it.options ?? []), ''] })}>
                            + Thêm phương án
                          </Button>
                        )}
                        <small className="text-muted-foreground">Bấm vào chữ cái để chọn đáp án đúng.</small>
                      </div>
                    </div>
                  )}
                  {it.kind === 'tfng' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <small className="mr-1 text-muted-foreground">Đáp án đúng:</small>
                      {tfngOptions(it).map((o) => (
                        <button key={o} type="button" className={chipCls(it.answer === o, true)} aria-pressed={it.answer === o} onClick={() => setItem(it.id, { answer: o })}>
                          {o}
                        </button>
                      ))}
                      <Button
                        variant="link"
                        size="sm"
                        className="ml-1 h-auto p-0"
                        onClick={() => {
                          const yes = tfngOptions(it)[0] === 'YES';
                          const next = yes ? TFNG : YNNG;
                          setItem(it.id, { options: next, answer: next[Math.max(0, tfngOptions(it).indexOf(it.answer))] });
                        }}
                      >
                        Đổi sang {tfngOptions(it)[0] === 'YES' ? 'TRUE/FALSE' : 'YES/NO'}
                      </Button>
                    </div>
                  )}
                  {it.kind === 'fill' && (
                    <Input className="h-9 max-w-md" value={it.answer} onChange={(e) => setItem(it.id, { answer: e.target.value })} placeholder="Đáp án đúng. Nhiều cách viết thì cách nhau bằng dấu /" aria-label={`Đáp án câu ${i + 1}`} />
                  )}
                  <Input className="h-9 text-[13.5px]" value={it.explain ?? ''} onChange={(e) => setItem(it.id, { explain: e.target.value })} placeholder="Giải thích cho học viên sau khi nộp (không bắt buộc)" aria-label={`Giải thích câu ${i + 1}`} />
                </div>
              ))}
              {items.length === 0 && <p className="m-0 text-sm text-muted-foreground">Chưa có câu hỏi. Thêm từng câu hoặc dán cả danh sách từ Excel.</p>}
            </section>
          )}

          <div className="flex items-start gap-2.5 rounded-lg bg-tint px-3.5 py-3">
            <Checkbox id="ex-share" className="mt-0.5" checked={f.share} onCheckedChange={(v) => set('share', v === true)} />
            <Label htmlFor="ex-share" className="flex flex-col items-start gap-1 text-sm font-normal leading-snug">
              <span className="font-medium text-ink">{admin ? 'Đưa vào kho chung' : 'Đề xuất đưa vào kho chung'}</span>
              <span className="text-muted-foreground">
                {admin
                  ? 'Mọi giáo viên thấy và giao được bài này.'
                  : initial?.scope === 'shared'
                    ? 'Bài đang ở kho chung. Lưu thay đổi thì bài chờ quản trị viên duyệt lại.'
                    : 'Quản trị viên duyệt xong thì mọi giáo viên dùng được. Bỏ chọn để giữ làm bài riêng.'}
              </span>
            </Label>
          </div>
          <Button className="w-full" onClick={save}>
            Lưu vào kho bài tập
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Giao bài ----------
const toDateInput = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const defaultLimit = (e: Exercise) => (e.kind === 'writing' ? (e.subtype === 'Task 1' ? 20 : 40) : e.kind === 'reading' ? 20 : e.kind === 'listening' || e.kind === 'vocab' ? 10 : '');

function AssignDialog({ e, onClose, onDone }: { e: Exercise; onClose: () => void; onDone?: () => void }) {
  const { db, user, actions, toast } = useStore();
  const courses = db.courses.filter((c) => can.assign(db, user, c) && c.status !== 'closed');
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [mode, setMode] = useState<'all' | 'some'>('all');
  const [picked, setPicked] = useState<string[]>([]);
  const [due, setDue] = useState(() => toDateInput(7));
  const [attempts, setAttempts] = useState('2');
  const [limit, setLimit] = useState(String(defaultLimit(e)));
  const [note, setNote] = useState('');
  const students = db.enrollments
    .filter((en) => en.courseId === courseId)
    .map((en) => db.users.find((u) => u.id === en.userId))
    .filter((u): u is NonNullable<typeof u> => !!u);

  const save = () => {
    const r = actions.assign({
      exerciseId: e.id,
      courseId,
      studentIds: mode === 'all' ? null : picked,
      due: due ? new Date(`${due}T23:00:00`).toISOString() : undefined,
      maxAttempts: Number(attempts),
      timeLimit: limit ? Number(limit) : undefined,
      note,
    });
    if (!r.ok) return toast(r.error, 'err');
    toast(`Đã giao "${e.title}" cho ${mode === 'all' ? `cả lớp (${students.length} học viên)` : `${picked.length} học viên`}. Học viên đã nhận thông báo.`);
    onClose();
    onDone?.();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100vh-32px)] overflow-y-auto sm:max-w-[580px]">
        <DialogHeader>
          <DialogTitle className="text-lg">Giao bài: {e.title}</DialogTitle>
          <DialogDescription>
            {KIND_LABEL[e.kind]}, {e.subtype} · {isAuto(e.kind) ? 'máy chấm ngay khi học viên nộp' : 'giáo viên chấm sau khi học viên nộp'}
          </DialogDescription>
        </DialogHeader>
        {courses.length === 0 ? (
          <div className={alertInfo}>Bạn chưa phụ trách khóa học nào đang mở, nên chưa giao được bài.</div>
        ) : (
          <div className="flex flex-col gap-4">
            <Field label="Giao cho khóa học" htmlFor="as-course">
              <Select
                value={courseId}
                onValueChange={(v) => {
                  setCourseId(v);
                  setPicked([]);
                }}
              >
                <SelectTrigger id="as-course" className="h-10! w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-graphite">Ai làm bài này</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Đối tượng giao bài">
                <button className={chipCls(mode === 'all')} aria-pressed={mode === 'all'} onClick={() => setMode('all')}>
                  Cả lớp ({students.length} học viên)
                </button>
                <button className={chipCls(mode === 'some')} aria-pressed={mode === 'some'} onClick={() => setMode('some')}>
                  Chọn từng học viên
                </button>
              </div>
              {mode === 'all' && <small className="text-[12.5px] text-muted-foreground">Học viên đăng ký khóa sau này cũng thấy bài.</small>}
              {mode === 'some' && (
                <div className="max-h-52 overflow-y-auto rounded-lg border border-line">
                  {students.map((st) => (
                    <label key={st.id} className="flex cursor-pointer items-center gap-2.5 border-b border-line px-3 py-2 text-sm last:border-b-0 hover:bg-tint">
                      <Checkbox aria-label={st.name} checked={picked.includes(st.id)} onCheckedChange={(v) => setPicked((p) => (v === true ? [...p, st.id] : p.filter((x) => x !== st.id)))} />
                      <Avatar name={st.name} v={st.avatar} size={26} />
                      <span className="min-w-0 flex-1">{st.name}</span>
                      <small className="text-muted-foreground">{st.email}</small>
                    </label>
                  ))}
                  {students.length === 0 && <p className="m-0 p-3 text-sm text-muted-foreground">Khóa này chưa có học viên.</p>}
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Hạn nộp" htmlFor="as-due">
                <Input id="as-due" type="date" className="h-10" min={toDateInput(0)} value={due} onChange={(ev) => setDue(ev.target.value)} />
              </Field>
              <Field label="Số lượt làm" htmlFor="as-attempts">
                <Select value={attempts} onValueChange={setAttempts}>
                  <SelectTrigger id="as-attempts" className="h-10! w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 lượt</SelectItem>
                    <SelectItem value="2">2 lượt</SelectItem>
                    <SelectItem value="3">3 lượt</SelectItem>
                    <SelectItem value="0">Không giới hạn</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Thời gian (phút)" htmlFor="as-limit">
                <Input id="as-limit" type="number" min={1} max={180} className="h-10" placeholder="Không giới hạn" value={limit} onChange={(ev) => setLimit(ev.target.value)} />
              </Field>
            </div>
            <Field label="Lời nhắn cho học viên (không bắt buộc)" htmlFor="as-note">
              <Textarea id="as-note" rows={2} className="font-hand text-lg leading-snug text-pen md:text-lg" value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Ví dụ: Làm trước buổi học thứ 4 nhé" />
            </Field>
            <Button className="w-full" onClick={save}>
              <Send /> Giao bài và gửi thông báo
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---------- Theo dõi bài đã giao ----------
export function AssignmentTracker({ courseIds, onGrade, onPick }: { courseIds: string[]; onGrade?: (s: Submission) => void; onPick?: () => void }) {
  const { db, user, actions, toast, shortTeacher } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const run = (r: { ok: boolean; error?: string }, okText: string) => toast(r.ok ? okText : (r as { error: string }).error, r.ok ? 'ok' : 'err');
  const list = db.assignments.filter((a) => courseIds.includes(a.courseId)).sort((x, y) => y.createdAt.localeCompare(x.createdAt));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg">Bài đã giao</h3>
          <p className="m-0 text-[13.5px] text-muted-foreground">Theo dõi ai đã nộp, ai chưa, điểm tự chấm và bài chờ chấm. Nhắc học viên chưa nộp bằng một nút.</p>
        </div>
        {onPick && (
          <Button variant="outline" onClick={onPick}>
            <Plus /> Giao bài từ kho
          </Button>
        )}
      </div>
      {list.length === 0 && <Empty title="Chưa giao bài nào" text="Vào Kho bài tập, chọn một bài rồi bấm Giao bài." />}
      {list.map((a) => {
        const e = db.exercises.find((x) => x.id === a.exerciseId);
        const c = db.courses.find((x) => x.id === a.courseId);
        if (!e || !c) return null;
        const targets = targetIds(db, a);
        const subs = db.submissions.filter((s) => s.assignmentId === a.id);
        const latest = targets.map((t) => subs.find((s) => s.userId === t)).filter((s): s is Submission => !!s);
        const done = latest.length;
        const waiting = subs.filter((s) => s.status === 'pending').length;
        const autos = latest.filter((s) => s.auto);
        const avg = autos.length ? Math.round((autos.reduce((sum, s) => sum + s.auto!.correct / Math.max(1, s.auto!.total), 0) / autos.length) * 100) : null;
        const due = dueLabel(a.due);
        const overdue = !!a.due && new Date(a.due).getTime() < Date.now();
        const isOpen = open === a.id;
        return (
          <Panel key={a.id}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-[18px] py-3.5">
              <KindIcon kind={e.kind} />
              <span className="min-w-[200px] flex-1">
                <b className="block font-medium text-ink">{e.title}</b>
                <small className="text-muted-foreground">
                  {c.title} · {a.studentIds ? `${a.studentIds.length} học viên được chọn` : 'Cả lớp'} · {shortTeacher(a.assignedBy)} giao {fmtTime(a.createdAt)}
                </small>
              </span>
              {due && (
                <Badge variant={due.tone}>
                  <CalendarClock /> {due.text}
                </Badge>
              )}
              <span className="flex w-[190px] items-center gap-2">
                <ProgressBar value={targets.length ? (done / targets.length) * 100 : 0} />
                <small className="whitespace-nowrap text-graphite">
                  {done}/{targets.length} đã nộp
                </small>
              </span>
              {waiting > 0 && <Badge variant="amber">{waiting} bài chờ chấm</Badge>}
              {avg !== null && <Badge variant="blue">Trung bình {avg}% đúng</Badge>}
              <Button variant="outline" size="sm" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.id)}>
                Chi tiết <ChevronDown className={cn('transition-transform', isOpen && 'rotate-180')} />
              </Button>
            </div>
            {isOpen && (
              <div className="border-t border-line">
                {a.note && <p className="m-0 border-b border-line px-[18px] py-2.5 font-hand text-lg leading-snug text-pen">Lời nhắn: {a.note}</p>}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-tint">
                      <TableRow>
                        <TableHead className="pl-[18px]">Học viên</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Kết quả</TableHead>
                        <TableHead>Nộp gần nhất</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {targets.map((t) => {
                        const st = db.users.find((u) => u.id === t);
                        const mine = subs.filter((s) => s.userId === t);
                        const last = mine[0];
                        return (
                          <TableRow key={t}>
                            <TableCell className="pl-[18px]">
                              <span className="flex items-center gap-2.5">
                                <Avatar name={st?.name} v={st?.avatar} size={26} />
                                {st?.name}
                              </span>
                            </TableCell>
                            <TableCell>
                              {last ? (
                                <Badge variant="green">
                                  Đã nộp{mine.length > 1 ? ` ${mine.length} lần` : ''}
                                  {last.late ? ', muộn' : ''}
                                </Badge>
                              ) : overdue ? (
                                <Badge variant="red">Quá hạn, chưa nộp</Badge>
                              ) : (
                                <Badge variant="gray">Chưa nộp</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-[13.5px]">
                              {last?.auto ? (
                                <span>
                                  <b className="text-ink">
                                    {last.auto.correct}/{last.auto.total}
                                  </b>{' '}
                                  câu{last.auto.band !== undefined ? `, band ${last.auto.band.toFixed(1)}` : ''}
                                </span>
                              ) : last?.grade ? (
                                <b className="font-hand text-xl font-normal text-pen">{last.grade.overall.toFixed(1)}</b>
                              ) : last ? (
                                <span className="text-muted-foreground">Chờ chấm</span>
                              ) : (
                                <span className="text-muted-foreground">Không có</span>
                              )}
                            </TableCell>
                            <TableCell className="text-[13.5px]">{last ? fmtTime(last.date) : ''}</TableCell>
                            <TableCell>
                              {last && !last.auto && onGrade && can.grade(db, user, last) && (
                                <Button size="sm" variant={last.status === 'pending' ? 'default' : 'outline'} onClick={() => onGrade(last)}>
                                  {last.status === 'pending' ? 'Chấm bài' : 'Xem và sửa'}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {targets.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            Khóa chưa có học viên.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                {isAuto(e.kind) && autos.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-[18px] py-3">
                    <small className="mr-1 text-muted-foreground">Tỉ lệ đúng từng câu:</small>
                    {(e.items ?? []).map((it, i) => {
                      const rate = Math.round((autos.filter((s) => isCorrect(it, s.answers?.[it.id])).length / autos.length) * 100);
                      return (
                        <span key={it.id} title={it.text} className={cn('rounded-md px-2 py-0.5 text-xs font-medium tabular-nums', rate >= 70 ? 'bg-ok-soft text-ok' : rate >= 40 ? 'bg-hl-soft text-[#6b4f00]' : 'bg-pen-soft text-pen')}>
                          Câu {i + 1}: {rate}%
                        </span>
                      );
                    })}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 border-t border-line px-[18px] py-3">
                  <Button size="sm" variant="outline" disabled={done >= targets.length} onClick={() => run(actions.remind(a.id), `Đã nhắc ${targets.length - done} học viên chưa nộp.`)}>
                    <BellRing /> Nhắc {Math.max(0, targets.length - done)} học viên chưa nộp
                  </Button>
                  {subs.length === 0 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="hover:bg-pen-soft hover:text-pen"
                      onClick={() => {
                        if (confirm(`Thu hồi bài "${e.title}"? Học viên sẽ không thấy bài này nữa.`)) run(actions.unassign(a.id), 'Đã thu hồi bài.');
                      }}
                    >
                      <Undo2 /> Thu hồi bài
                    </Button>
                  )}
                  <small className="ml-auto text-muted-foreground">
                    {a.maxAttempts ? `${a.maxAttempts} lượt làm` : 'Không giới hạn lượt'}
                    {a.timeLimit ? `, ${a.timeLimit} phút mỗi lượt` : ''}
                  </small>
                </div>
              </div>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
