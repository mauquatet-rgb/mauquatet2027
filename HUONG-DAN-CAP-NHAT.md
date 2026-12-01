# Nhà Tết — Bản cập nhật 01/12/2026

## Bản này có gì mới

1. **Sửa lỗi ảnh bị trắng trên GitHub Pages**
   Trước đây ảnh banner, 3 ảnh danh mục và ảnh khối “Về Nhà Tết” bị lỗi 404 (đường dẫn không khớp thư mục repo), nên trang chủ mất ảnh. Bản này đã sửa, ảnh hiện đầy đủ.

2. **Tự đổi ảnh banner + ảnh trang chủ trong trang quản trị**
   Vào `#admin` → đăng nhập → tab **Thông tin shop** → mục **Ảnh banner & ảnh trang chủ**:
   - ① Ảnh banner lớn đầu trang chủ
   - ② Ảnh khối “Về Nhà Tết”
   - ③④⑤ Ảnh 3 ô danh mục (Giỏ quà / Trang trí / Quà tặng)
   Bấm **Đổi ảnh** → chọn ảnh từ máy → bấm **Lưu thay đổi**. Ảnh tự lưu lên Google Drive và hiện ngay trên web.

3. **Ảnh demo cho từng sản phẩm**
   Khách bấm vào sản phẩm sẽ thấy 1 ảnh chính + tối đa 4 ảnh demo (bấm ảnh để xem lớn, có nút ← → và bộ đếm 1/4).
   Ba giỏ quà “An Khang”, “Thịnh Vượng”, “Sum Vầy” đã có sẵn 3 ảnh demo mẫu.
   Muốn thay bằng ảnh thật của xưởng: **Sản phẩm** → bấm bút chì để sửa → mục **Ảnh demo thêm — tối đa 4 ảnh** → **Thêm ảnh** → chọn nhiều ảnh một lúc → **Lưu sản phẩm**.

---

## Cách đưa bản này lên GitHub

Gói này gồm 4 thứ: `src/`, `public/`, `apps-script/`, `index.html`.
Chỉ cần chép đè 4 thứ này vào repo `mauquatet2027`.

### Cách A — GitHub Desktop (an toàn nhất, làm 1 lần là xong mãi)

1. Mở GitHub Desktop → repo `mauquatet2027` → **Repository → Show in Explorer**.
2. Giải nén gói này ra chỗ khác, rồi **copy 4 thứ**: `src`, `public`, `apps-script`, `index.html` dán vào thư mục repo vừa mở (chọn “Replace the files in the destination”).
3. Quay lại GitHub Desktop → ô dưới cùng gõ `cap nhat anh banner + anh demo san pham` → bấm **Commit to main** → bấm **Push origin**.

### Cách B — Upload trên web GitHub

1. Giải nén gói ra một thư mục trống trên Desktop.
2. Vào repo → **Add file → Upload files**.
3. Mở thư mục vừa giải nén, bấm **Ctrl + A** (chọn cả `src`, `public`, `apps-script`, `index.html`) rồi **kéo cả 4 vào ô upload**.
   ⚠️ Kéo cả thư mục, đừng mở thư mục ra kéo từng file. Nhớ bật **View → Hidden items** để không sót file ẩn.
4. Đợi danh sách hiện đủ file → gõ commit `cap nhat anh banner + anh demo` → **Commit changes**.
   File trùng đường dẫn sẽ được ghi đè, đây là điều mình muốn.

Sau khi commit, vào tab **Actions** đợi dấu ✅ xanh (khoảng 1–2 phút), rồi mở lại:
https://mauquatet-rgb.github.io/mauquatet2027/

> Đừng đẩy `node_modules/` và `dist/` lên repo.

---

## Bắt buộc: cập nhật Apps Script (nếu anh muốn tự đổi ảnh)

Phần đổi ảnh cần backend lưu ảnh. Code backend đã thay đổi, phải dán lại:

