import { ChevronDown, Menu, Search, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { fetchPublicCategories } from '../services/api';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileBlogOpen, setMobileBlogOpen] = useState(false);
  const [blogMenuOpen, setBlogMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [catsError, setCatsError] = useState(false);

  const dropdownRef = useRef(null);
  const blogButtonRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isBlogActive = pathname.startsWith('/blog') || pathname.startsWith('/category/');

  const loadCategories = useCallback(async () => {
    setCatsLoading(true);
    setCatsError(false);
    try {
      const res = await fetchPublicCategories();
      const raw = Array.isArray(res?.categories) ? res.categories : [];
      // Deduplicate by slug and ensure only active categories appear
      const seen = new Set();
      const activeUnique = [];
      for (const cat of raw) {
        if (!cat?.slug || !cat?.name || cat.isActive === false) continue;
        if (seen.has(cat.slug)) continue;
        seen.add(cat.slug);
        activeUnique.push(cat);
      }
      setCategories(activeUnique);
    } catch {
      setCatsError(true);
    } finally {
      setCatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories, pathname]);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    if (!blogMenuOpen) return undefined;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setBlogMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setBlogMenuOpen(false);
        blogButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [blogMenuOpen]);

  const handleDesktopToggle = () => {
    setBlogMenuOpen((prev) => {
      const next = !prev;
      if (next) loadCategories();
      return next;
    });
  };

  const handleMobileToggle = () => {
    setMobileOpen((prev) => {
      const next = !prev;
      if (next) loadCategories();
      return next;
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    setBlogMenuOpen(false);
    navigate(`/blog?q=${encodeURIComponent(trimmed)}`);
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F5]/95 backdrop-blur-md border-b border-[#A66B83]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group shrink-0"
            aria-label="GlowNest Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83] border border-[#A66B83]/20 group-hover:bg-[#A66B83] group-hover:text-white transition-colors">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="leading-none">
              <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#292329]">
                Glow<span className="text-[#A66B83]">Nest</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-[#6B5E68] mt-0.5">
                Beauty &amp; Lifestyle
              </span>
            </div>
          </Link>

          {/* Desktop Navigation: Home | Blog ▼ | About | Contact */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `text-sm font-medium transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'text-[#A66B83] border-[#A66B83]'
                    : 'text-[#292329]/80 border-transparent hover:text-[#A66B83]'
                }`
              }
            >
              Home
            </NavLink>

            {/* Blog Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                ref={blogButtonRef}
                type="button"
                onClick={handleDesktopToggle}
                aria-expanded={blogMenuOpen}
                aria-controls="desktop-blog-menu"
                aria-haspopup="true"
                className={`inline-flex items-center gap-1 text-sm font-medium transition-colors py-1 border-b-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A66B83]/50 rounded-xs ${
                  isBlogActive || blogMenuOpen
                    ? 'text-[#A66B83] border-[#A66B83]'
                    : 'text-[#292329]/80 border-transparent hover:text-[#A66B83]'
                }`}
              >
                <span>Blog</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    blogMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {blogMenuOpen && (
                <div
                  id="desktop-blog-menu"
                  role="menu"
                  aria-label="Blog categories"
                  className="absolute left-0 mt-3 w-64 rounded-2xl bg-[#FFF9F5] border border-[#A66B83]/20 shadow-lg py-2 z-50 animate-fade-in-up"
                >
                  <NavLink
                    to="/blog"
                    end
                    role="menuitem"
                    onClick={() => setBlogMenuOpen(false)}
                    className={({ isActive }) =>
                      `block px-4 py-2.5 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#F8EDEF] text-[#A66B83]'
                          : 'text-[#292329] hover:bg-[#F8EDEF]/70 hover:text-[#A66B83]'
                      }`
                    }
                  >
                    All Blog Posts
                  </NavLink>

                  <div className="my-1.5 border-t border-[#A66B83]/10" />

                  {catsLoading && categories.length === 0 ? (
                    <p className="px-4 py-2 text-xs text-[#6B5E68]">Loading categories...</p>
                  ) : catsError && categories.length === 0 ? (
                    <p className="px-4 py-2 text-xs text-[#6B5E68]">
                      Categories temporarily unavailable
                    </p>
                  ) : categories.length === 0 ? (
                    <p className="px-4 py-2 text-xs text-[#6B5E68]">No categories available yet</p>
                  ) : (
                    <div className="max-h-72 overflow-y-auto">
                      {categories.map((cat) => (
                        <NavLink
                          key={cat.slug}
                          to={`/category/${cat.slug}`}
                          role="menuitem"
                          onClick={() => setBlogMenuOpen(false)}
                          className={({ isActive }) =>
                            `block px-4 py-2 text-sm transition-colors ${
                              isActive
                                ? 'bg-[#F8EDEF] text-[#A66B83] font-medium'
                                : 'text-[#292329]/85 hover:bg-[#F8EDEF]/70 hover:text-[#A66B83]'
                            }`
                          }
                        >
                          {cat.name}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'text-[#A66B83] border-[#A66B83]'
                    : 'text-[#292329]/80 border-transparent hover:text-[#A66B83]'
                }`
              }
            >
              About
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'text-[#A66B83] border-[#A66B83]'
                    : 'text-[#292329]/80 border-transparent hover:text-[#A66B83]'
                }`
              }
            >
              Contact
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle article search"
              className="p-2.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-[#A66B83] text-white text-xs font-semibold tracking-wide hover:bg-[#8C556B] transition-colors"
            >
              Contact
            </Link>

            <button
              type="button"
              onClick={handleMobileToggle}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="pb-4 pt-1 flex items-center gap-2 animate-fade-in-up"
            role="search"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skincare, haircare, makeup, or wellness..."
              aria-label="Search articles"
              className="w-full rounded-full border border-[#A66B83]/25 bg-white px-5 py-2.5 text-sm text-[#292329] placeholder:text-[#6B5E68] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
              autoFocus
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#A66B83] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#8C556B] transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-[#A66B83]/15 bg-[#FFF9F5] px-4 py-4 space-y-1 overflow-x-hidden"
          aria-label="Mobile navigation"
        >
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#F8EDEF] text-[#A66B83]'
                  : 'text-[#292329] hover:bg-[#F8EDEF]/60'
              }`
            }
          >
            Home
          </NavLink>

          {/* Mobile Blog Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileBlogOpen((prev) => !prev)}
              aria-expanded={mobileBlogOpen}
              aria-controls="mobile-blog-accordion"
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isBlogActive
                  ? 'bg-[#F8EDEF] text-[#A66B83]'
                  : 'text-[#292329] hover:bg-[#F8EDEF]/60'
              }`}
            >
              <span>Blog</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  mobileBlogOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {mobileBlogOpen && (
              <div
                id="mobile-blog-accordion"
                className="mt-1 ml-3 pl-3 border-l border-[#A66B83]/20 space-y-1"
              >
                <NavLink
                  to="/blog"
                  end
                  onClick={() => {
                    setMobileOpen(false);
                    setMobileBlogOpen(false);
                  }}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#F8EDEF] text-[#A66B83]'
                        : 'text-[#292329] hover:bg-[#F8EDEF]/60'
                    }`
                  }
                >
                  All Blog Posts
                </NavLink>

                {catsLoading && categories.length === 0 ? (
                  <p className="px-3 py-1.5 text-xs text-[#6B5E68]">Loading categories...</p>
                ) : catsError && categories.length === 0 ? (
                  <p className="px-3 py-1.5 text-xs text-[#6B5E68]">
                    Categories temporarily unavailable
                  </p>
                ) : (
                  categories.map((cat) => (
                    <NavLink
                      key={cat.slug}
                      to={`/category/${cat.slug}`}
                      onClick={() => {
                        setMobileOpen(false);
                        setMobileBlogOpen(false);
                      }}
                      className={({ isActive }) =>
                        `block px-3 py-2 rounded-xl text-sm transition-colors ${
                          isActive
                            ? 'bg-[#F8EDEF] text-[#A66B83] font-medium'
                            : 'text-[#292329]/85 hover:bg-[#F8EDEF]/60'
                        }`
                      }
                    >
                      {cat.name}
                    </NavLink>
                  ))
                )}
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#F8EDEF] text-[#A66B83]'
                  : 'text-[#292329] hover:bg-[#F8EDEF]/60'
              }`
            }
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#F8EDEF] text-[#A66B83]'
                  : 'text-[#292329] hover:bg-[#F8EDEF]/60'
              }`
            }
          >
            Contact
          </NavLink>
        </nav>
      )}
    </header>
  );
}
