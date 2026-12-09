import MainModal from '../../common/MainModal';
import Button from '../../common/Button';

export default function DeleteListModal({
  isOpen,
  list,
  onClose,
  onConfirm,
}) {
  const listTitle = list?.name ?? list?.title ?? 'this list';

  return (
    <MainModal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete list?"
    >
      <div className="rl-modal-form">
        <div className="rl-modal-form__body">
          <p className="rl-modal-form__confirm-text">
            Are you sure you want to delete{' '}
            <strong className="rl-modal-form__confirm-target">{listTitle}</strong>?
            This list and its items will be removed from your workspace.
          </p>
        </div>

        <footer className="rl-modal-form__footer">
          <Button variant="secondary" label="Cancel" onClick={onClose} />
          <Button
            variant="danger"
            label="Delete List"
            onClick={() => onConfirm?.(list)}
          />
        </footer>
      </div>
    </MainModal>
  );
}