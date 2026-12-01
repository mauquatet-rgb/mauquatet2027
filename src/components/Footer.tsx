import { Phone, MapPin, Globe, MessageCircle, Lock } from 'lucide-react';
import type { Settings } from '../lib/api';

export function Footer({ settings, onAdmin }: { settings: Settings; onAdmin: () => void }) {
  return (
    <footer style={{ background: 'var(--paper-2)', paddingInline: 'var(--section-px)', borderTop: '1px solid var(--border-soft)' }}>
      <div className="container-fluid py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="grid place-items-center rounded-full text-white font-title"
              style={{ width: 38, height: 38, background: 'var(--gradient-crimson)' }}
            >
              T
            </span>
            <span className="font-title font-semibold" style={{ fontSize: '1.15rem' }}>{settings.shopName}</span>
          </div>
          <p className="text-ink-soft mt-3" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.7 }}>
            {settings.tagline}. Giỏ quà Tết, hộp quà và phụ kiện trang trí Tết phong cách hiện đại.
          </p>
        </div>

        <div>
          <div className="font-title font-semibold mb-3" style={{ fontSize: '1rem' }}>Liên hệ</div>
          <ul className="space-y-2 text-ink-soft" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.6 }}>
            <li className="flex gap-2"><Phone size={14} className="mt-1 shrink-0 text-crimson" /> {settings.hotline}</li>
            {settings.address ? <li className="flex gap-2"><MapPin size={14} className="mt-1 shrink-0 text-crimson" /> {settings.address}</li> : null}
            {settings.zalo ? (
              <li className="flex gap-2">
                <MessageCircle size={14} className="mt-1 shrink-0 text-crimson" />
                <a href={`https://zalo.me/${settings.zalo.replace(/\s/g, '')}`} target="_blank" rel="noreferrer" className="underline">
                  Zalo: {settings.zalo}
                </a>
              </li>
            ) : null}
            {settings.facebook ? (
              <li className="flex gap-2">
                <Globe size={14} className="mt-1 shrink-0 text-crimson" />
                <a href={settings.facebook} target="_blank" rel="noreferrer" className="underline break-all">{settings.facebook}</a>
              </li>
            ) : null}
          </ul>
        </div>

        <div>
          <div className="font-title font-semibold mb-3" style={{ fontSize: '1rem' }}>Mua sắm</div>
          <p className="text-ink-soft" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.7 }}>
            {settings.shippingNote}
          </p>
          {settings.bankInfo ? (
            <p className="text-ink-faint mt-2" style={{ fontSize: '0.78rem', lineHeight: 1.6 }}>{settings.bankInfo}</p>
          ) : null}
          <button
            onClick={onAdmin}
            className="inline-flex items-center gap-1.5 mt-4 text-ink-faint underline"
            style={{ fontSize: '0.78rem' }}
          >
            <Lock size={12} /> Trang quản trị
          </button>
        </div>
      </div>

      <div
        className="container-fluid py-4 border-t text-center text-ink-faint"
        style={{ borderColor: 'var(--border-soft)', fontSize: '0.75rem' }}
      >
        © {new Date().getFullYear()} {settings.shopName}. Bảo lưu mọi quyền.
      </div>
    </footer>
  );
}