1. Mở Google Sheet → **Tiện ích mở rộng → Apps Script**.
2. Xoá hết code cũ, dán toàn bộ nội dung file `apps-script/Code.gs` trong gói này → **Ctrl + S**.
3. **Triển khai → Quản lý bản triển khai → bấm bút chì ✏️ (bản đang dùng)** → ô **Phiên bản** chọn **Phiên bản mới** → **Triển khai**.
   (Nếu chưa từng triển khai: **Triển khai → Tuỳ chỉnh triển khai mới → Loại: Ứng dụng web → Thực thi dưới dạng: Tôi → Ai có quyền: Bất kỳ ai → Triển khai**.)
4. Copy URL kết thúc bằng `/exec`.

## Nối web với Google Sheet (để khách nào cũng thấy đúng dữ liệu)

Mở file `public/config.json` trong repo trên GitHub → bấm bút chì ✏️ → dán URL `/exec` vào giữa hai dấu ngoặc kép:

```json
{
  "_huong_dan": "Dán URL Web App của Apps Script (kết thúc bằng /exec) vào ô apiUrl bên dưới, rồi Commit.",
  "apiUrl": "https://script.google.com/macros/s/XXXXXXXX/exec"
}
```

→ **Commit changes**. Đợi Actions chạy lại là xong.

Sau đó mở `#admin` → đăng nhập (mặc định `admin@nhatet.vn` / `NhaTet2026`, nếu anh đã đổi trong Script properties thì dùng cái mới) → vào **Thông tin shop** để đổi ảnh.

---

## Nhiều khách cùng vào xem (bản này đã tối ưu)

**Vì sao trước đây máy tính thấy sản phẩm thật, điện thoại chỉ thấy 10 món mẫu?**
Vì URL Apps Script anh dán trong trang quản trị chỉ lưu trên đúng trình duyệt của máy đó. Ô `apiUrl` trong `public/config.json` vẫn trống → máy nào chưa dán URL thì chạy dữ liệu mẫu.
Dán URL `/exec` vào `public/config.json` (như mục trên) là **mọi thiết bị, mọi khách** cùng đọc một Google Sheet.

**Bản này thêm 2 thứ để chịu được nhiều khách:**

1. **Bộ nhớ đệm 3 phút trên máy khách.** Khách vào lần đầu tải danh sách sản phẩm, 3 phút sau mới tải lại. Trăm khách vào cùng lúc cũng không dội hết lên Apps Script, trang mở nhanh hơn.
   Muốn khách thấy sản phẩm mới sửa trong Sheet ngay: chờ tối đa 3 phút, hoặc khách bấm F5 / tải lại trang.
   Riêng trang quản trị luôn lấy số liệu mới, không dùng đệm.

2. **Apps Script chậm hoặc quá tải thì không rơi về dữ liệu mẫu nữa.** Trước đây chỉ cần một lần gọi lỗi là web hiện 10 món mẫu. Giờ nó dùng bản đã lưu trên máy khách, nên khách vẫn thấy đủ sản phẩm thật.

**Giới hạn nên biết trước:**
- Apps Script hợp với shop nhỏ: vài trăm đến vài nghìn lượt xem/ngày vẫn ổn. Đông hơn nữa (chạy quảng cáo mạnh, hàng chục nghìn lượt/ngày) thì nên chuyển sang backend riêng — lúc đó báo em.
- Ảnh sản phẩm đang lấy từ Google Drive. Đông khách cùng lúc có thể tải ảnh chậm; muốn nhẹ hơn thì chuyển ảnh sang một chỗ khác rồi em làm ảnh thu nhỏ.
- Sửa `apps-script/Code.gs` xong nhớ **Triển khai → Quản lý bản triển khai → ✏️ → Phiên bản mới → Triển khai**, không thì web vẫn chạy code cũ.

---

## Mẹo dùng ảnh

- Ảnh banner: ảnh ngang, tỉ lệ 4:3 hoặc 16:9, rộng từ 1200px.
- Ảnh demo sản phẩm: ảnh vuông là đẹp nhất (chụp thẳng góc giỏ quà, cận món bên trong, tay xách, lúc gói xong).
- Ảnh dưới 5MB là thoải mái; hệ thống tự thu nhỏ trước khi lưu.
- Muốn quay về ảnh mặc định: bấm **Dùng lại ảnh mặc định** rồi Lưu.
