/*******************************************************************
 * NHÀ TẾT — Backend Google Apps Script + Google Sheets
 *
 * CÁCH DÙNG (làm 1 lần):
 *  1. Tạo Google Sheet mới  ->  Tiện ích mở rộng  ->  Apps Script
 *  2. Xoá code mẫu, dán toàn bộ file này vào, bấm Lưu (Ctrl+S)
 *  3. Chọn hàm "setup" ở thanh trên  ->  bấm Chạy  ->  cấp quyền
 *  4. Triển khai  ->  Tuỳ chỉnh triển khai mới  ->  Loại: Ứng dụng web
 *        - Thực thi dưới dạng: Tôi
 *        - Ai có quyền truy cập: Bất kỳ ai
 *     ->  Triển khai  ->  copy URL kết thúc bằng /exec
 *  5. Mở website -> #admin -> dán URL đó vào ô "Kết nối dữ liệu"
 *
 * Tài khoản quản trị mặc định: admin@nhatet.vn / NhaTet2026
 * Đổi mật khẩu: Project Settings -> Script properties
 *   ADMIN_EMAIL / ADMIN_PASSWORD
 *******************************************************************/

var PROP = PropertiesService.getScriptProperties();

var SHEET_PRODUCTS = 'products';
var SHEET_ORDERS = 'orders';
var SHEET_SETTINGS = 'settings';

var COLS = {
  products: ['id', 'name', 'price', 'oldPrice', 'category', 'description', 'badge', 'imageUrl', 'sortOrder', 'created', 'updated', 'gallery', 'wholesale'],
  orders: ['id', 'code', 'customerName', 'phone', 'address', 'note', 'items', 'total', 'status', 'created', 'updated'],
  settings: ['id', 'shopName', 'tagline', 'hotline', 'zalo', 'address', 'facebook', 'email', 'announcement', 'shippingNote', 'bankInfo', 'updated', 'heroImage', 'aboutImage', 'catGioQua', 'catTrangTri', 'catQuaTang']
};

var DEFAULT_SETTINGS = {
  shopName: 'Nhà Tết',
  tagline: 'Quà Tết hiện đại cho người thương',
  hotline: '0909 123 456',
  zalo: '0909 123 456',
  address: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
  facebook: 'https://facebook.com',
  email: 'hello@nhatet.vn',
  announcement: 'Miễn phí giao nội thành TP.HCM cho đơn từ 800.000đ · Nhận đặt giỏ quà theo yêu cầu',
  shippingNote: 'Giao nội thành 2–4 giờ, toàn quốc 1–3 ngày. Đơn trên 800.000đ miễn phí ship nội thành.',
  bankInfo: 'Chuyển khoản: 0123456789 — Ngân hàng Vietcombank — Chủ TK: NHA TET',
  heroImage: 'generated/hero.jpg',
  aboutImage: 'generated/about.jpg',
  catGioQua: 'generated/p2.jpg',
  catTrangTri: 'generated/p7.jpg',
  catQuaTang: 'generated/p4.jpg'
};

