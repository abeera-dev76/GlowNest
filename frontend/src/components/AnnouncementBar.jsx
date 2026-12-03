import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="relative bg-[#A66B83] text-white text-xs sm:text-sm py-2.5 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center pr-6">
        <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F8EDEF]" aria-hidden="true" />
        <p className="font-medium tracking-wide">
          GlowNest — Your Daily Dose of Beauty &amp; Inspiration &middot;{' '}
          <Link
            to="/blog"
            className="underline underline-offset-4 hover:text-[#F8EDEF] transition-colors font-semibold"
          >
            Browse Journal
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/15 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
