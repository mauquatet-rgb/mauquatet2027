/* ------------------------------------------------------------------
 * Bộ lọc / sắp xếp / bộ sưu tập cho trang "Tất cả sản phẩm"
 * - Lọc theo danh mục, ngân sách, từ khoá, bộ sưu tập
 * - Sắp xếp: nổi bật, bán chạy, giá, mới
 * - Phân trang kiểu "Xem thêm" (mỗi lần 24 món) để không render 500 card
 * ------------------------------------------------------------------ */

import type { Product } from './api';

/** Số sản phẩm hiện thêm mỗi lần bấm "Xem thêm" */
export const PAGE_SIZE = 24;

/* ------------------------------ danh mục ------------------------------ */

/** Danh mục hiển thị trên thanh chip (giữ khớp với CATEGORIES trong api.ts) */
export const CATEGORY_CHIPS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'gio-qua', label: 'Giỏ quà Tết' },
  { id: 'trang-tri', label: 'Trang trí Tết' },
  { id: 'qua-tang', label: 'Quà tặng nhỏ' },
];

/* ------------------------------ ngân sách ------------------------------ */

export type BudgetId = 'all' | 'u500' | 'b500' | 'b1' | 'b2' | 'b5';

export type Budget = { id: BudgetId; label: string; min: number; max: number };

/** [min, max) — tính trực tiếp từ price, không cần thêm cột trong Google Sheet */
export const BUDGETS: Budget[] = [
  { id: 'all', label: 'Mọi mức giá', min: 0, max: Number.POSITIVE_INFINITY },
  { id: 'u500', label: 'Dưới 500k', min: 0, max: 500_000 },
  { id: 'b500', label: '500k – 1 triệu', min: 500_000, max: 1_000_000 },
  { id: 'b1', label: '1 – 2 triệu', min: 1_000_000, max: 2_000_000 },
  { id: 'b2', label: '2 – 5 triệu', min: 2_000_000, max: 5_000_000 },
  { id: 'b5', label: 'Trên 5 triệu', min: 5_000_000, max: Number.POSITIVE_INFINITY },
];

/* ------------------------------ sắp xếp ------------------------------ */

export type SortId = 'featured' | 'bestseller' | 'price-asc' | 'price-desc' | 'new';

export const SORTS: { id: SortId; label: string }[] = [
  { id: 'featured', label: 'Nổi bật' },
  { id: 'bestseller', label: 'Bán chạy' },
  { id: 'price-asc', label: 'Giá thấp → cao' },
  { id: 'price-desc', label: 'Giá cao → thấp' },
  { id: 'new', label: 'Mới nhất' },
];

/* ------------------------------ bộ sưu tập ------------------------------ */

export type Collection = {
  id: string;
  title: string;
  note: string;
  /** Ảnh minh hoạ (đường dẫn tương đối trong public/) */
  image: string;
  match: (p: Product) => boolean;
};

const searchText = (p: Product) => `${p.name} ${p.description ?? ''}`.toLowerCase();

/**
 * Bộ sưu tập = nhóm bán hàng, tự tính từ dữ liệu sẵn có
 * (danh mục + giá + tên). Muốn thêm bộ mới chỉ cần thêm 1 dòng ở đây.
 */
export const COLLECTIONS: Collection[] = [
  {
    id: 'bieu-sep',
    title: 'Giỏ quà biếu sếp dưới 1 triệu',
    note: 'Lịch sự, gọn – vừa đủ đầy',
    image: 'generated/p2.jpg',
    match: (p) => p.category === 'gio-qua' && p.price < 1_000_000,
  },
  {
    id: 'doanh-nghiep',
    title: 'Set quà doanh nghiệp 50 phần',
    note: 'Quà nhỏ, số lượng lớn, đồng giá',
    image: 'generated/p4.jpg',
    match: (p) => p.price < 500_000,
  },
  {
    id: 'nha-pho',
    title: 'Trang trí Tết cho nhà phố',
    note: 'Mai, đèn lồng, câu đối, lì xì',
    image: 'generated/p7.jpg',
    match: (p) => p.category === 'trang-tri',
  },
  {
    id: 'cao-cap',
    title: 'Quà Tết cao cấp',
    note: 'Hộp sơn mài, set trà, giỏ lớn',
    image: 'generated/p3.jpg',
    match: (p) => p.price >= 2_000_000,
  },
  {
    id: 'li-xi',
    title: 'Lì xì & câu đối',
    note: 'Phụ kiện nhỏ, mua cả trăm cái',
    image: 'generated/p5.jpg',
    match: (p) => searchText(p).includes('lì xì') || searchText(p).includes('câu đối'),
  },
  {
    id: 'duoi-300',
    title: 'Món nhỏ dưới 300k',
    note: 'Quà cho đồng nghiệp, khách quen',
    image: 'generated/p10.jpg',
    match: (p) => p.price < 300_000,
  },
];

/* ------------------------------ lọc + sắp ------------------------------ */

export type FilterState = {
  cat: string;
  budget: BudgetId;
  q: string;
  collection: string | null;
};

export const EMPTY_FILTER: FilterState = { cat: 'all', budget: 'all', q: '', collection: null };

export function applyFilter(products: Product[], f: FilterState): Product[] {
  const q = f.q.trim().toLowerCase();
  const budget = BUDGETS.find((b) => b.id === f.budget) ?? BUDGETS[0];
  const coll = f.collection ? COLLECTIONS.find((c) => c.id === f.collection) ?? null : null;

  return products.filter((p) => {
    if (f.cat !== 'all' && p.category !== f.cat) return false;
    if (q && !searchText(p).includes(q)) return false;
    if (budget.id !== 'all' && !(p.price >= budget.min && p.price < budget.max)) return false;
    if (coll && !coll.match(p)) return false;
    return true;
  });
}

const orderOf = (p: Product) => (typeof p.sortOrder === 'number' ? p.sortOrder : 9999);
const rank = (p: Product, badge: string) => (p.badge && p.badge.toLowerCase().includes(badge) ? 1 : 0);

export function applySort(list: Product[], sort: SortId): Product[] {
  const arr = [...list];
  switch (sort) {
    case 'price-asc':
      return arr.sort((a, b) => a.price - b.price || orderOf(a) - orderOf(b));
    case 'price-desc':
      return arr.sort((a, b) => b.price - a.price || orderOf(a) - orderOf(b));
    case 'bestseller':
      return arr.sort(
        (a, b) =>
          rank(b, 'bán chạy') - rank(a, 'bán chạy') ||
          rank(b, 'cao cấp') - rank(a, 'cao cấp') ||
          orderOf(a) - orderOf(b)
      );
    case 'new':
      return arr.sort(
        (a, b) => rank(b, 'mới') - rank(a, 'mới') || rank(b, 'thủ công') - rank(a, 'thủ công') || orderOf(a) - orderOf(b)
      );
    case 'featured':
    default:
      return arr.sort((a, b) => rank(b, 'bán chạy') - rank(a, 'bán chạy') || orderOf(a) - orderOf(b));
  }
}

/** Số sản phẩm trong 1 ngân sách (để hiện số nhỏ trên chip) */
/** Sản phẩm nổi bật cho trang chủ: có nhãn trước, sau đó theo thứ tự */
export function featuredProducts(products: Product[], limit = 12): Product[] {
  return applySort(products, 'featured').slice(0, limit);
}
