// Build website thành trang tĩnh rồi đẩy thư mục out/ lên nhánh gh-pages (GitHub Pages).
// Chạy: npm run deploy:pages
import { execSync } from 'node:child_process';

const repo = 'skyband-ielts-demo';
const env = { ...process.env, PAGES_BASE_PATH: `/${repo}`, NEXT_TELEMETRY_DISABLED: '1' };

console.log(`Đang build với đường dẫn con /${repo} ...`);
execSync('npx next build', { stdio: 'inherit', env });

console.log('Đang đẩy thư mục out/ lên nhánh gh-pages ...');
execSync('npx gh-pages -d out --dotfiles -m "Cập nhật website demo"', { stdio: 'inherit' });

console.log(`Xong. Website: https://quanganhsu1711-crypto.github.io/${repo}/ (GitHub cập nhật sau khoảng 1 phút)`);
