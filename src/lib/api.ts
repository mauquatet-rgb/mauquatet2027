/* ------------------------------------------------------------------
 * Lớp dữ liệu của Nhà Tết
 * - Có URL Google Apps Script -> đọc/ghi trực tiếp vào Google Sheets
 * - Chưa có URL              -> chế độ xem trước (lưu trên máy)
 * ------------------------------------------------------------------ */

const ENV_API = (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined) || '';
const LS_API = 'nt_api_url';

/** URL lấy từ file public/config.json — dùng chung cho mọi khách truy cập */
let remoteApi = '';

/** Đọc config.json (nếu có) để cả khách và chủ shop cùng trỏ về một Google Sheet */
export async function loadRemoteConfig(): Promise<void> {
  try {
    const base = (import.meta.env.BASE_URL || './').replace(/\/+$/, '');
    const r = await fetch(`${base}/config.json`, { cache: 'no-store' });
    if (!r.ok) return;
    const cfg: unknown = await r.json();
    if (isRecord(cfg) && typeof cfg.apiUrl === 'string') {
      remoteApi = cfg.apiUrl.trim().replace(/\/+$/, '');
    }
  } catch {
    /* không có config.json -> dùng dữ liệu xem trước */
  }
}

export type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  description?: string;
  /** Bảng giá sỉ — soạn trong trang quản trị, mỗi dòng 1 mức giá */
  wholesale?: string;
  badge?: string;
  imageUrl?: string;
  /** Ảnh demo thêm (tối đa 4) — hiện khi khách bấm vào sản phẩm */
  gallery?: string[];
  sortOrder?: number;
};

export type Order = {
  id: string;
  code: string;
  customerName: string;
  phone: string;
  address: string;
  note: string;
  items: string;
  total: number;
  status: string;
  created: string;
};

export type Settings = {
  shopName: string;
  tagline: string;
  hotline: string;
  zalo: string;
  address: string;
  facebook: string;
  email: string;
  announcement: string;
  shippingNote: string;
  bankInfo: string;
  /** Ảnh banner lớn ở đầu trang chủ */
  heroImage: string;
  /** Ảnh khối "Về Nhà Tết" */
  aboutImage: string;
  /** Ảnh 3 ô danh mục trên trang chủ */
  catGioQua: string;
  catTrangTri: string;
  catQuaTang: string;
};

export const CATEGORIES = [
  { id: 'gio-qua', label: 'Giỏ quà Tết', short: 'Giỏ quà' },
  { id: 'trang-tri', label: 'Trang trí Tết', short: 'Trang trí' },
  { id: 'qua-tang', label: 'Quà tặng nhỏ', short: 'Quà tặng' },
];

export const DEFAULT_SETTINGS: Settings = {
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
  catQuaTang: 'generated/p4.jpg',
};

