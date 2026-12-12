import { useState } from 'react';

import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';

import './AuthModal.css';

import { validateDisplayName, validateEmail, validatePassword, validateConfirmPassword, createValidationError } from '../../../utils/validation.js';

import { getErrorMessage } from '../../../utils/errorMessages.js';

export default function RegistrationModal({ isOpen, onClose, onSwitchToLogin, onSubmit }) {
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [errors, setErrors] = useState({});
    const [authError, setAuthError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
        
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleFieldChange = (field, value) => {
        const setters = {
            displayName: setDisplayName,
            email: setEmail,
            password: setPassword,
            confirmPassword: setConfirmPassword,
        };

        setters[field](value);

        setErrors((currentErrors) => ({
            ...currentErrors,
            [field]: null,
        }));

        setAuthError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setAuthError('');

        const validationErrors = {
            displayName: createValidationError(
                validateDisplayName(displayName),
                'displayName'
            ),
            email: createValidationError(
                validateEmail(email),
                'email'
            ),
            password: createValidationError(
                validatePassword(password),
                'password'
            ),
            confirmPassword: createValidationError(
                validateConfirmPassword(password, confirmPassword),
                'confirmPassword'
            ),
        };

        const hasErrors = Object.values(validationErrors).some(
            (error) => error !== null
        );

        if (hasErrors) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        setIsSubmitting(true);

        try {
            await onSubmit({
                displayName: displayName.trim(),
                email: email.trim(),
                password,
                confirmPassword,
            });
        } catch (error) {
            setAuthError(
                getErrorMessage(error, "Couldn't create your account. Please try again.")
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainModal isOpen={isOpen} onClose={onClose} title="Create your account">
            <form
                className="rl-auth-form"
                noValidate
                onSubmit={handleSubmit}
            >
                <div className="rl-auth-form__body">
                <p className="rl-auth-form__subtitle">
                    Gawa ka na account Bosseng.
                </p>

                <div className={`rl-field ${errors.displayName ? 'rl-field--error' : ''}`}>
                    <label htmlFor="reg-name" className="rl-field__label">
                        Display Name
                    </label>
                    <input
                        id="reg-name"
                        name="displayName"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your name"
                        className="rl-input"
                        value={displayName}
                        onChange={(e) => handleFieldChange('displayName', e.target.value)}
                        aria-invalid={Boolean(errors.displayName)}
                    />
                    {errors.displayName && (
                        <p className="rl-field__error" role="alert">
                            <Icon name="error" size={15} />
                            <span>{errors.displayName.message}</span>
                        </p>
                    )}
                </div>

                <div className={`rl-field ${errors.email ? 'rl-field--error' : ''}`}>
                    <label htmlFor="reg-email" className="rl-field__label">
                        Email
                    </label>
                    <input
                        id="reg-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="Enter your email"
                        className="rl-input"
                        value={email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email && (
                        <p className="rl-field__error" role="alert">
                            <Icon name="error" size={15} />
                            <span>{errors.email.message}</span>
                        </p>
                    )}
                </div>

                <div className={`rl-field ${errors.password ? 'rl-field--error' : ''}`}>
                    <label htmlFor="reg-password" className="rl-field__label">
                        Password
                    </label>
                    <div className="rl-auth-password">
                        <input
                            id="reg-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="Create a password"
                            className="rl-input rl-auth-password__input"
                            value={password}
                            onChange={(e) => handleFieldChange('password', e.target.value)}
                            aria-invalid={Boolean(errors.password)}
                        />
                        <button
                            type="button"
                            className="rl-auth-password__toggle"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            aria-pressed={showPassword}
                        >
                            <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                        </button>
                    </div>
                    {errors.password && (
                        <p className="rl-field__error" role="alert">
                            <Icon name="error" size={15} />
                            <span>{errors.password.message}</span>
                        </p>
                    )}
                </div>

                <div className={`rl-field ${errors.confirmPassword ? 'rl-field--error' : ''}`}>
                    <label htmlFor="reg-confirm" className="rl-field__label">
                    Confirm Password
                    </label>
                    <div className="rl-auth-password">
                        <input
                            id="reg-confirm"
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="Re-enter your password"
                            className="rl-input rl-auth-password__input"
                            value={confirmPassword}
                            onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                            aria-invalid={Boolean(errors.confirmPassword)}
                        />
                        <button
                            type="button"
                            className="rl-auth-password__toggle"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={
                            showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                            }
                            aria-pressed={showConfirmPassword}
                        >
                            <Icon
                            name={showConfirmPassword ? 'visibility_off' : 'visibility'}
                            size={18}
                            />
                        </button>
                    </div>
                    {errors.confirmPassword && (
                        <p className="rl-field__error" role="alert">
                            <Icon name="error" size={15} />
                            <span>{errors.confirmPassword.message}</span>
                        </p>
                    )}
                </div>

                {authError && (
                    <div className="rl-auth-error" role="alert">
                        <Icon name="error" size={17} className="rl-auth-error__icon" />
                        <p className="rl-auth-error__text">{authError}</p>
                    </div>
                )}
                </div>

                <footer className="rl-auth-form__footer">
                <div className="rl-auth-form__actions">
                    <Button type="button" variant="secondary" onClick={onClose} label="Cancel"/>
                    <Button type="submit" variant="primary" label={isSubmitting ? 'Creating Account...' : 'Create Account'} disabled={isSubmitting}/>
                </div>

                <div className="rl-auth-switch">
                    <span>Already have an account? </span>
                    <button
                    type="button"
                    className="rl-auth-switch__btn"
                    onClick={onSwitchToLogin}
                    >
                    Log in
                    </button>
                </div>
                </footer>
            </form>
        </MainModal>
    );
}