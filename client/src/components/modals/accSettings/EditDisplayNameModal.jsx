import { useEffect, useState } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';
import { validateDisplayName } from '../../../utils/validation';
import './AccountModals.css';

export default function EditDisplayNameModal({
  isOpen,
  onClose,
  onSubmit,
  currentDisplayName = '',
  isSubmitting = false,
  error = '',
}) {
  const [displayName, setDisplayName] = useState(currentDisplayName);
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDisplayName(currentDisplayName);
      setFieldError('');
    }
  }, [isOpen, currentDisplayName]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validateDisplayName(displayName);
    if (validationError) {
      setFieldError(validationError);
      return;
    }

    onSubmit(displayName.trim());
  };

  return (
    <MainModal isOpen={isOpen} onClose={onClose} title="Edit display name">
      <form className="rl-modal-form" onSubmit={handleSubmit} noValidate>
        <div className="rl-modal-form__body">
          {error && (
            <div className="rl-modal-banner rl-modal-banner--error" role="alert">
              <Icon name="error" size={18} />
              <p>{error}</p>
            </div>
          )}

          <div className="rl-field" data-error={Boolean(fieldError)}>
            <label htmlFor="account-display-name" className="rl-field__label">
              Display Name
            </label>
            <input
              id="account-display-name"
              name="displayName"
              type="text"
              className="rl-field__input"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (fieldError) setFieldError('');
              }}
              placeholder="Enter display name"
              maxLength={32}
              autoFocus
              aria-invalid={Boolean(fieldError)}
            />
            {fieldError && (
              <span className="rl-field__error" aria-live="polite">
                <Icon name="error" size={15} />
                <span>{fieldError}</span>
              </span>
            )}
          </div>
        </div>

        <footer className="rl-modal-form__footer">
          <Button
            type="button"
            variant="secondary"
            label="Cancel"
            onClick={onClose}
            disabled={isSubmitting}
          />
          <Button
            type="submit"
            variant="primary"
            label={isSubmitting ? 'Saving...' : 'Save Changes'}
            disabled={isSubmitting}
          />
        </footer>
      </form>
    </MainModal>
  );
}
