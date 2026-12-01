import type { NextConfig } from "next";

/**
 * Xuất website thành trang tĩnh (thư mục out/) để đưa lên GitHub Pages.
 * Trên GitHub Pages, website nằm ở đường dẫn con /skyband-ielts-demo nên
 * quy trình build đặt biến PAGES_BASE_PATH; chạy trên máy thì để trống.
 */
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
