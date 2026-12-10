import { useLists } from '../../contexts/ListContext';
import Button from '../common/Button';
import DropdownMenu from '../common/DropdownMenu';
import Icon from '../common/Icon';
import './AccountHeader.css';

const LIST_TYPE_ICONS = {
  TODO: 'check_box',
  GENERAL: 'format_list_bulleted',
  CHECK: 'checklist',
};

export default function AccountHeader({
  isSettingsOpen = false,
  onBackToLists = () => {},
  onEditList = () => {},
  onDeleteList = () => {},
}) {
  const { lists, selectedList, isLoadingLists, listsError } = useLists();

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

        <button
          type="button"
          className="rl-account-header-bar__back-btn"
          onClick={onBackToLists}
        >
          <Icon name="arrow_back" size={16} />
          <span>Back to lists</span>
        </button>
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
            onClick: () => onEditList(selectedList),
          },
          {
            id: 'delete-list',
            label: 'Delete List',
            variant: 'danger',
            onClick: () => onDeleteList(selectedList),
          },
        ]}
      />
    </div>
  );
}