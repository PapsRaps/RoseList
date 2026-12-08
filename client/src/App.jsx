import { useState } from 'react';

import { useAuth } from './contexts/AuthContext';


import GuestPage from './pages/GuestPage.jsx';
import LoginModal from './components/modals/auth/LoginModal';
import RegistrationModal from './components/modals/auth/RegistrationModal';

import MainPage from './pages/MainPage.jsx';

function App() {
    const { user, login, register } = useAuth();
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
        handleCloseModals();
    };

    const handleRegister = async (userData) => {
        await register(userData);
        handleCloseModals();
    };

    if (user) {
        return <MainPage />;
    }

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

export default App;