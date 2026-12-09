import { useState } from 'react';
import { useLists } from '../contexts/ListContext';
import AccountLayout from '../layouts/AccountLayout';
import AccountHeader from '../components/accountList/AccountHeader';
import MainContentLoading from '../components/accountList/MainContentLoading';
import MainContentError from '../components/accountList/MainContentError';
import NoList from '../components/accountList/NoLists';
import CreateListModal from '../components/modals/lists/CreateListModal';
import EditListModal from '../components/modals/lists/EditListModal';
import DeleteListModal from '../components/modals/lists/DeleteListModal';
import Toast from '../components/common/Toast';
import Sidebar from '../components/sidebar/Sidebar';
import './MainPage.css';

export default function MainPage() {
  const {
    lists,
    isLoadingLists,
    listsError,
    fetchLists,
    createList,
    updateList,
    deleteList,
  } = useLists();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [createModalType, setCreateModalType] = useState(null);
  const [editingList, setEditingList] = useState(null);
  const [deletingList, setDeletingList] = useState(null);
  const [toast, setToast] = useState(null);

  const handleCreateList = async (listData) => {
    try {
      await createList(listData);
      setCreateModalType(null);
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not create list.',
      });
    }
  };

  const handleEditList = async ({ id, name, description }) => {
    try {
      await updateList(id, { name, description });
      setEditingList(null);
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not update list.',
      });
    }
  };

  const handleDeleteList = async (targetList) => {
    if (!targetList) return;

    try {
      await deleteList(targetList.id);
      setDeletingList(null);
      setToast({
        id: Date.now(),
        type: 'success',
        message: 'List deleted.',
      });
    } catch (error) {
      setToast({
        id: Date.now(),
        type: 'error',
        message: error.message || 'Could not delete list.',
      });
    }
  };

  const headerContent = (
    <AccountHeader
      isSettingsOpen={isSettingsOpen}
      onBackToLists={() => setIsSettingsOpen(false)}
      onEditList={(list) => setEditingList(list)}
      onDeleteList={(list) => setDeletingList(list)}
    />
  );

  const sidebarContent = (
    <Sidebar
      isCollapsed={isSidebarCollapsed}
      onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      onNewList={(type = 'TODO') => setCreateModalType(type)}
      onEditList={(list) => setEditingList(list)}
      onDeleteList={(list) => setDeletingList(list)}
    />
  );

  let mainContent = null;

  if (isLoadingLists) {
    mainContent = <MainContentLoading />;
  } else if (listsError) {
    mainContent = (
      <MainContentError onRetry={() => fetchLists().catch(() => {})} />
    );
  } else if (lists.length === 0) {
    mainContent = <NoList onCreateList={(type) => setCreateModalType(type)} />;
  }

  return (
    <>
      <AccountLayout
        sidebar={sidebarContent}
        header={headerContent}
        isSidebarCollapsed={isSidebarCollapsed}
        onCloseSidebar={() => setIsSidebarCollapsed(true)}
        centered={!isLoadingLists}
      >
        {mainContent}
      </AccountLayout>

      <CreateListModal
        isOpen={Boolean(createModalType)}
        defaultType={createModalType || 'TODO'}
        onClose={() => setCreateModalType(null)}
        onSubmit={handleCreateList}
      />

      <EditListModal
        isOpen={Boolean(editingList)}
        list={editingList}
        onClose={() => setEditingList(null)}
        onSubmit={handleEditList}
      />

      <DeleteListModal
        isOpen={Boolean(deletingList)}
        list={deletingList}
        onClose={() => setDeletingList(null)}
        onConfirm={handleDeleteList}
      />

      <Toast
        key={toast?.id}
        type={toast?.type}
        message={toast?.message}
        onClose={() => setToast(null)}
      />
    </>
  );
}