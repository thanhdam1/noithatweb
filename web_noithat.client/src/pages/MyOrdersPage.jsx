import { useEffect, useState } from 'react';
import { orderApi } from '../api/orders';
import { useAuthStore } from '../store/authStore';
import { Package, Calendar, Ban, Eye, MapPin, Image as ImageIcon, RotateCcw, XCircle, FileText, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { resolveImage } from '../utils/imageResolver';
import toast from 'react-hot-toast';

const TABS = [
    { id: 'All', label: 'Tất cả' },
    { id: 'Pending', label: 'Chờ duyệt' },
    { id: 'Processing', label: 'Đang chuẩn bị' },
    { id: 'Shipped', label: 'Đang giao' },
    { id: 'Delivered', label: 'Đã giao' },
    { id: 'Cancelled', label: 'Đã hủy' }
];

export default function MyOrdersPage() {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(null);
    const [activeTab, setActiveTab] = useState('All');

    useEffect(() => {
        if (!user) {
            navigate('/dang-nhap');
            return;
        }
        fetchOrders();
    }, [user, navigate]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await orderApi.getMyOrders();
            setOrders(data);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
            toast.error('Không thể tải danh sách đơn hàng.');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) return;

        try {
            setCancelling(orderId);
            await orderApi.cancelOrder(orderId);
            toast.success('Hủy đơn hàng thành công');
            fetchOrders();
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Có lỗi xảy ra khi hủy đơn hàng';
            toast.error(msg);
        } finally {
            setCancelling(null);
        }
    };

    const filteredOrders = activeTab === 'All' ? orders : orders.filter(o => o.status === activeTab);

    // Status mapping based on the mock
    const getStatusDisplay = (status) => {
        switch (status) {
            case 'Pending': return { label: 'Chờ duyệt', badgeClass: 'bg-amber-50 text-amber-600', dotColor: 'bg-amber-500' };
            case 'Processing': return { label: 'Đang chuẩn bị', badgeClass: 'bg-blue-50 text-blue-600', dotColor: 'bg-blue-500' };
            case 'Shipped': return { label: 'Đang giao', badgeClass: 'bg-indigo-50 text-indigo-600', dotColor: 'bg-indigo-500' };
            case 'Delivered': return { label: 'Đã giao', badgeClass: 'bg-emerald-50 text-emerald-600', dotColor: 'bg-emerald-500' };
            case 'Cancelled': return { label: 'Đã hủy', badgeClass: 'bg-[#fff0f2] text-[#d13a48]', dotColor: 'bg-[#d13a48]', icon: <XCircle size={14} className="ml-1" /> };
            default: return { label: status, badgeClass: 'bg-stone-50 text-stone-600', dotColor: 'bg-stone-500' };
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center min-h-[60vh] flex flex-col items-center justify-center">
                <div className="animate-spin w-8 h-8 md:w-12 md:h-12 border-4 border-[var(--craft-amber)] border-t-transparent rounded-full mx-auto"></div>
                <p className="mt-4 text-stone-500 font-medium">Đang tải lịch sử đơn hàng...</p>
            </div>
        );
    }

    return (
        <div className="bg-[var(--craft-cream)] min-h-screen pb-20">
            {/* Banner Header */}
            <div className="bg-[#412814] relative overflow-hidden text-white pt-10 pb-20 px-4 rounded-b-[2.5rem] md:rounded-b-[3.5rem]">
                {/* Decorative circles */}
                <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-[#5c3e21] rounded-full blur-3xl opacity-50 z-0 pointer-events-none"></div>
                <div className="absolute top-10 right-1/4 w-32 h-32 bg-[var(--craft-amber)] rounded-full blur-2xl opacity-20 z-0 pointer-events-none"></div>

                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between relative z-10 gap-8">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-[var(--craft-amber)] text-white rounded-[1.25rem] flex items-center justify-center flex-shrink-0 shadow-lg border border-white/10">
                            <Package size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold font-serif mb-1 md:mb-2">
                                Đơn hàng của tôi
                            </h1>
                            <p className="text-stone-300 text-sm md:text-base opacity-90">
                                Theo dõi và quản lý tất cả đơn hàng thủ công của bạn
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-6 md:gap-10 items-center justify-between md:justify-end w-full md:w-auto px-2 md:px-0">
                        <div className="text-center">
                            <div className="text-2xl md:text-3xl font-bold text-[var(--craft-amber)]">{orders.length}</div>
                            <div className="text-[11px] md:text-xs text-stone-400 mt-1 uppercase tracking-wide font-medium">Tổng đơn</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl md:text-3xl font-bold text-[var(--craft-amber)]">{orders.filter(o => o.status === 'Shipped').length}</div>
                            <div className="text-[11px] md:text-xs text-stone-400 mt-1 uppercase tracking-wide font-medium">Đang giao</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl md:text-3xl font-bold text-[var(--craft-amber)]">{orders.filter(o => o.status === 'Delivered').length}</div>
                            <div className="text-[11px] md:text-xs text-stone-400 mt-1 uppercase tracking-wide font-medium">Hoàn thành</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-5xl mx-auto px-4 -mt-8 relative z-20">
                {/* Tabs */}
                <div className="bg-white rounded-full p-1.5 shadow-sm border border-stone-100 flex overflow-x-auto hide-scrollbar gap-1 mb-8" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {TABS.map(tab => {
                        const count = tab.id === 'All' ? orders.length : orders.filter(o => o.status === tab.id).length;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${isActive
                                    ? 'bg-[#5c3d1e] text-white shadow-md'
                                    : 'text-stone-600 hover:bg-stone-50'
                                    }`}
                            >
                                {tab.label}
                                {count > 0 && (
                                    <span className={`min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center rounded-full text-[11px] transition-colors ${isActive
                                        ? 'bg-[var(--craft-amber)] text-white'
                                        : 'bg-[var(--craft-cream)] text-[var(--craft-amber)]'
                                        }`}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-[2rem] p-12 text-center shadow-sm border border-stone-100 flex flex-col items-center justify-center min-h-[40vh]">
                        <div className="w-24 h-24 bg-[var(--craft-cream)] rounded-full flex items-center justify-center text-[var(--craft-tan)] mb-6">
                            <Package size={48} strokeWidth={1.5} />
                        </div>
                        <h3 className="text-xl font-bold text-stone-800 mb-2 font-serif">Chưa có đơn hàng nào</h3>
                        <p className="text-stone-500 mb-8 max-w-sm">Bạn chưa có đơn đặt hàng nào trong danh mục này. Hãy khám phá sản phẩm của chúng tôi nhé!</p>
                        <button onClick={() => navigate('/danh-muc')} className="btn-primary py-3 px-8 text-sm">
                            Khám phá sản phẩm
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredOrders.map((order) => {
                            const status = getStatusDisplay(order.status);
                            const canCancel = order.status === 'Pending';
                            // Compute subtotal dynamically if not provided explicitly by API to ensure display looks like mockup
                            const subtotal = order.items?.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0) || order.finalAmount;
                            const shippingFee = Math.max(0, order.finalAmount - subtotal);

                            return (
                                <div key={order.id} className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden flex flex-col">

                                    {/* Card Header (Brown) */}
                                    <div className="bg-[#412814] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 bg-[#a36f2b]/20 border border-[#a36f2b]/30 rounded-xl flex items-center justify-center text-[var(--craft-amber)] flex-shrink-0">
                                                <FileText size={20} className="ml-0.5" />
                                            </div>
                                            <div>
                                                <div className="text-xs text-stone-400 mb-0.5">Mã đơn hàng</div>
                                                <div className="font-bold text-white tracking-wide text-sm">{order.orderCode}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4">
                                            <div className="text-xs text-stone-400">
                                                {new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} {new Date(order.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                            </div>
                                            <div className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center shadow-sm ${status.badgeClass}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status.dotColor}`}></span>
                                                {status.icon}
                                                <span className={status.icon ? 'ml-1' : ''}>{status.label}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cancellation banner */}
                                    {order.status === 'Cancelled' && (
                                        <div className="bg-red-50/50 text-red-600 px-6 py-3 text-sm flex items-center gap-2 border-b border-red-50">
                                            <XCircle size={16} className="text-red-500" /> Đơn hàng này đã bị hủy và không thể khôi phục.
                                        </div>
                                    )}

                                    {/* Items array */}
                                    <div className="p-6 space-y-5">
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="flex flex-col md:flex-row gap-4 justify-between group">
                                                <div className="flex gap-4 flex-1">
                                                    <div className="w-20 h-20 bg-[var(--craft-cream)] rounded-2xl overflow-hidden shadow-inner flex-shrink-0 border border-stone-100">
                                                        {item.mainImageUrl ? (
                                                            <img
                                                                src={resolveImage(item.mainImageUrl)}
                                                                alt={item.productName}
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                                loading="lazy"
                                                                onError={(e) => {
                                                                    e.target.onerror = null;
                                                                    e.target.style.display = 'none';
                                                                    e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-stone-300"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg></div>';
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-stone-300">
                                                                <ImageIcon size={24} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col justify-center">
                                                        <h4 className="font-bold text-stone-800 text-base md:text-lg mb-1">{item.productName}</h4>
                                                        <p className="text-sm text-stone-500 mb-1">Số lượng: {item.quantity} cái</p>
                                                        <p className="text-[13px] font-semibold text-[var(--craft-amber)]">
                                                            {item.unitPrice.toLocaleString('vi-VN')} đ <span className="font-normal text-stone-400">/ cái</span>
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t border-stone-100 md:border-none pt-4 md:pt-0 mt-2 md:mt-0 pl-16 md:pl-0">
                                                    <div className="font-bold text-stone-800 text-lg mb-0 md:mb-3">
                                                        {(item.unitPrice * item.quantity).toLocaleString('vi-VN')} đ
                                                    </div>
                                                    <button
                                                        onClick={() => navigate(`/danh-muc?q=${encodeURIComponent(item.productName)}`)}
                                                        className="h-8 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all
                                                            border border-[#f2dac2] text-[var(--craft-amber)] bg-[#fffaf5] hover:bg-[#faeedd] hover:border-[var(--craft-amber)]"
                                                    >
                                                        <RotateCcw size={12} strokeWidth={2.5} /> Mua lại
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Cancel Action */}
                                    {canCancel && (
                                        <div className="px-6 py-4 flex justify-end items-center border-t border-stone-50 bg-stone-50/50">
                                            <button
                                                onClick={() => handleCancelOrder(order.id)}
                                                disabled={cancelling === order.id}
                                                className="btn-primary !bg-white !text-red-500 border border-red-200 hover:!bg-red-50 hover:border-red-300 text-sm py-2 px-6 shadow-sm disabled:opacity-50"
                                            >
                                                {cancelling === order.id ? (
                                                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                                ) : (
                                                    <Ban size={15} />
                                                )}
                                                Yêu cầu hủy đơn
                                            </button>
                                        </div>
                                    )}

                                    {/* Card Footer Details */}
                                    <div className="bg-[#faf7f2] px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[13px] text-stone-500 border-t border-[var(--craft-tan)]">
                                        <div className="flex items-start gap-2.5 flex-1 max-w-lg">
                                            <MapPin size={16} className="mt-0.5 flex-shrink-0 text-stone-400" />
                                            <span className="leading-relaxed">
                                                {order.receiverAddress ? `${order.receiverName} - ${order.receiverPhone} - ${order.receiverAddress}` : 'Địa chỉ giao hàng sẽ được cập nhật.'}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium bg-white px-4 py-2.5 rounded-xl border border-[var(--craft-tan)] shadow-sm">
                                            <span>Tạm tính: {subtotal.toLocaleString('vi-VN')} đ</span>
                                            <span className="w-1 h-1 bg-stone-300 rounded-full inline-block"></span>
                                            <span>Phí ship: {shippingFee.toLocaleString('vi-VN')} đ</span>
                                            <span className="w-1 h-1 bg-stone-300 rounded-full inline-block hidden md:block"></span>
                                            <span className="text-[15px] font-bold text-stone-800 ml-1">
                                                Tổng: {order.finalAmount.toLocaleString('vi-VN')} đ
                                            </span>
                                        </div>
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
