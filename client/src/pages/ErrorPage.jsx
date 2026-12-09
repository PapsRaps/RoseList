import Icon from '../components/common/Icon';
import { useAuth } from '../contexts/AuthContext.jsx';
import './ErrorPage.css';

export default function ErrorPage( {onSwitchMode} ) {
    const { checkAuth } = useAuth();

    const handleRetry = async () => {
        await checkAuth();
    };

    const handleContinueAsGuest = () => {
        onSwitchMode('guest');
    };
        
    return (
        <div className="rl-error-page">
        <header className="rl-error-page__header">
            <span className="rl-error-page__brand">RoseList</span>
        </header>

        <main className="rl-error-page__main">
            <section
            className="rl-error-page__card"
            aria-labelledby="unable-to-connect-heading"
            >
            <div className="rl-error-page__icon-box" aria-hidden="true">
                <Icon name="error" size={24} />
            </div>

            <div className="rl-error-page__copy">
                <h1 id="unable-to-connect-heading" className="rl-error-page__title">
                Unable to Connect
                </h1>
                <p className="rl-error-page__description">
                We couldn't verify your account.
                </p>
                <p className="rl-error-page__explanation">
                This may be caused by a temporary server or internet connection issue.
                </p>
            </div>

            <div className="rl-error-page__divider" aria-hidden="true">
                <span className="rl-error-page__divider-line" />
                <Icon
                name="custom-rosette"
                size={12}
                className="rl-error-page__rosette"
                />
                <span className="rl-error-page__divider-line" />
            </div>

            <div className="rl-error-page__actions">
                <button
                type="button"
                className="rl-error-page__btn rl-error-page__btn--primary"
                onClick={handleRetry}
                >
                <Icon name="refresh" size={18} aria-hidden="true" />
                <span>Try Again</span>
                </button>

                <button
                type="button"
                className="rl-error-page__btn rl-error-page__btn--secondary"
                onClick={handleContinueAsGuest}
                >
                <span>Continue without an Account</span>
                </button>
            </div>
            </section>
        </main>
        </div>
    );
}