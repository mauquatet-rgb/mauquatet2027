import { Plus } from 'lucide-react';
import { imageOf, vnd, type Product } from '../lib/api';

type Props = {
  product: Product;
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
};

/**
 * Thẻ sản phẩm gọn — hiển thị 2 cột trên mobile.
 * - Ảnh vuông 1:1, nút "+" tròn nằm góc ảnh (không chiếm thêm 1 dòng)
 * - Tên tối đa 2 dòng, mô tả ẩn trên mobile
 * - content-visibility để trình duyệt bỏ qua thẻ ngoài màn hình
 */
export function ProductCard({ product, onAdd, onOpen }: Props) {
  return (
    <article className="paper-card product-card overflow-hidden flex flex-col">
      <div className="relative">
        <button onClick={() => onOpen(product)} className="block w-full text-left" aria-label={product.name}>
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: '1 / 1', background: 'var(--paper-2)' }}>
            <img
              src={imageOf(product)}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              style={{ maxWidth: '100%' }}
            />
          </div>
        </button>

        {product.badge ? (
          <span
            className="absolute top-2 left-2 rounded-full text-white font-semibold pointer-events-none"
            style={{
              background: 'var(--gradient-crimson)',
              fontSize: '0.62rem',
              padding: '0.18rem 0.5rem',
              letterSpacing: '0.03em',
              boxShadow: '0 4px 10px rgba(140,20,20,.25)',
            }}
          >
            {product.badge}
          </span>
        ) : null}

        <button
          onClick={() => onAdd(product)}
          aria-label={`Thêm ${product.name} vào giỏ`}
          title="Thêm vào giỏ"
          className="product-add absolute rounded-full grid place-items-center text-white transition-transform active:scale-90"
          style={{
            right: 8,
            bottom: 8,
            width: 32,
            height: 32,
            background: 'var(--gradient-crimson)',
            boxShadow: '0 6px 16px rgba(198,40,40,.32)',
          }}
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="product-body grow flex flex-col gap-1">
        <h3 className="product-name font-title font-semibold line-clamp-2" style={{ lineHeight: 1.35 }}>
          {product.name}
        </h3>
        <p className="product-desc text-ink-soft line-clamp-2 hidden sm:block" style={{ fontSize: 'var(--fs-small)', lineHeight: 1.5 }}>
          {product.description}
        </p>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-1">
          <span className="font-semibold text-crimson product-price">{vnd(product.price)}</span>
          {product.oldPrice ? (
            <span className="text-ink-faint line-through" style={{ fontSize: '0.72rem' }}>
              {vnd(product.oldPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
