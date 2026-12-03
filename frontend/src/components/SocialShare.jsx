import { Check, Link2, Share2 } from 'lucide-react';
import { useState } from 'react';

export default function SocialShare({ title, url }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B5E68] mr-1">
        <Share2 className="w-3.5 h-3.5 text-[#A66B83]" aria-hidden="true" />
        Share
      </span>

      <a
        href={`https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-[#A66B83]/20 bg-white px-3.5 py-1.5 text-xs font-medium text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors"
      >
        Pinterest
      </a>

      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-[#A66B83]/20 bg-white px-3.5 py-1.5 text-xs font-medium text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors"
      >
        X / Twitter
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-[#A66B83]/20 bg-white px-3.5 py-1.5 text-xs font-medium text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors"
      >
        Facebook
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#A66B83]/20 bg-white px-3.5 py-1.5 text-xs font-medium text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#A66B83]" />
            Copied
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" />
            Copy Link
          </>
        )}
      </button>
    </div>
  );
}
