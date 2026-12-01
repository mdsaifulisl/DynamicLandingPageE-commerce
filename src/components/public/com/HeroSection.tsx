import React from 'react';

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  bannerImage?: string;
  onCtaClick?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  title = 'Your Favorite Apparel & Fresh Fruits — All in One Place',
  subtitle = 'Effortless browsing, fast delivery, and guaranteed quality across our curated collection.',
  ctaLabel = 'Explore Products',
  bannerImage = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
  onCtaClick,
}) => {
  const handleAction = () => {
    if (onCtaClick) {
      onCtaClick();
      return;
    }
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-borderLight bg-primary"
    >
      {/* Background Banner Image */}
      <img
        src={bannerImage}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/30" />

      {/* Banner Content */}
      <div className="relative mx-auto flex min-h-[320px] max-w-7xl flex-col justify-center px-4 py-14 sm:min-h-[400px] sm:px-6 lg:min-h-[460px] lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-heading text-2xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:mt-4 sm:text-lg">
            {subtitle}
          </p>

          <button
            type="button"
            onClick={handleAction}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cardAccent px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 sm:text-base"
          >
            <span>{ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;