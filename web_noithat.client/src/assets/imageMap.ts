/**
 * imageMap.ts
 * ─────────────────────────────────────────────────────────────
 * Import tất cả ảnh local từ thư mục assets và export ra
 * các map được đánh index để imageResolver.ts sử dụng.
 * ─────────────────────────────────────────────────────────────
 */

// ── Story Banner ──────────────────────────────────────────────
import story1 from './story/story1.webp';
import story2 from './story/story2.jpg';
import story3 from './story/story3.webp';
import story4 from './story/story4.webp';

// ── Giỏ & Khay Đựng Đồ ──────────────────────────────────────
import gio1 from './giosach/gio1.webp';
import gio2 from './giosach/gio2.webp';
import gio3 from './giosach/gio3.webp';
import gio4 from './giosach/gio4.webp';
import gio5 from './giosach/gio5.webp';
import gio6 from './giosach/gio6.webp';
import gio8 from './giosach/gio8.webp';
import gio9 from './giosach/gio9.webp';
import g10 from './giosach/g10.webp';
import gio19 from './giosach/gio19.webp';

// ── Đèn Mây Tre Trang Trí ────────────────────────────────────
import den1 from './den/den1.webp';
import den2 from './den/den2.png';
import den3 from './den/den3.png';
import den4 from './den/den4.jpg';
import den5 from './den/den5.jpg';
import den6 from './den/den6.png';
import den7 from './den/den7.png';
import den8 from './den/den8.png';
import den9 from './den/den9.webp';
import den10 from './den/den10.jpg';
import den11 from './den/den11.webp';
import den12 from './den/den11-1.webp';
import den13 from './den/den11-2.webp';

// ── Đồ Nội Thất Tự Nhiên ────────────────────────────────────
import ghemay from './dotunhien/ghemay.webp';
import ghegap from './dotunhien/ghenua.webp'; // ghegap.webp không tồn tại, dùng ghenua thay thế
import ghenua from './dotunhien/ghenua.webp';
import tutre from './dotunhien/tutre.webp';
import ketre from './dotunhien/ketre.jpg';
import daugiuong from './dotunhien/daugiuong.jpg';
import giatreo from './dotunhien/giatreo.jpg';
import kemay1 from './dotunhien/kemay1.jpg';

// ── Phụ Kiện Thời Trang Thủ Công ────────────────────────────
import tui1 from './phukien/tui1.webp';
import tui2 from './phukien/tui2.webp';
import tui3 from './phukien/tui3.webp';
import tui4 from './phukien/tui4.webp';
import tui5 from './phukien/tui5.webp';
import tui6 from './phukien/tui6.webp';
import nontre from './phukien/nontre.webp';
import bongtai1 from './phukien/bongtai1.webp';
import keptoc from './phukien/keptoc.webp';
import luocgo from './phukien/luocgo.webp';

// ── Gương Trang Trí ──────────────────────────────────────────
import guong1 from './guong/guong1.webp';
import guong2 from './guong/guong2.webp';
import guong3 from './guong/guong3.webp';
import guong4 from './guong/guong4.webp';
import guong5 from './guong/guong5.webp';

// ── Kệ & Giá Treo Decor ─────────────────────────────────────
import ke1 from './ke/ke1.webp';
import ke2 from './ke/ke2.webp';
import ke3 from './ke/ke3.webp';
import ke4 from './ke/ke4.webp';
import ke5 from './ke/ke5.webp';

// ════════════════════════════════════════════════════════════
// Export maps (1-based index cho imageResolver)
// ════════════════════════════════════════════════════════════

/** Category thumbnail images (index = SortOrder 1-10) */
export const catImages: Record<number, string> = {
  1: gio1, // Giỏ & Khay Đựng Đồ
  2: den1,    // Đèn Mây Tre Trang Trí
  3: ghemay,     // Đồ Nội Thất Tự Nhiên
  4: tui1,       // Phụ Kiện Thời Trang Thủ Công
  5: guong1, // Gương Trang Trí
  6: ke1,        // Kệ & Giá Treo Decor
  7: den5,       // Trang Trí Tường
  8: kemay1,     // Lọ Hoa & Chậu Cây Decor
  9: g10,        // Quà Tặng Thủ Công
  10: gio19,      // Bộ Sưu Tập
};

