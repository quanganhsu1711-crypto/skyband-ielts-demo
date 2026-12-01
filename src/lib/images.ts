/**
 * Toàn bộ ảnh của website nằm ở đây để dễ thay.
 * Ảnh tạo bằng Gemini (theo prompt do ChatGPT viết), lưu dạng WebP trong public/images.
 * Khi có ảnh thật của trung tâm, chỉ cần thay file trong public/images.
 */
import type { Skill } from './types';

/** Trên GitHub Pages website nằm ở đường dẫn con, nên ảnh trong public/ phải thêm tiền tố này */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const img = (file: string) => `${base}/images/${file}`;

export const PHOTOS = {
  hero: img('hero.webp'), // học viên viết bài luận bằng bút đỏ bên cửa sổ (khung dọc 4:5)
  student: img('speaking.webp'), // học viên luyện Speaking với micro và tai nghe
};

export const SKILL_PHOTO: Record<Skill, { src: string; position?: string }> = {
  writing: { src: img('writing.webp'), position: 'center 40%' },
  speaking: { src: img('speaking.webp'), position: 'center 35%' },
  listening: { src: img('listening.webp'), position: 'center 35%' },
  reading: { src: img('listening.webp'), position: 'center 35%' },
  foundation: { src: img('foundation.webp'), position: 'center 30%' },
  intensive: { src: img('writing.webp'), position: 'center 60%' },
};
