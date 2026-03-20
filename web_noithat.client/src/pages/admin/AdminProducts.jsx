// src/pages/admin/AdminProducts.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, X, Loader2 } from 'lucide-react';
import apiClient from '../../api/client';
import { formatVnd } from '../../utils/format';
import { resolveImage } from '../../utils/imageResolver';
import toast from 'react-hot-toast';

// ── Image Dropzone Component ──────────────────────────────────
function ImageDropzone({ imageUrl, onUploaded, onRemove }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleUpload = useCallback(async (file) => {
    if (!file) return;
    // Validate client-side
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error('Chỉ chấp nhận file ảnh JPG, PNG, WebP, GIF');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File quá lớn. Giới hạn 5MB.');
      return;
    }

    // Preview local
    setPreview(URL.createObjectURL(file));
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUploaded(res.data.url);
      toast.success('Tải ảnh lên thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Lỗi khi tải ảnh lên');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  }, [onUploaded]);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleUpload(file);
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    handleUpload(file);
    e.target.value = ''; // reset để cho phép chọn lại cùng file
  }

  const displayUrl = imageUrl ? resolveImage(imageUrl) : preview;

  if (displayUrl) {
    return (
      <div className="relative w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-50" style={{ maxHeight: 220 }}>
        <img src={displayUrl} alt="Preview" className="w-full h-48 object-contain" />
        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <Loader2 size={28} className="animate-spin text-amber-500" />
          </div>
        )}
        {!uploading && (
          <button
            type="button"
            onClick={() => { setPreview(null); onRemove(); }}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-md"
          >
            <X size={14} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${dragging
          ? 'border-amber-400 bg-amber-50 scale-[1.01]'
          : 'border-gray-300 bg-gray-50 hover:border-amber-400 hover:bg-amber-50/50'
        }`}
    >
      <Upload size={28} className={dragging ? 'text-amber-500' : 'text-gray-400'} />
      <p className="text-sm font-medium text-gray-500">
        {dragging ? 'Thả ảnh vào đây...' : 'Kéo thả ảnh vào đây hoặc click để chọn'}
      </p>
      <p className="text-xs text-gray-400">JPG, PNG, WebP, GIF · Tối đa 5MB</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileSelect}
      />
    </div>
  );
}

const EMPTY_FORM = {
  name: '', slug: '', description: '', price: '', salePrice: '', isOnSale: false,
  categoryId: '', material: '', style: '', color: '',
  lengthCm: '', widthCm: '', heightCm: '', weightKg: '', stock: '',
  mainImageUrl: '',
};

function slugify(text) {
  return text.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const PAGE_SIZE = 10;

  const fetchProducts = () => {
    apiClient.get(`/products?page=${page}&pageSize=${PAGE_SIZE}${search ? `&q=${search}` : ''}`)
      .then(r => { setProducts(r.data.items ?? []); setTotal(r.data.total ?? 0); })
      .catch(() => { });
  };

  useEffect(() => { fetchProducts(); }, [page, search]);
  useEffect(() => {
    apiClient.get('/categories').then(r => setCategories(r.data ?? [])).catch(() => { });
  }, []);

  function openCreate() { setForm(EMPTY_FORM); setEditId(null); setModal('edit'); }
  function openEdit(p) {
    setForm({
      name: p.name, slug: p.slug, description: p.description ?? '',
      price: p.price, salePrice: p.salePrice ?? '', isOnSale: p.isOnSale,
      categoryId: p.categoryId ?? '', material: p.material, style: p.style,
      color: p.color, lengthCm: p.lengthCm ?? '', widthCm: p.widthCm ?? '',
      heightCm: p.heightCm ?? '', weightKg: p.weightKg ?? '', stock: p.stock,
      mainImageUrl: p.mainImageUrl,
    });
    setEditId(p.id);
    setModal('edit');
  }

  function handleFormChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => {
      const next = { ...f, [name]: type === 'checkbox' ? checked : value };
      if (name === 'name' && !editId) next.slug = slugify(value);
      return next;
    });
  }

  async function handleSave() {
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price), salePrice: form.salePrice ? Number(form.salePrice) : null,
        categoryId: Number(form.categoryId), stock: Number(form.stock),
        lengthCm: form.lengthCm ? Number(form.lengthCm) : null,
        widthCm: form.widthCm ? Number(form.widthCm) : null,
        heightCm: form.heightCm ? Number(form.heightCm) : null,
        weightKg: form.weightKg ? Number(form.weightKg) : null,
      };
      if (editId) await apiClient.put(`/products/${editId}`, payload);
      else await apiClient.post('/products', payload);
      toast.success(editId ? 'Cập nhật thành công!' : 'Tạo sản phẩm thành công!');
      setModal(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Xóa sản phẩm "${name}"?`)) return;
    try {
      await apiClient.delete(`/products/${id}`);
      toast.success('Đã xóa sản phẩm');
      fetchProducts();
    } catch { toast.error('Không thể xóa'); }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Quản lý sản phẩm</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> Thêm sản phẩm
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Tìm kiếm sản phẩm..." className="input pl-9 text-sm" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Sản phẩm', 'Danh mục', 'Giá', 'Tồn kho', 'Trạng thái', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={resolveImage(p.mainImageUrl)} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0" loading="lazy" />
                      <div>
                        <p className="font-medium text-gray-800 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{p.category?.name}</td>
                  <td className="px-5 py-3">
                    {p.isOnSale && p.salePrice ? (
                      <div>
                        <span className="font-semibold text-red-600">{formatVnd(p.salePrice)}</span>
                        <span className="text-gray-400 line-through text-xs ml-1">{formatVnd(p.price)}</span>
                      </div>
                    ) : <span className="font-semibold text-gray-800">{formatVnd(p.price)}</span>}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`font-medium ${p.stock <= 5 ? 'text-red-500' : 'text-gray-700'}`}>{p.stock}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isActive !== false ? 'Đang bán' : 'Ẩn'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.name)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Chưa có sản phẩm nào</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 py-4 border-t border-gray-100">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium ${p === page ? 'bg-amber-500 text-white' : 'border border-gray-200 hover:border-amber-400'}`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal Create/Edit */}
      {modal === 'edit' && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5">
            <h2 className="text-lg font-bold text-gray-900">{editId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>

            <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'name', label: 'Tên sản phẩm *', col: 2 },
                { name: 'slug', label: 'Slug URL *', col: 2 },
                { name: 'price', label: 'Giá gốc (VNĐ) *', type: 'number' },
                { name: 'salePrice', label: 'Giá sale (VNĐ)', type: 'number' },
                { name: 'stock', label: 'Tồn kho *', type: 'number' },
                { name: 'material', label: 'Chất liệu' },
                { name: 'style', label: 'Phong cách' },
                { name: 'color', label: 'Màu sắc' },
                { name: 'lengthCm', label: 'Dài (cm)', type: 'number' },
                { name: 'widthCm', label: 'Rộng (cm)', type: 'number' },
                { name: 'heightCm', label: 'Cao (cm)', type: 'number' },
                { name: 'weightKg', label: 'Khối lượng (kg)', type: 'number' },
              ].map(f => (
                <div key={f.name} className={f.col === 2 ? 'col-span-2' : ''}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  <input name={f.name} type={f.type ?? 'text'} value={form[f.name]} onChange={handleFormChange} className="input text-sm" />
                </div>
              ))}

              {/* Category select */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Danh mục *</label>
                <select name="categoryId" value={form.categoryId} onChange={handleFormChange} className="input text-sm">
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* isOnSale */}
              <div className="flex items-center gap-2 mt-2">
                <input type="checkbox" name="isOnSale" checked={form.isOnSale} onChange={handleFormChange} className="accent-amber-500 w-4 h-4" id="isOnSale" />
                <label htmlFor="isOnSale" className="text-sm text-gray-700">Đang sale</label>
              </div>

              {/* Image Dropzone */}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Ảnh sản phẩm chính</label>
                <ImageDropzone
                  imageUrl={form.mainImageUrl}
                  onUploaded={(url) => setForm(f => ({ ...f, mainImageUrl: url }))}
                  onRemove={() => setForm(f => ({ ...f, mainImageUrl: '' }))}
                />
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Mô tả</label>
                <textarea name="description" value={form.description} onChange={handleFormChange} rows={3} className="input text-sm resize-none" />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 btn-outline">Hủy</button>
              <button onClick={handleSave} disabled={loading} className="flex-1 btn-primary">
                {loading ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
