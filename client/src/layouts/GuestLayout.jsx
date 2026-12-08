import './GuestLayout.css';

export default function GuestLayout({ header, children }) {
    return (
        <div className="rl-guest-layout">
        <header className="rl-page-header">
            {header}
        </header>

        <main id="main-content" className="rl-workspace-main">
            <div className="rl-workspace-container">
            {children}
            </div>
        </main>
        </div>
    );
}