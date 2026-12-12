import { useState } from 'react';
import { useLists } from '../contexts/ListContext';

import AccountLayout from '../layouts/AccountLayout';
import AccountHeader from '../components/accountList/AccountHeader';
import AccountSettings from '../components/accountList/AccountSettings';
import MainContentLoading from '../components/accountList/MainContentLoading';
import MainContentError from '../components/accountList/MainContentError';
import NoList from '../components/accountList/NoLists';
import EmptyList from '../components/accountList/EmptyList';
import ListContent from '../components/accountList/ListContent';

import CreateListModal from '../components/modals/lists/CreateListModal';
import EditListModal from '../components/modals/lists/EditListModal';
import DeleteListModal from '../components/modals/lists/DeleteListModal';
import CreateItemModal from '../components/modals/items/CreateItemModal';
import EditItemModal from '../components/modals/items/EditItemModal';
import DeleteItemModal from '../components/modals/items/DeleteItemModal';

import Toast from '../components/common/Toast';
import Sidebar from '../components/sidebar/Sidebar';
import './MainPage.css';

import { getErrorMessage } from '../utils/errorMessages.js';

export default function MainPage() {
  const {
    lists,
    selectedList,
    isLoadingLists,
    listsError,
    fetchLists,
    createList,
    updateList,
    deleteList,
    createItem,
    toggleItemCompletion,
    reorderItems,
    updateItem,
    deleteItem,
  } = useLists();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [createModalType, setCreateModalType] = useState(null);
  const [editingList, setEditingList] = useState(null);
  const [deletingList, setDeletingList] = useState(null);
  const [isCreateItemModalOpen, setIsCreateItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({
      id: Date.now(),
      type,
      message,
    });
  };

  const handleCreateList = async (listData) => {
    try {
      await createList(listData);
      setCreateModalType(null);
      showToast('List created.', 'success');
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't create your list. Please try again."), 'error'
      );
    }
  };

  const handleEditList = async ({ id, name, description }) => {
    try {
      await updateList(id, { name, description });
      setEditingList(null);
      showToast('List updated.', 'success');
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't save your list changes. Please try again."), 'error'
      );
    }
  };

  const handleDeleteList = async (targetList) => {
    if (!targetList) return;

    try {
      await deleteList(targetList.id);
      setDeletingList(null);
      showToast('List deleted.', 'success');
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't delete your list. Please try again."), 'error'
      );
    }
  };

  const handleAddItem = () => {
    if (!selectedList) return;
    setIsCreateItemModalOpen(true);
  };

  const handleCreateItem = async (itemData) => {
    if (!selectedList) return;

    try {
      await createItem(selectedList.id, itemData);
      setIsCreateItemModalOpen(false);
      showToast('Item added.', 'success');
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't add your item. Please try again."), 'error'
      );
    }
  };

  const handleQuickAdd = async (itemData) => {
    if (!selectedList) return;

    try {
      await createItem(selectedList.id, itemData);
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't add your item. Please try again."), 'error'
      );
    }
  };

  const handleToggleItem = async (itemId) => {
    if (!selectedList) return;

    try {
      await toggleItemCompletion(selectedList.id, itemId);
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't update your item's completion status. Please try again."), 'error'
      );
    }
  };

  const handleReorderItems = async (listId, itemIds) => {
    try {
      await reorderItems(listId, itemIds);
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't save your new item order. Please try again."), 'error'
      );
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
  };

  const handleDeleteItem = (item) => {
    setDeletingItem(item);
  };

  const handleUpdateItemSubmit = async (itemData) => {
    if (!itemData?.id) return;

    try {
      const { id, ...payload } = itemData;
      await updateItem(id, payload);
      setEditingItem(null);
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't save your item changes. Please try again."), 'error'
      );
    }
  };

  const handleDeleteItemConfirm = async (item) => {
    if (!selectedList || !item) return;

    try {
      await deleteItem(selectedList.id, item.id);
      setDeletingItem(null);
      showToast('Item deleted.', 'success');
    } catch (error) {
      showToast(
        getErrorMessage(error, "Couldn't delete your item. Please try again."), 'error'
      );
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
      isSettingsOpen={isSettingsOpen}
      onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      onNewList={(type = 'TODO') => setCreateModalType(type)}
      onEditList={(list) => setEditingList(list)}
      onDeleteList={(list) => setDeletingList(list)}
      onOpenSettings={() => setIsSettingsOpen(true)}
      onSelectList={() => setIsSettingsOpen(false)}
    />
  );

  let mainContent = null;

  if (isSettingsOpen) {
    mainContent = <AccountSettings onToast={showToast} />;
  } else if (isLoadingLists) {
    mainContent = <MainContentLoading />;
  } else if (listsError) {
    mainContent = (
      <MainContentError onRetry={() => fetchLists().catch(() => {})} />
    );
  } else if (lists.length === 0) {
    mainContent = <NoList onCreateList={(type) => setCreateModalType(type)} />;
  } else if (selectedList && (selectedList.items?.length ?? 0) === 0) {
    mainContent = (
      <EmptyList
        list={selectedList}
        onAddItem={handleAddItem}
        onEditList={(list) => setEditingList(list)}
      />
    );
  } else if (selectedList) {
    mainContent = (
      <ListContent
        list={selectedList}
        onAddItem={handleAddItem}
        onQuickAdd={handleQuickAdd}
        onToggleItem={handleToggleItem}
        onEditItem={handleEditItem}
        onDeleteItem={handleDeleteItem}
        onReorderItems={handleReorderItems}
      />
    );
  }

  return (
    <>
      <AccountLayout
        sidebar={sidebarContent}
        header={headerContent}
        isSidebarCollapsed={isSidebarCollapsed}
        onCloseSidebar={() => setIsSidebarCollapsed(true)}
        centered={
          !isSettingsOpen &&
          (Boolean(listsError) || (!isLoadingLists && lists.length === 0))
        }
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

      <CreateItemModal
        isOpen={isCreateItemModalOpen}
        listType={selectedList?.type || 'CHECK'}
        onClose={() => setIsCreateItemModalOpen(false)}
        onSubmit={handleCreateItem}
      />

      <EditItemModal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        onSubmit={handleUpdateItemSubmit}
        item={editingItem}
        listType={selectedList?.type}
      />

      <DeleteItemModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDeleteItemConfirm}
        item={deletingItem}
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