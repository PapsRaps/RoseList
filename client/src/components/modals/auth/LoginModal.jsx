import { useState } from 'react';

import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';

import './AuthModal.css';

import { validateEmail, validatePassword, createValidationError } from '../../../utils/validation.js';

import { getErrorMessage } from '../../../utils/errorMessages.js';

export default function LoginModal({ isOpen, onClose, onSwitchToSignup, onSubmit }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);

    const [errors, setErrors] = useState({});
    const [authError, setAuthError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const handleFieldChange = (field, value) => {
        if (field === 'email') {
            setEmail(value);
        }

        if (field === 'password') {
            setPassword(value);
        }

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
            email: createValidationError(validateEmail(email), 'email'),
            password: createValidationError(validatePassword(password), 'password'),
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
                email: email.trim(),
                password,
                rememberMe,
            });
        } catch (error) {
            setAuthError(
                getErrorMessage(error, "Couldn't sign you in. Please try again.")
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainModal
        isOpen={isOpen}
        onClose={onClose}
        title="Log in to RoseList"
        >
            <form
                className="rl-auth-form"
                onSubmit={handleSubmit}
                noValidate
            >
                <div className="rl-auth-form__body">
                <p className="rl-auth-form__subtitle">
                    Mag Log In ka na Bosseng.
                </p>

                <div className={`rl-field ${errors.email ? 'rl-field--error' : ''}`}>
                    <label htmlFor="login-email" className="rl-field__label">
                        Email
                    </label>
                    <input
                        id="login-email"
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
                    <label htmlFor="login-password" className="rl-field__label">
                        Password
                    </label>
                    <div className="rl-auth-password">
                    <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="rl-input rl-auth-password__input"
                        value={password}
                        onChange={(e) => handleFieldChange('password', e.target.value)}
                        aria-invalid={Boolean(errors.password)}
                    />
                    <button
                        type="button"
                        className="rl-auth-password__toggle"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                    >
                        <Icon
                        name={showPassword ? 'visibility_off' : 'visibility'}
                        size={18}
                        />
                    </button>
                    </div>
                    {errors.password && (
                        <p className="rl-field__error" role="alert">
                            <Icon name="error" size={15} />
                            <span>{errors.password.message}</span>
                        </p>
                    )}
                </div>

                <label className="rl-auth-remember">
                    <input
                        id="login-remember"
                        name="rememberMe"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rl-auth-remember__checkbox"
                    />
                    <span className="rl-auth-remember__label">Remember me</span>
                </label>

                {authError && (
                    <div className="rl-auth-error" role="alert">
                        <Icon name="error" size={17} className="rl-auth-error__icon" />
                        <p className="rl-auth-error__text">{authError}</p>
                    </div>
                )}
                </div>

                <footer className="rl-auth-form__footer">
                <div className="rl-auth-form__actions">
                    <Button variant="secondary" label="Cancel" type="button" onClick={onClose} />
                    <Button variant="primary" label={isSubmitting ? 'Logging in...' : 'Log In'} type="submit" disabled={isSubmitting}/>
                </div>

                <div className="rl-auth-switch">
                    <span>Don't have an account? </span>
                    <button
                        type="button"
                        className="rl-auth-switch__btn"
                        onClick={onSwitchToSignup}
                    >
                        Sign up for free
                    </button>
                </div>
                </footer>
            </form>
        </MainModal>
    );
}