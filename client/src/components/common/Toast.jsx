import { useEffect, useState } from 'react';
import Icon from './Icon';
import './Toast.css';

const TOAST_ICONS = {
  success: 'check_circle',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

export default function Toast({
  type = 'info',
  message,
  onClose,
  duration = 3500,
}) {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!message) return;
    setIsClosing(false);

    if (!duration || !onClose) return;

    const closeTimer = setTimeout(() => {
      setIsClosing(true);
    }, duration);

    return () => clearTimeout(closeTimer);
  }, [message, type, duration, onClose]);

  useEffect(() => {
    if (!isClosing || !onClose) return;

    const unmountTimer = setTimeout(() => {
      onClose();
    }, 180);

    return () => clearTimeout(unmountTimer);
  }, [isClosing, onClose]);

  if (!message) return null;

  const iconName = TOAST_ICONS[type] || TOAST_ICONS.info;

  return (
    <div className="rl-toast-region" aria-live="polite">
      <div
        role={type === 'error' ? 'alert' : 'status'}
        className={`rl-toast rl-toast--${type} ${
          isClosing ? 'rl-toast--closing' : ''
        }`}
      >
        <span className="rl-toast__icon" aria-hidden="true">
          <Icon name={iconName} size={16} />
        </span>

        <span className="rl-toast__message">{message}</span>

        {onClose && (
          <button
            type="button"
            className="rl-toast__close"
            aria-label="Dismiss notification"
            onClick={() => setIsClosing(true)}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}