// src/pages/HomePage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import AIRecommendations from '../components/product/AIRecommendations';
import FlashSaleCountdown from '../components/common/FlashSaleCountdown';
import { productApi } from '../api/products';
import { blogApi } from '../api/blogs';
import { voucherApi } from '../api/vouchers';
import { flashSaleApi } from '../api/flashsale';
import { useCategoriesStore } from '../store/categoriesStore';
import { resolveImage } from '../utils/imageResolver';
import ScrollReveal from '../components/ui/ScrollReveal';

// Images từ imageMap
import { gio1, gio2, gio3, story1, story2, story3, story4 } from '../assets/imageMap';
import slider1 from '../assets/slider_1.webp';
import slider2 from '../assets/slider_2.webp';

// Màu sắc voucher theo thứ tự
const VOUCHER_COLORS = ['#d4460c', '#c8872a', '#2d8a4e', '#1e6ea8'];

const TRUSTED_BRANDS = [
  { name: 'VinHoms', img: 'https://placehold.co/100x36/fff/999?text=VinHoms' },
  { name: 'Phu Dong', img: 'https://placehold.co/100x36/fff/999?text=Phu+Dong' },
  { name: 'EcoPark', img: 'https://placehold.co/100x36/fff/999?text=EcoPark' },
  { name: 'Nguyen', img: 'https://placehold.co/100x36/fff/999?text=Nguyen' },
  { name: 'Celadon', img: 'https://placehold.co/100x36/fff/999?text=Celadon' },
  { name: 'Cantavil', img: 'https://placehold.co/100x36/fff/999?text=Cantavil' },
  { name: 'Masterise', img: 'https://placehold.co/100x36/fff/999?text=Masterise' },
];
const SERVICES = [
  { icon: '🚚', title: 'Giao hàng tận nơi', sub: 'Miễn phí, nhanh chóng, an toàn, trên toàn quốc' },
  { icon: '🔄', title: 'Đổi 1 – 1', sub: 'Miễn phí đổi trả trong 30 ngày kể từ khi nhận hàng' },
  { icon: '🛡️', title: 'Bảo hành chu đáo', sub: 'Bảo hành, chăm chút, dịch vụ sau bán hàng tận tâm' },
  { icon: '💬', title: 'Tư vấn decor', sub: 'Tư vấn phong thủy thiết kế theo phong cách của bạn' },
];
const STORY_IMGS = [story2, story3, story4];

function SectionHeading({ label, title, subtitle }) {
  return (
    <ScrollReveal variant="slide-up">
    <div className="mb-6">
      {label && <p className="section-label">{label}</p>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="text-sm mt-1.5" style={{ color: 'var(--craft-muted)' }}>{subtitle}</p>}
    </div>
    </ScrollReveal>
  );
}
function NavArrows() {
  return (
    <div className="flex gap-2 flex-shrink-0">
      <button className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-amber-50"
        style={{ borderColor: 'var(--craft-tan)' }}>
        <ChevronLeft size={14} style={{ color: 'var(--craft-brown)' }} />
      </button>
      <button className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-amber-50"
        style={{ borderColor: 'var(--craft-tan)' }}>
        <ChevronRight size={14} style={{ color: 'var(--craft-brown)' }} />
      </button>
    </div>
  );
}

// Chuyển voucherDto → nhãn hiển thị
function formatVoucherLabel(v) {
  if (v.maxDiscountAmount) {
    return `Giảm ${(v.maxDiscountAmount / 1000).toFixed(0)}k`;
  }
  return `Giảm ${v.discountPercent}%`;
}
function formatVoucherSub(v) {
  if (v.minOrderAmount) {
    return `Đơn từ ${(v.minOrderAmount / 1000).toFixed(0)}k`;
  }
  return 'Mọi đơn hàng';
}

// Blog post tag dựa trên type
function blogTag(type) {
  return type === 'Lookbook' ? 'LOOKBOOK' : 'LIFESTYLE';
}
function formatBlogDate(createdAt) {
  const d = new Date(createdAt);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
}

