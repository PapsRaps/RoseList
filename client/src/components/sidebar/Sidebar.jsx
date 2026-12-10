import { useLists } from '../../contexts/ListContext';
import Button from '../common/Button';
import Icon from '../common/Icon';
import ListGroup from './ListGroup';
import SidebarAccount from './SidebarAccount';
import './Sidebar.css';

export default function Sidebar({
  isCollapsed = false,
  isSettingsOpen = false,
  onToggleCollapse,
  onNewList = () => {},
  onEditList = () => {},
  onDeleteList = () => {},
  onOpenSettings = () => {},
  onSelectList = () => {},
}) {
  const {
    lists,
    selectedListId,
    isLoadingLists,
    listsError,
    selectList,
    fetchLists,
  } = useLists();

  const todoLists = lists.filter((list) => list.type === 'TODO');
  const generalLists = lists.filter((list) => list.type === 'GENERAL');
  const checkLists = lists.filter((list) => list.type === 'CHECK');

  const handleSelectList = (listId) => {
    selectList(listId);
    onSelectList(listId);
  };

  return (
    <aside
      id="app-sidebar"
      data-collapsed={isCollapsed}
      aria-label="Lists navigation"
      className="rl-sidebar"
    >
      <div className="rl-sidebar__mini">
        <button
          type="button"
          aria-label="Show sidebar"
          title="Show sidebar"
          className="rl-sidebar__mini-btn"
          onClick={onToggleCollapse}
        >
          <Icon name="left_panel_open" size={18} />
        </button>

        <div className="rl-sidebar__mini-divider" aria-hidden="true" />

        <button
          type="button"
          aria-label="New list"
          title="New list"
          className="rl-sidebar__mini-add"
          onClick={() => onNewList('TODO')}
        >
          <Icon name="add" size={16} />
        </button>
      </div>

      <div className="rl-sidebar__full">
        <div className="rl-sidebar__header">
          <span className="rl-sidebar__brand">RoseList</span>

          <button
            type="button"
            aria-label="Collapse sidebar"
            className="rl-sidebar__collapse-btn"
            onClick={onToggleCollapse}
          >
            <Icon name="left_panel_close" size={18} />
          </button>
        </div>

        <button
          type="button"
          className="rl-sidebar__new-list"
          onClick={() => onNewList('TODO')}
        >
          <Icon name="add" size={16} className="rl-sidebar__new-list-icon" />
          <span>New list</span>
        </button>

        <div className="rl-sidebar__divider" aria-hidden="true">
          <span className="rl-sidebar__divider-line" />
          <Icon name="custom-rosette" size={12} className="rl-sidebar__rosette" />
          <span className="rl-sidebar__divider-line" />
        </div>

        {isLoadingLists ? (
          <div className="rl-sidebar__loading" aria-label="Loading lists">
            <div className="rl-sidebar__skeleton rl-sidebar__skeleton--heading" />
            <div className="rl-sidebar__skeleton" />
            <div className="rl-sidebar__skeleton" />
            <div className="rl-sidebar__skeleton rl-sidebar__skeleton--heading" />
            <div className="rl-sidebar__skeleton" />
          </div>
        ) : listsError ? (
          <div className="rl-sidebar__error" role="alert">
            <p className="rl-sidebar__error-text">Couldn't load lists.</p>
            <Button
              variant="secondary"
              icon="refresh"
              iconSize={14}
              label="Retry"
              className="rl-sidebar__retry-btn"
              onClick={() => fetchLists().catch(() => {})}
            />
          </div>
        ) : lists.length === 0 ? null : (
          <nav className="rl-sidebar__nav" aria-label="List groups">
            <ListGroup
              title="To-do Lists"
              iconName="check_box"
              lists={todoLists}
              selectedListId={selectedListId}
              onSelectList={handleSelectList}
              onEditList={onEditList}
              onDeleteList={onDeleteList}
            />
            <ListGroup
              title="General Lists"
              iconName="format_list_bulleted"
              lists={generalLists}
              selectedListId={selectedListId}
              onSelectList={handleSelectList}
              onEditList={onEditList}
              onDeleteList={onDeleteList}
            />
            <ListGroup
              title="Check Lists"
              iconName="checklist"
              lists={checkLists}
              selectedListId={selectedListId}
              onSelectList={handleSelectList}
              onEditList={onEditList}
              onDeleteList={onDeleteList}
            />
          </nav>
        )}
      </div>

      <SidebarAccount
        isSettingsOpen={isSettingsOpen}
        onOpenSettings={onOpenSettings}
      />
    </aside>
  );
}