/** Product main images (index = product slot 1-21 in seeder order) */
export const productMainImages: Record<number, string> = {
  // ── 1. Giỏ & Khay ──────────────────────────────────────
  1: gio1,// Giỏ Lục Bình Oval Size L
  2: gio2,      // Khay Tre 3 Ngăn
  3: gio3,   // Giỏ Mây Tròn Đựng Cây

  // ── 2. Đèn Mây Tre ─────────────────────────────────────
  4: den1,    // Đèn Thả LOTUS
  5: den2,      // Đèn Bàn BAMBOO DESK


  // ── 3. Đồ Nội Thất ─────────────────────────────────────
  6: ghemay,    // Bàn Cà Phê Gỗ Tràm SLAB
  7: ghenua,    // Ghế Bập Bênh Tre ROCKING

  // ── 4. Phụ Kiện ────────────────────────────────────────
  8: tui1,      // Túi Xách Cói COASTAL
  9: nontre,    // Nón Cói BLOOM

  // ── 5. Gương ───────────────────────────────────────────
  10: guong1,    // Gương Tròn BOHO CIRCLE
  11: guong2,    // Gương Đa Giác HEXAGON

  // ── 6. Kệ & Giá Treo ──────────────────────────────────
  12: ke1,       // Kệ Gỗ Nổi FLOAT OAK 80cm
  13: ke2,       // Giá Treo Quần Áo Tre RACK BAMBOO

  // ── 7. Trang Trí Tường ────────────────────────────────
  14: den6,      // Macramé BOHO WALL
  15: den7,      // Phù Điêu Gỗ FLORA

  // ── 8. Lọ Hoa & Chậu Cây ─────────────────────────────
  16: kemay1,    // Lọ Gốm WABI-SABI
  17: gio4,      // Chậu Xi Măng Set 3

  // ── 9. Quà Tặng ───────────────────────────────────────
  18: g10,       // Set Quà GIFT BOX Premium
  19: gio5,      // Hộp Quà Cưới WEDDING BASKET

  // ── 10. Bộ Sưu Tập ────────────────────────────────────
  20: gio19,     // BST Tết 2025 SPRING
  21: den3,   // BST Mùa Hè OCEAN BREEZE
};

/** Sub-images cho từng product (mảng URL theo thứ tự SortOrder) */
export const productSubImages: Record<number, string[]> = {
  1: [gio1, gio6],
  2: [gio2, gio8],
  3: [gio3],
  4: [den1, den4, den8],
  5: [den2, den9],
  6: [ghemay, daugiuong, ghegap],
  7: [ghenua, ghegap],
  8: [tui1, tui2, tui3],
  9: [nontre, tui4],
  10: [guong1, guong3, guong4],
  11: [guong2, guong5],
  12: [ke1, ke3],
  13: [ke2, ke4],
  14: [den5, den6, den10],
  15: [den7, den8],
  16: [kemay1, tutre, ketre],
  17: [gio8, gio9],
  18: [g10, giatreo, kemay1],
  19: [gio5, gio6],
  20: [gio19, g10, den3, den4],
  21: [den3, den10],
  22: [den12, den13]
};

// Re-export raw images for direct use if needed
export {
  gio1, gio2, gio3, gio4, gio5, gio6, gio8, gio9, g10, gio19,
  den1, den2, den3, den4, den5, den6, den7, den8, den9, den10, den11, den12, den13,
  ghemay, ghegap, ghenua, tutre, ketre, daugiuong, giatreo, kemay1,
  tui1, tui2, tui3, tui4, tui5, tui6, nontre, bongtai1, keptoc, luocgo,
  guong1, guong2, guong3, guong4, guong5,
  ke1, ke2, ke3, ke4, ke5,
  story1, story2, story3, story4,
};
