import React, { useEffect, useState } from 'react';
import heroFoodSharing from '../assets/hero-food-sharing.jpg';
import foodCooked from '../assets/food-cooked.jpg';
import volunteerDelivery from '../assets/volunteer-delivery.jpg';
import aboutCommunity from '../assets/about-community.jpg';

const SLIDES = [
  {
    src: heroFoodSharing,
    alt: 'Chefs and volunteers packing fresh surplus meals into eco-friendly boxes',
    caption: 'Surplus meals packed fresh by restaurants and kitchens',
  },
  {
    src: foodCooked,
    alt: 'Wholesome cooked grain bowls, lentil curry, and roasted vegetables in biodegradable meal trays',
    caption: 'Quality cooked meals prepared safely for redistribution',
  },
  {
    src: volunteerDelivery,
    alt: 'Friendly volunteer carrying an insulated food rescue crate outside a sunlit cafe',
    caption: 'Local volunteers coordinate fast pickup and delivery',
  },
  {
    src: aboutCommunity,
    alt: 'Community volunteers and NGO staff receiving wooden crates of fresh produce and bread',
    caption: 'Verified NGOs deliver nourishment directly to communities',
  },
];

// Clone first slide at the end so right-to-left loop wraps seamlessly
const LOOP_SLIDES = [...SLIDES, SLIDES[0]];
const SLIDE_INTERVAL_MS = 2000;

export default function AiHeroStage() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnimate(true);
      setIndex((prev) => prev + 1);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const handleTransitionEnd = () => {
    if (index >= SLIDES.length) {
      setAnimate(false);
      setIndex(0);
    }
  };

  // Re-enable smooth transition right after invisible reset to index 0
  useEffect(() => {
    if (!animate) {
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setAnimate(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [animate]);

  const activeDot = index % SLIDES.length;

  const goToSlide = (targetIdx) => {
    setAnimate(true);
    setIndex(targetIdx);
  };

  return (
    <div className="hero-carousel-wrap">
      <div className="hero-carousel-frame" aria-roledescription="carousel" aria-label="FoodLoop food rescue gallery">
        <div
          className="hero-carousel-track"
          style={{
            transform: `translate3d(-${index * 100}%, 0, 0)`,
            transition: animate ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {LOOP_SLIDES.map((slide, idx) => (
            <div key={`${slide.alt}-${idx}`} className="hero-carousel-slide">
              <img
                src={slide.src}
                alt={slide.alt}
                className="hero-carousel-img"
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>

        <div className="hero-carousel-caption">
          <span>{SLIDES[activeDot].caption}</span>
        </div>
      </div>

      <div className="hero-carousel-dots" role="tablist" aria-label="Choose slide">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.caption}
            type="button"
            role="tab"
            aria-selected={idx === activeDot}
            aria-label={`Show slide ${idx + 1}: ${slide.caption}`}
            className={`hero-carousel-dot ${idx === activeDot ? 'active' : ''}`}
            onClick={() => goToSlide(idx)}
          />
        ))}
      </div>
    </div>
  );
}
