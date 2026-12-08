import { useState, useEffect } from 'react';
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';

import Button from '../common/Button';
import SegmentedToggle from '../common/SegmentedToggle';
import Icon from '../common/Icon';
import './GuestListContent.css';
import { loadGuestItems, saveGuestItems } from '../../storage/guestStorage.js';

import CreateItemModal from '../modals/items/CreateItemModal';
import EditItemModal from '../modals/items/EditItemModal';
import DeleteItemModal from '../modals/items/DeleteItemModal';
import ListProgress from '../common/ListProgress';
import GuestListItem from './GuestListItem';
import QuickAddRow from '../common/QuickAddRow';
import Toast from '../common/Toast';

export default function GuestListContent() {
    const [listItems, setListItems] = useState(() => loadGuestItems());
    const [filter, setFilter] = useState('all');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        saveGuestItems(listItems);
    }, [listItems]);

    const handleCreateItem = (itemData) => {
        const newItem = {
            id: crypto.randomUUID(),
            ...itemData,
            isChecked: false,
        };

        setListItems((currentItems) => [...currentItems, newItem]);

        setIsCreateModalOpen(false);
    };

    const handleEditItem = (updatedItemData) => {
        setListItems((currentItems) =>
            currentItems.map((item) =>
            item.id === updatedItemData.id ? { ...item, ...updatedItemData } : item
            )
        );
        setEditingItem(null);
    };

    const handleDeleteItem = (targetItem) => {
        if (!targetItem) return;
        setListItems((currentItems) =>
            currentItems.filter((item) => item.id !== targetItem.id)
        );
        setDeletingItem(null);
        setToast({
            id: Date.now(),
            type: 'success',
            message: 'Item deleted from list.',
        });
    };

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 4 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        setListItems((prev) => {
            const oldIndex = prev.findIndex((item) => item.id === active.id);
            const newIndex = prev.findIndex((item) => item.id === over.id);
            if (oldIndex === -1 || newIndex === -1) return prev;
            return arrayMove(prev, oldIndex, newIndex);
        });
    };

    const filterOptions = [
        { label: 'All', value: 'all', onClick: () => setFilter('all') },
        { label: 'Checked', value: 'checked', onClick: () => setFilter('checked') },
        { label: 'Unchecked', value: 'unchecked', onClick: () => setFilter('unchecked') },
    ];

    const handleToggleItem = (itemId) => {
        setListItems((prev) =>
            prev.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
            )
        );
    };

    const filteredItems = listItems.filter((item) => {
        if (filter === 'checked') return item.checked;
        if (filter === 'unchecked') return !item.checked;
        return true;
    });

    return (
        <section className="rl-list-section" aria-labelledby="guest-list-title">
        <div className="rl-list-header">
            <div className="rl-list-header__text">
            <h1 id="guest-list-title" className="rl-editorial-title">
                My Checklist
            </h1>
            <p className="rl-lead-text">
                Saved locally in this browser. Check items off as you go.
            </p>
            </div>

            <ListProgress listItems={listItems} listType="check" />
        </div>

        <div className="rl-rosette-divider" aria-hidden="true">
            <span className="rl-rosette-divider__icon">
            <Icon name="custom-rosette" size={14} />
            </span>
        </div>

        <div className="rl-list-toolbar">
            <SegmentedToggle
            ariaLabel="Filter checklist items"
            activeValue={filter}
            options={filterOptions}
            />

            <Button
            variant="primary"
            label="Add item"
            icon="add"
            onClick={() => setIsCreateModalOpen(true)}
            className="rl-list-toolbar__add"
            />
        </div>

        {listItems.length === 0 ? (
            <div className="rl-empty-card">
            <div className="rl-ghost-stack" aria-hidden="true">
                <div className="rl-ghost-row rl-ghost-row--top">
                <div className="rl-ghost-row__left">
                    <span className="rl-ghost-row__check rl-ghost-row__check--accent" />
                    <div className="rl-ghost-row__lines">
                    <span className="rl-ghost-row__bar rl-ghost-row__bar--title" />
                    <span className="rl-ghost-row__bar rl-ghost-row__bar--sub" />
                    </div>
                </div>
                <span className="rl-ghost-row__dot" />
                </div>

                <div className="rl-ghost-row rl-ghost-row--mid">
                <span className="rl-ghost-row__check" />
                <span className="rl-ghost-row__bar rl-ghost-row__bar--mid" />
                </div>

                <div className="rl-ghost-row rl-ghost-row--low">
                <span className="rl-ghost-row__check" />
                <span className="rl-ghost-row__bar rl-ghost-row__bar--low" />
                </div>
            </div>

            <div className="rl-empty-card__copy">
                <h2 className="rl-section-heading">Your guest checklist is empty</h2>
                <p className="rl-empty-card__desc">
                Add your first item to get started. Everything stays saved in this browser.
                </p>
            </div>

            <Button
                variant="secondary"
                label="Add first item"
                icon="add"
                iconSize={16}
                onClick={() => setIsCreateModalOpen(true)}
            />
            </div>
        ) : (
            <div className="rl-guest-list-group">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={filteredItems.map((item) => item.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <ul className="rl-guest-list" aria-label="Checklist items">
                        {filteredItems.map((item) => (
                            <GuestListItem
                                key={item.id}
                                item={item}
                                onToggle={handleToggleItem}
                                onEdit={(selectedItem) => setEditingItem(selectedItem)}
                                onDelete={(selectedItem) => setDeletingItem(selectedItem)}
                            />
                        ))}
                        </ul>
                    </SortableContext>
                </DndContext>

                <QuickAddRow onSubmit={handleCreateItem} />
            </div>
            
        )}

            <CreateItemModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateItem}
            />

            <EditItemModal
                isOpen={Boolean(editingItem)}
                item={editingItem}
                onClose={() => setEditingItem(null)}
                onSubmit={handleEditItem}
            />

            <DeleteItemModal
                isOpen={Boolean(deletingItem)}
                item={deletingItem}
                onClose={() => setDeletingItem(null)}
                onConfirm={handleDeleteItem}
            />

            <Toast
                key={toast?.id}
                type={toast?.type}
                message={toast?.message}
                onClose={() => setToast(null)}
            />

        </section>
    );
}