var SEED_PRODUCTS = [
  { name: 'Giỏ quà "An Khang"', price: 1290000, oldPrice: 1490000, category: 'gio-qua', badge: 'Bán chạy', imageUrl: 'generated/p1.jpg', description: 'Giỏ mây đan tay bọc nilon trong, thắt nơ đỏ. Gồm 1 chai vang, hạt mắc ca, trà ô long và mứt sen.', sortOrder: 1, gallery: ['generated/gallery/p1-1.jpg', 'generated/gallery/p1-2.jpg', 'generated/gallery/p1-3.jpg'] },
  { name: 'Hộp quà "Thịnh Vượng" 3 tầng', price: 1850000, oldPrice: 0, category: 'gio-qua', badge: 'Cao cấp', imageUrl: 'generated/p2.jpg', description: 'Hộp sơn mài đỏ 3 tầng, dây lụa vàng. Mứt Tết thượng hạng, hạt cao cấp xếp ô vuông gọn gàng.', sortOrder: 2, gallery: ['generated/gallery/p2-1.jpg', 'generated/gallery/p2-2.jpg', 'generated/gallery/p2-3.jpg'] },
  { name: 'Giỏ quà "Sum Vầy"', price: 980000, oldPrice: 1150000, category: 'gio-qua', badge: '', imageUrl: 'generated/p3.jpg', description: 'Giỏ tre phủ giấy kraft, dây đỏ. Mứt Tết đủ vị, hạt dưa, củ kiệu và bộ chén trà nhỏ cho cả nhà.', sortOrder: 3, gallery: ['generated/gallery/p3-1.jpg', 'generated/gallery/p3-2.jpg', 'generated/gallery/p3-3.jpg'] },
  { name: 'Set hộp quà mini "Lộc Xuân"', price: 320000, oldPrice: 0, category: 'qua-tang', badge: 'Mới', imageUrl: 'generated/p4.jpg', description: 'Bộ 3 hộp đỏ hồng viền nhũ vàng, nơ lụa mảnh. Gọn xinh để biếu đồng nghiệp, người thân.', sortOrder: 4 },
  { name: 'Bao lì xì "Mai Vàng" (10 phong)', price: 85000, oldPrice: 0, category: 'trang-tri', badge: 'Bán chạy', imageUrl: 'generated/p5.jpg', description: 'Giấy mỹ thuật đỏ mờ, in nhũ vàng hoa mai cách điệu. Kèm khung đựng trong.', sortOrder: 5 },
  { name: 'Cuộn câu đối "Xuân An"', price: 150000, oldPrice: 0, category: 'trang-tri', badge: '', imageUrl: 'generated/p6.jpg', description: 'Cuộn giấy đỏ viền vàng, thư pháp cách điệu hiện đại. Treo cửa hoặc phòng khách.', sortOrder: 6 },
  { name: 'Cành mai vàng cao cấp', price: 450000, oldPrice: 520000, category: 'trang-tri', badge: '', imageUrl: 'generated/p7.jpg', description: 'Cành mai vàng 90cm, hoa giấy cao cấp, tặng kèm bình gốm kem.', sortOrder: 7 },
  { name: 'Đèn lồng Tết "Đỏ May"', price: 180000, oldPrice: 0, category: 'trang-tri', badge: '', imageUrl: 'generated/p8.jpg', description: 'Đèn lồng vải đỏ viền vàng, đui LED ấm. Bộ 2 chiếc, treo hiên hoặc ban công.', sortOrder: 8 },
  { name: 'Bộ ấm chén "Trà Xuân"', price: 690000, oldPrice: 0, category: 'qua-tang', badge: 'Thủ công', imageUrl: 'generated/p9.jpg', description: 'Ấm men ngọc 4 chén, khay tre. Tặng kèm 100g trà móc câu Thái Nguyên.', sortOrder: 9 },
  { name: 'Set quà "Cà Phê Sáng"', price: 420000, oldPrice: 0, category: 'qua-tang', badge: '', imageUrl: 'generated/p10.jpg', description: 'Hộp kem đỏ, cà phê rang mộc, mật ong rừng, phong bao lì xì và nhánh hoa khô.', sortOrder: 10 }
];

/* ============================ ĐIỂM VÀO ============================ */

function doGet(e) {
  return route(e, false);
}

function doPost(e) {
  return route(e, true);
}

function route(e, isPost) {
  var params = (e && e.parameter) || {};
  var action = params.action || 'ping';
  var token = params.token || '';
  var payload = {};

  try {
    if (isPost) {
      var raw = (e && e.postData && e.postData.contents) || '{}';
      var body = JSON.parse(raw);
      action = body.action || action;
      token = body.token || token;
      payload = body.payload || {};
    } else if (params.data) {
      payload = JSON.parse(params.data);
    }
  } catch (err) {
    return respond(params.callback, { ok: false, error: 'Dữ liệu gửi lên không đọc được' });
  }

  var result;
  try {
    result = handle(action, token, payload);
  } catch (err) {
    result = { ok: false, error: String((err && err.message) || err) };
  }
  return respond(params.callback, result);
}

