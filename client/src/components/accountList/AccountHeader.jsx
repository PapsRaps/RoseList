import { useState } from 'react';
import { useLists } from '../../contexts/ListContext';
import Button from '../common/Button';
import DropdownMenu from '../common/DropdownMenu';
import Icon from '../common/Icon';
import Toast from '../common/Toast';
import EditListModal from '../modals/lists/EditListModal';
import DeleteListModal from '../modals/lists/DeleteListModal';
import './AccountHeader.css';

const LIST_TYPE_ICONS = {
  TODO: 'check_box',
  GENERAL: 'format_list_bulleted',
  CHECK: 'checklist',
};

export default function AccountHeader({
  isSettingsOpen = false,
  onBackToLists = () => {},
}) {
  const {
    lists,
    selectedList,
    isLoadingLists,
    listsError,
    updateList,
    deleteList,
  } = useLists();

  const [editingList, setEditingList] = useState(null);
  const [deletingList, setDeletingList] = useState(null);
  const [toast, setToast] = useState(null);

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

  if (isSettingsOpen) {
    return (
      <div className="rl-account-header-bar">
        <div className="rl-account-header-bar__left">
          <Icon
            name="tune"
            size={18}
            className="rl-account-header-bar__icon rl-account-header-bar__icon--accent"
          />
          <span className="rl-account-header-bar__title">Account Settings</span>
        </div>

        <Button
          variant="secondary"
          icon="arrow_back"
          iconSize={16}
          label="Back to lists"
          className="rl-account-header-bar__back-btn"
          onClick={onBackToLists}
        />
      </div>
    );
  }

  if (isLoadingLists) {
    return (
      <div className="rl-account-header-bar">
        <div className="rl-account-header-bar__left">
          <div className="rl-account-header-bar__skeleton" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (listsError || lists.length === 0 || !selectedList) {
    return (
      <div className="rl-account-header-bar">
        <div className="rl-account-header-bar__left">
          <span className="rl-account-header-bar__muted-title">Gawa Na Ng Listahan!</span>
        </div>
      </div>
    );
  }

  const listIcon = LIST_TYPE_ICONS[selectedList.type] || 'check_box';

  return (
    <>
      <div className="rl-account-header-bar">
        <div className="rl-account-header-bar__left">
          <Icon
            name={listIcon}
            size={18}
            className="rl-account-header-bar__icon rl-account-header-bar__icon--accent"
          />
          <span className="rl-account-header-bar__title">{selectedList.name}</span>
        </div>

        <DropdownMenu
          align="right"
          ariaLabel="Current list actions"
          triggerIcon="more_horiz"
          items={[
            {
              id: 'edit-list',
              label: 'Edit List',
              onClick: () => setEditingList(selectedList),
            },
            {
              id: 'delete-list',
              label: 'Delete List',
              variant: 'danger',
              onClick: () => setDeletingList(selectedList),
            },
          ]}
        />
      </div>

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