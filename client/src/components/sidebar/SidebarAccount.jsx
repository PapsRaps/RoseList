import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../common/Icon';
import './SidebarAccount.css';

function getInitials(displayName, email) {
  const name = (displayName || '').trim();
  if (name) {
    const parts = name.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  const mail = (email || '').trim();
  return mail ? mail[0].toUpperCase() : '?';
}

export default function SidebarAccount({
  isSettingsOpen = false,
  onOpenSettings = () => {},
}) {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuWrapRef = useRef(null);
  const triggerRef = useRef(null);

  const displayName = user?.displayName || 'Account';
  const email = user?.email || '';
  const initials = getInitials(user?.displayName, user?.email);

  useEffect(() => {
    if (!isMenuOpen) return;

    function handlePointerDown(event) {
      if (menuWrapRef.current && !menuWrapRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  function handleSettingsClick() {
    setIsMenuOpen(false);
    onOpenSettings();
  }

  function handleLogoutClick() {
    setIsMenuOpen(false);
    logout();
  }

  return (
    <div className="rl-sidebar-account">
      <div className="rl-sidebar-account__info">
        <div className="rl-sidebar-account__avatar" aria-hidden="true">
          <span>{initials}</span>
        </div>
        <div className="rl-sidebar-account__meta">
          <span className="rl-sidebar-account__name">{displayName}</span>
          {email && <span className="rl-sidebar-account__email">{email}</span>}
        </div>
      </div>

      <div className="rl-sidebar-account__menu-wrap" ref={menuWrapRef}>
        <button
          ref={triggerRef}
          type="button"
          className="rl-sidebar-account__trigger"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-current={isSettingsOpen ? 'page' : undefined}
          aria-label="Account preferences"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <Icon name="tune" size={18} />
        </button>

        {isMenuOpen && (
          <div className="rl-sidebar-account__dropdown" role="menu">
            <button
              type="button"
              role="menuitem"
              className="rl-sidebar-account__item"
              onClick={handleSettingsClick}
            >
              <Icon
                name="settings"
                size={16}
                className="rl-sidebar-account__item-icon"
              />
              <span>Settings</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="rl-sidebar-account__item rl-sidebar-account__item--danger"
              onClick={handleLogoutClick}
            >
              <Icon
                name="logout"
                size={16}
                className="rl-sidebar-account__item-icon"
              />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}