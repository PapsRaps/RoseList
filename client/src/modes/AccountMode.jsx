import { useEffect, useState } from 'react';

import { useAuth } from '../contexts/AuthContext.jsx';
import { ListProvider } from '../contexts/ListContext.jsx';

import MainPage from '../pages/MainPage.jsx';
import LoadingPage from '../pages/LoadingPage.jsx';
import ErrorPage from '../pages/ErrorPage.jsx';

function AccountMode({ onSwitchMode }) {
    const { user, isLoading, authError, checkAuth } = useAuth();

    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifySession = async () => {
            await checkAuth();

            if (isMounted) {
                setHasCheckedAuth(true);
            }
        };

        verifySession();

        return () => {
            isMounted = false;
        };
    }, [checkAuth]);

    useEffect(() => {
        if (hasCheckedAuth && !isLoading && !user && !authError) {
            onSwitchMode('guest');
        }
    }, [hasCheckedAuth, isLoading, user, authError, onSwitchMode]);

    if (isLoading || !hasCheckedAuth) {
        return <LoadingPage />;
    }

    if (authError) {
        return <ErrorPage onSwitchMode={onSwitchMode} />;
    }

    if (!user) {
        return null;
    }

    return (
        <ListProvider>
            <MainPage />
        </ListProvider>
    );
}

export default AccountMode;