# Hướng dẫn cài đặt & cập nhật Chrome Liquid Glass (Theme v2.2.2 + New Tab v2.5.2)

Bộ **Chrome Liquid Glass** gồm 3 Theme khung trên Chrome và 1 tiện ích Trang Tab Mới (**0 MB RAM nền**, hoàn toàn offline, không có `service_worker`):

- **Khung trên Chrome (`v2.2.2`, chọn 1 trong 3):**
  - `theme-obsidian` — Đen kính Obsidian
  - `theme-aurora` — Đêm Cực Quang xanh tím
  - `theme-daylight` — Kính Sáng ban ngày
- **Trang Tab Mới (`v2.5.2`):** `newtab-extension` (tích hợp sẵn 10 hiệu ứng nền động + `Tắt nền`, 3 tông kính + `Hệ thống`, **Bảng lệnh `Ctrl+K`**, **Chế độ Zen `Z`**, **Pomodoro `Alt+P`**, **Nhập dấu trang Chrome 1 chạm**, **kính phản quang theo con trỏ** và **thẻ nghiêng 3D nhẹ**).

## Nếu bạn ĐÃ cài bản cũ

1. Mở `chrome://extensions/` (bật **Chế độ dành cho nhà phát triển**).
2. Với **Theme khung trên** (`theme-obsidian`, `theme-aurora` hoặc `theme-daylight` `v2.2.2`): mở **`chrome://settings/appearance`** → bấm **Đặt lại về mặc định** trước để Chrome xả bản đệm cũ, sau đó quay lại `chrome://extensions/` bấm **Tải tiện ích đã giải nén** → chọn lại đúng thư mục `theme-obsidian`, `theme-aurora` hoặc `theme-daylight` đang dùng để Chrome biên dịch lại gói màu mới (đã bỏ vạch sáng đáy `theme_toolbar.png` và nâng lên `1920×256` chống lặp vạch dưới thanh dấu trang).
3. Ở thẻ **Chrome Liquid Glass — New Tab**, bấm nút **↻ Tải lại** (Reload) để nhận bản `v2.5.2`.

## Nếu cài mới lần đầu (3 bước)

1. Mở `chrome://extensions/` và bật **Chế độ dành cho nhà phát triển**.
2. Bấm **Tải tiện ích đã giải nén** → chọn **1 trong 3** thư mục khung trên trong dự án:
   - `theme-obsidian`
   - `theme-aurora`
   - `theme-daylight`
3. Bấm **Tải tiện ích đã giải nén** lần 2 → chọn thư mục Trang Tab Mới:
   - `newtab-extension`

> Lần đầu mở Tab Mới (`Ctrl + T`), nếu Chrome hỏi *"Giữ các thay đổi"* thì bấm **Giữ**.

## Tính năng & Phím tắt chính

- **`Ctrl + K`**: mở **Bảng lệnh Spotlight** — gõ tìm lối tắt, đổi tông kính, đổi hiệu ứng nền, bật/tắt Zen, bật/tắt Pomodoro, nhập dấu trang, xuất JSON.
- **`Z`** *(hoặc nút `Zen` góc phải)*: bật/tắt **Chế độ tập trung Zen** (ẩn bớt lối tắt & ghi chú, chỉ giữ đồng hồ lớn + tìm kiếm + Pomodoro).
- **`Alt + P`**: bật/tắt nhanh đồng hồ đếm ngược **Pomodoro**.
- **`/`**: nhảy nhanh vào ô tìm kiếm. Nhập tên miền (ví dụ `haui.edu.vn`, `localhost:3000`, `nas.local:5000`) + Enter để mở thẳng; các truy vấn số hay tên tệp mã (`3.14`, `node.js`) sẽ tự động tìm trên công cụ tìm kiếm thay vì hiểu nhầm là URL.
- **Nhập dấu trang Chrome thật 1 chạm:** vào **Cài đặt (bánh răng)** → **Nhập dấu trang Chrome** (hoặc trong hộp thoại **Thêm lối tắt** → **Nhập từ Chrome**). Quyền `bookmarks` chỉ được xin khi bạn chủ động bấm nút này.
- **Gợi ý nhanh 1 chạm:** trong **Thêm lối tắt** có sẵn nút `ChatGPT`, `TikTok`, `Claude`, `Gmail`, `Google Drive`, `SoundCloud`, `Google Dịch`, `Shopee`.
- **Gỡ bỏ:** Khung trên tại `chrome://settings/appearance` → *Đặt lại về mặc định*; Tab Mới tại `chrome://extensions/` → *Xóa*. Không xóa/di chuyển thư mục khi tiện ích đang nạp.
