'use client';

/** Nhận diện hình ảnh: logo, avatar chữ cái, ảnh, tờ bài viết có bút đỏ (Motion). */
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { SKILL_PHOTO } from '@/lib/images';
import type { Skill } from '@/lib/types';

/** Logo: dấu tick bút đỏ của giáo viên */
export function Logo({ size = 30, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={cn('shrink-0', className)}>
      <path d="M5 17.5c2.4 1.6 4.6 4 6.3 7.2C14.6 15.6 20 8.6 27.5 4.5" fill="none" stroke="#D2263A" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TINTS = ['#E6ECF8', '#FBE4E7', '#FFF3BF', '#E1F1E7', '#ECE7F6', '#EEF0F4', '#E2F0F5'];

export function initials(name = '') {
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  return w.slice(-2).map((x) => x[0]).join('').toUpperCase();
}

/** Avatar chữ cái đầu. Khi có ảnh thật của giáo viên, truyền vào `photo`. */
export function Avatar({ name, v = 1, size = 40, photo }: { name?: string; v?: number; size?: number; photo?: string }) {
  const bg = TINTS[(Math.max(1, v) - 1) % TINTS.length];
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold leading-none tracking-wide text-ink"
      style={{ width: size, height: size, background: bg, fontSize: Math.max(11, size * 0.36) }}
      aria-hidden
    >
      {photo ? <Image src={photo} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}

/** Ảnh có nền giấy kẻ dòng thay thế khi không tải được */
export function Photo({ src, alt = '', className = '', position, sizes = '(max-width: 768px) 100vw, 50vw', priority }: { src: string; alt?: string; className?: string; position?: string; sizes?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn('relative block overflow-hidden bg-tint', failed && 'bg-ruled-sm', className)}>
      {!failed && <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" style={{ objectPosition: position }} onError={() => setFailed(true)} />}
    </span>
  );
}

export function CoursePhoto({ skill, alt, className = '', sizes }: { skill: Skill; alt?: string; className?: string; sizes?: string }) {
  const p = SKILL_PHOTO[skill];
  return <Photo src={p.src} alt={alt} position={p.position} className={className} sizes={sizes ?? '(max-width: 768px) 100vw, 400px'} />;
}

/**
 * Tờ bài Writing Task 2 với nét chữa bút đỏ.
 * Đây là khoảnh khắc chuyển động duy nhất của trang chủ: các nét chữa hiện lần lượt như giáo viên đang chấm.
 */
export function EssaySheet({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  // Khi người dùng bật giảm chuyển động: hiện ngay trạng thái cuối
  const at = (delay: number, duration = 0.5) => (reduce ? { duration: 0 } : { delay, duration, ease: 'easeOut' as const });
  const draw = { initial: { pathLength: reduce ? 1 : 0 }, animate: { pathLength: 1 } };
  const appear = { initial: { opacity: reduce ? 1 : 0 }, animate: { opacity: 1 } };
  const wipe = { initial: { clipPath: reduce ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }, animate: { clipPath: 'inset(0 0% 0 0)' } };
  const note = 'font-hand text-base leading-[1.12] text-pen sm:absolute sm:inset-x-0';

  return (
    <figure className={cn('m-0 rounded-[3px] border border-line bg-white px-3.5 pb-3 pt-3.5 shadow-paper sm:px-5 sm:pb-3.5 sm:pt-4', className)} aria-label="Ví dụ bài Writing được giáo viên chữa bằng bút đỏ">
      <figcaption className="mb-1 flex justify-between gap-3 border-b border-rule pb-2 text-[12.5px] text-graphite">
        <span className="font-medium text-ink">Writing Task 2</span>
        <span>Bài số 3 của Minh Anh</span>
      </figcaption>
      <div className="relative grid grid-cols-1 gap-3.5 bg-ruled bg-[position:0_9px] pl-3.5 before:absolute before:inset-y-0 before:left-1.5 before:w-px before:bg-margin sm:grid-cols-[1fr_112px] sm:pl-[18px]">
        <p className="m-0 pt-1.5 font-serif text-[15px] leading-9 text-[#1f2638]">
          <span className="relative inline-block">
            Nowadays
            <svg viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden className="absolute -left-[9px] -top-1.5 h-[calc(100%+10px)] w-[calc(100%+18px)] overflow-visible">
              <motion.path d="M8 24C9 9 52 3 92 6c24 2 26 20 6 28-26 9-76 8-88-6" fill="none" stroke="#D2263A" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw} transition={at(0.5, 0.6)} />
            </svg>
          </span>
          , many people argue that universities should only teach academic knowledge. However, I believe they also have{' '}
          <span className="relative">
            <motion.span className="absolute -bottom-3.5 -left-[7px] font-hand text-xl text-pen" aria-hidden {...appear} transition={at(1.3, 0.3)}>
              ‸
            </motion.span>
            <motion.span className="absolute -left-[9px] -top-[17px] font-hand text-[19px] leading-none text-pen" aria-hidden {...appear} transition={at(1.45, 0.3)}>
              a
            </motion.span>
            responsibility
          </span>{' '}
          to{' '}
          <motion.mark
            className="bg-[linear-gradient(to_bottom,transparent_52%,#FFE34D_52%,#FFE34D_92%,transparent_92%)] bg-no-repeat px-px text-inherit"
            initial={{ backgroundSize: reduce ? '100% 100%' : '0% 100%' }}
            animate={{ backgroundSize: '100% 100%' }}
            transition={at(1.8, 0.7)}
          >
            prepare students for the job market
          </motion.mark>
          , because both purposes{' '}
          <span className="relative inline-block">
            is
            <motion.span
              className="absolute -left-[3px] -right-[3px] top-[55%] h-0.5 origin-left rounded bg-pen"
              aria-hidden
              initial={{ scaleX: reduce ? 1 : 0, rotate: -8 }}
              animate={{ scaleX: 1, rotate: -8 }}
              transition={at(2.75, 0.25)}
            />
            <motion.span className="absolute -left-0.5 -top-[14px] font-hand text-[17px] leading-none text-pen" aria-hidden {...appear} transition={at(3, 0.3)}>
              are
            </motion.span>
          </span>{' '}
          important for young people.
        </p>
        <div className="relative flex flex-col gap-1 py-1.5 sm:block sm:py-0" aria-hidden>
          <motion.span className={cn(note, 'sm:top-2')} {...wipe} transition={at(0.9, 0.7)}>
            Bỏ &quot;Nowadays&quot;, vào thẳng chủ đề
          </motion.span>
          <motion.span className={cn(note, 'sm:top-[152px]')} {...wipe} transition={at(2.3, 0.7)}>
            Paraphrase tốt!
          </motion.span>
          <motion.span className={cn(note, 'sm:top-[224px]')} {...wipe} transition={at(3.25, 0.7)}>
            Chủ ngữ số nhiều nên dùng &quot;are&quot;
          </motion.span>
        </div>
      </div>
      <motion.div className="mt-2 flex flex-wrap items-center gap-3 border-t border-rule pt-2.5" {...appear} transition={at(3.7, 0.4)}>
        <span className="font-hand text-lg text-pen">TR 6.5 &nbsp; CC 7 &nbsp; LR 6.5 &nbsp; GRA 6</span>
        <span className="relative grid size-[52px] place-items-center font-hand text-2xl text-pen">
          6.5
          <svg viewBox="0 0 60 60" aria-hidden className="absolute inset-0 size-full overflow-visible">
            <motion.path d="M30 5c15 0 26 10 25 25-1 14-13 25-27 24C14 53 4 42 5 28 6 15 18 6 33 6" fill="none" stroke="#D2263A" strokeWidth={2} strokeLinecap="round" {...draw} transition={at(3.95, 0.6)} />
          </svg>
        </span>
        <span className="font-hand text-base text-pen">lên 7.0 nếu sửa ngữ pháp</span>
      </motion.div>
    </figure>
  );
}

export function EmptyArt({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 160 120" aria-hidden className="block">
      <rect x="34" y="18" width="92" height="88" rx="4" fill="#fff" stroke="#13204A" strokeWidth="2" />
      <path d="M46 42h68M46 56h68M46 70h68M46 84h40" stroke="#D5DCEC" strokeWidth="2" />
      <path d="M52 30v76" stroke="#F1B9C0" strokeWidth="2" />
      <path d="M96 84c4 3 7 6 9 10 6-12 13-20 22-25" fill="none" stroke="#D2263A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LockArt() {
  return (
    <svg width="132" height="120" viewBox="0 0 132 120" aria-hidden className="block">
      <rect x="34" y="54" width="64" height="50" rx="6" fill="#fff" stroke="#13204A" strokeWidth="2.5" />
      <path d="M48 54V40a18 18 0 0 1 36 0v14" fill="none" stroke="#13204A" strokeWidth="2.5" />
      <circle cx="66" cy="76" r="5" fill="#D2263A" />
      <path d="M66 80v10" stroke="#D2263A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
