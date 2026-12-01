# Nhà Tết — website bán giỏ quà Tết & phụ kiện trang trí

Website bán hàng chạy hoàn toàn miễn phí hạ tầng:

- **Frontend:** React 19 + Vite + Tailwind (xuất bản tĩnh, đưa lên GitHub Pages / Vercel / Netlify đều được)
- **Backend:** Google Apps Script (Web App) + **Google Sheets** làm cơ sở dữ liệu
- **Ảnh sản phẩm:** lưu trên Google Drive (khi anh tải ảnh từ trang quản trị)

Không cần VPS, không cần thuê server, không cần cài database.

## Cấu trúc

```
.
├── src/                 # mã nguồn website
│   ├── lib/api.ts       # lớp dữ liệu: gọi Apps Script hoặc chế độ xem trước
│   └── components/      # giao diện (trang chủ, giỏ hàng, quản trị…)
├── public/generated/    # 12 ảnh sản phẩm mẫu
├── apps-script/
│   ├── Code.gs          # toàn bộ backend (copy vào Apps Script)
│   └── appsscript.json  # manifest (khai báo quyền + web app)
├── .github/workflows/deploy-pages.yml   # tự build & deploy khi push
└── HUONG-DAN.md         # hướng dẫn cài đặt từng bước (đọc file này trước)
```

## Chạy thử trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
```

Chưa nối Google Sheets thì website vẫn chạy đủ chức năng ở **chế độ xem trước**:
sản phẩm mẫu có sẵn, giỏ hàng và đơn hàng lưu tạm trong trình duyệt.

## Nối Google Sheets (làm 1 lần, ~10 phút)

Xem chi tiết trong [`HUONG-DAN.md`](HUONG-DAN.md). Tóm tắt:

1. Tạo Google Sheet → Tiện ích mở rộng → Apps Script
2. Dán nội dung `apps-script/Code.gs` → Lưu
3. Chạy hàm `setup()` → cấp quyền
4. Triển khai → Ứng dụng web → *Thực thi: Tôi* / *Truy cập: Bất kỳ ai* → copy URL `/exec`
5. Mở `/#admin` → dán URL vào ô **Kết nối dữ liệu** → Lưu → đăng nhập

Tài khoản quản trị mặc định: `admin@nhatet.vn` / `NhaTet2026`
(đổi trong Apps Script → Project Settings → Script properties).

## Đưa lên GitHub

```bash
git init
git add .
git commit -m "Khoi tao website Nha Tet"
git branch -M main
git remote add origin https://github.com/TEN-CUA-ANH/nha-tet.git
git push -u origin main
```

Sau đó: **Settings → Pages → Source: GitHub Actions**. Mỗi lần push, workflow tự build và
xuất bản tại `https://TEN-CUA-ANH.github.io/nha-tet/`.

## Giới hạn cần biết

- Apps Script miễn phí: ~20.000 lần gọi/ngày, thời gian chạy mỗi lần ≤ 6 phút — quá đủ cho
  một shop nhỏ/vừa. Vượt hạn mức thì nâng lên Google Workspace hoặc chuyển lại backend riêng.
- URL Web App ai biết cũng mở được, nhưng **chỉ đọc sản phẩm/thông tin shop và tạo đơn**;
  mọi thao tác sửa/xoá đều cần token đăng nhập 30 ngày.
- Mật khẩu lưu trong Script properties, không nằm trong code và không lộ ra frontend.

## Mới (12/2026): trang "Tất cả sản phẩm" cho kho vài trăm món

Trước đây toàn bộ sản phẩm bị nhét vào trang chủ, mobile 1 card = 1 dòng → khách lướt 500 món rất mỏi.
Nay đã tách ra trang riêng, mở bằng nút **Xem tất cả sản phẩm** (địa chỉ `#san-pham`).

Đã thêm:

- **Lưới 2 cột trên mobile**, 3 cột tablet, 5 cột desktop (`.grid-products`)
- **Thẻ gọn**: ảnh 1:1, tên tối đa 2 dòng, mô tả ẩn trên mobile, nút "+" tròn nằm trên ảnh
- **Lọc theo ngân sách** (Dưới 500k / 500k–1tr / 1–2tr / 2–5tr / Trên 5tr) — tính trực tiếp từ cột `price`,
  không cần thêm cột nào vào Google Sheet
- **Lọc theo danh mục**: chip tự sinh từ dữ liệu thật, danh mục lạ trong Sheet vẫn hiện đúng tên
- **Sắp xếp**: Nổi bật / Bán chạy / Giá thấp→cao / Giá cao→thấp / Mới nhất
- **Phân trang "Xem thêm"** 24 món mỗi lần → không render 500 card cùng lúc, mobile không còn giật
- **Bộ sưu tập bán hàng** (Giỏ quà biếu sếp dưới 1 triệu, Set quà doanh nghiệp, Trang trí Tết nhà phố…)
  tự tính từ danh mục + giá + tên, bộ nào không có món thì tự ẩn
- Trang chủ chỉ hiện **12 món nổi bật** + nút sang trang đầy đủ

Muốn đổi nhóm ngân sách / thêm bộ sưu tập: sửa `src/lib/catalog.ts` (2 mảng `BUDGETS`, `COLLECTIONS`).
Số món mỗi lần "Xem thêm": sửa `PAGE_SIZE` trong cùng file.
