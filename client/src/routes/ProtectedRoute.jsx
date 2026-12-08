import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

function ProtectedRoute() {
    const { user, isLoading, authError } = useAuth();

    if (!isLoading && !authError && !user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Outlet
            context={{
                user,
                isLoading,
                authError,
            }}
        />
    );
}

export default ProtectedRoute;