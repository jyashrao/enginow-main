import React, { useState, useCallback, useRef, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CATEGORIES = [
  { key: 'course',     label: 'Courses',     icon: '🎓' },
  { key: 'resource',   label: 'Resources',   icon: '📂' },
  { key: 'blog',       label: 'Blog',        icon: '📝' },
  { key: 'topic',      label: 'Topics',      icon: '🏷️' },
  { key: 'instructor', label: 'Instructors', icon: '👤' },
];

const POPULAR_TAGS = [
  'React', 'Python', 'Data Science', 'Node.js',
  'System Design', 'DSA', 'Next.js', 'DevOps',
];

const dropdownVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.98 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', damping: 25, stiffness: 300 },
  },
  exit: {
    opacity: 0, y: -4, scale: 0.97,
    transition: { duration: 0.15, ease: [0.4, 0, 1, 1] },
  },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.035, delayChildren: 0.04 } },
};

const resultItemVariant = {
  hidden:  { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring', damping: 28, stiffness: 280 } },
};

const popularTagVariant = {
  hidden:  { opacity: 0, scale: 0.88 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', damping: 20, stiffness: 260 } },
};

const popularContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.03, delayChildren: 0.02 } },
};

function highlight(text, q) {
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-accent-blue/10 text-accent-blue font-bold px-0.5 rounded">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function flattenGrouped(grouped) {
  return grouped.flatMap(g => g.items);
}

