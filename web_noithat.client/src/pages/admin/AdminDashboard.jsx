// src/pages/admin/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import { ShoppingBag, CalendarDays, Package, TrendingUp, ArrowUpRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import apiClient from '../../api/client';
import { formatVnd } from '../../utils/format';

function StatCard({ icon: Icon, label, value, sub, color = 'amber', to }) {
  const colors = {
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <Link to={to} className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={22} />
        </div>
        <ArrowUpRight size={18} className="text-gray-300 group-hover:text-amber-500 transition-colors" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    // Fetch stats (mock nếu API chưa có)
    apiClient.get('/admin/stats').then(r => setStats(r.data)).catch(() =>
      setStats({ totalRevenue: 48_500_000, totalOrders: 127, pendingAppointments: 8, totalProducts: 24 })
    );
    apiClient.get('/orders?pageSize=5').then(r => setRecentOrders(r.data.items ?? [])).catch(() => setRecentOrders([]));
  }, []);

  const STATUS_LABELS = {
    Pending: { label: 'Chờ xác nhận', cls: 'bg-yellow-100 text-yellow-700' },
    Processing: { label: 'Đang xử lý', cls: 'bg-blue-100 text-blue-700' },
    Shipping: { label: 'Đang giao', cls: 'bg-purple-100 text-purple-700' },
    Completed: { label: 'Hoàn thành', cls: 'bg-green-100 text-green-700' },
    Cancelled: { label: 'Đã hủy', cls: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Tổng quan hoạt động hôm nay</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Doanh thu" value={stats ? formatVnd(stats.totalRevenue) : '—'}
          color="green" to="/admin/don-hang" />
        <StatCard icon={ShoppingBag} label="Đơn hàng" value={stats?.totalOrders ?? '—'}
          sub="tổng đơn" color="blue" to="/admin/don-hang" />
        <StatCard icon={CalendarDays} label="Lịch hẹn chờ" value={stats?.pendingAppointments ?? '—'}
          sub="cần xác nhận" color="amber" to="/admin/lich-hen" />
        <StatCard icon={Package} label="Sản phẩm" value={stats?.totalProducts ?? '—'}
          sub="đang bán" color="red" to="/admin/san-pham" />
      </div>

      {/* Chart */}
      {stats?.chartData && stats.chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Biểu đồ doanh thu</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  tickFormatter={(value) => `${value / 1_000_000}M`}
                />
                <Tooltip
                  formatter={(value) => [formatVnd(value), 'Doanh thu']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Đơn hàng gần đây</h2>
          <Link to="/admin/don-hang" className="text-sm text-amber-600 hover:text-amber-700">Xem tất cả</Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <Clock size={32} className="mx-auto mb-2 text-gray-200" />
            <p className="text-sm">Chưa có đơn hàng nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Mã đơn', 'Khách hàng', 'Số tiền', 'Trạng thái', 'Ngày'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map(o => {
                  const st = STATUS_LABELS[o.status] ?? { label: o.status, cls: 'bg-gray-100 text-gray-600' };
                  return (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-mono text-gray-700">#{o.id}</td>
                      <td className="px-5 py-3 text-gray-700">{o.receiverName}</td>
                      <td className="px-5 py-3 font-semibold text-gray-900">{formatVnd(o.finalAmount)}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="px-5 py-3 text-gray-400">{new Date(o.createdAt).toLocaleDateString('vi-VN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
