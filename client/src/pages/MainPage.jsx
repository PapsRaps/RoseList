import { useAuth } from '../contexts/AuthContext';

export default function MainPage() {
    const { user, logout } = useAuth();

    return (
        <main>
            <h1>Successful!</h1>
            <p>Welcome, {user.displayName}!</p>

            <button onClick={logout}>
                Log out
            </button>
        </main>
    );
}