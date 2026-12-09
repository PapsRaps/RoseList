import { useState } from 'react';

import { useAuth } from '../contexts/AuthContext.jsx';

import GuestPage from '../pages/GuestPage.jsx';
import LoginModal from '../components/modals/auth/LoginModal.jsx';
import RegistrationModal from '../components/modals/auth/RegistrationModal.jsx';

function GuestMode({ onSwitchMode }) {
    const { login, register } = useAuth();

    const [activeAuthModal, setActiveAuthModal] = useState(null);

    const handleOpenLogin = () => {
        setActiveAuthModal('login');
    };

    const handleOpenSignup = () => {
        setActiveAuthModal('signup');
    };

    const handleCloseModals = () => {
        setActiveAuthModal(null);
    };

    const handleLogin = async (credentials) => {
        await login(credentials);
        onSwitchMode('account');
    };

    const handleRegister = async (userData) => {
        await register(userData);
        onSwitchMode('account');
    };

    return (
        <>
            <GuestPage
                onOpenLogin={handleOpenLogin}
                onOpenSignup={handleOpenSignup}
            />

            <LoginModal
                isOpen={activeAuthModal === 'login'}
                onClose={handleCloseModals}
                onSwitchToSignup={handleOpenSignup}
                onSubmit={handleLogin}
            />

            <RegistrationModal
                isOpen={activeAuthModal === 'signup'}
                onClose={handleCloseModals}
                onSwitchToLogin={handleOpenLogin}
                onSubmit={handleRegister}
            />
        </>
    );
}

export default GuestMode;