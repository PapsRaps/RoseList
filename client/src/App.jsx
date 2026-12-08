import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import { useAuth } from './contexts/AuthContext';

import GuestPage from './pages/GuestPage.jsx';
import LoginModal from './components/modals/auth/LoginModal';
import RegistrationModal from './components/modals/auth/RegistrationModal';

import MainPage from './pages/MainPage.jsx';
import LoadingPage from './pages/LoadingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
    const { user, isLoading, login, register } = useAuth();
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

    return (
        <Routes>
            <Route
                path="/"
                element={
                    isLoading ? (
                        <LoadingPage />
                    ) : user ? (
                        <MainPage />
                    ) : (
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
                    )
                }
            />

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default App;