import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <SEO title="Page Not Found" noIndex={true} />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
        404 Error
      </p>
      <h1 className="font-editorial text-5xl font-semibold text-[#292329] mt-2">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#6B5E68]">
        The page you requested could not be found. Let&apos;s bring you back to our latest
        beauty &amp; lifestyle stories.
      </p>
      <Link
        to="/"
        className="mt-7 inline-block rounded-full bg-[#A66B83] px-7 py-3 text-sm font-semibold text-white hover:bg-[#8C556B] transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
