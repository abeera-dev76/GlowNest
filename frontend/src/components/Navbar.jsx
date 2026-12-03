import { Menu, Search, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
  { label: 'Skincare', to: '/category/beauty-skincare' },
  { label: 'Haircare', to: '/category/haircare' },
  { label: 'Makeup', to: '/category/makeup' },
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Self Care', to: '/category/self-care' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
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

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-[#A66B83] border-[#A66B83]'
                      : 'text-[#292329]/80 border-transparent hover:text-[#A66B83]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle article search"
              className="p-2.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors"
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
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors"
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
              className="shrink-0 rounded-full bg-[#A66B83] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#8C556B] transition-colors"
            >
              Search
            </button>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-[#A66B83]/15 bg-[#FFF9F5] px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F8EDEF] text-[#A66B83]'
                    : 'text-[#292329] hover:bg-[#F8EDEF]/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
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
            Contact Us
          </NavLink>
        </nav>
      )}
    </header>
  );
}
