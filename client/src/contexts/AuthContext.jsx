
import { createContext, useCallback, useContext, useState } from 'react';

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
        return response;
    };

    const updateDisplayName = async (displayName) => {
        const response = await updateDisplayNameRequest(displayName);

        setUser((currentUser) => ({
            ...currentUser,
            ...response.data.user,
        }));

        return response;
    };

    const updatePreferences = async (preferences) => {
        const response = await updatePreferencesRequest(preferences);
        const updatedSettings = response.data.settings;

        setUser((currentUser) => {
            const updatedUser = {
                ...currentUser,
                settings: {
                    ...currentUser.settings,
                    ...updatedSettings,
                },
            };

            cacheUserPreferences(updatedUser);

            return updatedUser;
        });

        document.documentElement.setAttribute(
            'data-theme',
            updatedSettings.theme
        );

        return response;
    };

    const updatePassword = async (passwordData) => {
        const response = await updatePasswordRequest(passwordData);
        setUser(null);
        return response;
    };

    const deleteAccount = async (currentPassword) => {
        const response = await deleteAccountRequest(currentPassword);
        setUser(null);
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