export const DEFAULT_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Giỏ quà "An Khang"', price: 1290000, oldPrice: 1490000, category: 'gio-qua', badge: 'Bán chạy', imageUrl: '/generated/p1.jpg', gallery: ['/generated/gallery/p1-1.jpg', '/generated/gallery/p1-2.jpg', '/generated/gallery/p1-3.jpg'], description: 'Giỏ mây đan tay bọc nilon trong, thắt nơ đỏ. Gồm 1 chai vang, hạt mắc ca, trà ô long và mứt sen.' },
  { id: 'p2', name: 'Hộp quà "Thịnh Vượng" 3 tầng', price: 1850000, category: 'gio-qua', badge: 'Cao cấp', imageUrl: '/generated/p2.jpg', gallery: ['/generated/gallery/p2-1.jpg', '/generated/gallery/p2-2.jpg', '/generated/gallery/p2-3.jpg'], description: 'Hộp sơn mài đỏ 3 tầng, dây lụa vàng. Mứt Tết thượng hạng, hạt cao cấp xếp ô vuông gọn gàng.' },
  { id: 'p3', name: 'Giỏ quà "Sum Vầy"', price: 980000, oldPrice: 1150000, category: 'gio-qua', imageUrl: '/generated/p3.jpg', gallery: ['/generated/gallery/p3-1.jpg', '/generated/gallery/p3-2.jpg', '/generated/gallery/p3-3.jpg'], description: 'Giỏ tre phủ giấy kraft, dây đỏ. Mứt Tết đủ vị, hạt dưa, củ kiệu và bộ chén trà nhỏ cho cả nhà.' },
  { id: 'p4', name: 'Set hộp quà mini "Lộc Xuân"', price: 320000, category: 'qua-tang', badge: 'Mới', imageUrl: '/generated/p4.jpg', description: 'Bộ 3 hộp đỏ hồng viền nhũ vàng, nơ lụa mảnh. Gọn xinh để biếu đồng nghiệp, người thân.' },
  { id: 'p5', name: 'Bao lì xì "Mai Vàng" (10 phong)', price: 85000, category: 'trang-tri', badge: 'Bán chạy', imageUrl: '/generated/p5.jpg', description: 'Giấy mỹ thuật đỏ mờ, in nhũ vàng hoa mai cách điệu. Kèm khung đựng trong.' },
  { id: 'p6', name: 'Cuộn câu đối "Xuân An"', price: 150000, category: 'trang-tri', imageUrl: '/generated/p6.jpg', description: 'Cuộn giấy đỏ viền vàng, thư pháp cách điệu hiện đại. Treo cửa hoặc phòng khách.' },
  { id: 'p7', name: 'Cành mai vàng cao cấp', price: 450000, oldPrice: 520000, category: 'trang-tri', imageUrl: '/generated/p7.jpg', description: 'Cành mai vàng 90cm, hoa giấy cao cấp, tặng kèm bình gốm kem.' },
  { id: 'p8', name: 'Đèn lồng Tết "Đỏ May"', price: 180000, category: 'trang-tri', imageUrl: '/generated/p8.jpg', description: 'Đèn lồng vải đỏ viền vàng, đui LED ấm. Bộ 2 chiếc, treo hiên hoặc ban công.' },
  { id: 'p9', name: 'Bộ ấm chén "Trà Xuân"', price: 690000, category: 'qua-tang', badge: 'Thủ công', imageUrl: '/generated/p9.jpg', description: 'Ấm men ngọc 4 chén, khay tre. Tặng kèm 100g trà móc câu Thái Nguyên.' },
  { id: 'p10', name: 'Set quà "Cà Phê Sáng"', price: 420000, category: 'qua-tang', imageUrl: '/generated/p10.jpg', description: 'Hộp kem đỏ, cà phê rang mộc, mật ong rừng, phong bao lì xì và nhánh hoa khô.' },
];

/* ----------------------------- lưu trữ nhỏ ----------------------------- */

const ls = {
  get(k: string) {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set(k: string, v: string) {
    try { localStorage.setItem(k, v); } catch { /* ignore */ }
  },
  del(k: string) {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  },
};

/** URL Web App của Google Apps Script (kết thúc bằng /exec) */
export function apiUrl(): string {
  return (ls.get(LS_API) || remoteApi || ENV_API || '').trim().replace(/\/+$/, '');
}

export function setApiUrl(url: string) {
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (clean) ls.set(LS_API, clean);
  else ls.del(LS_API);
}

/** true = đã nối Google Sheets thật */
export const isCloud = () => !!apiUrl();

/** Tình trạng URL dùng chung trong public/config.json (áp cho mọi khách, mọi thiết bị) */
export function sharedConfigState() {
  const local = (ls.get(LS_API) || '').trim().replace(/\/+$/, '');
  const shared = remoteApi;
  return {
    shared,
    local,
    localOverride: !!shared && !!local && local !== shared,
    missing: !shared,
  };
}

export const auth = {
  token: () => ls.get('nt_token') || '',
  save: (token: string, user: { email: string }) => {
    ls.set('nt_token', token);
    ls.set('nt_user', JSON.stringify(user));
  },
  clear: () => {
    ls.del('nt_token');
    ls.del('nt_user');
  },
};

/* --------------------------- gọi Apps Script --------------------------- */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseJson(text: string): unknown {
  const t = (text || '').trim();
  if (!t) return undefined;
  try { return JSON.parse(t) as unknown; } catch { /* thử cắt khối JSON */ }
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try { return JSON.parse(t.slice(a, b + 1)) as unknown; } catch { return undefined; }
  }
  return undefined;
}

const TIMEOUT = 25000;

