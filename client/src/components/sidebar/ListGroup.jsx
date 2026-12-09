import { useState, useId } from 'react';
import Icon from '../common/Icon';
import ListEntry from './ListEntry';
import './ListGroup.css';

export default function ListGroup({
  title,
  iconName,
  lists = [],
  selectedListId,
  onSelectList,
  onEditList,
  onDeleteList,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const listId = useId();

  if (lists.length === 0) {
    return null;
  }

  return (
    <section className="rl-list-group">
      <button
        type="button"
        className="rl-list-group__toggle"
        aria-expanded={!isCollapsed}
        aria-controls={listId}
        onClick={() => setIsCollapsed((prev) => !prev)}
      >
        <span className="rl-list-group__label">
          <Icon
            name={iconName}
            size={15}
            className="rl-list-group__icon"
          />
          <span className="rl-list-group__title">{title}</span>
        </span>

        <span className="rl-list-group__meta">
          <span className="rl-list-group__count">{lists.length}</span>
          <Icon
            name="expand_more"
            size={16}
            className="rl-list-group__chevron"
          />
        </span>
      </button>

      <div
        className="rl-list-group__panel"
        data-collapsed={isCollapsed}
      >
        <ul id={listId} className="rl-list-group__list">
          {lists.map((list) => (
            <ListEntry
              key={list.id}
              list={list}
              isActive={list.id === selectedListId}
              onSelect={onSelectList}
              onEdit={onEditList}
              onDelete={onDeleteList}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}