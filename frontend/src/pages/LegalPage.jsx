import Breadcrumb from '../components/Breadcrumb';
import SEO from '../components/SEO';

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    description: 'How GlowNest collects, uses, and protects reader information.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'GlowNest only collects personal information that you voluntarily provide—such as your email address when subscribing to our newsletter or contacting our editorial desk.',
      },
      {
        heading: 'Cookies & Analytics',
        body: 'We may use standard essential cookies and privacy-conscious analytics to understand which beauty and lifestyle stories resonate most with our readers. When advertising partners such as Google AdSense are enabled, third-party cookies may be used in accordance with applicable privacy laws.',
      },
      {
        heading: 'Your Rights',
        body: 'You may unsubscribe from editorial emails at any time or request deletion of your contact inquiries through our official Contact page.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Terms governing the use of GlowNest website and editorial content.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Use of Content',
        body: 'All articles, photography curations, and design elements published on GlowNest are provided for personal, non-commercial inspiration and informational reading.',
      },
      {
        heading: 'Intellectual Property',
        body: 'You may share links to GlowNest articles on social media with proper attribution, but you may not republish full articles or brand assets without written permission.',
      },
      {
        heading: 'External Links',
        body: 'GlowNest may link to third-party websites or resources. We are not responsible for the content or privacy practices of external sites.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    description: 'Editorial, skincare, wellness, and affiliate disclosure for GlowNest.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Informational Purpose Only',
        body: 'The skincare, haircare, makeup, and wellness articles on GlowNest are intended for general informational and lifestyle inspiration only. They do not constitute medical, dermatological, or professional healthcare advice.',
      },
      {
        heading: 'Patch Testing & Individual Results',
        body: 'Every skin type and hair texture is unique. Always patch-test new cosmetic products and consult a qualified dermatologist or healthcare provider for specific skin conditions.',
      },
      {
        heading: 'Advertising & Sponsorships',
        body: 'GlowNest is prepared to display clearly labeled advertisements (such as Google AdSense) once configured. Editorial opinions remain independent.',
      },
    ],
  },
};

export default function LegalPage({ type }) {
  const doc = LEGAL_CONTENT[type] || LEGAL_CONTENT.privacy;

  return (
    <>
      <SEO title={doc.title} description={doc.description} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: doc.title }]} />

        <div className="rounded-[2rem] bg-white border border-[#A66B83]/15 p-7 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
            Last Updated: {doc.updated}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329] mt-2 mb-8">
            {doc.title}
          </h1>

          <div className="space-y-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-2">
                  {section.heading}
                </h2>
                <p className="text-sm sm:text-base text-[#6B5E68] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
