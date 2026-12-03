import { Heart, Mail, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdPlaceholder from './AdPlaceholder';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#292329] text-white/90 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <AdPlaceholder slot="footer" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#A66B83] text-white">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-editorial text-2xl font-semibold text-white">
                Glow<span className="text-[#F8EDEF]">Nest</span>
              </span>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed">
              Your Daily Dose of Beauty &amp; Inspiration. Curated skincare rituals,
              haircare guides, effortless style, and mindful wellness.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <Link
                to="/contact"
                aria-label="Contact GlowNest"
                className="p-2 rounded-full bg-white/10 hover:bg-[#A66B83] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-editorial text-lg font-semibold text-white mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/category/beauty-skincare" className="hover:text-[#F8EDEF] transition-colors">
                  Beauty &amp; Skincare
                </Link>
              </li>
              <li>
                <Link to="/category/haircare" className="hover:text-[#F8EDEF] transition-colors">
                  Haircare
                </Link>
              </li>
              <li>
                <Link to="/category/makeup" className="hover:text-[#F8EDEF] transition-colors">
                  Makeup &amp; Cosmetics
                </Link>
              </li>
              <li>
                <Link to="/category/fashion" className="hover:text-[#F8EDEF] transition-colors">
                  Fashion &amp; Style
                </Link>
              </li>
              <li>
                <Link to="/category/self-care" className="hover:text-[#F8EDEF] transition-colors">
                  Self Care
                </Link>
              </li>
              <li>
                <Link to="/category/lifestyle-wellness" className="hover:text-[#F8EDEF] transition-colors">
                  Lifestyle &amp; Wellness
                </Link>
              </li>
            </ul>
          </div>

          {/* Editorial */}
          <div>
            <h3 className="font-editorial text-lg font-semibold text-white mb-4">
              Editorial
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/blog" className="hover:text-[#F8EDEF] transition-colors">
                  All Articles
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F8EDEF] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F8EDEF] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/sitemap" className="hover:text-[#F8EDEF] transition-colors">
                  Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-editorial text-lg font-semibold text-white mb-4">
              Legal &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/privacy-policy" className="hover:text-[#F8EDEF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-[#F8EDEF] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-[#F8EDEF] transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>&copy; {currentYear} GlowNest. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Crafted with <Heart className="w-3.5 h-3.5 text-[#A66B83] fill-[#A66B83]" aria-hidden="true" /> for modern beauty &amp; mindful living.
          </p>
        </div>
      </div>
    </footer>
  );
}
