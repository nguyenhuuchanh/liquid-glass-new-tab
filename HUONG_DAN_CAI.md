# Hướng dẫn cài đặt & cập nhật Chrome Liquid Glass v2.0

Bộ **Chrome Liquid Glass v2.0** gồm 3 Theme khung trên Chrome và 1 tiện ích Trang Tab Mới (**0 MB RAM nền**, hoàn toàn offline, không có `service_worker`):

- **Khung trên Chrome (chọn 1 trong 3):**
  - `theme-obsidian` — Đen kính Obsidian
  - `theme-aurora` — Đêm Cực Quang xanh tím
  - `theme-daylight` — Kính Sáng ban ngày
- **Trang Tab Mới:** `newtab-extension` (tích hợp sẵn 3 tông kính + `Hệ thống`, **Bảng lệnh `Ctrl+K`**, **Chế độ Zen `Z`**, **Nhập dấu trang Chrome 1 chạm**, **Anchor Positioning**, **View Transitions**, **kính phản quang theo con trỏ** và **SVG động**).

## Nếu bạn ĐÃ cài bản cũ (hoặc thanh tab trên cùng bị xám khi mất tiêu điểm)

1. Mở `chrome://extensions/` (bật **Chế độ dành cho nhà phát triển**).
2. Với **Theme khung trên** (`theme-obsidian` hoặc `theme-aurora` v2.1.0 khử xám thanh tab): bấm **Tải tiện ích đã giải nén** → chọn lại đúng thư mục `theme-obsidian` hoặc `theme-aurora` một lần để Chrome biên dịch lại gói màu mới `v2.1.0` (đã tự xóa sẵn `Cached Theme.pak` cũ).
3. Ở thẻ **Chrome Liquid Glass — New Tab**, bấm nút **↻ Tải lại** (Reload).

## Nếu cài mới lần đầu (3 bước)

1. Mở `chrome://extensions/` và bật **Chế độ dành cho nhà phát triển**.
2. Bấm **Tải tiện ích đã giải nén** → dán **1 trong 3** đường dẫn khung trên:
   - `theme-obsidian/`
   - `theme-aurora/`
   - `theme-daylight/`
3. Bấm **Tải tiện ích đã giải nén** lần 2 → dán đường dẫn Trang Tab Mới:
   - `newtab-extension/`

> Lần đầu mở Tab Mới (`Ctrl + T`), nếu Chrome hỏi *"Giữ các thay đổi"* thì bấm **Giữ**.

## Tính năng mới trên v2.0 & Phím tắt

- **`Ctrl + K`** *(hoặc nút `Ctrl+K` góc phải)*: mở **Bảng lệnh Spotlight** — gõ tìm lối tắt, đổi tông kính, bật/tắt Zen, bật/tắt Pomodoro, nhập dấu trang, xuất JSON.
- **`Z`** *(hoặc nút `Zen`)*: bật/tắt **Chế độ tập trung Zen** (ẩn bớt lối tắt & ghi chú, chỉ giữ đồng hồ lớn + tìm kiếm + Pomodoro).
- **`/`**: nhảy nhanh vào ô tìm kiếm. Nhập tên miền ngắn (ví dụ `wikipedia.org`) + Enter để mở thẳng.
- **Nhập dấu trang Chrome thật 1 chạm:** vào **Cài đặt (bánh răng)** → **Nhập dấu trang Chrome** (hoặc trong hộp thoại **Thêm lối tắt** → **Nhập từ Chrome**). Quyền `bookmarks` chỉ được xin khi bạn chủ động bấm nút này.
- **Gợi ý nhanh 1 chạm:** trong **Thêm lối tắt** có sẵn nút `ChatGPT`, `TikTok`, `Claude`, `Gmail`, `Google Drive`, `SoundCloud`, `Google Dịch`, `Shopee`.
- **Gỡ bỏ:** Khung trên tại `chrome://settings/appearance` → *Đặt lại về mặc định*; Tab Mới tại `chrome://extensions/` → *Xóa*. Không xóa/di chuyển thư mục khi tiện ích đang nạp.