async function postRaw(url: string, body: unknown): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const r = await fetch(url, {
      method: 'POST',
      // text/plain = "simple request" -> trình duyệt không chặn CORS
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
      signal: ctrl.signal,
    });
    const text = await r.text();
    const data = parseJson(text);
    if (data === undefined) throw new Error('BAD_RESPONSE');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function jsonp(url: string, params: Record<string, string>): Promise<unknown> {
  // Promise.withResolvers() chưa có trên iOS < 17.4 -> dùng executor cho an toàn thiết bị
  return new Promise<unknown>((resolve, reject) => {
  const cb = 'ntcb_' + Math.random().toString(36).slice(2, 10);
  const holder = window as unknown as Record<string, unknown>;
  const script = document.createElement('script');
  let done = false;

  const finish = (next: () => void) => {
    if (done) return;
    done = true;
    holder[cb] = undefined;
    script.remove();
    next();
  };

  holder[cb] = (data: unknown) => finish(() => resolve(data));
  script.onerror = () => finish(() => reject(new Error('NETWORK')));
  const qs = new URLSearchParams({ ...params, callback: cb });
  script.src = `${url}?${qs.toString()}`;
  document.head.appendChild(script);
  setTimeout(() => finish(() => reject(new Error('TIMEOUT'))), TIMEOUT);
  });
}

function unwrap(res: unknown): unknown {
  if (!isRecord(res)) throw new Error('BAD_RESPONSE');
  if (res.ok === false) {
    throw new Error(typeof res.error === 'string' ? res.error : 'Máy chủ báo lỗi');
  }
  return 'data' in res ? res.data : res;
}

async function call<T>(action: string, payload: unknown = {}, withAuth = false): Promise<T> {
  const url = apiUrl();
  if (!url) throw new Error('NO_API');
  const token = withAuth ? auth.token() : '';
  try {
    return unwrap(await postRaw(url, { action, token, payload })) as T;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === 'BAD_RESPONSE' || msg === 'NETWORK' || msg === 'TIMEOUT' || msg === 'Failed to fetch') {
      const viaJsonp = await jsonp(url, { action, token, data: JSON.stringify(payload) });
      return unwrap(viaJsonp) as T;
    }
    throw e;
  }
}

const NO_API_MSG =
  'Chưa kết nối Google Sheets. Mở trang quản trị, dán URL Web App của Apps Script (kết thúc bằng /exec) vào ô "Kết nối dữ liệu" rồi lưu lại.';

/* ----------------------- chế độ xem trước (local) ----------------------- */

type LocalDb = { products: Product[]; orders: Order[]; settings: Settings };

const LOCAL_KEY = 'nt_local_db';

function localDb(): LocalDb {
  try {
    const raw = ls.get(LOCAL_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<LocalDb>;
      return {
        products: d.products?.length ? d.products : DEFAULT_PRODUCTS,
        orders: d.orders || [],
        settings: { ...DEFAULT_SETTINGS, ...(d.settings || {}) },
      };
    }
  } catch { /* ignore */ }
  return { products: DEFAULT_PRODUCTS, orders: [], settings: { ...DEFAULT_SETTINGS } };
}

function saveLocal(d: LocalDb) {
  ls.set(LOCAL_KEY, JSON.stringify(d));
}

/* ------------------------------- tiện ích ------------------------------- */

export function assetUrl(raw?: string | null, fallback = 'generated/p1.jpg'): string {
  const s = (raw || '').trim() || fallback;
  if (/^(https?:|data:|blob:)/i.test(s)) return s;
  const base = (import.meta.env.BASE_URL || './').replace(/\/+$/, '');
  const clean = s.replace(/^\/+/, '').replace(/^\.\//, '');
  return base ? `${base}/${clean}` : clean;
}

export function imageOf(p: Product): string {
  return assetUrl(p.imageUrl, 'generated/p1.jpg');
}

/** Danh sách ảnh demo của sản phẩm (đã bỏ ảnh trùng với ảnh chính) */
export function galleryOf(p: Product): string[] {
  const main = imageOf(p);
  const raw = Array.isArray(p.gallery) ? p.gallery : parseGallery(p.gallery);
  const out: string[] = [];
  raw.forEach((g) => {
    const u = assetUrl(g, '');
    if (u && u !== main && !out.includes(u)) out.push(u);
  });
  return out.slice(0, 4);
}

function parseGallery(v: unknown): string[] {
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === 'string' && !!x.trim());
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return [];
  try {
    const arr: unknown = JSON.parse(s);
    if (Array.isArray(arr)) return arr.filter((x): x is string => typeof x === 'string' && !!x.trim());
  } catch { /* thử tách bằng dấu phẩy */ }
  return s.split(',').map((x) => x.trim()).filter(Boolean);
}

/* ------------------------------- sản phẩm ------------------------------- */

