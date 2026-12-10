import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import './SelectDropdown.css';

export default function SelectDropdown({
  id,
  name,
  options = [],
  value,
  onChange,
  placeholder = 'Select an option...',
  size = 'md',
  error = false,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption;

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (option) => {
    setIsOpen(false);
    onChange?.(option.value, option);
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }

      const currentIndex = normalizedOptions.findIndex(
        (opt) => opt.value === value
      );
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex =
        currentIndex === -1
          ? 0
          : (currentIndex + delta + normalizedOptions.length) %
            normalizedOptions.length;

      const nextOption = normalizedOptions[nextIndex];
      if (nextOption) {
        onChange?.(nextOption.value, nextOption);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={[
        'rl-select',
        `rl-select--${size}`,
        isOpen ? 'is-open' : '',
        error ? 'rl-select--error' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {name && <input type="hidden" name={name} value={value ?? ''} />}

      <button
        id={id}
        type="button"
        className="rl-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={Boolean(error)}
        aria-describedby={ariaDescribedBy}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span
          className={`rl-select__value ${
            isPlaceholder ? 'rl-select__value--placeholder' : ''
          }`.trim()}
        >
          {displayLabel}
        </span>
        <Icon name="expand_more" size={16} className="rl-select__chevron" />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          className="rl-select__menu"
          aria-label={ariaLabel}
        >
          {normalizedOptions.map((option) => {
            const isSelected = option.value === value;

            return (
              <li
                key={String(option.value)}
                role="option"
                aria-selected={isSelected}
                className={`rl-select__option ${
                  isSelected ? 'is-selected' : ''
                }`.trim()}
                onClick={() => handleSelect(option)}
              >
                <span className="rl-select__option-label">{option.label}</span>
                <svg
                  className="rl-select__check"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}