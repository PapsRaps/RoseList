import Icon from '../common/Icon';
import SidebarAccount from './SidebarAccount';
import './Sidebar.css';

export default function Sidebar({
  isCollapsed = false,
  onToggleCollapse,
  onNewList = () => {}
}) {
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
          onClick={onNewList}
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
          onClick={onNewList}
        >
          <Icon name="add" size={16} className="rl-sidebar__new-list-icon" />
          <span>New list</span>
        </button>

        <div className="rl-sidebar__divider" aria-hidden="true">
          <span className="rl-sidebar__divider-line" />
          <Icon name="custom-rosette" size={12} className="rl-sidebar__rosette" />
          <span className="rl-sidebar__divider-line" />
        </div>

      </div>

      
      <SidebarAccount />

    </aside>
  );
}