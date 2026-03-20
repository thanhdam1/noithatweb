// src/pages/CollectionPage.jsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../api/products';
import ProductCard from '../components/product/ProductCard';
import { resolveImage } from '../utils/imageResolver';

export default function CollectionPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    const page = parseInt(searchParams.get('page')) || 1;

    useEffect(() => {
        setLoading(true);
        // categorySlug 'bo-suu-tap' is hardcoded for Collection Page
        productApi.getProducts({ categorySlug: 'bo-suu-tap', page, pageSize: 12 })
            .then(res => {
                setProducts(res.items || []);
                setTotal(res.total || 0);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [page]);

    const setPage = (newPage) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('page', newPage);
        setSearchParams(newParams);
    };

    return (
        <div style={{ backgroundColor: 'var(--craft-cream)' }} className="min-h-screen pb-20">
            {/* Hero Banner */}
            <div className="relative w-full h-80 md:h-[400px] flex items-center justify-center overflow-hidden mb-12">
                <div className="absolute inset-0 bg-stone-900">
                    <img
                        src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"
                        alt="Bộ Sưu Tập"
                        className="w-full h-full object-cover opacity-60"
                        loading="lazy"
                    />
                </div>
                <div className="relative z-10 text-center px-4 max-w-3xl animate-fadeInUp">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-400 mb-3 border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 rounded-full">
                        TINH HOA THỦ CÔNG
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4" style={{ fontFamily: "'Playfair Display',serif" }}>
                        Bộ Sưu Tập Mới
                    </h1>
                    <p className="text-stone-300 text-sm md:text-base leading-relaxed">
                        Khám phá những sản phẩm thiết kế độc quyền, nơi nghệ thuật truyền thống hòa quyện cùng phong cách sống hiện đại.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4">
                {/* Title */}
                <div className="flex items-end justify-between mb-8 border-b pb-4" style={{ borderColor: 'var(--craft-tan)' }}>
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--craft-brown)' }}>
                            Tất Cả Sản Phẩm
                            {!loading && <span className="text-sm font-normal text-stone-500 bg-stone-100 px-3 py-1 rounded-full">{total}</span>}
                        </h2>
                    </div>
                </div>

                {/* Product Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="aspect-[4/5] skeleton rounded-2xl" />
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20 text-stone-500">
                        Chưa có sản phẩm nào trong Bộ sưu tập này.
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                            {products.map(p => (
                                <ProductCard key={p.id} product={{ ...p, mainImageUrl: resolveImage(p.mainImageUrl) }} />
                            ))}
                        </div>

                        {/* Pagination Placeholder */}
                        {total > 12 && (
                            <div className="mt-12 flex justify-center gap-2">
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                    className="px-4 py-2 border rounded-full text-sm font-medium disabled:opacity-50 hover:bg-amber-50"
                                    style={{ borderColor: 'var(--craft-tan)', color: 'var(--craft-brown)' }}
                                >
                                    Trang trước
                                </button>
                                <button
                                    disabled={page * 12 >= total}
                                    onClick={() => setPage(page + 1)}
                                    className="px-4 py-2 border rounded-full text-sm font-medium disabled:opacity-50 hover:bg-amber-50"
                                    style={{ borderColor: 'var(--craft-tan)', color: 'var(--craft-brown)' }}
                                >
                                    Trang sau
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
