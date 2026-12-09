import DropdownMenu from '../common/DropdownMenu';
import './ListEntry.css';

export default function ListEntry({
  list,
  isActive = false,
  onSelect,
  onEdit,
  onDelete,
}) {
  const listTitle = list.name ?? list.title ?? 'Untitled List';
  const itemCount = list.items?.length ?? 0;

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

      <DropdownMenu
        align="right"
        ariaLabel={`${listTitle} actions`}
        triggerIcon="more_horiz"
        items={[
          {
            id: 'edit-list',
            label: 'Edit List',
            onClick: () => onEdit?.(list),
          },
          {
            id: 'delete-list',
            label: 'Delete List',
            variant: 'danger',
            onClick: () => onDelete?.(list),
          },
        ]}
      />
    </li>
  );
}