export function SmartSearch({ placeholder = 'Search courses, topics, instructors...', id }) {
  const uid = useId();
  const inputId       = `${uid}-input`;
  const listboxId     = `${uid}-listbox`;

  const [query,       setQuery]       = useState('');
  const [results,     setResults]     = useState([]);
  const [isOpen,      setIsOpen]      = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [fetchError,  setFetchError]  = useState(false);

  const debounceTimer = useRef(null);
  const inputRef      = useRef(null);
  const listRef       = useRef(null);

  const grouped = CATEGORIES
    .map(cat => ({ ...cat, items: results.filter(r => r.category === cat.key) }))
    .filter(g => g.items.length > 0);

  const groupOffset = (() => {
    let offset = 0;
    const map = {};
    for (const g of grouped) {
      map[g.key] = offset;
      offset += g.items.length;
    }
    return map;
  })();

  const fetchResults = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setIsLoading(false);
      setFetchError(false);
      return;
    }
    setIsLoading(true);
    setFetchError(false);
    try {
      const res  = await fetch(`${API_URL}/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResults(data.results ?? []);
    } catch (err) {
      setResults([]);
      setFetchError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setActiveIndex(-1);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (!val.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    debounceTimer.current = setTimeout(() => fetchResults(val), 300);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setActiveIndex(-1);
    setFetchError(false);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    inputRef.current?.focus();
  };

  const scrollActiveIntoView = (nextIdx) => {
    requestAnimationFrame(() => {
      const listEl = listRef.current;
      if (!listEl) return;
      const active = listEl.querySelector('[aria-selected="true"]');
      active?.scrollIntoView({ block: 'nearest' });
    });
  };

  // Find the first suggestion that matches our query
  const suggestionItem = query ? results.find(r => r.label.toLowerCase().startsWith(query.toLowerCase())) : null;
  const ghostText = suggestionItem ? query + suggestionItem.label.slice(query.length) : '';

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Tab' || e.key === 'ArrowRight') {
      if (ghostText && query !== ghostText) {
        e.preventDefault();
        setQuery(ghostText);
        fetchResults(ghostText);
        return;
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => {
        const next = Math.min(i + 1, results.length - 1);
        scrollActiveIntoView(next);
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => {
        const next = Math.max(i - 1, -1);
        scrollActiveIntoView(next);
        return next;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        navigateTo(results[activeIndex].href);
      } else if (query.trim()) {
        navigateTo(`/courses`);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  function navigateTo(href) {
    setIsOpen(false);
    window.location.href = href;
  }

  const handleTagClick = (tag) => {
    setQuery(tag);
    setActiveIndex(-1);
    fetchResults(tag);
    inputRef.current?.focus();
  };

  const showDropdown = isOpen;
  const showEmpty    = isOpen && query && !isLoading && results.length === 0 && !fetchError;
  const showError    = isOpen && fetchError;

  return (
    <div className="relative w-full z-45" role="search" id={id} aria-label="Site search">
      {/* Input Row */}
      <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-text-main focus-within:border-accent-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-accent-blue/15 transition-all">
        <span className="text-text-muted" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        {/* Input Wrapper holding Ghost Text + Input element */}
        <div className="relative flex-grow flex items-center h-full">
          {ghostText && (
            <div className="absolute left-0 right-0 p-0 text-sm md:text-base font-medium text-slate-300 pointer-events-none select-none z-0">
              {ghostText}
            </div>
          )}
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={query}
            onChange={handleChange}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setTimeout(() => setIsOpen(false), 200)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent border-0 outline-0 p-0 text-sm md:text-base font-medium placeholder-gray-400 focus:ring-0 relative z-10"
            aria-label="Search"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-activedescendant={activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {/* Spinner */}
        <AnimatePresence>
          {isLoading && (
            <motion.span
              className="w-4 h-4 border-2 border-accent-blue border-t-transparent rounded-full animate-spin"
              aria-label="Searching…"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.15 }}
            />
          )}
        </AnimatePresence>

        {/* Clear Button */}
        <AnimatePresence>
          {query && !isLoading && (
            <motion.button
              className="text-text-muted hover:text-text-main cursor-pointer"
              aria-label="Clear search"
              onClick={handleClear}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.15 }}
              type="button"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            ref={listRef}
            id={listboxId}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl z-50 overflow-hidden"
            role="listbox"
            aria-label="Search results"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Popular tags — when query is empty */}
            {!query && (
              <div className="p-4">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-3">🔥 Trending</span>
                <motion.div
                  className="flex flex-wrap gap-2 mb-3"
                  variants={popularContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {POPULAR_TAGS.map(tag => (
                    <motion.button
                      key={tag}
                      className="bg-gray-100 hover:bg-accent-blue/5 hover:text-accent-blue text-text-muted text-xs font-bold px-3.5 py-1.5 rounded-full transition-all border border-transparent hover:border-accent-blue/20 cursor-pointer"
                      onClick={() => handleTagClick(tag)}
                      variants={popularTagVariant}
                      whileHover={{ y: -1.5, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                    >
                      {tag}
                    </motion.button>
                  ))}
                </motion.div>
                <div className="border-t border-gray-50 pt-3 flex justify-between items-center text-xs">
                  <a href="/courses" className="font-bold text-accent-blue hover:underline">
                    Browse all courses →
                  </a>
                </div>
              </div>
            )}

            {/* Categorised results */}
            {grouped.length > 0 && (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="max-h-[360px] overflow-y-auto"
              >
                {grouped.map(group => (
                  <div key={group.key} className="flex flex-col" role="group" aria-label={group.label}>
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-widest px-4 py-2.5 bg-gray-50/70 border-b border-gray-100 block">
                      {group.icon} {group.label}
                    </span>
                    {group.items.map((item, localIdx) => {
                      const flatIdx = groupOffset[group.key] + localIdx;
                      const isActive = activeIndex === flatIdx;
                      return (
                        <motion.a
                          key={item.id}
                          id={`${uid}-opt-${flatIdx}`}
                          href={item.href}
                          className={`px-5 py-3 text-sm font-semibold flex items-center justify-between border-b border-gray-50/50 transition-colors ${isActive ? 'bg-accent-blue/5 text-accent-blue' : 'text-text-main'}`}
                          variants={resultItemVariant}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onMouseLeave={() => setActiveIndex(-1)}
                        >
                          <span className="truncate max-w-[70%]">
                            {highlight(item.label, query)}
                          </span>
                          {item.meta && (
                            <span className="text-[10px] md:text-xs font-bold text-text-muted bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                              {item.meta}
                            </span>
                          )}
                        </motion.a>
                      );
                    })}
                  </div>
                ))}

                <div className="p-3 bg-gray-50/50 text-center border-t border-gray-100">
                  <a href="/courses" className="text-xs font-bold text-accent-blue hover:underline">
                    Search all courses for &ldquo;{query}&rdquo; →
                  </a>
                </div>
              </motion.div>
            )}

            {/* Empty state */}
            {showEmpty && (
              <motion.div
                className="flex flex-col items-center justify-center p-8 text-center"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-3xl mb-2">🔭</span>
                <span className="text-sm font-bold text-text-main mb-1">No results for &ldquo;{query}&rdquo;</span>
                <span className="text-xs text-text-muted font-medium">
                  Try another keyword or{' '}
                  <a href="/courses" className="text-accent-blue font-bold hover:underline">browse courses</a>.
                </span>
              </motion.div>
            )}

            {/* Error state */}
            {showError && (
              <motion.div
                className="flex flex-col items-center justify-center p-8 text-center text-red-500"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-3xl mb-2">⚠️</span>
                <span className="text-sm font-bold mb-1">Search is temporarily down</span>
                <button
                  className="px-4 py-1.5 bg-red-50 border border-red-200 text-xs font-bold rounded-lg hover:bg-red-100 cursor-pointer"
                  onClick={() => fetchResults(query)}
                  type="button"
                >
                  Try again
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
