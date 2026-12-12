import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import {
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
} from '../api/authApi.js';

import {
    updateDisplayName as updateDisplayNameRequest,
    updatePreferences as updatePreferencesRequest,
    updatePassword as updatePasswordRequest,
    deleteAccount as deleteAccountRequest,
} from '../api/account.js';

import { setCachedPreferences } from '../utils/preferenceStorage.js';

import { getErrorMessage } from '../utils/errorMessages.js';

import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

function cacheUserPreferences(user) {
    if (!user?.id || !user?.settings) return;

    setCachedPreferences(user.id, {
        showCreationDates: user.settings.showCreationDates,
        theme: user.settings.theme,
    });
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [authError, setAuthError] = useState(null);

    const { showToast } = useToast();

    useEffect(() => {
        if (!user?.id || !user?.settings) return;

        cacheUserPreferences(user);

        document.documentElement.setAttribute(
            'data-theme',
            user.settings.theme
        );
    }, [user]);

    const checkAuth = useCallback(async () => {
        setIsLoading(true);
        setAuthError(null);

        try {
            const response = await getCurrentUser();
            const authenticatedUser = response.data.user;

            setUser(authenticatedUser);
            cacheUserPreferences(authenticatedUser);

            return authenticatedUser;
        } catch (error) {
            if (error.status === 401) {
                setUser(null);
                return null;
            }

            setAuthError(
                getErrorMessage(
                    error,
                    "Couldn't load your account. Please try again."
                )
            );

            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (credentials) => {
        const response = await loginUser(credentials);
        const authenticatedUser = response.data.user;

        setUser(authenticatedUser);
        cacheUserPreferences(authenticatedUser);

        return response;
    };

    const register = async (userData) => {
        const response = await registerUser(userData);
        const authenticatedUser = response.data.user;

        setUser(authenticatedUser);
        cacheUserPreferences(authenticatedUser);

        return response;
    };

    const logout = async () => {
        const response = await logoutUser();

        setUser(null);

        showToast(
            'You have been signed out successfully.',
            'success'
        );

        return response;
    };

    const updateDisplayName = async (displayName) => {
        const userId = user?.id;
        const response = await updateDisplayNameRequest(displayName);

        setUser((currentUser) => {
            if (!currentUser || currentUser.id !== userId) {
                return currentUser;
            }

            return {
                ...currentUser,
                ...response.data.user,
            };
        });

        return response;
    };

    const updatePreferences = async (preferences) => {
        const userId = user?.id;
        const response = await updatePreferencesRequest(preferences);
        const updatedSettings = response.data.settings;

        setUser((currentUser) => {
            if (!currentUser || currentUser.id !== userId) {
                return currentUser;
            }

            return {
                ...currentUser,
                settings: {
                    ...currentUser.settings,
                    ...updatedSettings,
                },
            };
        });

        return response;
    };

    const updatePassword = async (passwordData) => {
        const response = await updatePasswordRequest(passwordData);

        setUser(null);

        showToast(
            'Password changed successfully. Please sign in again.',
            'success'
        );

        return response;
    };

    const deleteAccount = async (currentPassword) => {
        const response = await deleteAccountRequest(currentPassword);

        setUser(null);

        showToast(
            'Your account has been deleted successfully.',
            'success'
        );

        return response;
    };

    const value = {
        user,
        isLoading,
        authError,
        checkAuth,
        login,
        register,
        logout,
        updateDisplayName,
        updatePreferences,
        updatePassword,
        deleteAccount,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider.');
    }

    return context;
}

export default AuthContext;