const LS_PRODUCTS = 'nt_products_cache';
const PRODUCT_CACHE_MS = 3 * 60 * 1000;

type ProductCache = { at: number; items: Product[] };

function readProductCache(): ProductCache | null {
  try {
    const raw = ls.get(LS_PRODUCTS);
    if (!raw) return null;
    const d = JSON.parse(raw) as ProductCache;
    if (!d || !Array.isArray(d.items) || !d.items.length) return null;
    return d;
  } catch {
    return null;
  }
}

function writeProductCache(items: Product[]) {
  try {
    ls.set(LS_PRODUCTS, JSON.stringify({ at: Date.now(), items }));
  } catch {
    /* localStorage đầy -> lần sau tải lại */
  }
}

export function clearProductCache() {
  ls.del(LS_PRODUCTS);
}

/**
 * Tải danh sách sản phẩm.
 * - Giữ bản lưu trên máy khách 3 phút: nhiều khách vào cùng lúc không dội hết lên Apps Script.
 * - Apps Script chậm / quá tải -> trả bản đã lưu, KHÔNG rơi về 10 sản phẩm mẫu.
 * - force = true khi chủ shop vừa sửa xong, cần số liệu mới ngay.
 */
export async function fetchProducts(force = false): Promise<Product[]> {
  if (!isCloud()) return localDb().products;
  const cached = readProductCache();
  if (!force && cached && Date.now() - cached.at < PRODUCT_CACHE_MS) return cached.items;
  try {
    const d = await call<{ items: Product[] }>('products.list');
    const items = (d.items || []).map((p) => ({ ...p, gallery: parseGallery(p.gallery) }));
    if (items.length) {
      writeProductCache(items);
      return items;
    }
    return cached ? cached.items : DEFAULT_PRODUCTS;
  } catch {
    return cached ? cached.items : DEFAULT_PRODUCTS;
  }
}

/* ---------------------------- thông tin shop ---------------------------- */

export async function fetchSettings(): Promise<Settings> {
  if (!isCloud()) return localDb().settings;
  try {
    const d = await call<Partial<Settings>>('settings.get');
    return { ...DEFAULT_SETTINGS, ...d };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function fetchSettingsFull(): Promise<(Settings & { id?: string }) | null> {
  if (!isCloud()) return { ...localDb().settings, id: 'local' };
  try {
    const d = await call<Partial<Settings>>('settings.get');
    return { ...DEFAULT_SETTINGS, ...d, id: 'settings' };
  } catch {
    return null;
  }
}

/* -------------------------------- đơn hàng -------------------------------- */

export type CartLine = { id: string; name: string; price: number; qty: number; image: string };

export async function createOrder(payload: {
  customerName: string;
  phone: string;
  address: string;
  note: string;
  items: CartLine[];
  total: number;
}): Promise<{ ok: boolean; code?: string; error?: string }> {
  const code = 'NT' + String(Date.now()).slice(-6);
  const order: Omit<Order, 'id'> = {
    code,
    customerName: payload.customerName,
    phone: payload.phone,
    address: payload.address,
    note: payload.note,
    items: JSON.stringify(payload.items),
    total: payload.total,
    status: 'moi',
    created: new Date().toISOString(),
  };

  if (!isCloud()) {
    const d = localDb();
    d.orders.unshift({ ...order, id: 'local-' + code });
    saveLocal(d);
    return { ok: true, code };
  }

  try {
    const d = await call<{ code?: string }>('orders.create', order);
    return { ok: true, code: d.code || code };
  } catch (e) {
    return { ok: false, error: (e instanceof Error ? e.message : String(e)).slice(0, 200) };
  }
}

export async function login(identity: string, password: string) {
  if (!isCloud()) throw new Error(NO_API_MSG);
  const d = await call<{ token?: string }>('login', {
    email: identity.trim(),
    password,
  });
  if (!d.token) throw new Error('Sai email hoặc mật khẩu');
  auth.save(d.token, { email: identity.trim() });
  return d;
}

export async function getOrders(): Promise<Order[]> {
  if (!isCloud()) return localDb().orders;
  const d = await call<{ items: Order[] }>('orders.list', {}, true);
  return d.items || [];
}

export async function updateOrderStatus(id: string, status: string) {
  if (!isCloud()) {
    const d = localDb();
    d.orders = d.orders.map((o) => (o.id === id ? { ...o, status } : o));
    saveLocal(d);
    return { ok: true };
  }
  return call('orders.status', { id, status }, true);
}

export async function deleteOrder(id: string) {
  if (!isCloud()) {
    const d = localDb();
    d.orders = d.orders.filter((o) => o.id !== id);
    saveLocal(d);
    return;
  }
  await call('orders.delete', { id }, true);
}

/* ------------------------------ ảnh sản phẩm ------------------------------ */

function readAsDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error('Không đọc được file ảnh'));
    fr.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Ảnh không hợp lệ'));
    el.src = src;
  });
}

