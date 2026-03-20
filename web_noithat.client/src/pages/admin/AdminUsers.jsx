import { useState, useEffect } from 'react';
import { Lock, Unlock, Search, ShieldAlert } from 'lucide-react';
import apiClient from '../../api/client';
import toast from 'react-hot-toast';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchUsers = () => {
        setLoading(true);
        apiClient.get('/admin/users')
            .then(res => setUsers(res.data))
            .catch(() => toast.error('Không thể tải danh sách người dùng'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleLock = async (id, name, isLocked) => {
        const action = isLocked ? 'Mở khóa' : 'Khóa';
        if (!confirm(`Bạn có chắc muốn ${action.toLowerCase()} tài khoản của ${name}?`)) return;

        try {
            const res = await apiClient.put(`/admin/users/${id}/toggle-lock`);
            toast.success(res.data.message);
            setUsers(prev => prev.map(u => u.id === id ? { ...u, isLocked: res.data.isLocked } : u));
        } catch {
            toast.error('Có lỗi xảy ra, vui lòng thử lại');
        }
    };

    const filteredUsers = users.filter(u =>
        u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Người dùng</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Quản lý tài khoản khách hàng</p>
                </div>

                <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm theo tên, email..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="input pl-10 w-full sm:w-64"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <ShieldAlert size={40} className="mx-auto mb-3 text-gray-200" />
                        <p>Không tìm thấy người dùng nào</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-600">Khách hàng</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-600">Ngày đăng ký</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-600">Trạng thái</th>
                                    <th className="px-6 py-4 text-right font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredUsers.map(u => (
                                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold border border-indigo-100">
                                                    {u.fullName?.[0] ?? 'U'}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{u.fullName}</p>
                                                    <p className="text-xs text-gray-500">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${u.isLocked ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                                                {u.isLocked ? <Lock size={12} /> : <Unlock size={12} />}
                                                {u.isLocked ? 'Đã khóa' : 'Hoạt động'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => toggleLock(u.id, u.fullName, u.isLocked)}
                                                className={`p-2 rounded-lg transition-colors border ${u.isLocked ? 'text-green-600 hover:bg-green-50 border-transparent hover:border-green-200' : 'text-red-600 hover:bg-red-50 border-transparent hover:border-red-200'}`}
                                                title={u.isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                                            >
                                                {u.isLocked ? <Unlock size={18} /> : <Lock size={18} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
