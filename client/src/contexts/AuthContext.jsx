import { createContext, useCallback, useContext, useState } from 'react';

import {
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
} from '../api/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [authError, setAuthError] = useState(null);

    const checkAuth = useCallback(async () => {
        setIsLoading(true);
        setAuthError(null);

        try {
            const response = await getCurrentUser();
            setUser(response.data.user);

            return response.data.user;
        } catch (error) {
            if (error.status === 401) {
                setUser(null);
                return null;
            }

            setAuthError(error.message);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (credentials) => {
        const response = await loginUser(credentials);
        setUser(response.data.user);
        return response;
    };

    const register = async (userData) => {
        const response = await registerUser(userData);
        setUser(response.data.user);
        return response;
    };

    const logout = async () => {
        const response = await logoutUser();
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