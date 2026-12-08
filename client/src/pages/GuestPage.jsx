import GuestLayout from '../layouts/GuestLayout';
import GuestListContent from '../components/guestList/GuestListContent';
import Button from '../components/common/Button';
import './GuestPage.css';

export default function GuestPage() {
    const handleOpenLogin = () => {
        // LoginModal
    };

    const handleOpenSignup = () => {
        // Signup Modal
    };

    const headerContent = (
        <>
        <div className="rl-header-brand">
            <span className="rl-brand-title">RoseList</span>
        </div>

        <nav className="rl-header-actions" aria-label="Account access">
            <Button
            variant="secondary"
            label="Log in"
            onClick={handleOpenLogin}
            />
            <Button
            variant="primary"
            label="Sign up for free"
            onClick={handleOpenSignup}
            />
        </nav>
        </>
    );

    return (
        <GuestLayout header={headerContent}>
        <GuestListContent />

        <aside className="rl-promo-card" aria-label="About RoseList">
            <h2 className="rl-section-heading">
            Organize your day, no account needed.
            </h2>
            <p className="rl-promo-card__body">
            Your guest checklist saves automatically in this browser. Create a free account anytime to organize separate To-do, General, and Check lists with due dates, priorities, and cloud sync.
            </p>
            <div className="rl-promo-card__action">
            <Button
                variant="secondary"
                label="Create a free account"
                onClick={handleOpenSignup}
            />
            </div>
        </aside>
        </GuestLayout>
    );
}