import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import EditorialImage from './EditorialImage';

const HeroScene3D = lazy(() => import('./HeroScene3D'));

const HERO_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticHeroFallback() {
  return (
    <EditorialImage
      src={HERO_FALLBACK_IMAGE}
      alt="Curated luxury skincare and rose beauty essentials in natural sunlight"
      priority={true}
      width={1200}
      height={1000}
      className="h-full w-full object-cover"
    />
  );
}

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function HeroVisual() {
  const containerRef = useRef(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );

  useEffect(() => {
    setWebglSupported(checkWebGLSupport());

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);

    const handleVisibility = () => {
      setTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative mx-auto max-w-lg lg:max-w-none">
      <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/4.2] overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl bg-gradient-to-br from-[#FFF9F5] via-[#F8EDEF] to-[#EFE0E6]">
        {!webglSupported ? (
          <StaticHeroFallback />
        ) : (
          <SceneErrorBoundary fallback={<StaticHeroFallback />}>
            <Suspense fallback={<StaticHeroFallback />}>
              <HeroScene3D reducedMotion={reducedMotion} isActive={inView && tabVisible} />
            </Suspense>
          </SceneErrorBoundary>
        )}

        <div className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/85 backdrop-blur-xs px-3.5 py-1.5 text-[11px] font-medium text-[#6B5E68] border border-[#A66B83]/15">
          {reducedMotion ? 'Interactive 3D Studio' : 'Drag or move cursor to interact'}
        </div>
      </div>
    </div>
  );
}
