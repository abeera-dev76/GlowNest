import { Heart, ShieldCheck, Sparkles } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import EditorialImage from '../components/EditorialImage';
import NewsletterSection from '../components/NewsletterSection';
import SEO from '../components/SEO';

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About Us"
        description="Learn about GlowNest, our editorial philosophy, and our commitment to transparent beauty and lifestyle content."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'About Us' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Our Story
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329] leading-tight">
              Quiet Luxury Meets Honest, Everyday Beauty
            </h1>
            <p className="text-base text-[#6B5E68] leading-relaxed">
              GlowNest is a lifestyle and beauty publication focused on thoughtful
              skincare, practical haircare, wearable makeup, and mindful self-care.
            </p>
            <p className="text-base text-[#6B5E68] leading-relaxed">
              We are committed to publishing only verified, transparent editorial
              content and clearly distinguishing editorial writing from any future
              sponsored material.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[5/4] overflow-hidden rounded-[2rem] border border-[#A66B83]/15 bg-[#F8EDEF]">
              <EditorialImage
                src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80"
                alt="GlowNest editorial desk with skincare bottles and fresh blooms"
                priority={true}
                width={1200}
                height={960}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83] mb-4">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[#292329]">
              Thoughtful Curation
            </h2>
            <p className="mt-2 text-sm text-[#6B5E68] leading-relaxed">
              Guides designed to simplify daily routines without exaggerated claims.
            </p>
          </div>
          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83] mb-4">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[#292329]">
              Editorial Integrity
            </h2>
            <p className="mt-2 text-sm text-[#6B5E68] leading-relaxed">
              Verified contributor attribution, clear disclosures, and reader-first
              transparency.
            </p>
          </div>
          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83] mb-4">
              <Heart className="w-5 h-5" />
            </span>
            <h2 className="font-editorial text-2xl font-semibold text-[#292329]">
              Mindful Living
            </h2>
            <p className="mt-2 text-sm text-[#6B5E68] leading-relaxed">
              A calm, uncluttered space for beauty inspiration and restorative habits.
            </p>
          </div>
        </div>

        {/* Contributors */}
        <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-8 text-center max-w-2xl mx-auto">
          <h2 className="font-editorial text-3xl font-semibold text-[#292329]">
            Contributors
          </h2>
          <p className="mt-2 text-sm text-[#6B5E68]">
            No verified contributor profiles published yet.
          </p>
        </div>
      </div>

      <NewsletterSection />
    </>
  );
}
