# SkyBand IELTS – Demo website khóa học IELTS

Bản demo website bán và học khóa học IELTS trực tuyến, dùng để khách hàng xem và duyệt trước khi làm bản chính thức.

**👉 Xem demo trực tiếp: https://quanganhsu1711-crypto.github.io/skyband-ielts-demo/**

Mở trên máy tính hoặc điện thoại, không cần cài đặt. Đổi vai trò (khách, học viên, giáo viên, quản trị viên) ở thanh "Bản demo" trên cùng.

> "SkyBand IELTS" là tên thương hiệu tạm. Tên, hình ảnh, giáo viên và số liệu trong demo đều là minh họa.

## Công nghệ

- **Next.js 15** (App Router) và **TypeScript**
- **Tailwind CSS v4** cho giao diện
- **shadcn/ui** (Radix) cho các thành phần: hộp thoại, tab, menu, bảng, thanh trượt, form
- **Motion** cho chuyển động
- **Lucide Icons** cho bộ biểu tượng

## Tính năng chính

| Khu vực | Chức năng |
|---|---|
| Trang công khai | Trang chủ có tờ bài Writing được chữa bút đỏ, thước band 0–9 để chọn khóa theo trình độ, danh sách khóa học, giáo viên |
| Bài test đầu vào | 10 câu, ra band ước tính, gợi ý khóa phù hợp, form nhận tư vấn |
| Mua khóa học | Giỏ hàng, chuyển khoản QR có mã đơn riêng, nút sao chép thông tin, trạng thái chờ ngân hàng xác nhận |
| Học viên | Dashboard "Tiếp tục học", bài giảng video có tốc độ phát và watermark, hỏi đáp với giáo viên, làm bài được giao có tính giờ, nộp Writing, ghi âm Speaking, xem điểm tự chấm và đáp án |
| Giáo viên | Trả lời câu hỏi, chấm bài theo 4 tiêu chí IELTS, bôi đen đoạn văn để ghi chú bút đỏ ngay trên bài, quản lý bài giảng |
| Kho bài tập và giao bài | Kho đề Writing, Speaking, Reading, Listening, từ vựng; lọc theo kỹ năng, band, chủ đề; dán câu hỏi từ Excel; giao cho cả lớp hoặc từng học viên với hạn nộp, số lượt, thời gian; Reading, Listening, từ vựng được máy chấm và quy đổi band; theo dõi ai đã nộp và nhắc học viên chưa nộp; quản trị viên duyệt bài vào kho chung |
| Quản trị | Danh sách cần tư vấn, người dùng và phân quyền, khóa học, đơn hàng và hoàn tiền, kiểm duyệt bình luận, nhật ký hoạt động |
| Phân quyền | 4 vai trò: khách, học viên, giáo viên, quản trị viên. Giáo viên chỉ quản lý và giao bài cho khóa được phân công |

## Chạy thử trên máy (dành cho lập trình viên)

Cần cài [Node.js](https://nodejs.org) phiên bản 20 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

Cập nhật website demo trên GitHub Pages sau khi sửa code:

```bash
npm run deploy:pages
```

## Tài khoản demo

Mật khẩu chung: `demo123`. Có thể đổi nhanh vai trò ở thanh "Bản demo" trên cùng website.

| Vai trò | Email |
|---|---|
| Học viên | hocvien@demo.vn |
| Học viên | hocvien2@demo.vn |
| Giáo viên | co.lan@demo.vn |
| Giáo viên | thay.huy@demo.vn |
| Quản trị viên | admin@demo.vn |

Dữ liệu demo lưu trên trình duyệt của người xem. Nút **Khôi phục** đưa dữ liệu về ban đầu.

## Phần sẽ làm thật ở bản chính thức

| Trong demo | Bản chính thức |
|---|---|
| Dữ liệu lưu trên trình duyệt | Cơ sở dữ liệu PostgreSQL (Supabase) |
| Phân quyền kiểm tra trong `src/lib/permissions.ts` | Row Level Security ở tầng cơ sở dữ liệu |
| Video là slide mô phỏng | Video thật trên Bunny Stream hoặc Cloudflare Stream |
| Thanh toán QR mô phỏng | PayOS hoặc SePay tự xác nhận giao dịch |
| Đăng nhập Google chỉ là nút | Google OAuth |
| Ảnh minh họa tạo bằng AI | Ảnh thật của trung tâm và giáo viên |

## Cấu trúc thư mục

```
src/
  app/                    Các trang (App Router)
    (site)/               Trang có header và footer
    (auth)/               Đăng nhập, đăng ký
    (learn)/hoc/[slug]/   Trang học toàn màn hình
  components/ui/          Thành phần shadcn/ui
  components/site/        Khung trang, hình ảnh, học tập, chấm bài
  components/views/       Nội dung từng trang
  lib/                    Dữ liệu mẫu, phân quyền, quản lý trạng thái
public/images/            Ảnh minh họa
```
