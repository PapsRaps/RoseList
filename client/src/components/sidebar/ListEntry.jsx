import { useState, useRef, useEffect } from 'react';
import Icon from '../common/Icon';
import './ListEntry.css';

export default function ListEntry({
  list,
  isActive = false,
  onSelect,
  onEdit,
  onDelete,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuWrapRef = useRef(null);
  const triggerRef = useRef(null);

  const listTitle = list.name ?? list.title ?? 'Untitled List';
  const itemCount = list.items?.length ?? 0;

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

  function handleEditClick() {
    setIsMenuOpen(false);
    onEdit?.(list);
  }

  function handleDeleteClick() {
    setIsMenuOpen(false);
    onDelete?.(list);
  }

  return (
    <li className={`rl-list-entry ${isActive ? 'is-active' : ''}`.trim()}>
      <button
        type="button"
        className="rl-list-entry__select"
        aria-current={isActive ? 'page' : undefined}
        onClick={() => onSelect?.(list.id)}
      >
        <span className="rl-list-entry__title">{listTitle}</span>
        <span className="rl-list-entry__count">{itemCount}</span>
      </button>

      <div className="rl-list-entry__menu-wrap" ref={menuWrapRef}>
        <button
          ref={triggerRef}
          type="button"
          className="rl-list-entry__trigger"
          aria-label={`${listTitle} actions`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <Icon name="more_horiz" size={16} />
        </button>

        {isMenuOpen && (
          <ul className="rl-list-entry__dropdown" role="menu">
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="rl-list-entry__menu-item"
                onClick={handleEditClick}
              >
                Edit List
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="rl-list-entry__menu-item rl-list-entry__menu-item--danger"
                onClick={handleDeleteClick}
              >
                Delete List
              </button>
            </li>
          </ul>
        )}
      </div>
    </li>
  );
}