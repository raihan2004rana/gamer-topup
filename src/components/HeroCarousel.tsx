import React from "react";

export function HeroCarousel() {
  return (
    <section
      className="overflow-hidden rounded-[20px] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.03)]"
      aria-label="Featured banner"
    >
      <img
        src="/images/hero_banner.jpg"
        alt="Featured top-up offer banner"
        className="block h-auto w-full max-h-[360px] object-cover object-center"
      />
    </section>
  );
}
