// src/pages/BlogPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogApi } from '../api/blogs';
import { resolveImage } from '../utils/imageResolver';

function formatBlogDate(createdAt) {
    const d = new Date(createdAt);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
}

function blogTag(type) {
    return type === 'Lookbook' ? 'LOOKBOOK' : 'LIFESTYLE';
}

export default function BlogPage() {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        setLoading(true);
        blogApi.getAll({ page, pageSize: 9 })
            .then(res => {
                setBlogs(res.items);
                setTotal(res.total);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [page]);

    return (
        <div style={{ backgroundColor: 'var(--craft-cream)' }} className="min-h-screen pb-20">
            {/* Banner */}
            <div className="relative h-64 md:h-80 w-full overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-stone-900">
                    <img src="https://images.unsplash.com/photo-1544256718-3bcf237f3974?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" alt="Blog Banner" className="w-full h-full object-cover opacity-50" loading="lazy" />
                </div>
                <div className="relative z-10 text-center text-white px-4">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3 text-amber-400">Tạp chí Sudes</p>
                    <h1 className="text-4xl md:text-5xl font-bold" style={{ fontFamily: "'Playfair Display',serif" }}>Tin tức & Cảm hứng</h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="aspect-video skeleton rounded-2xl" />
                        ))}
                    </div>
                ) : blogs.length === 0 ? (
                    <div className="text-center py-20 text-stone-500">Chưa có bài viết nào.</div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {blogs.map(post => (
                                <Link key={post.id} to={`/blog/${post.slug}`} className="group block">
                                    <div className="rounded-2xl overflow-hidden aspect-video bg-stone-100 mb-4 relative">
                                        <img
                                            src={resolveImage(post.coverImageUrl, 'https://placehold.co/600x400/d4a574/fff?text=Blog+Cover')}
                                            alt={post.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm">
                                            {blogTag(post.type)}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-stone-500 mb-2 font-medium">{formatBlogDate(post.createdAt)}</p>
                                        <h3 className="text-lg font-bold mb-2 text-stone-800 leading-snug group-hover:text-amber-600 transition-colors" style={{ fontFamily: "'Playfair Display',serif" }}>
                                            {post.title}
                                        </h3>
                                        <p className="text-sm text-stone-600 line-clamp-3 leading-relaxed">
                                            {post.excerpt}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination Placeholder */}
                        {total > 9 && (
                            <div className="mt-12 flex justify-center gap-2">
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="px-4 py-2 border rounded-full text-sm font-medium disabled:opacity-50"
                                    style={{ borderColor: 'var(--craft-tan)', color: 'var(--craft-brown)' }}
                                >
                                    Trang trước
                                </button>
                                <button
                                    disabled={page * 9 >= total}
                                    onClick={() => setPage(p => p + 1)}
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
