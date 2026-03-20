// src/components/product/ProductCard.jsx
// Card sản phẩm dùng trong grid danh sách và slider nổi bật

import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { formatVnd } from '../../utils/format';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const FALLBACK_IMG = 'https://placehold.co/800x800/d4a574/fff?text=No+Image';

export default function ProductCard({ product }) {
  const {
    slug, name, mainImageUrl,
    price, salePrice, isOnSale,
    averageRating, reviewCount, soldCount,
  } = product;

  const addItem = useCartStore(s => s.addItem);
  const wishlistIds = useWishlistStore(s => s.ids);
  const toggleWishlist = useWishlistStore(s => s.toggle);
  const { user } = useAuthStore();
  const isWishlisted = wishlistIds.includes(product.id);

  const discountPct = isOnSale && salePrice
    ? Math.round((1 - salePrice / price) * 100) : 0;

  // Ảnh đã được resolve bởi caller (resolveImage), nhưng vẫn fallback an toàn
  const imgSrc = mainImageUrl || FALLBACK_IMG;

  function handleAddCart(e) {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    toast.success(`Đã thêm vào giỏ!`);
  }

  async function handleToggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Vui lòng đăng nhập để sử dụng yêu thích!');
      return;
    }
    try {
      const result = await toggleWishlist(product.id);
      toast.success(result.message);
    } catch {
      toast.error('Có lỗi xảy ra.');
    }
  }

  return (
    <Link to={`/san-pham/${slug}`} className="product-card group block">
      {/* Ảnh */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '1/1', backgroundColor: 'var(--craft-beige)' }}>
        <img
          src={imgSrc}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
          onError={e => { e.currentTarget.src = FALLBACK_IMG; }}
        />

        {/* Badge */}
        {isOnSale && discountPct > 0 && (
          <span className="badge-sale">-{discountPct}%</span>
        )}

        {/* Wishlist heart */}
        <button onClick={handleToggleWishlist}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 z-10
            ${isWishlisted ? 'bg-red-50 shadow-sm' : 'bg-white/80 hover:bg-red-50 opacity-0 group-hover:opacity-100'}`}
          title={isWishlisted ? 'Bỏ yêu thích' : 'Thêm yêu thích'}>
          <Heart size={15} className={`transition-colors ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-500 hover:text-red-500'}`} />
        </button>

        {/* Quick add button */}
        <button onClick={handleAddCart}
          className="absolute bottom-0 left-0 right-0 py-2.5 text-xs font-semibold text-white
       opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0
            transition-all duration-300 flex items-center justify-center gap-1.5"
          style={{ backgroundColor: 'var(--craft-amber)' }}>
          <ShoppingCart size={13} /> Thêm vào giỏ
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium leading-snug line-clamp-2 mb-1.5"
          style={{ color: 'var(--craft-brown)' }}>{name}</h3>

        {/* Stars */}
        {(reviewCount > 0) && (
          <div className="flex items-center gap-1 mb-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={10}
                className={i < Math.round(averageRating ?? 0) ? 'fill-amber-400 text-amber-400' : 'fill-stone-200 text-stone-200'} />
            ))}
            <span className="text-[10px] text-stone-400 ml-0.5">({reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 flex-wrap">
          {isOnSale && salePrice != null ? (
            <>
              <span className="font-bold text-sm" style={{ color: '#d4460c' }}>
                {formatVnd(salePrice)}
              </span>
              <span className="text-xs line-through" style={{ color: 'var(--craft-muted)' }}>
                {formatVnd(price)}
              </span>
            </>
          ) : (
            <span className="font-bold text-sm" style={{ color: 'var(--craft-brown)' }}>
              {formatVnd(price)}
            </span>
          )}
        </div>

        {soldCount > 0 && (
          <p className="text-[10px] mt-1" style={{ color: 'var(--craft-muted)' }}>
            Đã bán {soldCount}
          </p>
        )}
      </div>
    </Link>
  );
}
