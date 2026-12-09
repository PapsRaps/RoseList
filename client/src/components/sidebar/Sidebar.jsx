import { useState } from 'react';
import { useLists } from '../../contexts/ListContext';
import Icon from '../common/Icon';
import Toast from '../common/Toast';
import ListGroup from './ListGroup';
import SidebarAccount from './SidebarAccount';
import CreateListModal from '../modals/lists/CreateListModal';
import EditListModal from '../modals/lists/EditListModal';
import DeleteListModal from '../modals/lists/DeleteListModal';
import './Sidebar.css';

export default function Sidebar({
  isCollapsed = false,
  onToggleCollapse,
  onNewList = () => {},
}) {
  const {
    lists,
    selectedListId,
    isLoadingLists,
    listsError,
    selectList,
    fetchLists,
    createList,
    updateList,
    deleteList,
  } = useLists();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [deletingList, setDeletingList] = useState(null);
  const [toast, setToast] = useState(null);

  const todoLists = lists.filter((list) => list.type === 'TODO');
  const generalLists = lists.filter((list) => list.type === 'GENERAL');
  const checkLists = lists.filter((list) => list.type === 'CHECK');

  const handleOpenCreateModal = () => {
    setIsCreateModalOpen(true);
    onNewList();
  };

  const handleCreateList = async (listData) => {
    try {
      await createList(listData);
      setIsCreateModalOpen(false);
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not create list.',
      });
    }
  };

  const handleEditList = async ({ id, name, description }) => {
    try {
      await updateList(id, { name, description });
      setEditingList(null);
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not update list.',
      });
    }
  };

  const handleDeleteList = async (targetList) => {
    if (!targetList) return;

    try {
      await deleteList(targetList.id);
      setDeletingList(null);
      setToast({
        id: Date.now(),
        type: 'success',
        message: 'List deleted.',
      });
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not delete list.',
      });
    }
  };

  return (
    <>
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
            onClick={handleOpenCreateModal}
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
            onClick={handleOpenCreateModal}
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
              <button
                type="button"
                className="rl-sidebar__retry-btn"
                onClick={() => fetchLists().catch(() => {})}
              >
                <Icon name="refresh" size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : lists.length === 0 ? null : (
            <nav className="rl-sidebar__nav" aria-label="List groups">
              <ListGroup
                title="To-do Lists"
                iconName="check_box"
                lists={todoLists}
                selectedListId={selectedListId}
                onSelectList={selectList}
                onEditList={(list) => setEditingList(list)}
                onDeleteList={(list) => setDeletingList(list)}
              />
              <ListGroup
                title="General Lists"
                iconName="format_list_bulleted"
                lists={generalLists}
                selectedListId={selectedListId}
                onSelectList={selectList}
                onEditList={(list) => setEditingList(list)}
                onDeleteList={(list) => setDeletingList(list)}
              />
              <ListGroup
                title="Check Lists"
                iconName="checklist"
                lists={checkLists}
                selectedListId={selectedListId}
                onSelectList={selectList}
                onEditList={(list) => setEditingList(list)}
                onDeleteList={(list) => setDeletingList(list)}
              />
            </nav>
          )}
        </div>

        <SidebarAccount />
      </aside>

      <CreateListModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateList}
      />

      <EditListModal
        isOpen={Boolean(editingList)}
        list={editingList}
        onClose={() => setEditingList(null)}
        onSubmit={handleEditList}
      />

      <DeleteListModal
        isOpen={Boolean(deletingList)}
        list={deletingList}
        onClose={() => setDeletingList(null)}
        onConfirm={handleDeleteList}
      />

      <Toast
        key={toast?.id}
        type={toast?.type}
        message={toast?.message}
        onClose={() => setToast(null)}
      />
    </>
  );
}