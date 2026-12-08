import Icon from '../common/Icon';
import './GuestListItem.css';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import DropdownMenu from '../common/DropdownMenu';

export default function GuestListItem({ item, onToggle, onEdit, onDelete }) {
  const isChecked = Boolean(item.checked);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rl-guest-item ${isChecked ? 'rl-guest-item--checked' : ''} ${
        isDragging ? 'rl-guest-item--dragging' : ''
      }`}
      data-checked={isChecked ? 'true' : 'false'}
    >
      <div className="rl-guest-item__main">
        <span
          className="rl-guest-item__drag"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <Icon name="drag_indicator" size={18} />
        </span>

        <label className="rl-guest-item__label">
          <input
            type="checkbox"
            className="rl-guest-item__checkbox"
            checked={isChecked}
            onChange={() => onToggle(item.id)}
          />
          <span className="rl-guest-item__text">
            <span className="rl-guest-item__title">
                <span className="rl-strike-text">{item.name}</span>
            </span>
            {item.description && (
              <span className="rl-guest-item__desc">{item.description}</span>
            )}
          </span>
        </label>
      </div>

      <div className="rl-guest-item__actions">
        <DropdownMenu
          align="right"
          ariaLabel="Item actions"
          items={[
            {
              label: 'Edit',
              icon: 'edit',
              onClick: () => onEdit?.(item),
            },
            { type: 'separator' },
            {
              label: 'Delete',
              icon: 'delete',
              variant: 'danger',
              onClick: () => onDelete?.(item),
            },
          ]}
        />
      </div>
    </li>
  );
}