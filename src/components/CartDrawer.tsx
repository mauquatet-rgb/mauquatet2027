import { useState } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createOrder, vnd, type CartLine } from '../lib/api';

type Props = {
  open: boolean;
  onClose: () => void;
  items: CartLine[];
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export function CartDrawer({ open, onClose, items, setQty, remove, clear }: Props) {
  const [step, setStep] = useState<'cart' | 'form' | 'done'>('cart');
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', note: '' });
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [code, setCode] = useState('');

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const submit = async () => {
    setErr('');
    if (!form.customerName.trim() || !form.phone.trim() || !form.address.trim()) {
      setErr('Anh điền giúp em tên, số điện thoại và địa chỉ nhé.');
      return;
    }
    if (form.phone.replace(/\D/g, '').length < 8) {
      setErr('Số điện thoại chưa đúng, anh kiểm tra lại giúp em.');
      return;
    }
    setSending(true);
    const res = await createOrder({ ...form, items, total });
    setSending(false);
    if (res.ok) {
      setCode(res.code || '');
      setStep('done');
      clear();
    } else {
      setErr('Chưa gửi được đơn. Anh thử lại, hoặc gọi hotline để đặt nhanh.');
    }
  };

  const close = () => {
    onClose();
    setTimeout(() => {
      if (step === 'done') {
        setStep('cart');
        setForm({ customerName: '', phone: '', address: '', note: '' });
      }
    }, 320);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={close} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 240 }}
            className="absolute right-0 top-0 h-full bg-paper flex flex-col"
            style={{ width: 'min(100%, 420px)', boxShadow: '-20px 0 60px rgba(0,0,0,.18)' }}
          >
            <div
              className="flex items-center justify-between gap-2 px-4 py-3 border-b"
              style={{ borderColor: 'var(--border-soft)' }}
            >
              <div className="flex items-center gap-2 font-title font-semibold" style={{ fontSize: '1.05rem' }}>
                <ShoppingBag size={18} className="text-crimson" />
                {step === 'done' ? 'Đặt hàng thành công' : step === 'form' ? 'Thông tin giao hàng' : 'Giỏ hàng của bạn'}
              </div>
              <button onClick={close} aria-label="Đóng" className="grid place-items-center rounded-full" style={{ width: 34, height: 34, border: '1px solid var(--border-soft)' }}>
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {step === 'cart' && (
                <>
                  {items.length === 0 ? (
                    <div className="text-center py-16 text-ink-soft">
                      <div className="text-4xl mb-3">🧺</div>
                      Giỏ hàng đang trống. Anh chọn một giỏ quà xinh nhé!
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {items.map((i) => (
                        <li key={i.id} className="flex gap-3 rounded-2xl bg-white p-2.5" style={{ border: '1px solid var(--border-soft)' }}>
                          <img src={i.image} alt={i.name} className="rounded-xl object-cover shrink-0" style={{ width: 68, height: 68 }} />
                          <div className="grow min-w-0">
                            <div className="font-semibold leading-snug" style={{ fontSize: '0.9rem' }}>{i.name}</div>
                            <div className="text-crimson font-semibold mt-0.5" style={{ fontSize: '0.88rem' }}>{vnd(i.price)}</div>
                            <div className="flex items-center gap-2 mt-1.5">
                              <button onClick={() => setQty(i.id, i.qty - 1)} className="grid place-items-center rounded-full" style={{ width: 26, height: 26, border: '1px solid var(--border-soft)' }}>
                                <Minus size={13} />
                              </button>
                              <span style={{ fontSize: '0.85rem', minWidth: 18, textAlign: 'center' }}>{i.qty}</span>
                              <button onClick={() => setQty(i.id, i.qty + 1)} className="grid place-items-center rounded-full" style={{ width: 26, height: 26, border: '1px solid var(--border-soft)' }}>
                                <Plus size={13} />
                              </button>
                              <button onClick={() => remove(i.id)} className="ml-auto text-ink-faint" aria-label="Xoá">
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {step === 'form' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Tên người nhận *</label>
                    <input
                      className="input-field mt-1"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="VD: Nguyễn Minh Anh"
                    />
                  </div>
                  <div>
                    <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Số điện thoại *</label>
                    <input
                      className="input-field mt-1"
                      value={form.phone}
                      inputMode="tel"
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="09xx xxx xxx"
                    />
                  </div>
                  <div>
                    <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Địa chỉ giao *</label>
                    <textarea
                      className="input-field mt-1"
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Số nhà, đường, phường/quận, tỉnh/thành"
                    />
                  </div>
                  <div>
                    <label className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Ghi chú</label>
                    <textarea
                      className="input-field mt-1"
                      rows={2}
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      placeholder="Thời gian giao, lời chúc trên thiệp…"
                    />
                  </div>
                  {err ? <div className="text-crimson" style={{ fontSize: 'var(--fs-small)' }}>{err}</div> : null}
                </div>
              )}

              {step === 'done' && (
                <div className="text-center py-10">
                  <CheckCircle2 size={54} className="mx-auto text-jade" />
                  <h3 className="font-title mt-4" style={{ fontSize: '1.3rem' }}>Đã nhận đơn của anh!</h3>
                  <p className="text-ink-soft mt-2" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.7 }}>
                    Mã đơn: <b className="text-crimson">{code}</b><br />
                    Shop sẽ gọi xác nhận trong 15 phút (giờ làm việc).
                  </p>
                </div>
              )}
            </div>

            {step !== 'done' && items.length > 0 && (
              <div className="border-t p-4" style={{ borderColor: 'var(--border-soft)', background: '#fff' }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-ink-soft" style={{ fontSize: 'var(--fs-small)' }}>Tạm tính</span>
                  <span className="font-title font-semibold text-crimson" style={{ fontSize: '1.25rem' }}>{vnd(total)}</span>
                </div>
                {step === 'cart' ? (
                  <button className="btn-primary w-full" onClick={() => setStep('form')}>
                    Đặt hàng
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button className="btn-ghost" onClick={() => setStep('cart')} style={{ flex: '0 0 auto' }}>
                      Quay lại
                    </button>
                    <button className="btn-primary grow" onClick={submit} disabled={sending}>
                      {sending ? <Loader2 size={16} className="animate-spin" /> : null}
                      {sending ? 'Đang gửi…' : 'Xác nhận đặt hàng'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
