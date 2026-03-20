// src/pages/CheckoutPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, Truck, CreditCard } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { formatVnd } from '../utils/format';
import apiClient from '../api/client';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { items, clearCart, voucher, setVoucher } = useCartStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false); // chặn double-click
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD mặc định
  const [form, setForm] = useState({
    receiverName: '', receiverPhone: '', receiverAddress: '',
  });

  const [voucherCode, setVoucherCode] = useState(voucher?.code || '');
  const [voucherLoading, setVoucherLoading] = useState(false);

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

  function handleChange(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })); }

  async function handlePlaceOrder() {
    if (submitted) return; // chặn double-click
    if (!form.receiverName || !form.receiverPhone || !form.receiverAddress) {
      return toast.error('Vui lòng điền đầy đủ thông tin');
    }
    setLoading(true);
    setSubmitted(true);
    try {
      const res = await apiClient.post('/orders', {
        type: 'Retail',
        ...form,
        paymentMethod,
        voucherCode: voucher?.code ?? null,
        items: items.map(i => ({
          productId: i.productId,
          productName: i.productName,
          mainImageUrl: i.mainImageUrl,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
        })),
      });

      if (paymentMethod === 'SEPAY') {
        clearCart();
        toast.success('Đặt hàng thành công! Đang chuyển trang quét mã QR...');
        navigate(`/thanh-toan-qr?orderId=${res.data.orderSummary.orderCode}&amount=${res.data.orderSummary.finalAmount}`);
      } else {
        // COD → redirect sang trang đơn hàng
        clearCart();
        toast.success('Đặt hàng COD thành công! Bạn sẽ thanh toán khi nhận hàng.');
        navigate('/don-hang-cua-toi');
      }
    } catch (err) {
      setSubmitted(false); // cho phép thử lại nếu lỗi
      const msg = err.response?.status === 409
        ? err.response.data.message                // "Hết hàng: ..."
        : err.response?.status === 429
          ? 'Bạn đang gửi quá nhiều yêu cầu, vui lòng chờ 1 phút'
          : err.response?.data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  const paymentOptions = [
    {
      value: 'COD',
      label: 'Thanh toán khi nhận hàng',
      desc: 'Trả tiền mặt khi shipper giao hàng',
      icon: <Truck size={20} />,
      color: '#d97706',
      bg: '#fffbeb',
      border: '#fbbf24',
    },
    {
      value: 'SEPAY',
      label: 'Chuyển khoản (VietQR)',
      desc: 'Quét mã QR qua ứng dụng ngân hàng',
      icon: <CreditCard size={20} />,
      color: '#10b981',
      bg: '#ecfdf5',
      border: '#6ee7b7',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Thanh toán</h1>
      <div className="grid md:grid-cols-2 gap-6">

        {/* Form thông tin */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-800">Thông tin giao hàng</h2>
          {[
            { name: 'receiverName', label: 'Họ và tên', type: 'text' },
            { name: 'receiverPhone', label: 'Số điện thoại', type: 'tel' },
          ].map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input name={f.name} type={f.type} value={form[f.name]} onChange={handleChange}
                className="input" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
            <textarea name="receiverAddress" value={form.receiverAddress} onChange={handleChange}
              rows={3} className="input resize-none" />
          </div>
        </div>

        {/* Tóm tắt */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h2 className="font-bold text-gray-800 mb-3">Đơn hàng ({items.length} sản phẩm)</h2>
            {items.map(i => (
              <div key={i.productId} className="flex justify-between text-sm py-2 border-b border-gray-50">
                <span className="text-gray-600 line-clamp-1 flex-1 mr-2">{i.productName} x{i.quantity}</span>
                <span className="font-medium text-gray-900 flex-shrink-0">{formatVnd(i.unitPrice * i.quantity)}</span>
              </div>
            ))}

            <div className="py-3 border-b border-gray-50">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Tạm tính</span>
                <span>{formatVnd(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600 font-medium">
                  <span>Giảm giá ({voucher.discountPercent}%)</span>
                  <span>-{formatVnd(discount)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between font-bold text-amber-600 text-base mt-3">
              <span>Tổng cộng</span>
              <span>{formatVnd(finalAmount)}</span>
            </div>
          </div>

          {/* Mã giảm giá */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h2 className="font-bold text-gray-800 mb-3">Mã giảm giá</h2>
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
          </div>

          {/* Phương thức thanh toán */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h2 className="font-bold text-gray-800 mb-3">Phương thức thanh toán</h2>
            <div className="space-y-3">
              {paymentOptions.map(opt => (
                <label
                  key={opt.value}
                  onClick={() => setPaymentMethod(opt.value)}
                  className="flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-200"
                  style={{
                    borderColor: paymentMethod === opt.value ? opt.border : '#e5e7eb',
                    backgroundColor: paymentMethod === opt.value ? opt.bg : '#fff',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.value}
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                    className="sr-only"
                  />
                  {/* Custom radio circle */}
                  <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                    style={{
                      borderColor: paymentMethod === opt.value ? opt.color : '#d1d5db',
                    }}>
                    {paymentMethod === opt.value && (
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
                    )}
                  </div>
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: paymentMethod === opt.value ? opt.color : '#f3f4f6',
                      color: paymentMethod === opt.value ? '#fff' : '#9ca3af',
                    }}>
                    {opt.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: paymentMethod === opt.value ? opt.color : '#374151' }}>
                      {opt.label}
                    </p>
                    <p className="text-xs text-gray-500">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button onClick={handlePlaceOrder} disabled={loading || submitted}
            className="btn-primary w-full py-3 text-base">
            {submitted ? 'Đã gửi đơn hàng...' : loading ? 'Đang xử lý...' : paymentMethod === 'COD'
              ? `Đặt hàng COD ${formatVnd(finalAmount)}`
              : `Thanh toán VietQR ${formatVnd(finalAmount)}`
            }
          </button>
        </div>
      </div>
    </div>
  );
}