// Fallback flash sale end — tính một lần khi module load (ngoài component)
function getDefaultFlashEndAt() {
  const d = new Date();
  d.setHours(d.getHours() + 8);
  return d.toISOString();
}
const DEFAULT_FLASH_END_AT = getDefaultFlashEndAt();

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [flashSale, setFlashSale] = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSlide, setHeroSlide] = useState(0);

  // ── Categories từ store (được fetch một lần ở Header rồi) ──
  const { categories, fetchIfEmpty } = useCategoriesStore();

  const heroSlides = [
    { bgImg: slider1 },
    { bgImg: slider2 }
  ];

  useEffect(() => {
    fetchIfEmpty();

    // Sản phẩm nổi bật
    productApi.getProducts({ page: 1, pageSize: 8, sortBy: 'best_seller' })
      .then(res => { setFeatured(res.items); setLoading(false); })
      .catch(() => setLoading(false));

    // Flash sale
    flashSaleApi.getActive()
      .then(sale => setFlashSale(sale))
      .catch(() => setFlashSale(null));

    // Voucher công khai
    voucherApi.getPublic()
      .then(data => setVouchers(data.slice(0, 4)))
      .catch(() => setVouchers([]));

    // Tin tức
    blogApi.getAll({ pageSize: 3 })
      .then(res => setBlogPosts(res.items))
      .catch(() => setBlogPosts([]));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hero = heroSlides[heroSlide];
  const ph3 = prefix => Array.from({ length: 3 }).map((_, i) => ({ id: `${prefix}-${i}`, _ph: true }));

  // Flash sale products → ProductCard shape
  const flashProducts = (flashSale?.items ?? []).slice(0, 4).map(item => ({
    id: item.productId,
    name: item.productName,
    slug: item.productSlug,
    mainImageUrl: resolveImage(item.mainImageUrl),
    price: item.originalPrice,
    salePrice: item.salePrice,
    isOnSale: true,
    averageRating: item.averageRating,
    reviewCount: item.reviewCount,
    soldCount: item.soldCount,
  }));

  const flashSaleEndAt = flashSale?.endAt ?? DEFAULT_FLASH_END_AT;

  return (
    <div style={{ backgroundColor: 'var(--craft-cream)' }}>

      {/* 1. HERO — Image Slider Banner */}
      <ScrollReveal variant="fade">
      <section className="relative w-full h-[500px] md:h-[600px] overflow-hidden">
        <style>
          {`
            @import url('https://fonts.googleapis.com/css2?family=Pacifico&display=swap');
          `}
        </style>
        
        {/* Background Image Slide */}
        <div 
          className="absolute inset-0 bg-center bg-cover transition-all duration-700 ease-in-out"
          style={{ backgroundImage: `url(${hero?.bgImg || slider1})` }}
        >
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Content Centered */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full h-full text-center px-4 sm:px-10">
          <h1 
            className="text-4xl md:text-5xl lg:text-6xl text-white mb-6 drop-shadow-lg leading-tight"
            style={{ fontFamily: "'Pacifico', cursive", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}
          >
            Mỗi món đồ là một câu chuyện<br/>mộc mạc.
          </h1>
          <p className="text-sm md:text-base lg:text-lg text-gray-100 max-w-3xl mb-8 leading-relaxed font-medium" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>
            Từ những sợi mây đan đến từng đường gốm mộc mạc, mỗi sản phẩm của chúng tôi là sự kết hợp giữa truyền thống và thiết kế hiện đại, giúp mang đến cảm giác an yên, mộc mạc cho cuộc sống hiện đại.
          </p>
          <Link
            to="/danh-muc"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-sm sm:text-base transition-all duration-300 hover:scale-105 shadow-lg"
            style={{ backgroundColor: '#c8872a', color: '#fff' }}
          >
            Xem chi tiết &rarr;
          </Link>
        </div>

        {/* Slider Navigation Dots */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-2 z-20">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setHeroSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 border border-white ${
                idx === heroSlide ? 'w-6 bg-white' : 'w-2 bg-transparent hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* 2. DANH MỤC — từ API */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex justify-end mb-4"><NavArrows /></div>
        {categories.length === 0 ? (
          <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full skeleton" />
                <div className="h-3 w-12 skeleton rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
            {categories.map((cat, idx) => (
              <ScrollReveal key={cat.slug} variant="slide-up" delay={idx * 0.05}>
              <Link to={`/danh-muc?category=${cat.slug}`}
                className="flex flex-col items-center gap-2 group">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 transition-all group-hover:scale-110"
                  style={{ borderColor: 'var(--craft-tan)', backgroundColor: 'var(--craft-beige)' }}>
                  <img
                    src={resolveImage(cat.imageUrl, `https://placehold.co/64x64/e8d5bc/5c3d1e?text=${encodeURIComponent(cat.icon ?? cat.name[0])}`)}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span className="text-[10px] text-center font-medium leading-tight"
                  style={{ color: 'var(--craft-brown)' }}>{cat.name}</span>
                <span className="text-[9px]"
                  style={{ color: 'var(--craft-muted)' }}>{cat.productCount} sp</span>
              </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* 3. TESTIMONIALS */}
      <section style={{ backgroundColor: 'var(--craft-brown)' }} className="py-12">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-4 text-center md:text-left">
            <p className="section-label" style={{ color: '#f59e0b' }}>THỦ CÔNG CRAFT</p>
            <h2 className="text-3xl font-bold text-white"
              style={{ fontFamily: "'Playfair Display',serif" }}>Khách hàng nói về chúng tôi</h2>
            <p className="text-amber-200 text-sm">Hơn 20.000 khách hàng đã sử dụng sản phẩm của chúng tôi</p>
          </div>
          <div className="flex-1 bg-white/10 backdrop-blur rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-3">
              <img src="https://placehold.co/40x40/e8d5bc/5c3d1e?text=K"
                className="w-10 h-10 rounded-full object-cover" alt="avatar" loading="lazy" />
              <div>
                <p className="font-semibold text-white text-sm">Ngân Vy</p>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) =>
                    <span key={i} className="text-amber-400 text-xs">★</span>)}
                </div>
              </div>
            </div>
            <p className="text-sm text-amber-100 leading-relaxed">
              "Tôi thật sự bị cuốn vào các sản phẩm của Sudes Craft. Từng đường nét thủ công tinh xảo,
              chất liệu và câu chuyện của người thợ. Đặc biệt là mỗi sản phẩm làm một lần, mỗi mẫu mỗi khác nhau."
            </p>
            <div className="flex gap-1.5 pt-1">
              {[0, 1, 2].map(i =>
                <span key={i} className="h-1.5 rounded-full"
                  style={{ width: i === 0 ? 20 : 8, backgroundColor: i === 0 ? '#f59e0b' : 'rgba(255,255,255,0.3)' }} />)}
            </div>
          </div>
        </div>
        <div className="max-w-5xl mx-auto px-4 mt-8">
          <div className="flex items-center justify-around flex-wrap gap-4">
            {TRUSTED_BRANDS.map(b =>
              <img key={b.name} src={b.img} alt={b.name}
                className="h-8 object-contain opacity-70 hover:opacity-100 transition-opacity" loading="lazy" />)}
          </div>
        </div>
      </section>

      {/* 4. YEAR END SALE / FLASH SALE — từ API */}
      <ScrollReveal variant="fade">
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="rounded-3xl overflow-hidden"
          style={{ backgroundColor: '#fff8ee', border: '1.5px solid var(--craft-tan)' }}>
          <div className="p-6 md:p-8">
            <div className="text-center mb-6">
              <p className="section-label justify-center">CÙNG SUDES CRAFT KHỞI ĐỘNG</p>
              <h2 className="section-title text-center text-3xl">
                {flashSale ? `"${flashSale.name}"` : '"Year End Craft Sale – Xả Kho Cuối Năm"'}
              </h2>
              <p className="text-sm mt-2" style={{ color: 'var(--craft-muted)' }}>
                Các sản phẩm đồ thủ công với giá khủng – Giảm sâu nhiều sản phẩm từ 01/06 – 25/12.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium" style={{ color: 'var(--craft-muted)' }}>Kết thúc sau:</span>
                <FlashSaleCountdown endAt={flashSaleEndAt} />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {flashProducts.length > 0
                ? flashProducts.map((p, idx) => (
                    <ScrollReveal key={p.id} variant="slide-up" delay={idx * 0.1}>
                      <ProductCard product={p} />
                    </ScrollReveal>
                  ))
                : Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square skeleton" />
                ))}
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 5. VOUCHERS — từ API */}
      <ScrollReveal variant="slide-up">
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <SectionHeading label="THỦ CÔNG SUDES CRAFT" title="Mã giảm giá dành cho bạn" />
        {vouchers.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 skeleton rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {vouchers.map((v, idx) => {
              const color = VOUCHER_COLORS[idx % VOUCHER_COLORS.length];
              return (
                <div key={v.code} className="flex items-center gap-3 bg-white rounded-2xl p-4 border"
                  style={{ borderColor: 'var(--craft-tan)' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: color }}>
                    <span className="text-white font-black text-base">%</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm font-mono" style={{ color }}>{v.code}</p>
                    <p className="text-xs font-semibold" style={{ color: 'var(--craft-brown)' }}>
                      {formatVoucherLabel(v)}
                    </p>
                    <p className="text-[10px]" style={{ color: 'var(--craft-muted)' }}>
                      {formatVoucherSub(v)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </ScrollReveal>

      {/* 6. SẢN PHẨM NỔI BẬT — từ API */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-start justify-between mb-6">
          <SectionHeading
            label="THỦ CÔNG SUDES CRAFT"
            title="Các sản phẩm nổi bật"
            subtitle="Sự kết hợp hài hòa giữa thủ công truyền thống và thiết kế hiện đại – đậm chất tự nhiên và bền vững."
          />
          <NavArrows />
        </div>
        {loading
          ? <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square skeleton" />)}
          </div>
          : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map((p, idx) => (
              <ScrollReveal key={p.id} variant="slide-up" delay={idx * 0.1}>
                <ProductCard product={{ ...p, mainImageUrl: resolveImage(p.mainImageUrl) }} />
              </ScrollReveal>
            ))}
          </div>
        }
        <div className="text-center mt-8">
          <Link to="/danh-muc" className="btn-outline px-10 py-3 text-sm">Xem thêm</Link>
        </div>
      </section>

      {/* 6b. AI GỢI Ý SẢN PHẨM — chỉ hiển thị khi đã đăng nhập */}
      <AIRecommendations title="Dành riêng cho bạn" maxItems={4} />

      {/* 7. GIỎ & KHAY (image left) — sản phẩm từ category "gio-khay-dung-do" */}
      <div style={{ backgroundColor: 'var(--craft-beige)' }}>
        <ScrollReveal variant="slide-up">
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="lg:w-97 flex-shrink-0">
              <div className="rounded-3xl overflow-hidden" style={{ aspectRatio: '4/5' }}>
                {(() => {
                  const cat = categories.find(c => c.slug === 'gio-khay-dung-do');
                  return (
                    <img
                      src={resolveImage(cat?.imageUrl, 'https://placehold.co/320x400/d4a574/fff?text=Gio+Khay')}
                      alt="Giỏ và Khay"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  );
                })()}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="section-label">THỦ CÔNG SUDES CRAFT</p>
                  <h2 className="section-title">Giỏ &amp; Khay Đan Tay</h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--craft-muted)' }}>
                    Từng nét đan thủ công, từ giỏ xách đến vật dụng và trang trí cho không gian sống.
                  </p>
                </div>
                <NavArrows />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {(featured.slice(0, 3).length > 0 ? featured.slice(0, 3) : ph3('a')).map((p, i) =>
                  p._ph
                    ? <div key={i} className="aspect-square skeleton" />
                    : <ProductCard key={p.id} product={{ ...p, mainImageUrl: resolveImage(p.mainImageUrl) }} />
                )}
              </div>
              <div className="mt-5">
                <Link to="/danh-muc?category=gio-khay-dung-do" className="btn-outline text-sm px-6 py-2.5">
                  Xem tất cả
                </Link>
              </div>
            </div>
          </div>
        </section>
        </ScrollReveal>
      </div>

      {/* 8. ĐÈN MÂY TRE (image right) — sản phẩm từ category "den-may-tre-trang-tri" */}
      <ScrollReveal variant="slide-up">
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row-reverse gap-8 items-start">
          <div className="lg:w-97 flex-shrink-0">
            <div className="rounded-3xl overflow-hidden" style={{ aspectRatio: '4/5' }}>
              {(() => {
                const cat = categories.find(c => c.slug === 'den-may-tre-trang-tri');
                return (
                  <img
                    src={resolveImage(cat?.imageUrl, 'https://placehold.co/320x400/c8872a/fff?text=Den+May+Tre')}
                    alt="Đèn Mây Tre"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                );
              })()}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="section-label">THỦ CÔNG SUDES CRAFT</p>
                <h2 className="section-title">Đèn Mây Tre Trang Trí</h2>
                <p className="text-sm mt-1" style={{ color: 'var(--craft-muted)' }}>
                  Ánh sáng lan qua từng nét đan, mang thêm hơi thở tự nhiên vào không gian sống.
                </p>
              </div>
              <NavArrows />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(featured.slice(2, 5).length > 0 ? featured.slice(2, 5) : ph3('b')).map((p, i) =>
                p._ph
                  ? <div key={i} className="aspect-square skeleton" />
                  : <ProductCard key={p.id} product={{ ...p, mainImageUrl: resolveImage(p.mainImageUrl) }} />
              )}
            </div>
            <div className="mt-5">
              <Link to="/danh-muc?category=den-may-tre-trang-tri" className="btn-outline text-sm px-6 py-2.5">
                Xem tất cả
              </Link>
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 9. STORY BANNER */}
      <ScrollReveal variant="fade">
      <section className="py-14" style={{ backgroundColor: '#f5ede0' }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col lg:flex-row gap-8 items-center">
          <div className="lg:w-2/5 flex-shrink-0">
            <div className="rounded-3xl overflow-hidden aspect-video lg:aspect-[4/3]">
              <img src={story1}
                alt="Story" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>
          <div className="flex-1 space-y-4">
            <p className="section-label">THỦ CÔNG SUDES CRAFT</p>
            <h2 className="section-title text-3xl md:text-4xl">Câu chuyện về Sudes Craft</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--craft-muted)' }}>
              Lấy cảm hứng từ chất liệu mây, tre, gỗ, và cỏ biển. Sudes Craft cam kết bảo tồn nghề truyền
              thống Việt. Mỗi sản phẩm là cầu nối giữa người thợ thủ công và người yêu nội thất nghệ thuật,
              mang đến không gian sống sang trọng và đầy cảm xúc.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {STORY_IMGS.map((img, i) => (
                <div key={i} className="rounded-2xl overflow-hidden aspect-[4/3]">
                  <img src={img} alt={`Thủ công ${i + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
                </div>
              ))}
            </div>
            <Link to="/blog" className="btn-primary inline-flex items-center gap-2 px-7">
              Xem chi tiết <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 10. TIKTOK */}
      <ScrollReveal variant="slide-up">
      <section className="py-12" style={{ backgroundColor: 'var(--craft-brown)' }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col lg:flex-row gap-10 items-center">
          <div className="flex-1 space-y-4">
            <p className="text-amber-400 text-xs font-bold uppercase tracking-widest">• THỦ CÔNG SUDES CRAFT</p>
            <h2 className="text-3xl font-bold text-white"
              style={{ fontFamily: "'Playfair Display',serif" }}>
              Đón nguồn cảm hứng mộc mạc cùng Sudes Craft trên TikTok
            </h2>
            <p className="text-amber-200 text-sm leading-relaxed max-w-md">
              Những khoảnh khắc tỉ mỉ khi làm nên những món đồ thủ công — từ đan mây, tre đến sơn phủ hoàn
              thiện. Sudes Craft mang nghề thủ công vào cuộc sống hàng ngày qua video decor đầy cảm xúc.
            </p>
            <a href="#" className="btn-primary inline-flex items-center gap-2 px-7">
              Theo dõi ngay <ArrowRight size={16} />
            </a>
          </div>
          <div className="lg:w-2/5">
            <div className="rounded-3xl overflow-hidden bg-white p-4 shadow-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                  <span className="text-white font-black text-sm">♪</span>
                </div>
                <span className="font-semibold text-sm text-gray-800">TikTok</span>
                <span className="text-xs text-gray-400 ml-auto">85 đang theo dõi</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {['3,217', '5,634', '11,023'].map((count, i) => (
                  <div key={i} className="relative aspect-[3/4] rounded-xl overflow-hidden">
                    <img src={`https://placehold.co/120x160/c8a07a/fff?text=Video+${i + 1}`}
                      alt="" className="w-full h-full object-cover" loading="lazy" />
                    <span className="absolute bottom-1.5 left-1.5 text-[10px] text-white font-bold drop-shadow">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-end gap-1">
                <span className="text-xs text-gray-500">TikTok ·</span>
                <a href="#" className="text-xs font-semibold" style={{ color: 'var(--craft-amber)' }}>
                  Mở TikTok
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 11. TIN TỨC — từ API */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-start justify-between mb-6">
          <SectionHeading label="THỦ CÔNG SUDES CRAFT" title="Tin tức mới nhất từ Sudes Craft" />
          <NavArrows />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(blogPosts.length > 0
            ? blogPosts
            : Array.from({ length: 3 }).map((_, i) => ({ id: i, _ph: true }))
          ).map((post, idx) =>
            post._ph ? (
              <div key={idx} className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--craft-tan)' }}>
                <div className="aspect-video skeleton" />
                <div className="p-4 space-y-2">
                  <div className="h-4 skeleton rounded w-1/2" />
                  <div className="h-4 skeleton rounded" />
                  <div className="h-4 skeleton rounded w-3/4" />
                </div>
              </div>
            ) : (
              <ScrollReveal key={post.id} variant="slide-up" delay={idx * 0.1}>
              <Link to={`/blog/${post.slug}`}
                className="bg-white rounded-2xl overflow-hidden border transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ borderColor: 'var(--craft-tan)' }}>
                <div className="aspect-video overflow-hidden">
                  <img
                    src={resolveImage(post.coverImageUrl, `https://placehold.co/380x240/d4a574/fff?text=Blog`)}
                    alt={post.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: 'var(--craft-amber)' }}>{blogTag(post.type)}</span>
                    <span className="text-xs" style={{ color: 'var(--craft-muted)' }}>
                      {formatBlogDate(post.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold line-clamp-2 leading-snug"
                    style={{ color: 'var(--craft-brown)' }}>{post.title}</h3>
                  <span className="btn-ghost text-xs">Xem thêm</span>
                </div>
              </Link>
              </ScrollReveal>
            )
          )}
        </div>
        <div className="text-center mt-8">
          <Link to="/blog" className="btn-outline px-10 py-3 text-sm">Xem thêm</Link>
        </div>
      </section>

      {/* 12. SERVICE BADGES */}
      <div style={{ borderTop: '1.5px solid var(--craft-tan)', borderBottom: '1.5px solid var(--craft-tan)' }}>
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {SERVICES.map((s, i) => (
            <ScrollReveal key={s.title} variant="slide-right" delay={i * 0.1}>
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">{s.icon}</span>
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--craft-brown)' }}>{s.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--craft-muted)' }}>{s.sub}</p>
              </div>
            </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

    </div>
  );
}
