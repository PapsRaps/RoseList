import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import './CreateItemModal.css';
import './DeleteItemModal.css';

export default function DeleteItemModal({
  isOpen,
  onClose,
  onConfirm,
  item = null,
}) {
  return (
    <MainModal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete item?"
      size="sm"
    >
      <div className="rl-modal-form">
        <div className="rl-modal-form__body">
          <p className="rl-delete-modal__copy">
            Are you sure you want to delete{' '}
            <strong className="rl-delete-modal__name">{item?.name}</strong>?
          </p>
        </div>

        <footer className="rl-modal-form__footer">
          <Button variant="secondary" label="Cancel" onClick={onClose} />
          <button
            type="button"
            className="rl-delete-modal__confirm"
            onClick={() => onConfirm?.(item)}
          >
            Delete Item
          </button>
        </footer>
      </div>
    </MainModal>
  );
}