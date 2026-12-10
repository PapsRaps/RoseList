import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../common/Icon';
import DropdownMenu from '../common/DropdownMenu';
import './ListItem.css';
import { formatListItemDueDate } from '../../utils/dateTime';

const PRIORITY_META = {
  HIGH: { label: 'High', modifier: 'high' },
  MEDIUM: { label: 'Medium', modifier: 'medium' },
  LOW: { label: 'Low', modifier: 'low' },
};

function formatCreationDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function ListItemRow({
  item,
  listType,
  isDraggable,
  isDragging = false,
  dragHandleProps = null,
  rowRef,
  style,
  onToggle,
  onEdit,
  onDelete,
}) {
  const { user } = useAuth();
  const showCreationDates = Boolean(user?.settings?.showCreationDates);

  const normalizedType = String(listType || 'CHECK').toUpperCase();
  const isTodo = normalizedType === 'TODO';
  const isGeneral = normalizedType === 'GENERAL';
  const isCompleted =
    !isGeneral &&
    Boolean(item.is_completed ?? item.completed ?? item.checked);

  const priorityKey = String(item.priority || '').toUpperCase();
  const priorityInfo = isTodo ? PRIORITY_META[priorityKey] : null;
  const rawDueDate = isTodo ? item.due_date ?? item.dueDate : null;
  const formattedDueDate = rawDueDate ? formatListItemDueDate(rawDueDate) : '';

  const rawCreatedAt = item.created_at ?? item.createdAt;
  const formattedCreatedAt = showCreationDates
    ? formatCreationDate(rawCreatedAt)
    : '';

  const rowClasses = [
    'rl-item',
    isTodo ? 'rl-item--todo' : '',
    isTodo && priorityInfo
      ? `rl-item--priority-${priorityInfo.modifier}`
      : isTodo
      ? 'rl-item--priority-none'
      : '',
    isCompleted ? 'rl-item--completed' : '',
    isDragging ? 'rl-item--dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      ref={rowRef}
      style={style}
      className={rowClasses}
      data-completed={isCompleted ? 'true' : 'false'}
    >
      <div className="rl-item__main">
        {isDraggable && (
          <span
            className="rl-item__drag"
            aria-label="Drag to reorder"
            {...dragHandleProps}
          >
            <Icon name="drag_indicator" size={18} />
          </span>
        )}

        {isGeneral ? (
          <div className="rl-item__content">
            <div className="rl-item__text">
              <span className="rl-item__title">{item.name}</span>
              {item.description && (
                <span className="rl-item__desc">{item.description}</span>
              )}
              {formattedCreatedAt && (
                <span className="rl-item__created">
                  Created {formattedCreatedAt}
                </span>
              )}
            </div>
          </div>
        ) : (
          <label className="rl-item__label">
            <input
              type="checkbox"
              className="rl-item__checkbox"
              checked={isCompleted}
              onChange={() => onToggle?.(item.id)}
            />
            <span className="rl-item__text">
              <span className="rl-item__title">
                <span className="rl-strike-text">{item.name}</span>
              </span>
              {item.description && (
                <span className="rl-item__desc">{item.description}</span>
              )}
              {formattedCreatedAt && (
                <span className="rl-item__created">
                  Created {formattedCreatedAt}
                </span>
              )}
            </span>
          </label>
        )}
      </div>

      <div
        className={`rl-item__meta ${
          !isDraggable ? 'rl-item__meta--no-drag' : ''
        }`.trim()}
      >
        {(priorityInfo || formattedDueDate) && (
          <div className="rl-item__badges">
            {priorityInfo && (
              <span
                className={`rl-priority-badge rl-priority-badge--${priorityInfo.modifier}`}
              >
                <span className="rl-priority-badge__dot" aria-hidden="true" />
                <span>{priorityInfo.label}</span>
              </span>
            )}

            {formattedDueDate && (
              <span className="rl-item__due">{formattedDueDate}</span>
            )}
          </div>
        )}

        <div className="rl-item__actions">
          <DropdownMenu
            align="right"
            ariaLabel="Item actions"
            items={[
              {
                id: 'edit',
                label: 'Edit',
                icon: 'edit',
                onClick: () => onEdit?.(item),
              },
              { type: 'separator' },
              {
                id: 'delete',
                label: 'Delete',
                icon: 'delete',
                variant: 'danger',
                onClick: () => onDelete?.(item),
              },
            ]}
          />
        </div>
      </div>
    </li>
  );
}

function SortableListItem(props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <ListItemRow
      {...props}
      rowRef={setNodeRef}
      style={style}
      isDragging={isDragging}
      dragHandleProps={{ ...attributes, ...listeners }}
    />
  );
}

export default function ListItem({ isDraggable = false, ...props }) {
  if (isDraggable) {
    return <SortableListItem {...props} isDraggable />;
  }

  return <ListItemRow {...props} isDraggable={false} />;
}