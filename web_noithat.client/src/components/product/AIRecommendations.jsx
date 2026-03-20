// src/components/product/AIRecommendations.jsx
// Component hiển thị gợi ý sản phẩm AI "Dành riêng cho bạn"
import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';
import { productApi } from '../../api/products';
import { useAuthStore } from '../../store/authStore';
import { resolveImage } from '../../utils/imageResolver';

export default function AIRecommendations({ title = 'Dành riêng cho bạn', maxItems = 4 }) {
    const { user } = useAuthStore();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        productApi.getRecommendations()
            .then(data => {
                setProducts((data ?? []).slice(0, maxItems));
            })
            .catch(() => setProducts([]))
            .finally(() => setLoading(false));
    }, [user, maxItems]);

    // Không hiển thị nếu chưa đăng nhập
    if (!user) return null;

    // Không hiển thị nếu không có sản phẩm gợi ý
    if (!loading && products.length === 0) return null;

    return (
        <section className="max-w-7xl mx-auto px-4 py-10">
            {/* Section Header */}
            <div className="flex items-center gap-3 mb-6">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--craft-amber) 0%, #e8a040 100%)' }}
                >
                    <Sparkles size={20} className="text-white" />
                </div>
                <div>
                    <h2 className="section-title text-xl" style={{ marginBottom: 0 }}>{title}</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--craft-muted)' }}>
                        Gợi ý thông minh dựa trên sở thích của bạn
                    </p>
                </div>
                {/* AI badge */}
                <span
                    className="ml-auto text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border flex items-center gap-1.5"
                    style={{
                        color: 'var(--craft-amber)',
                        borderColor: 'rgba(200,135,42,0.4)',
                        background: 'rgba(200,135,42,0.08)',
                    }}
                >
                    <Sparkles size={11} /> AI Powered
                </span>
            </div>

            {/* Product Grid */}
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Array.from({ length: maxItems }).map((_, i) => (
                        <div key={i} className="aspect-square skeleton rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {products.map(p => (
                        <ProductCard
                            key={p.id}
                            product={{ ...p, mainImageUrl: resolveImage(p.mainImageUrl) }}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
