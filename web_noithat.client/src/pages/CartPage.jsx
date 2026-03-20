// src/pages/CartPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { formatVnd } from '../utils/format';
import { resolveImage } from '../utils/imageResolver';
import toast from 'react-hot-toast';
import apiClient from '../api/client';
import AIRecommendations from '../components/product/AIRecommendations';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, voucher, setVoucher } = useCartStore();
  const [voucherCode, setVoucherCode] = useState(voucher?.code || '');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const navigate = useNavigate();

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const discount = voucher
    ? voucher.maxDiscountAmount
      ? Math.min(voucher.maxDiscountAmount, subtotal * voucher.discountPercent / 100)
      : subtotal * voucher.discountPercent / 100
    : 0;
  const finalAmount = subtotal - discount;

  async function handleValidateVoucher() {
    if (!voucherCode.trim()) return;
    setVoucherLoading(true);
    try {
      const res = await apiClient.post('/vouchers/validate', { code: voucherCode, orderAmount: subtotal });
      setVoucher(res.data);
      toast.success(`Áp dụng mã thành công! Giảm ${res.data.discountPercent}%`);
    } catch (err) {
      setVoucher(null);
      toast.error(err.response?.data?.message ?? 'Mã giảm giá không hợp lệ hoặc đã hết hạn');
    } finally {
      setVoucherLoading(false);
    }
  }

  if (items.length === 0) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <ShoppingCart size={64} className="mx-auto text-gray-200 mb-4" />
      <h2 className="text-xl font-bold text-gray-700 mb-2">Giỏ hàng trống</h2>
      <p className="text-gray-400 mb-6">Hãy thêm sản phẩm vào giỏ hàng!</p>
      <Link to="/danh-muc" className="btn-primary">Tiếp tục mua sắm</Link>
    </div>
  );

  return (
    <>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Giỏ hàng ({items.length})</h1>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Danh sách sản phẩm */}
          <div className="md:col-span-2 space-y-3">
            {items.map(item => (
              <div key={item.productId} className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-4">
                <img src={resolveImage(item.mainImageUrl)} alt={item.productName}
                  className="w-20 h-20 rounded-xl object-cover bg-gray-50 flex-shrink-0" loading="lazy" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-2">{item.productName}</p>
                  {/* Giá: Flash Sale hoặc bình thường */}
                  {item.promotionalPrice ? (
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="inline-flex items-center gap-0.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        ⚡ SALE
                      </span>
                      <span className="text-red-600 font-bold">{formatVnd(item.promotionalPrice)}</span>
                      <span className="text-gray-400 line-through text-xs">{formatVnd(item.originalPrice)}</span>
                    </div>
                  ) : (
                    <p className="text-amber-600 font-bold mt-1">{formatVnd(item.unitPrice)}</p>
                  )}
                </div>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="w-9 h-9 flex items-center justify-center hover:bg-gray-50">
                    <Minus size={14} />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="w-9 h-9 flex items-center justify-center hover:bg-gray-50">
                    <Plus size={14} />
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{formatVnd(item.unitPrice * item.quantity)}</p>
                  <button onClick={() => removeItem(item.productId)}
                    className="mt-1 text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tóm tắt đơn hàng */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
              <h2 className="font-bold text-gray-900">Tóm tắt đơn hàng</h2>

              {/* Voucher */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={voucherCode} onChange={e => setVoucherCode(e.target.value.toUpperCase())}
                    placeholder="Mã giảm giá" className="input pl-8 uppercase text-sm" />
                </div>
                <button onClick={handleValidateVoucher} disabled={voucherLoading}
                  className="btn-outline text-sm py-2 px-3 whitespace-nowrap">
                  Áp dụng
                </button>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span><span>{formatVnd(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá ({voucher.discountPercent}%)</span>
                    <span>-{formatVnd(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-900 text-base border-t pt-2">
                  <span>Tổng cộng</span><span className="text-amber-600">{formatVnd(finalAmount)}</span>
                </div>
              </div>

              <button onClick={() => navigate('/thanh-toan', { state: { voucherCode: voucher?.code, finalAmount } })}
                className="btn-primary w-full flex items-center justify-center gap-2">
                Tiến hành thanh toán <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI gợi ý cross-sell */}
      <AIRecommendations title="Có thể bạn sẽ thích" maxItems={4} />
    </>
  );
}
