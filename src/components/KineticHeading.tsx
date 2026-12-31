import React, { useEffect, useRef, useState } from 'react';

interface KineticHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  immediate?: boolean;
  delayOffset?: number;
  highlightWords?: string[];
  highlightClassName?: string;
}

export const KineticHeading: React.FC<KineticHeadingProps> = ({
  text,
  as = 'h2',
  className = '',
  immediate = false,
  delayOffset = 0,
  highlightWords = [],
  highlightClassName = '',
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  const words = text.split(' ');
  const normalizedHighlights = new Set(highlightWords.map((w) => w.toLowerCase()));
  const Tag = as;

  return (
    <Tag ref={ref} className={`${className}`} style={{ textWrap: 'balance' }}>
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9'&-]/g, '').toLowerCase();
        const isHighlighted =
          normalizedHighlights.has(clean) || normalizedHighlights.has(word.toLowerCase());
        const delayMs = delayOffset + idx * 55;

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
          >
            <span
              className={`inline-block transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[0.42em]'
              } ${isHighlighted ? highlightClassName : ''}`}
              style={{ transitionDelay: `${delayMs}ms` }}
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          </span>
        );
      })}
    </Tag>
  );
};
