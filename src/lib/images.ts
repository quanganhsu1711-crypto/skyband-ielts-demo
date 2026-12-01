/**
 * Toàn bộ ảnh của website nằm ở đây để dễ thay.
 * Ảnh tạo bằng Gemini (theo prompt do ChatGPT viết), lưu dạng WebP trong public/images.
 * Khi có ảnh thật của trung tâm, chỉ cần thay file trong public/images.
 */
import type { Skill } from './types';

export const PHOTOS = {
  hero: '/images/hero.webp', // học viên viết bài luận bằng bút đỏ bên cửa sổ (khung dọc 4:5)
  student: '/images/speaking.webp', // học viên luyện Speaking với micro và tai nghe
};

export const SKILL_PHOTO: Record<Skill, { src: string; position?: string }> = {
  writing: { src: '/images/writing.webp', position: 'center 40%' },
  speaking: { src: '/images/speaking.webp', position: 'center 35%' },
  listening: { src: '/images/listening.webp', position: 'center 35%' },
  reading: { src: '/images/listening.webp', position: 'center 35%' },
  foundation: { src: '/images/foundation.webp', position: 'center 30%' },
  intensive: { src: '/images/writing.webp', position: 'center 60%' },
};
