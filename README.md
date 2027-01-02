# Liquid Glass New Tab (Chrome Liquid Glass)

Bộ giao diện Chrome phong cách kính mờ hiện đại gồm **3 theme khung trên** và **1 tiện ích Trang Tab Mới (Manifest V3)** chạy hoàn toàn offline, không có `service_worker`.

## Giao diện thực tế

![Trang Tab Mới — Đêm Cực Quang](docs/images/newtab-aurora.png)
![Trang Tab Mới — Kính Sáng](docs/images/newtab-daylight.png)

*Ảnh chụp trực tiếp từ giao diện tiện ích chạy trong Chrome (sử dụng danh sách lối tắt và ghi chú mẫu sạch, không chứa dữ liệu cá nhân).*

## What it does

- Replaces Chrome New Tab with a frosted-glass (glassmorphism) start page (`newtab-extension/`).
- Includes a live clock, web/URL search bar, and customizable 3D-tilt shortcuts.
- Offers 10 smooth ambient effects (plus static off), 5 mesh color presets, and 3 matching frosted-glass Chrome themes (`theme-obsidian/`, `theme-aurora/`, `theme-daylight/`).
- Runs fully offline with no background `service_worker` — all settings, shortcuts, notes, and Pomodoro state stay in your browser (`chrome.storage.local`).

**Search terms:** liquid glass new tab, Chrome new tab extension, glassmorphism new tab.

## Thành phần

- `theme-obsidian/` — Giao diện tối kính Obsidian (**v2.2.3**)
- `theme-aurora/` — Giao diện Đêm Cực Quang xanh tím (**v2.2.3**)
- `theme-daylight/` — Giao diện Kính Sáng ban ngày (**v2.2.3**)
- `newtab-extension/` — Trang Tab Mới Liquid Glass (**v3.0.1**, `minimum_chrome_version: "114"`)

## Tính năng nổi bật (New Tab v3.0.1)

- **3 kiểu đồng hồ:** số ngang mặc định, **đồng hồ kim kính mờ (SVG)** và số xếp chồng đậm.
- **Tiêu điểm hôm nay** (1 dòng sửa trực tiếp, tự xoay 12 câu trích dẫn ngoại tuyến khi để trống) và **danh sách Việc làm (Mini Todo)** ngay trong thẻ Ghi chú (kèm sao lưu/nhập JSON `v3`).
- Tùy chọn biểu tượng lối tắt **màu pastel** (mặc định) hoặc **biểu tượng web thật (qua Google)** — đã chặn gửi tên miền có dấu chấm cuối và các đuôi nội bộ (`.lan`, `.internal`, `.home.arpa`, `.localdomain`, `.corp`, `.test`, `.onion`...).
- **10 hiệu ứng nền động mượt** + `Tắt nền`, 5 phối màu mesh, 3 tông kính (+ theo hệ thống), bảng lệnh `Ctrl + K`, chế độ Zen (`Z`), Pomodoro (`Alt + P`) có khóa đồng bộ đa tab.
- **Gia cố bảo mật & quyền riêng tư (`v3.0.1`):** dữ liệu mẫu khởi tạo trung tính (không chứa liên kết cá nhân), kiểm tra định dạng/kích thước/pixel trước và sau giải mã ảnh nền, chặn URL chứa `user@host`, tắt hẳn vòng lặp `RAF` khi bật Tiết kiệm pin, sửa nháy `theme-init.js` và siết nhập JSON/đặt lại dữ liệu.

## Cài đặt nhanh

1. Mở `chrome://extensions/` và bật **Chế độ dành cho nhà phát triển**.
2. Chọn **Tải tiện ích đã giải nén** → chọn 1 trong 3 thư mục theme (`theme-obsidian`, `theme-aurora`, hoặc `theme-daylight`).
3. Chọn **Tải tiện ích đã giải nén** lần 2 → chọn thư mục `newtab-extension`.

> Nếu cập nhật từ theme bản cũ, hãy vào `chrome://settings/appearance` → bấm **Đặt lại về mặc định** trước khi nạp lại thư mục theme để Chrome xóa bản đệm cũ.

Xem thêm chi tiết trong [HUONG_DAN_CAI.md](./HUONG_DAN_CAI.md).

## Giấy phép

Phát hành theo giấy phép [MIT](./LICENSE).
