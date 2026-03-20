// src/pages/LoginPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '../store/authStore';
import apiClient from '../api/client';
import toast from 'react-hot-toast';

export default function LoginPage() {
   const [isRegister, setIsRegister] = useState(false);
   const [form, setForm] = useState({ fullName: '', email: '', password: '' });
   const [loading, setLoading] = useState(false);
   const { login } = useAuthStore();
   const navigate = useNavigate();

   function handleChange(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })); }

   async function handleSubmit(e) {
      e.preventDefault();
      setLoading(true);
      try {
         const endpoint = isRegister ? '/auth/register' : '/auth/login';
         const res = await apiClient.post(endpoint, form);
         login(res.data);
         toast.success(isRegister ? 'Đăng ký thành công!' : 'Đăng nhập thành công!');
         navigate(res.data.role === 'Admin' ? '/admin' : '/');
      } catch (err) {
         toast.error(err.response?.data?.message ?? 'Email hoặc mật khẩu không đúng');
      } finally {
         setLoading(false);
      }
   }

   async function handleGoogleSuccess(credentialResponse) {
      setLoading(true);
      try {
         const res = await apiClient.post('/auth/google', {
            idToken: credentialResponse.credential,
         });
         login(res.data);
         toast.success('Đăng nhập bằng Google thành công!');
         navigate(res.data.role === 'Admin' ? '/admin' : '/');
      } catch (err) {
         toast.error(err.response?.data?.message ?? 'Đăng nhập Google thất bại');
      } finally {
         setLoading(false);
      }
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center px-4">
         <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 space-y-6">
            {/* Logo */}
            <div className="text-center">
               <span className="text-4xl">🏮</span>
               <h1 className="mt-2 text-2xl font-bold text-gray-900">Nội Thất Thủ Công</h1>
               <p className="text-gray-500 text-sm mt-1">{isRegister ? 'Tạo tài khoản mới' : 'Đăng nhập tài khoản'}</p>
            </div>

            {/* Tabs */}
            <div className="flex rounded-xl bg-gray-100 p-1">
               {[{ key: false, label: 'Đăng nhập' }, { key: true, label: 'Đăng ký' }].map(t => (
                  <button key={String(t.key)} onClick={() => setIsRegister(t.key)}
                     className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all
                ${isRegister === t.key ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                     {t.label}
                  </button>
               ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
               {isRegister && (
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                     <input name="fullName" type="text" value={form.fullName} onChange={handleChange}
                        required placeholder="Nguyễn Văn A" className="input" />
                  </div>
               )}
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                     required placeholder="your@email.com" className="input" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                  <input name="password" type="password" value={form.password} onChange={handleChange}
                     required placeholder="••••••••" className="input" />
               </div>
               <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? 'Đang xử lý...' : (isRegister ? 'Tạo tài khoản' : 'Đăng nhập')}
               </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
               <div className="flex-1 h-px bg-gray-200" />
               <span className="text-xs text-gray-400 uppercase">hoặc</span>
               <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Google Login Button */}
            <div className="flex justify-center">
               <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Đăng nhập Google thất bại')}
                  theme="outline"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                  width="100%"
               />
            </div>
         </div>
      </div>
   );
}
