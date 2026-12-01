# Hướng dẫn cài đặt — Nhà Tết

Làm đúng thứ tự dưới đây là chạy được. Phần A (Google Sheets) làm trước, phần B (GitHub) làm sau.

---

## PHẦN A — Dựng "database" bằng Google Sheets + Apps Script

### A1. Tạo Google Sheet

1. Vào https://sheets.new (đăng nhập bằng Gmail của anh)
2. Đổi tên file thành: `Nha Tet - Du lieu`
3. Menu **Tiện ích mở rộng (Extensions) → Apps Script**

Một tab mới mở ra, trong đó có file `Code.gs` chứa code mẫu.

### A2. Dán backend

1. Trong tab Apps Script, **xoá toàn bộ** code mẫu
2. Mở file `apps-script/Code.gs` trong thư mục này, copy **toàn bộ**, dán vào
3. Bấm **Lưu** (Ctrl + S). Đổi tên project thành `Nha Tet API` cho dễ nhớ.

### A3. Chạy setup (tạo 3 bảng + 10 sản phẩm mẫu)

1. Ở thanh công cụ phía trên, chỗ ô chọn hàm đang ghi `doGet` → đổi sang **`setup`**
2. Bấm **Chạy (Run)**
3. Google hỏi quyền → **Xem lại quyền → Chọn tài khoản → Cho phép**
   (có thể hiện cảnh báo "Google chưa xác minh ứng dụng" → bấm **Nâng cao → Chuyển tới Nha Tet API (không an toàn)** — đây là script của chính anh, không phải app lạ)
4. Xong sẽ thấy trong Google Sheet xuất hiện 3 tab: `products`, `orders`, `settings`
   — `products` có sẵn 10 sản phẩm, `settings` có thông tin shop mẫu.

### A4. Triển khai thành Web App

1. Góc phải trên: **Triển khai (Deploy) → Tuỳ chỉnh triển khai mới (New deployment)**
2. Bấm icon bánh răng chọn **Ứng dụng web (Web app)**
3. Điền:
   - **Mô tả:** `v1`
   - **Thực thi dưới dạng (Execute as):** `Tôi (Me)` ← bắt buộc, để web ghi được vào Sheet
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)` ← bắt buộc, để khách xem shop
4. Bấm **Triển khai** → copy **URL Ứng dụng web**, dạng:

```
https://script.google.com/macros/s/AKfycb..../exec
```

> ⚠️ Lưu ý: mỗi lần sửa code trong Apps Script, phải vào **Triển khai → Quản lý triển khai →
> sửa (bút chì) → Phiên bản: Bản mới → Triển khai** thì thay đổi mới có hiệu lực.
> URL `/exec` giữ nguyên, không cần dán lại vào web.

---

## PHẦN B — Đưa code lên GitHub và xuất bản website

### B1. Cài Node.js (nếu muốn chạy thử trên máy)

Tải tại https://nodejs.org (bản 20 LTS trở lên). Kiểm tra:

```bash
node -v
npm -v
```

### B2. Chạy thử trên máy

```bash
cd nha-tet
npm install
npm run dev
```

Mở http://localhost:5173 → thấy website.
Vào http://localhost:5173/#admin → dán URL `/exec` ở phần **Kết nối dữ liệu** → **Lưu kết nối**
→ đăng nhập `admin@nhatet.vn` / `NhaTet2026`.

Đăng nhập được = Google Sheets đã nối đúng. Thử đặt 1 đơn rồi vào tab **Đơn hàng** xem có không.

### B3. Tạo repo GitHub

1. Vào https://github.com/new
2. **Repository name:** `nha-tet`
3. Chọn **Private** (an toàn hơn) hoặc Public đều được
4. **Không** tick "Add a README file" → **Create repository**

### B4. Đẩy code lên

Mở Terminal / CMD **tại thư mục source**, chạy lần lượt:

```bash
git init
git add .
git commit -m "Khoi tao website Nha Tet"
git branch -M main
git remote add origin https://github.com/TEN-CUA-ANH/nha-tet.git
git push -u origin main
```

Lần đầu push sẽ hỏi mật khẩu → **không dùng mật khẩu Gmail**, phải dùng Personal Access Token:

1. GitHub → **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)**
2. Tick quyền **repo** → tạo → copy token dán vào ô password

File `.gitignore` đã có sẵn, `node_modules/` và `dist/` không bị đẩy lên.

### B5. Bật xuất bản tự động (GitHub Pages)

1. Trong repo → **Settings → Pages**
2. Mục **Source** → chọn **GitHub Actions**
3. Vào tab **Actions** → chờ workflow `Deploy website lên GitHub Pages` chạy xong (1–2 phút)
4. Website có tại:

```
https://TEN-CUA-ANH.github.io/nha-tet/
```

Từ giờ mỗi lần `git push`, web tự cập nhật sau ~1 phút.

> Nếu muốn tên miền riêng (ví dụ `nhatet.vn`): **Settings → Pages → Custom domain** →
> điền domain → ở nhà cung cấp tên miền thêm bản ghi CNAME `TEN-CUA-ANH.github.io`.

### B6. Nối dữ liệu cho bản trên mạng

Mở `https://TEN-CUA-ANH.github.io/nha-tet/#admin` → dán URL Apps Script `/exec` vào ô
**Kết nối dữ liệu** → **Lưu kết nối** → đăng nhập.

