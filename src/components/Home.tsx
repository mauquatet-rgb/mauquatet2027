import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, Sparkles, Truck, ShieldCheck, Gift, Phone, MapPin,
  MessageCircle, Globe, Clock, Search, Star, Package,
} from 'lucide-react';
import { Section, Grid } from './layout/Section';
import { ProductCard } from './ProductCard';
import { assetUrl, CATEGORIES, vnd, type Product, type Settings } from '../lib/api';

type Props = {
  settings: Settings;
  products: Product[];
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
  onNav: (t: string) => void;
  onOpenCart: () => void;
  filter: string;
  setFilter: (v: string) => void;
};

export function Home({ settings, products, onAdd, onOpen, onNav, onOpenCart, filter, setFilter }: Props) {
  const [q, setQ] = useState('');

  const list = products.filter(
    (p) =>
      (filter === 'all' || p.category === filter) &&
      (!q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase()))
  );

  return (
    <main>
      {/* ───────── HERO ───────── */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'var(--gradient-hero)', paddingInline: 'clamp(1rem, 4vw, 2.5rem)' }}
      >
        <div className="absolute inset-0 grain-bg opacity-70 pointer-events-none" />
        <div className="container-fluid relative py-10 md:py-16 grid md:grid-cols-2 gap-8 md:gap-10 items-center">
          <div className="order-2 md:order-1">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="eyebrow"
            >
              <Sparkles size={14} /> Mùa Tết 2026
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="fs-hero font-title mt-3"
              style={{ color: 'var(--ink)' }}
            >
              Tết này,<br />
              gói <span className="gold-text">yêu thương</span><br />
              thật vừa vặn.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="fs-body mt-4 text-ink-soft"
              style={{ maxWidth: '34rem', lineHeight: 1.7 }}
            >
              {settings.tagline} — giỏ quà Tết, hộp quà và phụ kiện trang trí được phối theo phong cách
              hiện đại, gọn xinh, ai nhận cũng thích.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="flex flex-wrap gap-3 mt-6"
            >
              <button className="btn-primary" onClick={() => onNav('gio-qua')}>
                Xem giỏ quà <ArrowRight size={16} />
              </button>
              <button className="btn-ghost" onClick={onOpenCart}>
                Giỏ hàng của bạn
              </button>
            </motion.div>

            <div className="flex flex-wrap gap-x-6 gap-y-3 mt-7">
              {[
                { k: '500+', v: 'giỏ quà đã giao' },
                { k: '4.9★', v: 'khách đánh giá' },
                { k: '2–4h', v: 'giao nội thành' },
              ].map((s) => (
                <div key={s.k} className="min-w-0">
                  <div className="fs-stat font-title font-semibold text-crimson">{s.k}</div>
                  <div className="text-ink-faint" style={{ fontSize: '0.78rem' }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-1 md:order-2 relative">
            <div
              className="relative overflow-hidden"
              style={{
                borderRadius: '28px',
                border: '1px solid var(--border-gold)',
                boxShadow: 'var(--shadow-lift)',
                background: '#fff',
              }}
            >
              <img
                src={assetUrl(settings.heroImage, 'generated/hero.jpg')}
                alt="Giỏ quà Tết hiện đại"
                className="w-full h-full object-cover"
                style={{ aspectRatio: '4 / 3', maxWidth: '100%' }}
              />
            </div>

            <div
              className="animate-floaty absolute -bottom-4 left-2 md:left-6 flex items-center gap-2 rounded-2xl bg-white px-3 py-2"
              style={{ boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-soft)' }}
            >
              <span className="grid place-items-center rounded-full" style={{ width: 32, height: 32, background: 'var(--gold-mist)' }}>
                <Gift size={16} className="text-gold-deep" />
              </span>
              <div className="leading-tight">
                <div className="font-semibold" style={{ fontSize: '0.8rem' }}>Gói quà miễn phí</div>
                <div className="text-ink-faint" style={{ fontSize: '0.7rem' }}>Thiệp chúc Tết viết tay</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── MARQUEE ───────── */}
      <div className="overflow-hidden" style={{ background: 'var(--crimson-deep)', paddingBlock: '0.7rem' }}>
        <div className="flex whitespace-nowrap animate-marquee" style={{ width: 'max-content' }}>
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center">
              {['Giỏ quà cao cấp', 'Bao lì xì thiết kế', 'Cành mai – đèn lồng', 'Set quà doanh nghiệp', 'Giao toàn quốc', 'Đặt theo yêu cầu'].map((t) => (
                <span key={t + k} className="flex items-center text-white/90" style={{ fontSize: '0.82rem', letterSpacing: '0.1em' }}>
                  <Sparkles size={12} className="mx-3 text-gold-light" /> {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────── CATEGORY ───────── */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <span className="eyebrow"><Package size={14} /> Danh mục</span>
            <h2 className="fs-display font-title mt-2">Chọn theo cách anh cần</h2>
          </div>
          <button className="btn-ghost" onClick={() => onNav('gio-qua')}>
            Tất cả sản phẩm <ArrowRight size={15} />
          </button>
        </div>

        <Grid minItemWidth={260}>
          {[
            { id: 'gio-qua', img: assetUrl(settings.catGioQua, 'generated/p2.jpg'), title: 'Giỏ quà Tết', desc: 'Biếu gia đình, sếp, đối tác' },
            { id: 'trang-tri', img: assetUrl(settings.catTrangTri, 'generated/p7.jpg'), title: 'Trang trí Tết', desc: 'Mai, đèn lồng, câu đối, lì xì' },
            { id: 'qua-tang', img: assetUrl(settings.catQuaTang, 'generated/p4.jpg'), title: 'Quà tặng nhỏ', desc: 'Đồng nghiệp, khách quen, số lượng lớn' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => onNav(c.id)}
              className="paper-card overflow-hidden text-left group"
            >
              <div className="overflow-hidden" style={{ aspectRatio: '16 / 10', background: 'var(--paper-2)' }}>
                <img
                  src={c.img}
                  alt={c.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-title font-semibold" style={{ fontSize: 'clamp(1rem,2.6vw,1.15rem)' }}>{c.title}</div>
                  <div className="text-ink-faint" style={{ fontSize: '0.8rem' }}>{c.desc}</div>
                </div>
                <ArrowRight size={18} className="text-crimson shrink-0" />
              </div>
            </button>
          ))}
        </Grid>
      </Section>

      {/* ───────── PRODUCTS ───────── */}
      <Section className="pt-0" id="san-pham">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <span className="eyebrow"><Star size={14} /> Sản phẩm</span>
            <h2 className="fs-display font-title mt-2">Đang được chọn nhiều</h2>
          </div>
          <div className="relative w-full sm:w-auto">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm giỏ quà, bao lì xì…"
              className="input-field pl-9"
              style={{ width: 'min(100%, 300px)' }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className="rounded-full font-semibold transition-colors"
            style={{
              padding: '0.5rem 1rem',
              fontSize: 'var(--fs-small)',
              background: filter === 'all' ? 'var(--crimson)' : '#fff',
              color: filter === 'all' ? '#fff' : 'var(--ink-soft)',
              border: '1px solid var(--border-soft)',
            }}
          >
            Tất cả
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className="rounded-full font-semibold transition-colors"
              style={{
                padding: '0.5rem 1rem',
                fontSize: 'var(--fs-small)',
                background: filter === c.id ? 'var(--crimson)' : '#fff',
                color: filter === c.id ? '#fff' : 'var(--ink-soft)',
                border: '1px solid var(--border-soft)',
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="paper-card p-8 text-center text-ink-soft">
            Không tìm thấy sản phẩm phù hợp. Anh thử từ khoá khác nhé.
          </div>
        ) : (
          <div className="grid-products">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={onAdd} onOpen={onOpen} />
            ))}
          </div>
        )}
      </Section>

      {/* ───────── CAM KẾT ───────── */}
      <Section className="pt-0">
        <div
          className="rounded-4xl"
          style={{ background: 'var(--paper-2)', border: '1px solid var(--border-soft)', padding: 'clamp(1.2rem, 4vw, 2.5rem)' }}
        >
          <Grid minItemWidth={210}>
            {[
              { icon: Truck, t: 'Giao nhanh nội thành', d: 'Đặt trước 15h, giao trong 2–4 giờ tại TP.HCM.' },
              { icon: ShieldCheck, t: 'Hàng chuẩn như ảnh', d: 'Giỏ quà phối đúng mẫu, đổi mới nếu hư hỏng.' },
              { icon: Gift, t: 'Gói quà + thiệp tay', d: 'Miễn phí gói quà và thiệp chúc Tết viết tay.' },
              { icon: Clock, t: 'Đặt theo yêu cầu', d: 'Ngân sách bao nhiêu cũng phối được, báo giá trong 30 phút.' },
            ].map((f) => (
              <div key={f.t} className="flex gap-3">
                <span
                  className="grid place-items-center rounded-full shrink-0"
                  style={{ width: 42, height: 42, background: '#fff', border: '1px solid var(--border-gold)' }}
                >
                  <f.icon size={19} className="text-crimson" />
                </span>
                <div className="min-w-0">
                  <div className="font-semibold" style={{ fontSize: 'var(--fs-body)' }}>{f.t}</div>
                  <div className="text-ink-soft mt-1" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.55 }}>{f.d}</div>
                </div>
              </div>
            ))}
          </Grid>
        </div>
      </Section>

      {/* ───────── CÂU CHUYỆN ───────── */}
      <Section className="pt-0">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div
            className="overflow-hidden"
            style={{ borderRadius: 26, border: '1px solid var(--border-gold)', boxShadow: 'var(--shadow-card)' }}
          >
            <img src={assetUrl(settings.aboutImage, 'generated/about.jpg')} alt="Gói quà Tết tại xưởng" loading="lazy" className="w-full object-cover" style={{ aspectRatio: '4/3' }} />
          </div>
          <div>
            <span className="eyebrow"><Sparkles size={14} /> Về Nhà Tết</span>
            <h2 className="fs-display font-title mt-2">Mỗi giỏ quà là một câu chuyện</h2>
            <p className="fs-body text-ink-soft mt-3" style={{ lineHeight: 1.75 }}>
              Nhà Tết bắt đầu từ một xưởng nhỏ ở Sài Gòn, nơi ba người bạn trẻ ngồi thắt từng chiếc nơ
              cho mùa Tết đầu tiên. Chúng tôi giữ một nguyên tắc đến giờ: quà Tết phải xinh, phải thật,
              và phải nói được lời mình muốn gửi.
            </p>
            <ul className="mt-4 space-y-2 text-ink-soft" style={{ fontSize: 'var(--fs-body)' }}>
              {['Không hàng nhập sẵn đóng hộp công nghiệp', 'Chọn nguyên liệu theo mùa, nói không với mứt hoá học', 'Ảnh chụp thật từng mẫu trước khi giao'].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="text-jade mt-1">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href={`tel:${settings.hotline.replace(/\s/g, '')}`} className="btn-primary">
                <Phone size={16} /> Gọi tư vấn
              </a>
              {settings.zalo ? (
                <a href={`https://zalo.me/${settings.zalo.replace(/\s/g, '')}`} target="_blank" rel="noreferrer" className="btn-ghost">
                  <MessageCircle size={16} /> Nhắn Zalo
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </Section>

      {/* ───────── LIÊN HỆ ───────── */}
      <Section id="lien-he" className="pt-0">
        <div
          className="rounded-4xl relative overflow-hidden"
          style={{ background: 'var(--gradient-crimson)', padding: 'clamp(1.5rem, 5vw, 3rem)' }}
        >
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h2 className="fs-display font-title text-white">Cần giỏ quà riêng?</h2>
              <p className="mt-3 text-white/85 fs-body" style={{ lineHeight: 1.7 }}>
                Anh cho em biết ngân sách và người nhận, em phối mẫu và gửi ảnh trước khi gói.
                Đặt số lượng lớn cho công ty cũng nhận.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <a
                  href={`tel:${settings.hotline.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white font-semibold text-crimson"
                  style={{ padding: '0.8rem 1.4rem' }}
                >
                  <Phone size={16} /> {settings.hotline}
                </a>
                {settings.zalo ? (
                  <a
                    href={`https://zalo.me/${settings.zalo.replace(/\s/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full font-semibold text-white"
                    style={{ padding: '0.8rem 1.4rem', border: '1px solid rgba(255,255,255,.5)' }}
                  >
                    <MessageCircle size={16} /> Zalo
                  </a>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4" style={{ border: '1px solid rgba(255,255,255,.3)' }}>
              {[
                { icon: MapPin, label: 'Địa chỉ', value: settings.address },
                { icon: Truck, label: 'Giao hàng', value: settings.shippingNote },
                { icon: Globe, label: 'Facebook', value: settings.facebook },
              ]
                .filter((r) => r.value)
                .map((r) => (
                  <div key={r.label} className="flex gap-3 py-2 border-b border-white/15 last:border-0">
                    <r.icon size={16} className="text-white/80 mt-1 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-white/60" style={{ fontSize: '0.72rem', letterSpacing: '.08em' }}>{r.label.toUpperCase()}</div>
                      <div className="text-white" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.55 }}>{r.value}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </Section>

      <div className="pb-10 text-center" style={{ paddingInline: 'var(--section-px)' }}>
        <p className="text-ink-faint" style={{ fontSize: 'var(--fs-small)' }}>{settings.announcement}</p>
        <p className="text-ink-faint mt-2" style={{ fontSize: '0.75rem' }}>
          Giá thấp nhất: {vnd(Math.min(...products.map((p) => p.price)))}
        </p>
      </div>
    </main>
  );
}
