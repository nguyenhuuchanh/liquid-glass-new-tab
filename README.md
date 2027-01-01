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

- `theme-obsidian/` — Giao diện tối kính Obsidian (**v2.2.2**)
- `theme-aurora/` — Giao diện Đêm Cực Quang xanh tím (**v2.2.2**)
- `theme-daylight/` — Giao diện Kính Sáng ban ngày (**v2.2.2**)
- `newtab-extension/` — Trang Tab Mới Liquid Glass (**v2.5.2**, `minimum_chrome_version: "114"`)

## Tính năng nổi bật (New Tab v2.5.2)

- **10 hiệu ứng nền động mượt** (`Sóng mây`, `Cực quang`, `Ngân hà sao`, `Đom đóm`, `Bong bóng kính`, `Mưa kính`, `Tuyết rơi`, `Hoa đào`, `Lá vàng`, `Nắng ấm`) + `Tắt nền`, 5 phối màu mesh và 3 tông kính (+ theo hệ thống).
- Đồng hồ kính gradient, thẻ lối tắt nghiêng 3D nhẹ, ghi chú nhanh và hẹn giờ Pomodoro (`Alt + P`) kèm bộ hẹn giờ đúng hạn kết thúc.
- Bảng lệnh nhanh Spotlight (`Ctrl + K`), chế độ tập trung Zen (`Z`), công tắc **Tạm dừng nền động** và **Tiết kiệm pin** trong Cài đặt.
- Phân biệt chuẩn URL vs từ khóa tìm kiếm: `3.14`, `node.js`, `app.py` tự chuyển sang tìm kiếm; hỗ trợ thêm & mở thẳng địa chỉ cục bộ như `localhost:3000`, `127.0.0.1:8080`, `nas.local:5000` (`http://`).
- Nhập dấu trang Chrome 1 chạm (quyền `bookmarks` chỉ xin khi người dùng bấm nút), sao lưu/khôi phục JSON, cảnh báo rõ toàn bộ dữ liệu bị xóa trước khi bấm **Mặc định**.
- 3 bộ theme **`v2.2.2`** đã dọn các khóa màu thừa không còn được Chromium đọc và nâng `images/theme_toolbar.png` lên **`1920×256`** chuyển màu liền mạch (bỏ vạch sáng đáy gây đường kẻ thừa dưới thanh dấu trang).

## Cài đặt nhanh

1. Mở `chrome://extensions/` và bật **Chế độ dành cho nhà phát triển**.
2. Chọn **Tải tiện ích đã giải nén** → chọn 1 trong 3 thư mục theme (`theme-obsidian`, `theme-aurora`, hoặc `theme-daylight`).
3. Chọn **Tải tiện ích đã giải nén** lần 2 → chọn thư mục `newtab-extension`.

> Nếu cập nhật từ theme bản cũ, hãy vào `chrome://settings/appearance` → bấm **Đặt lại về mặc định** trước khi nạp lại thư mục theme để Chrome xóa bản đệm cũ.

Xem thêm chi tiết trong [HUONG_DAN_CAI.md](./HUONG_DAN_CAI.md).

## Giấy phép

Phát hành theo giấy phép [MIT](./LICENSE).
