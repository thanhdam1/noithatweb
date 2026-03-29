import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { formatVnd } from '../utils/format';
import toast from 'react-hot-toast';
import SuccessModal from '../components/common/SuccessModal';
import apiClient from '../api/client';

export default function PaymentPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isCanceling, setIsCanceling] = useState(false);

    const orderId = searchParams.get('orderId');
    const amount = searchParams.get('amount') || 0;

    useEffect(() => {
        if (!orderId) return;

        const interval = setInterval(async () => {
            try {
                const res = await apiClient.get(`/orders/code/${orderId}/status`);
                if (res.data.isPaid) {
                    clearInterval(interval);
                    setShowSuccessModal(true);
                }
            } catch (err) {
                // Ignore API errors while polling
            }
        }, 3000); // Check every 3 seconds

        return () => clearInterval(interval);
    }, [orderId]);

    async function handleCancel() {
        if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này không? Đơn hàng sẽ bị hủy hoàn toàn.')) return;
        setIsCanceling(true);
        try {
            await apiClient.delete(`/orders/code/${orderId}/drop`);
            toast.success('Đã hủy đơn hàng');
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi hủy đơn');
        } finally {
            setIsCanceling(false);
        }
    }

    const bankId = 'MB';
    const accountNo = '0352052436';
    const accountName = 'TRAN THANH DAM';

    // Xử lý tạo URL QR
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.jpg?amount=${amount}&addInfo=${orderId}&accountName=${encodeURIComponent(accountName)}`;

    return (
        <div className="py-10 px-4 flex items-center justify-center">
            <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Quét mã để thanh toán</h1>
                <p className="text-gray-500 mb-6">Sử dụng tính năng QR Pay trong ứng dụng ngân hàng của bạn</p>

                <div className="bg-gray-100 p-4 rounded-xl flex justify-center mb-6 border-2 border-dashed border-gray-300">
                    <img src={qrUrl} alt="Trang thanh toán QR" className="w-64 h-64 object-contain rounded-lg" />
                </div>

                <div className="space-y-3 mb-8 text-left bg-blue-50 p-5 rounded-xl text-sm border border-blue-100 text-blue-900 shadow-sm">
                    <div className="flex justify-between border-b border-blue-100 pb-2">
                        <span className="text-blue-700">Ngân hàng:</span>
                        <strong className="font-semibold">{bankId}</strong>
                    </div>
                    <div className="flex justify-between border-b border-blue-100 pb-2">
                        <span className="text-blue-700">Số tài khoản:</span>
                        <strong className="font-bold text-base tracking-wider">{accountNo}</strong>
                    </div>
                    <div className="flex justify-between border-b border-blue-100 pb-2 flex-col sm:flex-row gap-1">
                        <span className="text-blue-700">Tên tài khoản:</span>
                        <strong className="font-semibold uppercase text-right">{accountName}</strong>
                    </div>
                    <div className="flex justify-between border-b border-blue-100 pb-2">
                        <span className="text-blue-700">Số tiền:</span>
                        <strong className="text-rose-600 font-bold text-lg">{formatVnd(amount)}</strong>
                    </div>
                    <div className="flex justify-between flex-col sm:flex-row gap-1 pt-1">
                        <span className="text-blue-700">Nội dung chuyển khoản:</span>
                        <strong className="text-amber-900 bg-amber-100 px-2 py-1 rounded font-mono text-base uppercase text-right tracking-widest">{orderId}</strong>
                    </div>
                </div>

                <p className="text-sm text-gray-500 mb-6 italic px-2">Đơn hàng của bạn sẽ tự động được hệ thống xác nhận ngay lập tức sau khi chuyển khoản thành công. Vui lòng giữ nguyên trang này.</p>

                <button 
                    onClick={handleCancel} 
                    disabled={isCanceling}
                    className="btn-outline w-full py-4 text-base font-bold text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 transition-all"
                >
                    {isCanceling ? 'Đang hủy...' : 'Hủy đơn hàng'}
                </button>
            </div>
            
            <SuccessModal 
                isOpen={showSuccessModal} 
                onClose={() => {
                    setShowSuccessModal(false);
                    navigate('/don-hang-cua-toi');
                }}
                title="Thanh toán thành công!"
                message="Chúng tôi đã nhận được thanh toán của bạn. Đơn hàng đang được xử lý và sẽ sớm được giao."
            />
        </div>
    );
}
