import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

import Button from '../common/Button';
import Icon from '../common/Icon';
import SelectDropdown from '../common/SelectDropdown';
import ToggleSwitch from '../common/ToggleSwitch';

import EditDisplayNameModal from '../modals/accSettings/EditDisplayNameModal';
import ChangePasswordModal from '../modals/accSettings/ChangePasswordModal';
import DeleteAccountModal from '../modals/accSettings/DeleteAccountModal';

import './AccountSettings.css';

import { getErrorMessage } from '../../utils/errorMessages.js';

const THEME_OPTIONS = [
  { value: 'original', label: 'Original' },
  { value: 'greenRose', label: 'Green Rose' },
  { value: 'blueRose', label: 'Blue Rose' },
  { value: 'monochrome', label: 'Monochrome' },
];

function getInitials(displayName, email) {
  const source = (displayName || email || '').trim();
  if (!source) return '?';

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AccountSettings({ onToast }) {
  const {
    user,
    updateDisplayName,
    updatePreferences,
    updatePassword,
    deleteAccount,
  } = useAuth();

  const [activeModal, setActiveModal] = useState(null); 
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [savingPref, setSavingPref] = useState(null);

   const settings = user?.settings || {};
  const showCreationDates = Boolean(settings.showCreationDates);
  const rawTheme =
    typeof settings.theme === 'string' ? settings.theme : 'original-light';
  const isDarkMode = rawTheme.endsWith('-dark');
  const rawBaseTheme = rawTheme.replace(/-(light|dark)$/, '');
  const baseTheme = THEME_OPTIONS.some((opt) => opt.value === rawBaseTheme)
    ? rawBaseTheme
    : 'original';
  const currentThemeValue = `${baseTheme}-${isDarkMode ? 'dark' : 'light'}`;

  const initials = getInitials(user?.displayName, user?.email);

  const openModal = (modalName) => {
    setModalError('');
    setActiveModal(modalName);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setActiveModal(null);
    setModalError('');
  };

  const handlePreferenceChange = async (key, nextPreferences) => {
    setSavingPref(key);
    try {
      await updatePreferences(nextPreferences);
    } catch (err) {
      onToast?.(
          getErrorMessage(err, "Couldn't save your preferences. Please try again."),
          'error'
      );
    } finally {
      setSavingPref(null);
    }
  };

  const handleDisplayNameSubmit = async (displayName) => {
    setIsSubmitting(true);
    setModalError('');
    try {
      await updateDisplayName(displayName);
      setActiveModal(null);
      onToast?.('Display name updated.', 'success');
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Couldn't change your display name. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async ({ currentPassword, newPassword }) => {
    setIsSubmitting(true);
    setModalError('');
    try {
      await updatePassword({ currentPassword, newPassword });
      setActiveModal(null);
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Couldn't change your password. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccountSubmit = async (currentPassword) => {
    setIsSubmitting(true);
    setModalError('');
    try {
      await deleteAccount(currentPassword);
      setActiveModal(null);
    } catch (err) {
      setModalError(
        getErrorMessage(err, "Couldn't delete your account. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rl-settings-page">
      <main className="rl-settings-main">
        <div className="rl-settings-container">
          <div className="rl-settings-intro">
            <h1 className="rl-settings-intro__title">Account Settings</h1>
            <p className="rl-settings-intro__subtitle">
              Manage your profile details, list display preferences, and account
              security.
            </p>
          </div>

          <div className="rl-settings-divider" aria-hidden="true">
            <span className="rl-settings-divider__line" />
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              className="rl-settings-divider__rosette"
            >
              <path
                d="M8 1.5C9.4 4.2 11.8 6.6 14.5 8C11.8 9.4 9.4 11.8 8 14.5C6.6 11.8 4.2 9.4 1.5 8C4.2 6.6 6.6 4.2 8 1.5Z"
                stroke="currentColor"
                strokeWidth="1.1"
                fill="currentColor"
                fillOpacity="0.14"
              />
              <circle cx="8" cy="8" r="1.4" fill="currentColor" />
            </svg>
            <span className="rl-settings-divider__line" />
          </div>

          {/* 1. Profile */}
          <section
            className="rl-settings-card"
            aria-labelledby="section-profile"
          >
            <div className="rl-settings-card__header">
              <div className="rl-settings-profile-summary">
                <div className="rl-settings-avatar" aria-hidden="true">
                  {initials}
                </div>
                <div className="rl-settings-profile-summary__text">
                  <h2
                    id="section-profile"
                    className="rl-settings-profile-summary__name"
                  >
                    {user?.displayName || 'User'}
                  </h2>
                  <span className="rl-settings-profile-summary__email">
                    {user?.email || ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="rl-settings-card__rows">
              <div className="rl-settings-row rl-settings-row--responsive">
                <div className="rl-settings-row__info">
                  <span className="rl-settings-row__eyebrow">Display Name</span>
                  <span className="rl-settings-row__value">
                    {user?.displayName || '—'}
                  </span>
                </div>
                <div className="rl-settings-row__action">
                  <Button
                    variant="secondary"
                    icon="edit"
                    iconSize={16}
                    label="Edit name"
                    onClick={() => openModal('displayName')}
                    />
                </div>
              </div>

              <div className="rl-settings-row rl-settings-row--responsive">
                <div className="rl-settings-row__info">
                  <span className="rl-settings-row__eyebrow">
                    Email Address
                  </span>
                  <span className="rl-settings-row__value">
                    {user?.email || '—'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section
            className="rl-settings-card rl-settings-card--overflow-visible"
            aria-labelledby="section-preferences"
          >
            <div className="rl-settings-card__header">
              <h2 id="section-preferences" className="rl-settings-card__title">
                Preferences
              </h2>
            </div>

            <div className="rl-settings-card__rows">
              <div className="rl-settings-row">
                <div className="rl-settings-row__info">
                  <label
                    htmlFor="toggle-creation-dates"
                    className="rl-settings-row__label rl-settings-row__label--clickable"
                  >
                    Show Creation Dates
                  </label>
                  <p className="rl-settings-row__desc">
                    Display when each item was created across To-do, General,
                    and Check lists. Sorting still uses creation dates when
                    hidden.
                  </p>
                </div>
                <ToggleSwitch
                id="toggle-creation-dates"
                checked={showCreationDates}
                onChange={(checked) =>
                    handlePreferenceChange('showCreationDates', {
                    showCreationDates: checked,
                    theme: currentThemeValue,
                    })
                }
                disabled={savingPref === 'showCreationDates'}
                ariaLabel="Show Creation Dates"
                />
              </div>

              <div className="rl-settings-row rl-settings-row--responsive">
                <div className="rl-settings-row__info">
                  <span
                    id="pref-theme-label"
                    className="rl-settings-row__label"
                  >
                    Theme
                  </span>
                  <p className="rl-settings-row__desc">
                    Choose the visual theme of the site.
                  </p>
                </div>
                <div className="rl-settings-row__select">
                  <SelectDropdown
                    id="pref-theme"
                    value={baseTheme}
                    options={THEME_OPTIONS}
                    onChange={(nextBaseTheme) =>
                        handlePreferenceChange('theme', {
                        showCreationDates,
                        theme: `${nextBaseTheme}-${isDarkMode ? 'dark' : 'light'}`,
                        })
                    }
                    disabled={savingPref === 'theme'}
                    ariaLabelledBy="pref-theme-label"
                    />
                </div>
              </div>

              <div className="rl-settings-row">
                <div className="rl-settings-row__info">
                  <label
                    htmlFor="toggle-dark-mode"
                    className="rl-settings-row__label rl-settings-row__label--clickable"
                  >
                    Dark Mode
                  </label>
                  <p className="rl-settings-row__desc">
                    Switch between light and dark appearance for the selected
                    theme.
                  </p>
                </div>
                <div className="rl-settings-toggle-group">
                <span className="rl-settings-toggle-status">
                    {isDarkMode ? 'Dark' : 'Light'}
                </span>
                <ToggleSwitch
                    id="toggle-dark-mode"
                    checked={isDarkMode}
                    onChange={(checked) =>
                    handlePreferenceChange('darkMode', {
                        showCreationDates,
                        theme: `${baseTheme}-${checked ? 'dark' : 'light'}`,
                    })
                    }
                    disabled={savingPref === 'darkMode'}
                    ariaLabel="Dark Mode"
                />
                </div>
              </div>
            </div>
          </section>

          <section
            className="rl-settings-card"
            aria-labelledby="section-security"
          >
            <div className="rl-settings-card__header">
              <h2 id="section-security" className="rl-settings-card__title">
                Security
              </h2>
            </div>

            <div className="rl-settings-card__rows">
              <div className="rl-settings-row rl-settings-row--responsive">
                <div className="rl-settings-row__info">
                  <span className="rl-settings-row__label">Password</span>
                  <p className="rl-settings-row__desc">
                    Requires your current password. Updating signs out all
                    active sessions.
                  </p>
                </div>
                <div className="rl-settings-row__action">
                  <Button
                    variant="secondary"
                    icon="lock"
                    iconSize={16}
                    label="Change password"
                    onClick={() => openModal('password')}
                    />
                </div>
              </div>
            </div>
          </section>

          <section
            className="rl-settings-card rl-settings-card--danger"
            aria-labelledby="section-danger"
          >
            <div className="rl-settings-card__header rl-settings-card__header--danger">
              <Icon name="warning" size={18} />
              <h2 id="section-danger" className="rl-settings-card__title">
                Danger Zone
              </h2>
            </div>

            <div className="rl-settings-card__rows">
              <div className="rl-settings-row rl-settings-row--responsive">
                <div className="rl-settings-row__info">
                  <span className="rl-settings-row__label">Delete account</span>
                  <p className="rl-settings-row__desc">
                    Deactivate your account and sign out immediately.
                    You'll need to enter your current password to confirm.
                  </p>
                </div>
                <div className="rl-settings-row__action">
                  <Button
                    variant="danger"
                    icon="delete"
                    iconSize={16}
                    label="Delete account"
                    onClick={() => openModal('delete')}
                    />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <EditDisplayNameModal
        isOpen={activeModal === 'displayName'}
        onClose={closeModal}
        onSubmit={handleDisplayNameSubmit}
        currentDisplayName={user?.displayName || ''}
        isSubmitting={isSubmitting}
        error={modalError}
      />

      <ChangePasswordModal
        isOpen={activeModal === 'password'}
        onClose={closeModal}
        onSubmit={handlePasswordSubmit}
        isSubmitting={isSubmitting}
        error={modalError}
      />

      <DeleteAccountModal
        isOpen={activeModal === 'delete'}
        onClose={closeModal}
        onSubmit={handleDeleteAccountSubmit}
        isSubmitting={isSubmitting}
        error={modalError}
      />
    </div>
  );
}