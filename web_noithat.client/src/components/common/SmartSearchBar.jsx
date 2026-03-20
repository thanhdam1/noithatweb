import { useState, useEffect, useRef } from 'react';
import { Search, X, History, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../../api/search';
import { resolveImage } from '../../utils/imageResolver';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const STORAGE_KEY = 'WOLF_BED_RECENT_SEARCHES';

export default function SmartSearchBar({ onClose }) {
  const [keyword, setKeyword] = useState('');
  const [isFocused, setIsFocused] = useState(true);
  const [recentSearches, setRecentSearches] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const debouncedKeyword = useDebounce(keyword, 300);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    setRecentSearches(saved);

    searchApi.getTrending()
      .then(res => setTrendingSearches(res || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (debouncedKeyword) {
      setLoading(true);
      searchApi.getSuggestions(debouncedKeyword)
        .then(res => setSuggestions(res || []))
        .catch(() => setSuggestions([]))
        .finally(() => setLoading(false));
    } else {
      setSuggestions([]);
    }
  }, [debouncedKeyword]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
        if (onClose) onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const saveRecentSearch = (val) => {
    if (!val) return;
    const updated = [val, ...recentSearches.filter(s => s !== val)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleSearchSubmit = (searchVal) => {
    if (!searchVal.trim()) return;
    saveRecentSearch(searchVal.trim());
    navigate(`/danh-muc?q=${encodeURIComponent(searchVal.trim())}`);
    setIsFocused(false);
    if (onClose) onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchSubmit(keyword);
    }
  };

  const removeRecent = (e, val) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== val);
    setRecentSearches(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  function highlightMatch(text, match) {
    if (!match || !text) return text;
    const parts = text.split(new RegExp(`(${match})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === match.toLowerCase() ? (
            <span key={i} className="text-amber-600 font-bold bg-amber-50 rounded px-0.5">{part}</span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-2xl mx-auto z-50">
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          autoFocus
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Tìm giỏ mây, đèn tre, gương decor..."
          className="w-full border border-stone-200 bg-stone-50 focus:bg-white focus:border-amber-500 rounded-full py-2.5 pl-11 pr-24 text-sm transition-all focus:outline-none focus:ring-4 focus:ring-amber-500/10 shadow-sm"
        />
        {keyword && (
          <button 
            type="button" 
            onClick={() => { setKeyword(''); inputRef.current?.focus(); }} 
            className="absolute right-16 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-full p-1 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        <button
          type="button"
          onClick={() => handleSearchSubmit(keyword)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold py-1.5 px-4 rounded-full transition-colors shadow-sm"
        >
          Tìm
        </button>
      </div>

      {isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-stone-100/50 p-4 z-50 overflow-hidden text-sm animate-in fade-in slide-in-from-top-2 duration-200">
          {!keyword ? (
            <div className="space-y-5">
              {recentSearches.length > 0 && (
                <div>
                  <h4 className="font-semibold text-stone-600 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <History size={14} /> Tìm kiếm gần đây
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((s, idx) => (
                      <span
                        key={idx}
                        onClick={() => handleSearchSubmit(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-full cursor-pointer transition-colors text-xs border border-transparent hover:border-stone-300"
                      >
                        {s}
                        <button 
                          onClick={(e) => removeRecent(e, s)} 
                          className="text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-full p-0.5 ml-1 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {trendingSearches.length > 0 && (
                <div>
                  <h4 className="font-semibold text-stone-600 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-amber-500" /> Xu hướng tìm kiếm
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map((s, idx) => (
                      <span
                        key={idx}
                        onClick={() => handleSearchSubmit(s)}
                        className="px-3 py-1.5 bg-amber-50/50 hover:bg-amber-100/80 text-amber-700 border border-amber-200/60 rounded-full cursor-pointer transition-colors text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1 
              [&::-webkit-scrollbar]:w-1.5 
              [&::-webkit-scrollbar-track]:bg-stone-100/50 [&::-webkit-scrollbar-track]:rounded-full 
              [&::-webkit-scrollbar-thumb]:bg-amber-200/80 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-amber-400"
            >
              {loading ? (
                <div className="py-8 flex flex-col items-center justify-center text-stone-400 gap-2">
                  <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs font-medium">Đang tìm kiếm...</span>
                </div>
              ) : suggestions.length > 0 ? (
                <div className="space-y-1">
                  <h4 className="font-semibold text-stone-500 text-[11px] uppercase tracking-wider mb-2 px-1 sticky top-0 bg-white/95 backdrop-blur-sm py-1 z-10 border-b border-stone-50">Sản phẩm gợi ý</h4>
                  {suggestions.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        saveRecentSearch(keyword);
                        navigate(`/san-pham/${p.slug}`);
                        setIsFocused(false);
                        if (onClose) onClose();
                      }}
                      className="group flex items-center gap-3 p-2 hover:bg-amber-50/50 rounded-xl cursor-pointer transition-all duration-200 border border-transparent hover:border-amber-100"
                    >
                      <div className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-stone-100 border border-stone-200/60 group-hover:border-amber-200/80 transition-colors">
                        <img
                          src={resolveImage(p.imageUrl, `https://placehold.co/48x48/e8d5bc/5c3d1e?text=SP`)}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="font-medium text-stone-800 text-sm truncate group-hover:text-amber-900 transition-colors">
                          {highlightMatch(p.name, keyword)}
                        </p>
                        <div className="mt-0.5">
                          {p.salePrice ? (
                            <div className="flex items-center gap-2">
                              <span className="text-red-500 font-bold text-xs tracking-tight">{(p.salePrice).toLocaleString()}đ</span>
                              <span className="text-stone-400 line-through text-[10px] decoration-stone-300">{(p.price).toLocaleString()}đ</span>
                            </div>
                          ) : (
                            <span className="text-stone-600 font-semibold text-xs tracking-tight">{(p.price).toLocaleString()}đ</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-stone-500 gap-2">
                  <Search size={24} className="text-stone-300 mb-1" />
                  <p className="text-sm font-medium">Không tìm thấy sản phẩm nào</p>
                  <p className="text-xs text-stone-400">Thử tìm với từ khóa chung chung hơn xem sao</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
