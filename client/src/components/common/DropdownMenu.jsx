import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import './DropDownMenu.css';

export default function DropdownMenu({
  items = [],
  align = 'right',
  ariaLabel = 'More actions',
  triggerLabel,
  triggerIcon = 'more_horiz',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleItemClick = (item) => {
    if (item.disabled) return;
    setIsOpen(false);
    item.onClick?.();
  };

  return (
    <div ref={containerRef} className="rl-dropdown">
      <button
        type="button"
        className={`rl-dropdown__trigger ${
          triggerLabel ? 'rl-dropdown__trigger--labeled' : ''
        } ${isOpen ? 'rl-dropdown__trigger--active' : ''}`}
        aria-label={triggerLabel ? undefined : ariaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {triggerLabel ? (
          <>
            <span>{triggerLabel}</span>
            <Icon name="expand_more" size={16} />
          </>
        ) : (
          <Icon name={triggerIcon} size={18} />
        )}
      </button>

      {isOpen && (
        <ul
          role="menu"
          className={`rl-dropdown__menu rl-dropdown__menu--${align}`}
        >
          {items.map((item, index) => {
            if (item.type === 'separator') {
              return (
                <li
                  key={`sep-${index}`}
                  role="separator"
                  className="rl-dropdown__separator"
                />
              );
            }

            const isDanger = item.variant === 'danger';

            return (
              <li key={item.id ?? item.label ?? index} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  className={`rl-dropdown__item ${
                    isDanger ? 'rl-dropdown__item--danger' : ''
                  }`}
                  onClick={() => handleItemClick(item)}
                >
                  {item.icon && <Icon name={item.icon} size={16} />}
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}