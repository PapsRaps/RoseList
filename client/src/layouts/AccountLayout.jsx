import './AccountLayout.css';


export default function AccountLayout({
    sidebar = null,
    header = null,
    children,
    isSidebarCollapsed = false,
    onCloseSidebar,
    centered = false,
    }) {
    return (
        <div className="rl-account-shell">
        <div
            className={`rl-account-backdrop ${!isSidebarCollapsed ? 'is-open' : ''}`.trim()}
            aria-hidden="true"
            onClick={onCloseSidebar}
        />

        {sidebar}

        <div className="rl-account-workspace">
            {header && (
            <header className="rl-account-header">
                {header}
            </header>
            )}

            <main
            className={`rl-account-main ${centered ? 'rl-account-main--centered' : ''}`.trim()}
            >
            <div className="rl-account-container">
                {children}
            </div>
            </main>
        </div>
        </div>
    );
}