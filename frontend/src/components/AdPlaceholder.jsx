import { ADSENSE_CONFIG } from '../config/adsense';

const SLOT_STYLES = {
  header: 'w-full max-w-[728px] min-h-[90px] mx-auto my-4',
  'in-article': 'w-full max-w-[680px] min-h-[250px] mx-auto my-8',
  sidebar: 'w-full max-w-[300px] min-h-[250px] mx-auto',
  footer: 'w-full max-w-[728px] min-h-[90px] mx-auto my-6',
};

/**
 * Responsive AdSense placeholder component.
 * Remains disabled (renders null) until ADSENSE_CONFIG.enabled is set to true
 * with a valid publisherId and slot ID.
 */
export default function AdPlaceholder({ slot = 'in-article', className = '' }) {
  const slotId = ADSENSE_CONFIG.slots[slot];

  if (!ADSENSE_CONFIG.enabled || !ADSENSE_CONFIG.publisherId || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label={`Advertisement (${slot})`}
      className={`flex items-center justify-center rounded-xl border border-[#A66B83]/15 bg-[#F8EDEF]/40 p-3 text-center ${SLOT_STYLES[slot] || ''} ${className}`}
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CONFIG.publisherId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
