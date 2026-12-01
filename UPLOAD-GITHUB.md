# Đưa source lên GitHub — bản đã chia sẵn thư mục

## Vì sao lúc trước thư mục không lên được

1. GitHub (bản web) chỉ nhận **file**, không nhận thư mục rỗng — thư mục chỉ tồn tại khi bên trong có ít nhất 1 file.
2. Khi kéo thả, nếu anh chỉ chọn các file ở ngoài mà không kéo cả thư mục thì GitHub bỏ qua thư mục.
3. Thư mục `.github` và các file bắt đầu bằng dấu chấm có thể bị Windows ẩn → không kéo theo được.
   → Trong File Explorer: tab **View** → tick **Hidden items** (Win 10) hoặc **View → Show → Hidden items** (Win 11).

Bản zip này đã dựng đúng cấu trúc, anh chỉ cần giải nén rồi kéo cả cụm lên.

---

## Cách 1 — Kéo thả cả cụm (nhanh nhất, ~2 phút)

1. Giải nén `nha-tet-github-upload.zip` ra Desktop.
2. Vào repo trên GitHub → **Add file** → **Upload files**.
3. Mở thư mục vừa giải nén, bấm **Ctrl + A** chọn hết (4 thư mục + các file ngoài) → kéo thả vào ô upload của GitHub.
   - Kéo **cả thư mục**, không mở thư mục ra rồi kéo từng file.
   - Đợi GitHub liệt kê đủ: `.github`, `apps-script`, `public`, `src` + 11 file ngoài.
4. Ô commit message ghi: `add source folders` → bấm **Commit changes**.

Nếu `.github` vẫn không lên: làm riêng theo Cách 2 cho file workflow (chỉ 1 file).

## Cách 2 — Tạo thư mục bằng cách gõ đường dẫn (chắc chắn 100%)

GitHub tự tạo thư mục khi tên file có dấu `/`.

Với file `.github/workflows/deploy-pages.yml`:
1. Repo → **Add file** → **Create new file**
2. Ô tên file gõ đúng: `.github/workflows/deploy-pages.yml`
3. Dán nội dung file `deploy-pages.yml` trong zip → **Commit changes**

Làm y hệt cho bất kỳ file nào còn thiếu, ví dụ gõ `src/components/ui/Marquee.tsx` là GitHub tự tạo `src/components/ui/`.

## Cách 3 — GitHub Desktop (ổn định nhất nếu anh sửa code nhiều)

1. Tải **GitHub Desktop** → đăng nhập.
2. **File → Add local repository** → chọn thư mục vừa giải nén.
3. Nó báo chưa phải repo → bấm **create a repository** → **Create repository**.
4. Bấm **Publish repository** → chọn repo `maquatet2027/ta-nha-tet`.
   Sau này sửa file, mở app bấm **Commit** → **Push** là xong, không lo mất thư mục.

## Cách 4 — Git command line

```bash
cd duong-dan-toi/nha-tet-github-upload
git init
git add .
git commit -m "Khoi tao source nha tet"
git branch -M main
git remote add origin https://github.com/maquatet2027/ta-nha-tet.git
git push -u origin main
```

Nếu repo đã có file cũ: dùng `git pull origin main --allow-unrelated-histories` trước khi push, hoặc `git push -u origin main --force` nếu chắc chắn bản trên GitHub không cần giữ.

---

## Những gì PHẢI có trên GitHub (đủ để build)

```
.github/workflows/deploy-pages.yml
apps-script/Code.gs
apps-script/appsscript.json
public/favicon.svg
public/generated/*.jpg        (11 ảnh)
src/...                       (toàn bộ .tsx / .ts / .css)
.gitignore
index.html
package.json
postcss.config.js
tailwind.config.js
tsconfig.json + tsconfig.app.json + tsconfig.node.json
vite.config.ts
eslint.config.js
README.md
HUONG-DAN.md
```

## Những gì KHÔNG đẩy lên

- `node_modules/` — nặng hàng trăm MB, `npm install` sẽ tự tải lại
- `dist/` — bản build, GitHub Actions tự build ra
- `.env`, file chứa mật khẩu

---

## Sau khi đã đẩy đủ lên GitHub

1. Repo → **Settings** → **Pages** → mục **Source** chọn **GitHub Actions**.
2. Vào tab **Actions**, chọn workflow `Deploy to GitHub Pages` → **Run workflow**.
3. Đợi ~1–2 phút, link web sẽ hiện ở trang Pages (dạng `https://maquatet2027.github.io/ta-nha-tet/`).

Lưu ý: web trên GitHub Pages chỉ là phần giao diện. Dữ liệu sản phẩm/đơn hàng lấy từ Google Apps Script — mở `/#admin`, dán URL `/exec` vào ô **Kết nối dữ liệu** rồi đăng nhập.
