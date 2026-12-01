import { useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Search, Sparkles, Star, X } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { assetUrl, type Product } from '../lib/api';
import {
  applyFilter, applySort, BUDGETS, COLLECTIONS, EMPTY_FILTER, PAGE_SIZE, SORTS,
  type BudgetId, type FilterState, type SortId,
} from '../lib/catalog';

/** Nhãn đẹp cho 3 danh mục gốc; danh mục lạ trong Sheet vẫn hiện với tên gốc */
const KNOWN_CATEGORIES = [
  { id: 'gio-qua', label: 'Giỏ quà Tết' },
  { id: 'trang-tri', label: 'Trang trí Tết' },
  { id: 'qua-tang', label: 'Quà tặng nhỏ' },
];

type Props = {
  products: Product[];
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
  onHome: () => void;
  initialCat?: string;
  initialCollection?: string | null;
};

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="chip" data-active={active ? 'true' : 'false'} onClick={onClick}>
      {children}
    </button>
  );
}

/**
 * Trang "Tất cả sản phẩm" — dùng chung cho vài trăm món.
 * Bộ sưu tập bán hàng → chip danh mục → chip ngân sách → sắp xếp → lưới + "Xem thêm".
 */
export function ProductExplorer({ products, onAdd, onOpen, onHome, initialCat = 'all', initialCollection = null }: Props) {
  const [filter, setFilter] = useState<FilterState>({ ...EMPTY_FILTER, cat: initialCat, collection: initialCollection });
  const [sort, setSort] = useState<SortId>('featured');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const update = (patch: Partial<FilterState>) => {
    setFilter((f) => ({ ...f, ...patch }));
    setVisible(PAGE_SIZE);
  };

  const result = useMemo(() => applySort(applyFilter(products, filter), sort), [products, filter, sort]);

  /** Chip danh mục lấy từ dữ liệu thật: 3 nhóm gốc + nhóm nào Sheet có mà chưa khai báo */
  const categories = useMemo(() => {
    const present = new Set(products.map((p) => p.category));
    const known = KNOWN_CATEGORIES.filter((c) => present.has(c.id));
    const extra = [...present]
      .filter((c) => c && !KNOWN_CATEGORIES.some((k) => k.id === c))
      .map((c) => ({ id: c, label: c }));
    return [{ id: 'all', label: 'Tất cả' }, ...known, ...extra];
  }, [products]);

  /** Bộ sưu tập đang có món mới hiện, tránh thẻ "0 món" */
  const collections = useMemo(
    () => COLLECTIONS.map((c) => ({ ...c, count: products.filter(c.match).length })).filter((c) => c.count > 0),
    [products]
  );
  const shown = result.slice(0, visible);
  const activeCollection = filter.collection ? COLLECTIONS.find((c) => c.id === filter.collection) ?? null : null;
  const dirty = filter.cat !== 'all' || filter.budget !== 'all' || filter.q.trim() !== '' || filter.collection !== null;

  const clearAll = () => {
    setFilter(EMPTY_FILTER);
    setVisible(PAGE_SIZE);
  };

  return (
    <main>
      {/* ───────── ĐẦU TRANG ───────── */}
      <section style={{ background: 'var(--gradient-hero)', paddingInline: 'var(--section-px)' }}>
        <div className="absolute inset-0 grain-bg opacity-60 pointer-events-none" />
        <div className="container-fluid relative py-6 md:py-9">
          <button onClick={onHome} className="btn-ghost" style={{ padding: '0.45rem 0.95rem', fontSize: 'var(--fs-small)' }}>
            <ArrowLeft size={15} /> Trang chủ
          </button>
          <h1 className="fs-display font-title mt-4">Tất cả sản phẩm</h1>
          <p className="fs-body text-ink-soft mt-2" style={{ lineHeight: 1.7, maxWidth: '42rem' }}>
            {products.length} món — lọc theo ngân sách, sắp xếp theo giá, tìm trong một giây. Không cần lướt hết cả kho.
          </p>
        </div>
      </section>

      {/* ───────── BỘ SƯU TẬP ───────── */}
      <div style={{ paddingInline: 'var(--section-px)', paddingTop: 'clamp(1.4rem, 4vw, 2.4rem)' }}>
        <div className="container-fluid">
          <div className="flex items-end justify-between gap-3 mb-3">
            <div>
              <span className="eyebrow"><Sparkles size={14} /> Bộ sưu tập</span>
              <h2 className="fs-subheading font-title mt-1">Chọn theo nhu cầu, đỡ phải lọc</h2>
            </div>
            {activeCollection ? (
              <button
                onClick={() => update({ collection: null })}
                className="text-crimson font-semibold inline-flex items-center gap-1 shrink-0"
                style={{ fontSize: 'var(--fs-small)' }}
              >
                <X size={13} /> Bỏ chọn
              </button>
            ) : null}
          </div>

          <div className="coll-rail">
            {collections.map((c) => {
              const active = filter.collection === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => update({ collection: active ? null : c.id, cat: 'all', budget: 'all', q: '' })}
                  className="coll-card"
                  data-active={active ? 'true' : 'false'}
                >
                  <div className="coll-thumb">
                    <img src={assetUrl(c.image)} alt={c.title} loading="lazy" decoding="async" />
                  </div>
                  <div className="coll-body">
                    <div className="font-title font-semibold" style={{ fontSize: '0.95rem', lineHeight: 1.3 }}>{c.title}</div>
                    <div className="text-ink-faint" style={{ fontSize: '0.72rem', lineHeight: 1.4 }}>{c.note}</div>
                    <div className="text-crimson font-semibold mt-1" style={{ fontSize: '0.7rem' }}>{c.count} món</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ───────── BỘ LỌC + LƯỚI ───────── */}
      <div style={{ paddingInline: 'var(--section-px)', paddingBlock: 'clamp(1.2rem, 3.5vw, 2rem) clamp(2.5rem, 6vw, 4rem)' }}>
        <div className="container-fluid">
          <div className="filter-box">
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="relative grow min-w-0">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  value={filter.q}
                  onChange={(e) => update({ q: e.target.value })}
                  placeholder="Tìm giỏ quà, bao lì xì, câu đối…"
                  className="input-field pl-9"
                  aria-label="Tìm sản phẩm"
                />
              </div>
              <div className="relative shrink-0">
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value as SortId); setVisible(PAGE_SIZE); }}
                  className="input-field appearance-none pr-8 font-semibold"
                  aria-label="Sắp xếp"
                  style={{ minWidth: '10.5rem', cursor: 'pointer' }}
                >
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>Sắp xếp: {s.label}</option>
                  ))}
                </select>
                <Star size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gold-deep pointer-events-none" />
              </div>
            </div>

            <div className="mt-3">
              <div className="text-ink-faint mb-1.5" style={{ fontSize: '0.7rem', letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 600 }}>
                Danh mục
              </div>
              <div className="chip-row">
                {categories.map((c) => {
                  const n = c.id === 'all' ? products.length : products.filter((p) => p.category === c.id).length;
                  return (
                    <Chip key={c.id} active={filter.cat === c.id} onClick={() => update({ cat: c.id })}>
                      {c.label} <span className="chip-count">{n}</span>
                    </Chip>
                  );
                })}
              </div>
            </div>

            <div className="mt-3">
              <div className="text-ink-faint mb-1.5" style={{ fontSize: '0.7rem', letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 600 }}>
                Ngân sách
              </div>
              <div className="chip-row">
                {BUDGETS.map((b) => (
                  <Chip
                    key={b.id}
                    active={filter.budget === b.id}
                    onClick={() => update({ budget: b.id as BudgetId })}
                  >
                    {b.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mt-5 mb-3">
            <div className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>
              <b className="text-ink">{result.length}</b> sản phẩm
              {activeCollection ? <> trong “{activeCollection.title}”</> : null}
            </div>
            {dirty ? (
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1 font-semibold text-crimson"
                style={{ fontSize: 'var(--fs-small)' }}
              >
                <X size={13} /> Xoá bộ lọc
              </button>
            ) : null}
          </div>

          {result.length === 0 ? (
            <div className="paper-card p-8 text-center">
              <div className="font-title font-semibold" style={{ fontSize: '1.05rem' }}>Chưa có món nào khớp</div>
              <p className="text-ink-soft mt-2" style={{ fontSize: 'var(--fs-small)' }}>
                Anh thử bỏ bớt bộ lọc hoặc đổi mức ngân sách nhé.
              </p>
              <button onClick={clearAll} className="btn-primary mt-4">Xem tất cả sản phẩm</button>
            </div>
          ) : (
            <>
              <div className="grid-products">
                {shown.map((p) => (
                  <ProductCard key={p.id} product={p} onAdd={onAdd} onOpen={onOpen} />
                ))}
              </div>

              {visible < result.length ? (
                <div className="mt-8 text-center">
                  <button
                    className="btn-primary"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  >
                    Xem thêm {Math.min(PAGE_SIZE, result.length - visible)} món <ArrowRight size={16} />
                  </button>
                  <div className="text-ink-faint mt-2" style={{ fontSize: '0.75rem' }}>
                    Đang xem {shown.length}/{result.length}
                  </div>
                </div>
              ) : (
                <div className="text-ink-faint mt-8 text-center" style={{ fontSize: '0.75rem' }}>
                  Anh đã xem hết {result.length} món trong lựa chọn này.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