> URL này lưu trong trình duyệt của từng máy. Điện thoại/ máy khác mở lần đầu cũng dán 1 lần.
> Muốn mọi máy tự có sẵn: tạo file `.env` ở thư mục gốc với nội dung
> `VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec` rồi push — bản build sẽ
> nhúng sẵn URL đó (không cần dán nữa).

---

## PHẦN C — Dùng hàng ngày

| Việc cần làm | Làm ở đâu |
|---|---|
| Xem đơn mới, đổi trạng thái, gọi khách | `/#admin` → tab **Đơn hàng** |
| Thêm/sửa/xoá sản phẩm, đổi giá, tải ảnh | `/#admin` → tab **Sản phẩm** |
| Đổi tên shop, hotline, Zalo, địa chỉ, STK | `/#admin` → tab **Thông tin shop** |
| Xem dữ liệu gốc | Chính Google Sheet |

Ảnh tải từ trang quản trị được lưu vào Google Drive, thư mục `Nha Tet - Anh san pham`.

### Đổi mật khẩu quản trị

Apps Script → **Project Settings (Cài đặt dự án)** → **Script properties** →
sửa `ADMIN_PASSWORD` (và `ADMIN_EMAIL` nếu muốn).

### Muốn nhận mail báo khi có đơn mới

Vẫn ở **Script properties** → thêm dòng:
- Property: `NOTIFY_EMAIL`
- Value: email anh muốn nhận (ví dụ `ban@nhatet.vn`)

---

## Lỗi thường gặp

| Hiện tượng | Cách sửa |
|---|---|
| Đăng nhập báo "Sai email hoặc mật khẩu" | Kiểm tra `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong Script properties, hoặc chưa chạy `setup()` |
| "Chưa kết nối Google Sheets" | Chưa dán URL `/exec` vào ô Kết nối dữ liệu |
| Dán URL rồi vẫn lỗi | URL phải kết thúc bằng `/exec`; phải triển khai với quyền **Bất kỳ ai** và **Thực thi: Tôi** |
| Sửa code Apps Script nhưng web không đổi | Phải tạo **phiên bản triển khai mới** (mục A4 ghi chú) |
| Ảnh tải lên không hiện | Ảnh nằm trên Drive, có thể mất 1–2 phút mới đồng bộ; hoặc dùng cách dán link ảnh có sẵn |
| Trang GitHub Pages trắng | Vào **Actions** xem workflow có lỗi không; đảm bảo **Settings → Pages → Source = GitHub Actions** |

---

## Về bảo mật (nói rõ để anh biết)

- Khách chỉ gọi được 3 lệnh công khai: xem sản phẩm, xem thông tin shop, tạo đơn hàng.
- Sửa/xoá sản phẩm, xem danh sách đơn, đổi trạng thái → **bắt buộc token** lấy từ đăng nhập,
  hết hạn sau 30 ngày.
- Mật khẩu admin nằm ở Script properties phía Google, **không** nằm trong code gửi lên GitHub.
- Token lưu trong `localStorage` của trình duyệt — dùng máy lạ thì bấm **Thoát** khi xong.