/** Thu nhỏ ảnh về tối đa 1200px rồi chuyển base64 để gửi lên Apps Script */
export async function fileToBase64(file: File, maxW = 1200): Promise<{ base64: string; mime: string }> {
  const dataUrl = await readAsDataUrl(file);
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, maxW / (img.width || maxW));
  const w = Math.round((img.width || maxW) * scale);
  const h = Math.round((img.height || maxW) * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh');
  ctx.drawImage(img, 0, 0, w, h);
  const out = canvas.toDataURL('image/jpeg', 0.82);
  return { base64: out.split(',')[1] || '', mime: 'image/jpeg' };
}

/** Tải 1 ảnh lên Google Drive (qua Apps Script) và trả về link dùng được ngay */
export async function uploadImage(file: File, maxW = 1400): Promise<string> {
  const { base64, mime } = await fileToBase64(file, maxW);
  if (!isCloud()) return `data:${mime};base64,${base64}`;
  const d = await call<{ url?: string }>('upload.image', {
    base64,
    mime,
    name: file.name || `anh-${Date.now()}.jpg`,
  }, true);
  if (!d || !d.url) throw new Error('Không tải được ảnh lên Drive');
  return d.url;
}

export async function saveProduct(p: Partial<Product> & { id?: string }, file?: File | null) {
  const payload: Record<string, unknown> = {
    id: p.id || '',
    name: p.name || '',
    price: Number(p.price ?? 0),
    oldPrice: Number(p.oldPrice ?? 0),
    category: p.category || 'gio-qua',
    description: p.description || '',
    wholesale: p.wholesale || '',
    badge: p.badge || '',
    imageUrl: p.imageUrl || '',
    gallery: JSON.stringify(parseGallery(p.gallery)),
    sortOrder: Number(p.sortOrder ?? 0),
  };

  let previewUrl = '';
  if (file) {
    const { base64, mime } = await fileToBase64(file);
    payload.imageBase64 = base64;
    payload.imageMime = mime;
    payload.imageName = file.name || `sp-${Date.now()}.jpg`;
    previewUrl = await readAsDataUrl(file);
  }

  if (!isCloud()) {
    const d = localDb();
    const id = (p.id || 'lp' + Date.now()) as string;
    const next: Product = {
      id,
      name: String(payload.name),
      price: Number(payload.price),
      oldPrice: Number(payload.oldPrice),
      category: String(payload.category),
      description: String(payload.description),
      wholesale: String(payload.wholesale || ''),
      badge: String(payload.badge),
      imageUrl: previewUrl || String(payload.imageUrl),
      gallery: parseGallery(p.gallery),
      sortOrder: Number(payload.sortOrder),
    };
    d.products = p.id
      ? d.products.map((x) => (x.id === p.id ? next : x))
      : [...d.products, next];
    saveLocal(d);
    return { ok: true };
  }

  const saved = await call('products.save', payload, true);
  clearProductCache();
  return saved;
}

export async function removeProduct(id: string) {
  if (!isCloud()) {
    const d = localDb();
    d.products = d.products.filter((p) => p.id !== id);
    saveLocal(d);
    return;
  }
  await call('products.delete', { id }, true);
  clearProductCache();
}

export async function saveSettings(s: Settings) {
  if (!isCloud()) {
    const d = localDb();
    d.settings = s;
    saveLocal(d);
    return { ok: true };
  }
  return call('settings.save', s, true);
}

/* -------------------------------- định dạng -------------------------------- */

export const vnd = (n: number) => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + 'đ';

export const ORDER_STATUS: { id: string; label: string; color: string }[] = [
  { id: 'moi', label: 'Đơn mới', color: '#c62828' },
  { id: 'xac-nhan', label: 'Đã xác nhận', color: '#a97c22' },
  { id: 'dang-giao', label: 'Đang giao', color: '#0f766e' },
  { id: 'hoan-tat', label: 'Hoàn tất', color: '#3f7d3f' },
  { id: 'huy', label: 'Đã huỷ', color: '#8a8a8a' },
];
