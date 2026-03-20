/**
 * imageResolver.ts
 * ─────────────────────────────────────────────────────────────
 * Ánh xạ đường dẫn ảnh từ DB (vd: "/assets/giosach/gio1.webp")
 * sang URL bundled của Vite (tương thích cache-busting & CDN).
 *
 * Dùng thay cho trực tiếp dùng chuỗi từ DB, bởi vì Vite xử lý
 * ảnh với hash trong build production.
 * ─────────────────────────────────────────────────────────────
 */

import {
  gio1, gio2, gio3, gio4, gio5, gio6, gio8, gio9, g10, gio19,
  den1, den2, den3, den4, den5, den6, den7, den8, den9, den10,
  ghemay, ghegap, ghenua, tutre, ketre, daugiuong, giatreo, kemay1,
  tui1, tui2, tui3, tui4,
  nontre,
  guong1, guong2, guong3, guong4, guong5,
  ke1, ke2, ke3, ke4,
  story1, story2, story3, story4,
} from '../assets/imageMap';

// Bảng mapping đường dẫn DB → URL bundled Vite
// Lưu ý: DB seeder lưu đuôi .webp cho tất cả, nên cần map cả key .webp
// lẫn key đúng extension thực tế trên đĩa.
const DB_PATH_MAP: Record<string, string> = {
  // ── Giỏ & Khay (giosach) ──────────────────────────────
  '/assets/giosach/gio1.webp': gio1,
  '/assets/giosach/gio2.webp': gio2,
  '/assets/giosach/gio3.webp': gio3,
  '/assets/giosach/gio4.webp': gio4,
  '/assets/giosach/gio5.webp': gio5,
  '/assets/giosach/gio6.webp': gio6,
  '/assets/giosach/gio7.webp': gio8,  // gio7 không tồn tại, dùng gio8 thay thế
  '/assets/giosach/gio8.webp': gio8,
  '/assets/giosach/gio9.webp': gio9,
  '/assets/giosach/g10.webp': g10,
  '/assets/giosach/gio19.webp': gio19,

  // ── Đèn (den) ─────────────────────────────────────────
  '/assets/den/den1.webp': den1,
  '/assets/den/den2.webp': den2,  // DB lưu .webp
  '/assets/den/den2.png': den2,  // file thực tế .png
  '/assets/den/den3.webp': den3,
  '/assets/den/den3.png': den3,
  '/assets/den/den4.webp': den4,
  '/assets/den/den4.jpg': den4,
  '/assets/den/den5.webp': den5,
  '/assets/den/den5.jpg': den5,
  '/assets/den/den6.webp': den6,
  '/assets/den/den6.png': den6,
  '/assets/den/den7.webp': den7,
  '/assets/den/den7.png': den7,
  '/assets/den/den8.webp': den8,
  '/assets/den/den8.png': den8,
  '/assets/den/den9.webp': den9,
  '/assets/den/den10.jpg': den10,

  // ── Đồ Tự Nhiên (dotunhien) ───────────────────────────
  '/assets/dotunhien/ghemay.webp': ghemay,
  '/assets/dotunhien/ghegap.webp': ghegap,
  '/assets/dotunhien/ghenua.webp': ghenua,
  '/assets/dotunhien/tutre.webp': tutre,
  '/assets/dotunhien/ketre.webp': ketre,  // DB lưu .webp
  '/assets/dotunhien/ketre.jpg': ketre,  // file thực tế .jpg
  '/assets/dotunhien/daugiuong.webp': daugiuong,
  '/assets/dotunhien/daugiuong.jpg': daugiuong,
  '/assets/dotunhien/giatreo.webp': giatreo,
  '/assets/dotunhien/giatreo.jpg': giatreo,
  '/assets/dotunhien/kemay1.webp': kemay1,
  '/assets/dotunhien/kemay1.jpg': kemay1,

  // ── Phụ Kiện (phukien) ────────────────────────────────
  '/assets/phukien/tui1.webp': tui1,
  '/assets/phukien/tui2.webp': tui2,
  '/assets/phukien/tui3.webp': tui3,
  '/assets/phukien/tui4.webp': tui4,
  '/assets/phukien/nontre.webp': nontre,

  // ── Gương (guong) ─────────────────────────────────────
  '/assets/guong/guong1.webp': guong1,
  '/assets/guong/guong2.webp': guong2,
  '/assets/guong/guong3.webp': guong3,
  '/assets/guong/guong4.webp': guong4,
  '/assets/guong/guong5.webp': guong5,

  // ── Kệ (ke) ──────────────────────────────────────────
  '/assets/ke/ke1.webp': ke1,
  '/assets/ke/ke2.webp': ke2,
  '/assets/ke/ke3.webp': ke3,
  '/assets/ke/ke4.webp': ke4,

  // ── Story ──────────────────────────────────────────
  '/assets/story/story1.webp': story1,
  '/assets/story/story2.jpg': story2,
  '/assets/story/story3.webp': story3,
  '/assets/story/story4.webp': story4,
};

/**
 * Resolve đường dẫn ảnh từ DB → URL có thể dùng trong <img src>.
 *
 * - Nếu là URL tuyệt đối (http/https) → trả về nguyên vẹn
 * - Nếu có trong bảng mapping  → trả về URL bundled Vite
 * - Fallback      → trả về đường dẫn gốc
 *
 * @param dbPath  Đường dẫn từ DB, vd: "/assets/giosach/gio1.webp"
 * @param fallback URL mặc định nếu không tìm thấy (tuỳ chọn)
 */
export function resolveImage(dbPath?: string | null, fallback?: string): string {
  if (!dbPath) return fallback ?? 'https://placehold.co/800x800/d4a574/fff?text=No+Image';
  if (dbPath.startsWith('http://') || dbPath.startsWith('https://')) return dbPath;
  return DB_PATH_MAP[dbPath] ?? fallback ?? dbPath;
}

/**
 * Resolve ảnh category từ DB sortOrder (1-based).
 * Dùng khi chỉ có sortOrder chứ không có imageUrl.
 */
export function resolveCatImageBySortOrder(sortOrder: number): string {
  const catImages: Record<number, string> = {
    1: gio1,   // Giỏ & Khay Đựng Đồ
    2: den1, // Đèn Mây Tre Trang Trí
    3: ghemay,   // Đồ Nội Thất Tự Nhiên
    4: tui1,   // Phụ Kiện Thời Trang Thủ Công
    5: guong1,   // Gương Trang Trí
    6: ke1,      // Kệ & Giá Treo Decor
    7: den5,     // Trang Trí Tường
    8: kemay1,   // Lọ Hoa & Chậu Cây Decor
    9: g10,      // Quà Tặng Thủ Công
    10: gio19,    // Bộ Sưu Tập
  };
  return catImages[sortOrder]
    ?? `https://placehold.co/400x300/e8d5bc/5c3d1e?text=cat${sortOrder}`;
}
