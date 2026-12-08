import { useLayoutEffect, useRef, useState } from 'react';
import './SegmentedToggle.css';

export default function SegmentedToggle({
  options = [],
  activeValue,
  ariaLabel = 'Options',
  className = '',
}) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({
    width: 0,
    transform: 'translateX(0px)',
  });
  const tabRefs = useRef([]);

  const resolvedIndex =
    activeValue !== undefined
      ? Math.max(
          0,
          options.findIndex((opt) => (opt.value ?? opt.label) === activeValue)
        )
      : internalIndex;

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const activeBtn = tabRefs.current[resolvedIndex];
      if (!activeBtn) return;

      setIndicatorStyle({
        width: activeBtn.offsetWidth,
        transform: `translateX(${activeBtn.offsetLeft}px)`,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);

    if (document.fonts?.ready) {
      document.fonts.ready.then(updateIndicator);
    }

    return () => window.removeEventListener('resize', updateIndicator);
  }, [resolvedIndex, options]);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`rl-segmented ${className}`.trim()}
    >
      <span
        className="rl-segmented__thumb"
        style={indicatorStyle}
        aria-hidden="true"
      />
      <span
        className="rl-segmented__accent"
        style={indicatorStyle}
        aria-hidden="true"
      />

      {options.map((opt, index) => {
        const isSelected = index === resolvedIndex;
        const optLabel = opt.label ?? opt.name ?? '';

        return (
          <button
            key={opt.value ?? optLabel ?? index}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={`rl-segmented__btn ${isSelected ? 'is-active' : ''}`.trim()}
            onClick={(e) => {
              if (activeValue === undefined) {
                setInternalIndex(index);
              }
              if (opt.onClick) {
                opt.onClick(e);
              }
            }}
          >
            {optLabel}
          </button>
        );
      })}
    </div>
  );
}