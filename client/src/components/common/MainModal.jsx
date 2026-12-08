import { useEffect, useId, useState } from 'react';
import Icon from './Icon';
import './MainModal.css';

export default function MainModal({
  isOpen = false,
  onClose = () => {},
  title = '',
  size = 'md',
  children,
}) {
  const [isClosing, setIsClosing] = useState(false);
  const titleId = useId();

  const handleRequestClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 160);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleRequestClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const sizeClass = size === 'sm' ? 'rl-modal-panel--sm' : 'rl-modal-panel--md';

  return (
    <div
      className={`rl-modal-backdrop ${isClosing ? 'is-closing' : ''}`.trim()}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`rl-modal-panel ${sizeClass}`.trim()}
      >
        <header className="rl-modal-header">
          <h2 id={titleId} className="rl-modal-title">
            {title}
          </h2>

          <button
            type="button"
            className="rl-modal-close"
            aria-label="Close modal"
            onClick={handleRequestClose}
          >
            <Icon name="close" size={18} />
          </button>
        </header>

        {children}
      </div>
    </div>
  );
}