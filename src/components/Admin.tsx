import { useEffect, useMemo, useState } from 'react';
import {
  LogOut, Package, ShoppingCart, Store, Plus, Pencil, Trash2, Save,
  Loader2, ArrowLeft, RefreshCw, Phone, MapPin, Upload, Images, X,
} from 'lucide-react';
import {
  apiUrl, assetUrl, auth, deleteOrder, fetchProducts, fetchSettingsFull, getOrders, imageOf,
  isCloud, login, ORDER_STATUS, removeProduct, saveProduct, saveSettings, setApiUrl, sharedConfigState,
  updateOrderStatus, uploadImage, vnd, CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SETTINGS,
  type CartLine, type Order, type Product, type Settings,
} from '../lib/api';

type Tab = 'orders' | 'products' | 'shop';

export function Admin({ onExit }: { onExit: () => void }) {
  const [logged, setLogged] = useState(!!auth.token());
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [apiDraft, setApiDraft] = useState(apiUrl());
  const [connected, setConnected] = useState(isCloud());
  const [apiNotice, setApiNotice] = useState('');
  const [shared, setShared] = useState(() => sharedConfigState());
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [o, p, s] = await Promise.all([
        getOrders().catch(() => [] as Order[]),
        fetchProducts(true),
        fetchSettingsFull(),
      ]);
      setOrders(o);
      setProducts(p);
      if (s) {
        setSettings({ ...DEFAULT_SETTINGS, ...s });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (logged) loadAll();
  }, [logged]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const saveConn = () => {
    const v = apiDraft.trim();
    if (v && !/^https:\/\/script\.google\.com\/macros\/s\/[^\s]+\/exec$/.test(v)) {
      setLoginErr('URL chưa đúng — cần dạng https://script.google.com/macros/s/…/exec');
      return;
    }
    setApiUrl(v);
    setShared(sharedConfigState());
    setConnected(!!v);
    setLoginErr('');
    setApiNotice(v ? 'Đã lưu URL — anh đăng nhập được rồi.' : 'Đã ngắt kết nối, đang chạy dữ liệu xem trước.');
  };

  const doLogin = async () => {    setLoginErr('');
    setBusy(true);
    try {
      await login(identity.trim(), password);
      setLogged(true);
    } catch (e) {
      setLoginErr(e instanceof Error ? e.message : 'Đăng nhập thất bại');
    } finally {
      setBusy(false);
    }
  };

  const newOrders = useMemo(() => orders.filter((o) => o.status === 'moi').length, [orders]);
  const revenue = useMemo(
    () => orders.filter((o) => o.status === 'hoan-tat').reduce((s, o) => s + (o.total || 0), 0),
    [orders]
  );

  if (!logged) {
    return (
      <main style={{ paddingInline: 'var(--section-px)' }} className="min-h-screen flex items-center justify-center py-14">
        <div className="paper-card w-full" style={{ maxWidth: 420, padding: 'clamp(1.2rem,4vw,2rem)' }}>
          <button onClick={onExit} className="inline-flex items-center gap-1.5 text-ink-faint mb-4" style={{ fontSize: 'var(--fs-small)' }}>
            <ArrowLeft size={14} /> Về trang shop
          </button>
          <h1 className="font-title" style={{ fontSize: '1.5rem' }}>Trang quản trị</h1>
          <p className="text-ink-soft mt-1" style={{ fontSize: 'var(--fs-small)' }}>
            Đăng nhập để xem đơn hàng và sửa thông tin shop.
          </p>

          <div className="mt-5 space-y-3">
            <div>
              <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Email</label>
              <input className="input-field mt-1" value={identity} onChange={(e) => setIdentity(e.target.value)} placeholder="admin@shop.vn" autoComplete="username" />
            </div>
            <div>
              <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Mật khẩu</label>
              <input className="input-field mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </div>
            {loginErr ? <div className="text-crimson" style={{ fontSize: 'var(--fs-small)' }}>{loginErr}</div> : null}
            <button className="btn-primary w-full" onClick={doLogin} disabled={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : null} Đăng nhập
            </button>
          </div>

          <div className="mt-5 pt-4" style={{ borderTop: '1px solid var(--border-soft)' }}>
            <div className="eyebrow">Kết nối dữ liệu</div>
            <p className="text-ink-soft mt-1" style={{ fontSize: 'var(--fs-small)' }}>
              {connected
                ? 'Đang dùng Google Sheets qua Apps Script.'
                : 'Chưa kết nối — website đang chạy dữ liệu xem trước, đơn hàng chỉ lưu trên máy này.'}
            </p>
            <p className="mt-1" style={{ fontSize: 'var(--fs-small)' }}>
              {shared.missing ? (
                <span className="text-crimson">
                  Máy khách chưa biết URL: public/config.json đang để apiUrl trống → ai vào bằng máy khác chỉ thấy dữ liệu mẫu.
                  Dán URL /exec vào đó rồi Commit là mọi thiết bị dùng chung.
                </span>
              ) : shared.localOverride ? (
                <span className="text-crimson">
                  Máy này đang dùng URL riêng (ô bên dưới), khác URL dùng chung trong config.json — khách vẫn thấy dữ liệu của config.json.
                </span>
              ) : (
                <span className="text-ink-soft">
                  Đã có URL dùng chung trong config.json — khách vào bằng máy nào cũng thấy đúng dữ liệu này.
                </span>
              )}
            </p>
            <input
              className="input-field mt-2"
              value={apiDraft}
              onChange={(e) => { setApiDraft(e.target.value); setApiNotice(''); }}
              placeholder="https://script.google.com/macros/s/…/exec"
              spellCheck={false}
            />
            <div className="flex gap-2 mt-2">
              <button className="btn-ghost" onClick={saveConn} type="button">
                <Save size={15} /> Lưu kết nối
              </button>
            </div>
            {apiNotice ? (
              <div className="text-ink-soft mt-2" style={{ fontSize: 'var(--fs-small)' }}>{apiNotice}</div>
            ) : null}
            {connected ? (
              <div className="text-ink-soft mt-2" style={{ fontSize: 'var(--fs-small)' }}>
                URL này chỉ lưu trên trình duyệt đang dùng. Để điện thoại và máy khác thấy cùng dữ liệu,
                dán URL vào <b>public/config.json</b> trong repo rồi Commit.
              </div>
            ) : null}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ paddingInline: 'var(--section-px)', background: 'var(--paper)' }} className="min-h-screen">
      <div className="container-fluid py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-title" style={{ fontSize: 'clamp(1.35rem,4vw,1.9rem)' }}>Quản trị shop</h1>
            <p className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>
              {newOrders > 0 ? `${newOrders} đơn mới chưa xử lý` : 'Không có đơn mới'} · Doanh thu hoàn tất: {vnd(revenue)}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost whitespace-nowrap" onClick={loadAll}>
              <RefreshCw size={15} /> Tải lại
            </button>
            <button className="btn-ghost whitespace-nowrap" onClick={onExit}>
              <Store size={15} /> Xem shop
            </button>
            <button
              className="btn-ghost whitespace-nowrap"
              onClick={() => {
                auth.clear();
                setLogged(false);
              }}
            >
              <LogOut size={15} /> Thoát
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          {([
            { id: 'orders', label: 'Đơn hàng', icon: ShoppingCart },
            { id: 'products', label: 'Sản phẩm', icon: Package },
            { id: 'shop', label: 'Thông tin shop', icon: Store },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className="inline-flex items-center gap-2 rounded-full font-semibold"
              style={{
                padding: '0.55rem 1.1rem',
                fontSize: 'var(--fs-small)',
                background: tab === t.id ? 'var(--crimson)' : '#fff',
                color: tab === t.id ? '#fff' : 'var(--ink-soft)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center text-ink-soft"><Loader2 className="animate-spin mx-auto" /></div>
        ) : tab === 'orders' ? (
          <OrdersTab orders={orders} onChange={loadAll} onToast={setToast} />
        ) : tab === 'products' ? (
          <ProductsTab products={products} onChange={loadAll} onToast={setToast} />
        ) : (
          <ShopTab
            settings={settings}
            onSaved={(s) => {
              setSettings(s);
              setToast('Đã lưu thông tin shop');
            }}
          />
        )}
      </div>

      {toast ? (
        <div
          className="fixed left-1/2 -translate-x-1/2 bottom-6 rounded-full bg-crimson text-white font-semibold"
          style={{ padding: '0.7rem 1.3rem', boxShadow: 'var(--shadow-card)', zIndex: 60, fontSize: 'var(--fs-small)' }}
        >
          {toast}
        </div>
      ) : null}
    </main>
  );
}

/* ─────────────── ĐƠN HÀNG ─────────────── */
function OrdersTab({ orders, onChange, onToast }: { orders: Order[]; onChange: () => void; onToast: (s: string) => void }) {
  const [filter, setFilter] = useState('all');

  const list = orders.filter((o) => filter === 'all' || o.status === filter);

  const parseItems = (raw: string): CartLine[] => {
    try {
      const arr: unknown = JSON.parse(raw);
      return Array.isArray(arr) ? (arr as CartLine[]) : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setFilter('all')}
          className="rounded-full font-semibold"
          style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', background: filter === 'all' ? 'var(--ink)' : '#fff', color: filter === 'all' ? '#fff' : 'var(--ink-soft)', border: '1px solid var(--border-soft)' }}
        >
          Tất cả ({orders.length})
        </button>
        {ORDER_STATUS.map((s) => (
          <button
            key={s.id}
            onClick={() => setFilter(s.id)}
            className="rounded-full font-semibold"
            style={{
              padding: '0.4rem 0.9rem',
              fontSize: '0.8rem',
              background: filter === s.id ? s.color : '#fff',
              color: filter === s.id ? '#fff' : 'var(--ink-soft)',
              border: '1px solid var(--border-soft)',
            }}
          >
            {s.label} ({orders.filter((o) => o.status === s.id).length})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="paper-card p-10 text-center text-ink-soft">Chưa có đơn nào ở mục này.</div>
      ) : (
        <div className="grid gap-3">
          {list.map((o) => {
            const items = parseItems(o.items);
            const st = ORDER_STATUS.find((s) => s.id === o.status) || ORDER_STATUS[0];
            return (
              <div key={o.id} className="paper-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-title font-semibold" style={{ fontSize: '1rem' }}>#{o.code}</span>
                      <span className="rounded-full text-white" style={{ background: st.color, fontSize: '0.7rem', padding: '0.15rem 0.6rem' }}>{st.label}</span>
                      <span className="text-ink-faint" style={{ fontSize: '0.72rem' }}>
                        {o.created ? new Date(o.created.replace(' ', 'T')).toLocaleString('vi-VN') : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>
                      <span className="inline-flex items-center gap-1"><Store size={13} /> {o.customerName}</span>
                      <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1 text-crimson"><Phone size={13} /> {o.phone}</a>
                      <span className="inline-flex items-start gap-1"><MapPin size={13} className="mt-1" /> {o.address}</span>
                    </div>
                    {o.note ? <div className="text-ink-faint mt-1" style={{ fontSize: '0.78rem' }}>Ghi chú: {o.note}</div> : null}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-title font-semibold text-crimson" style={{ fontSize: '1.05rem' }}>{vnd(o.total || 0)}</div>
                  </div>
                </div>

                {items.length > 0 && (
                  <ul className="mt-2 rounded-xl p-2" style={{ background: 'var(--paper-2)', fontSize: '0.8rem' }}>
                    {items.map((it, idx) => (
                      <li key={idx} className="flex justify-between gap-2 text-ink-soft py-0.5">
                        <span className="min-w-0">{it.name} <span className="text-ink-faint">×{it.qty}</span></span>
                        <span className="shrink-0">{vnd(it.price * it.qty)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <select
                    value={o.status || 'moi'}
                    onChange={async (e) => {
                      try {
                        await updateOrderStatus(o.id, e.target.value);
                        onToast('Đã cập nhật trạng thái');
                        onChange();
                      } catch {
                        onToast('Không cập nhật được');
                      }
                    }}
                    className="input-field"
                    style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '0.8rem' }}
                  >
                    {ORDER_STATUS.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <a href={`tel:${o.phone}`} className="btn-ghost" style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}>
                    <Phone size={13} /> Gọi khách
                  </a>
                  <button
                    className="text-ink-faint inline-flex items-center gap-1 ml-auto"
                    style={{ fontSize: '0.78rem' }}
                    onClick={async () => {
                      if (!confirm(`Xoá đơn #${o.code}?`)) return;
                      try {
                        await deleteOrder(o.id);
                        onToast('Đã xoá đơn');
                        onChange();
                      } catch {
                        onToast('Không xoá được');
                      }
                    }}
                  >
                    <Trash2 size={13} /> Xoá
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─────────────── SẢN PHẨM ─────────────── */
const EMPTY: Partial<Product> = {
  name: '', price: 0, oldPrice: 0, category: 'gio-qua', description: '', wholesale: '', badge: '', imageUrl: '', gallery: [], sortOrder: 0,
};

function ProductsTab({ products, onChange, onToast }: { products: Product[]; onChange: () => void; onToast: (s: string) => void }) {
  const [editing, setEditing] = useState<(Partial<Product> & { id?: string }) | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyGallery, setBusyGallery] = useState(false);

  const save = async () => {
    if (!editing) return;
    if (!editing.name?.trim()) {
      onToast('Anh nhập tên sản phẩm đã nhé');
      return;
    }
    setBusy(true);
    try {
      await saveProduct(editing, file);
      onToast('Đã lưu sản phẩm');
      setEditing(null);
      setFile(null);
      onChange();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Không lưu được');
    } finally {
      setBusy(false);
    }
  };

  const importSamples = async () => {
    setBusy(true);
    try {
      for (const p of DEFAULT_PRODUCTS) {
        await saveProduct({
          name: p.name,
          price: p.price,
          oldPrice: p.oldPrice,
          category: p.category,
          description: p.description,
          badge: p.badge,
          imageUrl: p.imageUrl,
          sortOrder: p.sortOrder,
        });
      }
      onToast('Đã nhập 10 sản phẩm mẫu');
      onChange();
    } catch {
      onToast('Nhập mẫu thất bại');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>
          {products.length > 0 ? `${products.length} sản phẩm đang bán` : 'Chưa có sản phẩm nào trong shop'}
        </p>
        <div className="flex gap-2">
          {products.length === 0 && (
            <button className="btn-ghost" onClick={importSamples} disabled={busy}>
              Nhập 10 sản phẩm mẫu
            </button>
          )}
          <button className="btn-primary" onClick={() => { setEditing({ ...EMPTY }); setFile(null); }}>
            <Plus size={16} /> Thêm sản phẩm
          </button>
        </div>
      </div>

      {editing && (
        <div className="paper-card p-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-title font-semibold" style={{ fontSize: '1.05rem' }}>
              {editing.id ? 'Sửa sản phẩm' : 'Sản phẩm mới'}
            </h3>
            <button onClick={() => setEditing(null)} className="text-ink-faint" style={{ fontSize: '0.8rem' }}>Đóng</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Tên sản phẩm *</label>
              <input className="input-field mt-1" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div>
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Giá bán (đ)</label>
              <input className="input-field mt-1" inputMode="numeric" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value.replace(/\D/g, '')) || 0 })} />
            </div>
            <div>
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Giá gốc (đ) — để trống nếu không giảm</label>
              <input className="input-field mt-1" inputMode="numeric" value={editing.oldPrice ?? 0} onChange={(e) => setEditing({ ...editing, oldPrice: Number(e.target.value.replace(/\D/g, '')) || 0 })} />
            </div>
            <div>
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Danh mục</label>
              <select className="input-field mt-1" value={editing.category || 'gio-qua'} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Nhãn (VD: Bán chạy)</label>
              <input className="input-field mt-1" value={editing.badge || ''} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>
                Mô tả — hiện khi khách bấm nút “Danh mục món”
              </label>
              <textarea className="input-field mt-1" rows={3} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>
                Bảng giá sỉ — hiện khi khách bấm nút “Bảng giá sỉ”
              </label>
              <textarea
                className="input-field mt-1"
                rows={5}
                value={editing.wholesale || ''}
                onChange={(e) => setEditing({ ...editing, wholesale: e.target.value })}
                placeholder={'Mỗi dòng 1 mức, ví dụ:\n10 – 49 hộp: 850.000đ/hộp\n50 – 99 hộp: 790.000đ/hộp\nTừ 100 hộp: 720.000đ/hộp'}
              />
              <p className="text-ink-faint mt-1" style={{ fontSize: '0.72rem' }}>
                Viết gọn kiểu “10 – 49 hộp: 850.000đ” là bảng sẽ tự chia 2 cột cho dễ đọc. Để trống thì khách chỉ thấy lời mời gọi hotline.
              </p>
            </div>
            <div className="md:col-span-2">
              <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>Link ảnh (dán link https://… nếu có)</label>
              <input className="input-field mt-1" value={editing.imageUrl || ''} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="md:col-span-2">
              <label className="text-ink-soft inline-flex items-center gap-1.5" style={{ fontSize: '0.8rem' }}>
                <Upload size={13} /> Hoặc tải ảnh từ máy
              </label>
              <input className="input-field mt-1" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
            <div className="md:col-span-2">
              <label className="text-ink-soft inline-flex items-center gap-1.5" style={{ fontSize: '0.8rem' }}>
                <Images size={13} /> Ảnh demo thêm — tối đa 4 ảnh (khách bấm vào sản phẩm sẽ thấy)
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {(editing.gallery || []).map((g, i) => (
                  <div key={g + i} className="relative overflow-hidden rounded-xl" style={{ width: 74, height: 74, border: '1px solid var(--border-soft)', background: '#fff' }}>
                    <img src={assetUrl(g)} alt={`demo ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, gallery: (editing.gallery || []).filter((_, k) => k !== i) })}
                      className="absolute top-0 right-0 grid place-items-center rounded-bl-lg text-white"
                      style={{ width: 20, height: 20, background: 'rgba(0,0,0,.55)' }}
                      aria-label="Xoá ảnh"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                {(editing.gallery || []).length < 4 && (
                  <label
                    className="grid place-items-center rounded-xl text-ink-faint"
                    style={{ width: 74, height: 74, border: '1px dashed var(--border-gold)', cursor: busyGallery ? 'wait' : 'pointer', fontSize: '0.7rem' }}
                  >
                    {busyGallery ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={16} /><span>Thêm ảnh</span></>}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      disabled={busyGallery}
                      onChange={async (e) => {
                        const room = 4 - (editing.gallery || []).length;
                        const files = Array.from(e.target.files || []).slice(0, Math.max(0, room));
                        e.target.value = '';
                        if (!files.length) return;
                        setBusyGallery(true);
                        try {
                          const urls: string[] = [];
                          for (const f of files) urls.push(await uploadImage(f, 1400));
                          setEditing((cur) => (cur ? { ...cur, gallery: [...(cur.gallery || []), ...urls].slice(0, 4) } : cur));
                        } catch (err) {
                          onToast(err instanceof Error ? err.message : 'Không tải được ảnh demo');
                        } finally {
                          setBusyGallery(false);
                        }
                      }}
                    />
                  </label>
                )}
              </div>
              <div className="text-ink-faint mt-1" style={{ fontSize: '0.72rem' }}>
                Ảnh thật của giỏ quà: góc cận món bên trong, tay xách, lúc gói xong… tối đa 4 ảnh.
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button className="btn-primary" onClick={save} disabled={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu sản phẩm
            </button>
            <button className="btn-ghost" onClick={() => setEditing(null)}>Huỷ</button>
          </div>
        </div>
      )}

      <div className="grid gap-3">
        {products.map((p) => (
          <div key={p.id} className="paper-card p-3 flex gap-3 items-center">
            <img src={imageOf(p)} alt={p.name} className="rounded-xl object-cover shrink-0" style={{ width: 62, height: 62 }} />
            <div className="min-w-0 grow">
              <div className="font-semibold leading-snug" style={{ fontSize: '0.92rem' }}>{p.name}</div>
              <div className="text-ink-faint" style={{ fontSize: '0.75rem' }}>
                {CATEGORIES.find((c) => c.id === p.category)?.label || p.category} · {vnd(p.price)}
                {p.badge ? ` · ${p.badge}` : ''}
                {(p.gallery || []).length ? ` · ${(p.gallery || []).length} ảnh demo` : ''}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <button
                className="grid place-items-center rounded-full"
                style={{ width: 34, height: 34, border: '1px solid var(--border-soft)' }}
                onClick={() => { setEditing({ ...p }); setFile(null); }}
                aria-label="Sửa"
              >
                <Pencil size={14} />
              </button>
              <button
                className="grid place-items-center rounded-full text-crimson"
                style={{ width: 34, height: 34, border: '1px solid var(--border-soft)' }}
                onClick={async () => {
                  if (!confirm(`Xoá "${p.name}"?`)) return;
                  try {
                    await removeProduct(p.id);
                    onToast('Đã xoá sản phẩm');
                    onChange();
                  } catch {
                    onToast('Không xoá được');
                  }
                }}
                aria-label="Xoá"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── THÔNG TIN SHOP ─────────────── */
function ShopTab({
  settings, onSaved,
}: {
  settings: Settings;
  onSaved: (s: Settings) => void;
}) {
  const [draft, setDraft] = useState<Settings>(settings);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => setDraft(settings), [settings]);

  const fields: { key: keyof Settings; label: string; placeholder?: string; area?: boolean }[] = [
    { key: 'shopName', label: 'Tên shop *', placeholder: 'Nhà Tết' },
    { key: 'tagline', label: 'Câu mô tả ngắn', placeholder: 'Quà Tết hiện đại cho người thương' },
    { key: 'hotline', label: 'Hotline *', placeholder: '0909 123 456' },
    { key: 'zalo', label: 'Số Zalo', placeholder: '0909 123 456' },
    { key: 'email', label: 'Email', placeholder: 'hello@shop.vn' },
    { key: 'facebook', label: 'Link Facebook', placeholder: 'https://facebook.com/...' },
    { key: 'address', label: 'Địa chỉ', placeholder: 'Số nhà, đường, quận, thành phố', area: true },
    { key: 'shippingNote', label: 'Ghi chú giao hàng', area: true },
    { key: 'announcement', label: 'Dòng thông báo cuối trang', area: true },
    { key: 'bankInfo', label: 'Thông tin chuyển khoản', area: true },
  ];

  const submit = async () => {
    setErr('');
    if (!draft.shopName.trim() || !draft.hotline.trim()) {
      setErr('Tên shop và hotline không được để trống.');
      return;
    }
    setBusy(true);
    try {
      await saveSettings(draft);
      onSaved({ ...draft });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không lưu được');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 paper-card p-4 md:p-6">
      <h2 className="font-title font-semibold" style={{ fontSize: '1.15rem' }}>Thông tin hiển thị trên website</h2>
      <p className="text-ink-soft mt-1" style={{ fontSize: 'var(--fs-small)' }}>
        Sửa ở đây là toàn bộ website (header, footer, trang liên hệ) đổi theo.
      </p>

      <div className="mt-5 pt-4" style={{ borderTop: '1px solid var(--border-soft)' }}>
        <div className="eyebrow inline-flex items-center gap-1.5"><Images size={13} /> Ảnh banner &amp; ảnh trang chủ</div>
        <p className="text-ink-soft mt-1" style={{ fontSize: 'var(--fs-small)' }}>
          Bấm “Đổi ảnh” để chọn ảnh từ máy — ảnh tự lưu lên Drive và hiện ngay trên web sau khi bấm Lưu thay đổi.
        </p>
        <div className="grid gap-3 md:grid-cols-2 mt-3">
          <ImagePicker
            label="① Ảnh banner lớn đầu trang chủ"
            value={draft.heroImage}
            hint="Nên dùng ảnh ngang 4:3 hoặc 16:9, rộng 1200px trở lên."
            onChange={(v) => setDraft({ ...draft, heroImage: v })}
          />
          <ImagePicker
            label="② Ảnh khối “Về Nhà Tết”"
            value={draft.aboutImage}
            hint="Ảnh xưởng gói quà / cảnh xếp giỏ — ảnh ngang."
            onChange={(v) => setDraft({ ...draft, aboutImage: v })}
          />
          <ImagePicker
            label="③ Ảnh ô danh mục “Giỏ quà Tết”"
            value={draft.catGioQua}
            onChange={(v) => setDraft({ ...draft, catGioQua: v })}
          />
          <ImagePicker
            label="④ Ảnh ô danh mục “Trang trí Tết”"
            value={draft.catTrangTri}
            onChange={(v) => setDraft({ ...draft, catTrangTri: v })}
          />
          <ImagePicker
            label="⑤ Ảnh ô danh mục “Quà tặng nhỏ”"
            value={draft.catQuaTang}
            onChange={(v) => setDraft({ ...draft, catQuaTang: v })}
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 mt-4">
        {fields.map((f) => (
          <div key={f.key as string} className={f.area ? 'md:col-span-2' : ''}>
            <label className="text-ink-soft" style={{ fontSize: '0.8rem' }}>{f.label}</label>
            {f.area ? (
              <textarea
                className="input-field mt-1"
                rows={2}
                placeholder={f.placeholder}
                value={(draft[f.key] as string) || ''}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              />
            ) : (
              <input
                className="input-field mt-1"
                placeholder={f.placeholder}
                value={(draft[f.key] as string) || ''}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      {err ? <div className="text-crimson mt-3" style={{ fontSize: 'var(--fs-small)' }}>{err}</div> : null}
      <button className="btn-primary mt-4" onClick={submit} disabled={busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi
      </button>
    </div>
  );
}

/* ─────────────── CHỌN ẢNH (banner / trang chủ) ─────────────── */
function ImagePicker({
  label, value, hint, onChange,
}: {
  label: string;
  value: string;
  hint?: string;
  onChange: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  return (
    <div className="rounded-2xl p-3" style={{ border: '1px solid var(--border-soft)', background: '#fff' }}>
      <div className="text-ink-soft" style={{ fontSize: '0.8rem' }}>{label}</div>
      <div className="flex gap-3 mt-2 items-center">
        <img
          src={assetUrl(value, 'generated/hero.jpg')}
          alt={label}
          className="rounded-xl object-cover shrink-0"
          style={{ width: 96, height: 72, background: 'var(--paper-2)', border: '1px solid var(--border-soft)' }}
        />
        <div className="flex flex-col gap-1.5">
          <label className="btn-ghost" style={{ cursor: busy ? 'wait' : 'pointer', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {busy ? 'Đang tải…' : 'Đổi ảnh'}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={busy}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                setBusy(true);
                setErr('');
                try {
                  onChange(await uploadImage(f, 1600));
                } catch (ex) {
                  setErr(ex instanceof Error ? ex.message : 'Không tải được ảnh');
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {value ? (
            <button type="button" className="text-ink-faint text-left" style={{ fontSize: '0.75rem' }} onClick={() => onChange('')}>
              Dùng lại ảnh mặc định
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <div className="text-ink-faint mt-1" style={{ fontSize: '0.7rem' }}>{hint}</div> : null}
      {err ? <div className="text-crimson mt-1" style={{ fontSize: '0.72rem' }}>{err}</div> : null}
    </div>
  );
}