function respond(callback, result) {
  var text = JSON.stringify(result);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + text + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

function handle(action, token, payload) {
  // --- công khai (khách xem shop, khách đặt hàng) ---
  switch (action) {
    case 'ping':
      return { ok: true, data: { pong: true, time: new Date().toISOString() } };
    case 'bootstrap':
      return { ok: true, data: { products: readProducts(), settings: readSettings() } };
    case 'products.list':
      return { ok: true, data: { items: readProducts() } };
    case 'settings.get':
      return { ok: true, data: readSettings() };
    case 'orders.create':
      return createOrder(payload);
    case 'login':
      return login(payload);
  }

  // --- cần đăng nhập ---
  requireToken(token);

  switch (action) {
    case 'orders.list':
      return { ok: true, data: { items: readOrders() } };
    case 'orders.status':
      return updateOrderStatus(payload);
    case 'orders.delete':
      removeRow(SHEET_ORDERS, payload.id);
      return { ok: true, data: { deleted: payload.id } };
    case 'products.save':
      return saveProduct(payload);
    case 'products.delete':
      removeRow(SHEET_PRODUCTS, payload.id);
      return { ok: true, data: { deleted: payload.id } };
    case 'settings.save':
      return saveSettings(payload);
    case 'upload.image':
      return { ok: true, data: { url: saveImage(payload.base64, payload.mime, payload.name) } };
    case 'logout':
      PROP.deleteProperty('TOKEN_' + token);
      return { ok: true, data: { loggedOut: true } };
  }
  return { ok: false, error: 'Hành động không hợp lệ: ' + action };
}

/* ============================ ĐĂNG NHẬP ============================ */

function login(payload) {
  var email = String(payload.email || '').trim().toLowerCase();
  var pass = String(payload.password || '');
  var adminEmail = String(PROP.getProperty('ADMIN_EMAIL') || '').trim().toLowerCase();
  var adminPass = String(PROP.getProperty('ADMIN_PASSWORD') || '');

  if (!adminPass) {
    throw new Error('Chưa cấu hình tài khoản quản trị — hãy chạy hàm setup() trong Apps Script trước.');
  }
  if (email !== adminEmail || pass !== adminPass) {
    throw new Error('Sai email hoặc mật khẩu');
  }

  var token = Utilities.getUuid().replace(/-/g, '');
  PROP.setProperty('TOKEN_' + token, String(Date.now() + 30 * 24 * 60 * 60 * 1000));
  return { ok: true, data: { token: token, user: { email: adminEmail } } };
}

function requireToken(token) {
  if (!token) throw new Error('Chưa đăng nhập');
  var exp = PROP.getProperty('TOKEN_' + token);
  if (!exp) throw new Error('Phiên đăng nhập đã hết — anh đăng nhập lại nhé');
  if (Number(exp) < Date.now()) {
    PROP.deleteProperty('TOKEN_' + token);
    throw new Error('Phiên đăng nhập đã hết — anh đăng nhập lại nhé');
  }
}

/* ============================ SẢN PHẨM ============================ */

function saveProduct(p) {
  var data = {
    name: String(p.name || '').trim().slice(0, 200),
    price: Number(p.price || 0),
    oldPrice: Number(p.oldPrice || 0),
    category: String(p.category || 'gio-qua'),
    description: String(p.description || '').slice(0, 2000),
    wholesale: String(p.wholesale || '').slice(0, 2000),
    badge: String(p.badge || '').slice(0, 60),
    imageUrl: String(p.imageUrl || '').slice(0, 500),
    gallery: normalizeGallery(p.gallery),
    sortOrder: Number(p.sortOrder || 0)
  };
  if (!data.name) throw new Error('Tên sản phẩm không được để trống');

  if (p.imageBase64) {
    data.imageUrl = saveImage(p.imageBase64, p.imageMime, p.imageName);
  }
  if (!data.imageUrl) data.imageUrl = 'generated/p1.jpg';

  if (p.id) {
    return updateRow(SHEET_PRODUCTS, p.id, data);
  }

  data.id = 'pr' + Date.now() + Math.floor(Math.random() * 1000);
  data.created = new Date().toISOString();
  appendRow(SHEET_PRODUCTS, data);
  return { ok: true, data: data };
}

function normalizeGallery(g) {
  var arr = [];
  if (Array.isArray(g)) arr = g;
  else if (typeof g === 'string' && g.trim()) {
    try {
      var parsed = JSON.parse(g);
      arr = Array.isArray(parsed) ? parsed : g.split(',');
    } catch (err) {
      arr = g.split(',');
    }
  }
  var out = [];
  for (var i = 0; i < arr.length && out.length < 4; i++) {
    var v = String(arr[i] === undefined || arr[i] === null ? '' : arr[i]).trim().slice(0, 500);
    if (v) out.push(v);
  }
  return JSON.stringify(out);
}

function readProducts() {
  var rows = readRows(SHEET_PRODUCTS);
  for (var i = 0; i < rows.length; i++) {
    rows[i].gallery = normalizeGallery(rows[i].gallery);
  }
  rows.sort(function (a, b) {
    var s = Number(a.sortOrder || 0) - Number(b.sortOrder || 0);
    if (s !== 0) return s;
    return String(a.created || '').localeCompare(String(b.created || ''));
  });
  return rows;
}

function saveImage(base64, mime, name) {
  var folderId = PROP.getProperty('FOLDER_ID');
  var folder;
  if (folderId) {
    try { folder = DriveApp.getFolderById(folderId); } catch (err) { folder = null; }
  }
  if (!folder) {
    var found = DriveApp.getFoldersByName('Nha Tet - Anh san pham');
    folder = found.hasNext() ? found.next() : DriveApp.createFolder('Nha Tet - Anh san pham');
    PROP.setProperty('FOLDER_ID', folder.getId());
  }
  var fileName = 'sp-' + Date.now() + '-' + String(name || 'anh.jpg').replace(/[^\w.\-]/g, '_');
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'image/jpeg', fileName);
  var file = folder.createFile(blob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) { /* Drive của tổ chức có thể chặn chia sẻ công khai */ }
  return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1200';
}

