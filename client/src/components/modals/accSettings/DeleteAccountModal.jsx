import { useEffect, useState } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';
import './AccountModals.css';

export default function DeleteAccountModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = '',
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setShowPassword(false);
      setFieldError('');
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!currentPassword) {
      setFieldError('Please enter your current password to delete your account.');
      return;
    }

    onSubmit(currentPassword);
  };

  return (
    <MainModal isOpen={isOpen} onClose={onClose} title="Delete account?">
      <form className="rl-modal-form" onSubmit={handleSubmit} noValidate>
        <div className="rl-modal-form__body">
          <div className="rl-modal-banner rl-modal-banner--warning">
            <Icon name="warning" size={18} />
            <p>
              This will deactivate your account and sign you out immediately.
              Enter your current password to confirm.
            </p>
          </div>

          {error && (
            <div className="rl-modal-banner rl-modal-banner--error" role="alert">
              <Icon name="error" size={18} />
              <p>{error}</p>
            </div>
          )}

          <div className="rl-field" data-error={Boolean(fieldError)}>
            <label
              htmlFor="delete-account-password"
              className="rl-field__label"
            >
              Current Password
            </label>
            <div className="rl-password-wrap">
              <input
                id="delete-account-password"
                name="currentPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="rl-field__input rl-password-wrap__input"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (fieldError) setFieldError('');
                }}
                placeholder="Enter your current password"
                autoFocus
                aria-invalid={Boolean(fieldError)}
              />
              <button
                type="button"
                className="rl-password-wrap__toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? 'Hide current password'
                    : 'Show current password'
                }
              >
                <Icon
                  name={showPassword ? 'visibility_off' : 'visibility'}
                  size={18}
                />
              </button>
            </div>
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
            variant="danger"
            label={isSubmitting ? 'Deleting...' : 'Delete Account'}
            disabled={isSubmitting}
          />
        </footer>
      </form>
    </MainModal>
  );
}