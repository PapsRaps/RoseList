import { useEffect, useState } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';
import {
  validatePassword,
  validateConfirmPassword,
} from '../../../utils/validation';
import './AccountModals.css';

export default function ChangePasswordModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = '',
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [fieldErrors, setFieldErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswords({ current: false, next: false, confirm: false });
      setFieldErrors({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  }, [isOpen]);

  const toggleVisibility = (key) => {
    setShowPasswords((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = {
      currentPassword: !currentPassword ? 'Current password is required.' : '',
      newPassword: validatePassword(newPassword) || '',
      confirmPassword:
        validateConfirmPassword(newPassword, confirmPassword) || '',
    };

    if (
      nextErrors.currentPassword ||
      nextErrors.newPassword ||
      nextErrors.confirmPassword
    ) {
      setFieldErrors(nextErrors);
      return;
    }

    onSubmit({ currentPassword, newPassword });
  };

  return (
    <MainModal isOpen={isOpen} onClose={onClose} title="Change password">
      <form className="rl-modal-form" onSubmit={handleSubmit} noValidate>
        <div className="rl-modal-form__body">
          <p className="rl-modal-form__confirm-text">
            Updating your password signs out all active sessions across devices.
          </p>

          {error && (
            <div className="rl-modal-banner rl-modal-banner--error" role="alert">
              <Icon name="error" size={18} />
              <p>{error}</p>
            </div>
          )}

          <div
            className="rl-field"
            data-error={Boolean(fieldErrors.currentPassword)}
          >
            <label htmlFor="cp-current" className="rl-field__label">
              Current Password
            </label>
            <div className="rl-password-wrap">
              <input
                id="cp-current"
                name="currentPassword"
                type={showPasswords.current ? 'text' : 'password'}
                autoComplete="current-password"
                className="rl-field__input rl-password-wrap__input"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (fieldErrors.currentPassword) {
                    setFieldErrors((prev) => ({ ...prev, currentPassword: '' }));
                  }
                }}
                placeholder="Enter current password"
                autoFocus
                aria-invalid={Boolean(fieldErrors.currentPassword)}
              />
              <button
                type="button"
                className="rl-password-wrap__toggle"
                onClick={() => toggleVisibility('current')}
                aria-label={
                  showPasswords.current
                    ? 'Hide current password'
                    : 'Show current password'
                }
              >
                <Icon
                  name={showPasswords.current ? 'visibility_off' : 'visibility'}
                  size={18}
                />
              </button>
            </div>
            {fieldErrors.currentPassword && (
              <span className="rl-field__error" aria-live="polite">
                <Icon name="error" size={15} />
                <span>{fieldErrors.currentPassword}</span>
              </span>
            )}
          </div>

          <div className="rl-field" data-error={Boolean(fieldErrors.newPassword)}>
            <label htmlFor="cp-new" className="rl-field__label">
              New Password
            </label>
            <div className="rl-password-wrap">
              <input
                id="cp-new"
                name="newPassword"
                type={showPasswords.next ? 'text' : 'password'}
                autoComplete="new-password"
                className="rl-field__input rl-password-wrap__input"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) {
                    setFieldErrors((prev) => ({ ...prev, newPassword: '' }));
                  }
                }}
                placeholder="At least 6 characters"
                aria-invalid={Boolean(fieldErrors.newPassword)}
              />
              <button
                type="button"
                className="rl-password-wrap__toggle"
                onClick={() => toggleVisibility('next')}
                aria-label={
                  showPasswords.next ? 'Hide new password' : 'Show new password'
                }
              >
                <Icon
                  name={showPasswords.next ? 'visibility_off' : 'visibility'}
                  size={18}
                />
              </button>
            </div>
            {fieldErrors.newPassword && (
              <span className="rl-field__error" aria-live="polite">
                <Icon name="error" size={15} />
                <span>{fieldErrors.newPassword}</span>
              </span>
            )}
          </div>

          <div
            className="rl-field"
            data-error={Boolean(fieldErrors.confirmPassword)}
          >
            <label htmlFor="cp-confirm" className="rl-field__label">
              Confirm New Password
            </label>
            <div className="rl-password-wrap">
              <input
                id="cp-confirm"
                name="confirmPassword"
                type={showPasswords.confirm ? 'text' : 'password'}
                autoComplete="new-password"
                className="rl-field__input rl-password-wrap__input"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }
                }}
                placeholder="Re-enter new password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
              />
              <button
                type="button"
                className="rl-password-wrap__toggle"
                onClick={() => toggleVisibility('confirm')}
                aria-label={
                  showPasswords.confirm
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
              >
                <Icon
                  name={showPasswords.confirm ? 'visibility_off' : 'visibility'}
                  size={18}
                />
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <span className="rl-field__error" aria-live="polite">
                <Icon name="error" size={15} />
                <span>{fieldErrors.confirmPassword}</span>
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
            label={isSubmitting ? 'Updating...' : 'Update Password'}
            disabled={isSubmitting}
          />
        </footer>
      </form>
    </MainModal>
  );
}