/* ============================ ĐƠN HÀNG ============================ */

function createOrder(p) {
  var name = String(p.customerName || '').trim();
  var phone = String(p.phone || '').trim();
  if (!name || !phone) throw new Error('Thiếu tên hoặc số điện thoại');

  var order = {
    id: 'od' + Date.now() + Math.floor(Math.random() * 1000),
    code: String(p.code || ('NT' + String(Date.now()).slice(-6))),
    customerName: name.slice(0, 200),
    phone: phone.slice(0, 40),
    address: String(p.address || '').slice(0, 500),
    note: String(p.note || '').slice(0, 1000),
    items: String(p.items || '[]'),
    total: Number(p.total || 0),
    status: 'moi',
    created: new Date().toISOString()
  };

  appendRow(SHEET_ORDERS, order);
  notifyNewOrder(order);
  return { ok: true, data: { code: order.code, id: order.id } };
}

function readOrders() {
  var rows = readRows(SHEET_ORDERS);
  rows.sort(function (a, b) { return String(b.created || '').localeCompare(String(a.created || '')); });
  return rows;
}

function updateOrderStatus(p) {
  var status = String(p.status || '');
  var allowed = ['moi', 'xac-nhan', 'dang-giao', 'hoan-tat', 'huy'];
  if (allowed.indexOf(status) < 0) throw new Error('Trạng thái không hợp lệ');
  return updateRow(SHEET_ORDERS, p.id, { status: status });
}

/** Gửi mail báo đơn mới nếu anh có điền NOTIFY_EMAIL trong Script properties */
function notifyNewOrder(order) {
  var to = PROP.getProperty('NOTIFY_EMAIL');
  if (!to) return;
  try {
    var lines = ['Mã đơn: ' + order.code, 'Khách: ' + order.customerName, 'Điện thoại: ' + order.phone, 'Địa chỉ: ' + order.address, 'Ghi chú: ' + order.note, 'Tổng: ' + order.total + 'đ', '', 'Chi tiết: ' + order.items];
    MailApp.sendEmail(to, 'Đơn mới ' + order.code + ' — ' + order.customerName, lines.join('\n'));
  } catch (err) { /* không chặn việc lưu đơn */ }
}

/* ============================ THÔNG TIN SHOP ============================ */

function readSettings() {
  var rows = readRows(SHEET_SETTINGS);
  if (!rows.length) return DEFAULT_SETTINGS;
  var out = {};
  var keys = Object.keys(DEFAULT_SETTINGS);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    out[k] = rows[0][k] !== undefined && rows[0][k] !== '' ? String(rows[0][k]) : DEFAULT_SETTINGS[k];
  }
  return out;
}

function saveSettings(p) {
  var data = {};
  var keys = Object.keys(DEFAULT_SETTINGS);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    data[k] = String(p[k] === undefined || p[k] === null ? '' : p[k]).slice(0, 500);
  }
  if (!data.shopName) throw new Error('Tên shop không được để trống');

  var rows = readRows(SHEET_SETTINGS);
  if (rows.length) return updateRow(SHEET_SETTINGS, rows[0].id, data);

  data.id = 'settings';
  appendRow(SHEET_SETTINGS, data);
  return { ok: true, data: data };
}

/* ============================ TIỆN ÍCH SHEET ============================ */

function getSS() {
  var id = PROP.getProperty('SPREADSHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { /* rơi xuống dưới */ }
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    PROP.setProperty('SPREADSHEET_ID', active.getId());
    return active;
  }
  var created = SpreadsheetApp.create('Nha Tet - Du lieu');
  PROP.setProperty('SPREADSHEET_ID', created.getId());
  return created;
}

