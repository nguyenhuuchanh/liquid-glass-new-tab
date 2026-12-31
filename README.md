# Chrome Liquid Glass

Bộ giao diện Chrome phong cách kính mờ hiện đại gồm **3 theme khung trên** và **1 tiện ích Trang Tab Mới (Manifest V3)** chạy hoàn toàn offline, không có `service_worker`.

## Thành phần

- `theme-obsidian/` — Giao diện tối kính Obsidian (v2.2.0)
- `theme-aurora/` — Giao diện Đêm Cực Quang xanh tím (v2.2.0)
- `theme-daylight/` — Giao diện Kính Sáng ban ngày (v2.2.0)
- `newtab-extension/` — Trang Tab Mới Liquid Glass (v2.3.0)

## Tính năng nổi bật (New Tab)

- 9 hiệu ứng nền động, 5 phối màu mesh và 3 tông kính (+ theo hệ thống).
- Đồng hồ kính gradient, ghi chú nhanh và hẹn giờ Pomodoro (`Alt + P`).
- Bảng lệnh nhanh Spotlight (`Ctrl + K`), chế độ tập trung Zen (`Z`).
- Nhập dấu trang Chrome 1 chạm (quyền `bookmarks` chỉ xin khi người dùng bấm nút), sao lưu/khôi phục JSON.
- Chế độ tiết kiệm pin (tắt làm mờ kính).

## Cài đặt nhanh

1. Mở `chrome://extensions/` và bật **Chế độ dành cho nhà phát triển**.
2. Chọn **Tải tiện ích đã giải nén** → chọn 1 trong 3 thư mục theme (`theme-obsidian`, `theme-aurora`, hoặc `theme-daylight`).
3. Chọn **Tải tiện ích đã giải nén** lần 2 → chọn thư mục `newtab-extension`.

Xem thêm chi tiết trong [HUONG_DAN_CAI.md](./HUONG_DAN_CAI.md).

## Giấy phép

Phát hành theo giấy phép [MIT](./LICENSE).
