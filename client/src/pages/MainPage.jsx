import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import AccountLayout from '../layouts/AccountLayout';
import Sidebar from '../components/sidebar/Sidebar';
import './MainPage.css';

export default function MainPage() {
  const { user, logout } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );

  const headerContent = (
    <div className="rl-main-header">
      <span className="rl-main-header__label">Workspace</span>
    </div>
  );

  const sidebarContent = (
    <Sidebar
      isCollapsed={isSidebarCollapsed}
      onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
    />
  );

  return (
    <AccountLayout
      sidebar={sidebarContent}
      header={headerContent}
      isSidebarCollapsed={isSidebarCollapsed}
      onCloseSidebar={() => setIsSidebarCollapsed(true)}
      centered
    >
      {/* Main workspace content will go here */}
    </AccountLayout>
  );
}