function sheetOf(name) {
  var ss = getSS();
  var cols = COLS[name];
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var header = sh.getRange(1, 1, 1, cols.length).getValues()[0].join('|');
  if (header !== cols.join('|')) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readRows(name) {
  var sh = sheetOf(name);
  var cols = COLS[name];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, cols.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (String(row[0] || '') === '') continue;
    var obj = {};
    for (var c = 0; c < cols.length; c++) obj[cols[c]] = row[c];
    obj.price = Number(obj.price || 0);
    obj.oldPrice = Number(obj.oldPrice || 0);
    obj.sortOrder = Number(obj.sortOrder || 0);
    obj.total = Number(obj.total || 0);
    out.push(obj);
  }
  return out;
}

function appendRow(name, obj) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = sheetOf(name);
    var cols = COLS[name];
    var row = cols.map(function (c) { return obj[c] === undefined || obj[c] === null ? '' : obj[c]; });
    sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

function rowIndexById(sh, id) {
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

function updateRow(name, id, patch) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = sheetOf(name);
    var cols = COLS[name];
    var r = rowIndexById(sh, id);
    if (r < 0) throw new Error('Không tìm thấy dữ liệu cần sửa (id: ' + id + ')');

    var current = sh.getRange(r, 1, 1, cols.length).getValues()[0];
    var obj = {};
    for (var i = 0; i < cols.length; i++) obj[cols[i]] = current[i];

    Object.keys(patch || {}).forEach(function (k) {
      if (cols.indexOf(k) >= 0) obj[k] = patch[k];
    });
    obj.updated = new Date().toISOString();

    sh.getRange(r, 1, 1, cols.length).setValues([cols.map(function (c) { return obj[c]; })]);
    return { ok: true, data: obj };
  } finally {
    lock.releaseLock();
  }
}

function removeRow(name, id) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = sheetOf(name);
    var r = rowIndexById(sh, id);
    if (r < 0) throw new Error('Không tìm thấy dữ liệu cần xoá');
    sh.deleteRow(r);
  } finally {
    lock.releaseLock();
  }
}

/* ============================ CÀI ĐẶT LẦN ĐẦU ============================ */

/**
 * Chạy hàm này 1 lần sau khi dán code:
 * - tạo đủ 3 sheet (products / orders / settings)
 * - nạp sẵn 10 sản phẩm mẫu + thông tin shop
 * - tạo tài khoản quản trị mặc định
 */
function setup() {
  var ss = getSS();
  sheetOf(SHEET_PRODUCTS);
  sheetOf(SHEET_ORDERS);
  sheetOf(SHEET_SETTINGS);

  if (readRows(SHEET_PRODUCTS).length === 0) {
    for (var i = 0; i < SEED_PRODUCTS.length; i++) {
      var p = SEED_PRODUCTS[i];
      p.id = 'pr' + (Date.now() + i);
      p.created = new Date().toISOString();
      appendRow(SHEET_PRODUCTS, p);
    }
  }

  if (readRows(SHEET_SETTINGS).length === 0) {
    var s = {};
    Object.keys(DEFAULT_SETTINGS).forEach(function (k) { s[k] = DEFAULT_SETTINGS[k]; });
    s.id = 'settings';
    appendRow(SHEET_SETTINGS, s);
  }

  if (!PROP.getProperty('ADMIN_PASSWORD')) {
    PROP.setProperty('ADMIN_EMAIL', 'admin@nhatet.vn');
    PROP.setProperty('ADMIN_PASSWORD', 'NhaTet2026');
  }

  Logger.log('Xong. Bảng dữ liệu: ' + ss.getUrl());
  Logger.log('Đăng nhập: ' + PROP.getProperty('ADMIN_EMAIL') + ' / ' + PROP.getProperty('ADMIN_PASSWORD'));
  return { ok: true, data: { sheetUrl: ss.getUrl() } };
}

/** Kiểm tra nhanh sau khi triển khai: chạy hàm này, xem log */
function selfTest() {
  var products = readProducts();
  var settings = readSettings();
  Logger.log('Sản phẩm: ' + products.length);
  Logger.log('Shop: ' + settings.shopName);
  Logger.log('Đơn hàng: ' + readOrders().length);
  Logger.log('Spreadsheet: ' + getSS().getUrl());
}
