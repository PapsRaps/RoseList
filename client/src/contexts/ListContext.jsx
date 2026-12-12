import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    getLists,
    createList as createListRequest,
    updateList as updateListRequest,
    deleteList as deleteListRequest,
} from '../api/listApi.js';

import {
    getItems,
    createItem as createItemRequest,
    updateItem as updateItemRequest,
    deleteItem as deleteItemRequest,
    updateItemCompletion,
    reorderItems as reorderItemsRequest,
} from '../api/itemApi.js';

import { getAppData, updateAppData } from '../api/appDataApi.js';

import { getErrorMessage } from '../utils/errorMessages.js';

const ListContext = createContext(null);

export function ListProvider({ children }) {
    const [lists, setLists] = useState([]);
    const [selectedListId, setSelectedListId] = useState(null);

    const [isLoadingLists, setIsLoadingLists] = useState(true);
    const [listsError, setListsError] = useState(null);

    const selectedList = useMemo(() => {
        return lists.find((list) => list.id === selectedListId) || null;
    }, [lists, selectedListId]);

    const saveSelectedList = useCallback(async (listId) => {
        try {
            await updateAppData({
                lastSelectedListId: listId,
            });
        } catch (error) {
            console.error('Could not save selected list:', error);
        }
    }, []);

    const fetchLists = useCallback(async () => {
        setIsLoadingLists(true);
        setListsError(null);

        try {
            const response = await getLists();
            const fetchedLists = response.data.lists;

            const listsWithItems = await Promise.all(
                fetchedLists.map(async (list) => {
                    const itemResponse = await getItems(list.id);

                    return {
                        ...list,
                        items: itemResponse.data.items,
                    };
                })
            );

            let lastSelectedListId = null;

            try {
                const appDataResponse = await getAppData();
                lastSelectedListId =
                    appDataResponse.data.appData.lastSelectedListId;
            } catch (error) {
                console.error('Could not retrieve app data:', error);
            }

            const savedListExists = listsWithItems.some(
                (list) => list.id === lastSelectedListId
            );

            const nextSelectedListId = savedListExists
                ? lastSelectedListId
                : listsWithItems[0]?.id ?? null;

            setLists(listsWithItems);
            setSelectedListId(nextSelectedListId);

            if (nextSelectedListId !== lastSelectedListId) {
                await saveSelectedList(nextSelectedListId);
            }

            return listsWithItems;
        } catch (error) {
            setListsError(
                getErrorMessage(error, "Couldn't load your lists. Please try again.")
            );
            throw error;
        } finally {
            setIsLoadingLists(false);
        }
    }, [saveSelectedList]);

    useEffect(() => {
        fetchLists().catch(() => {});
    }, [fetchLists]);

    const selectList = useCallback((listId) => {
        setSelectedListId(listId);
        saveSelectedList(listId);
    }, [saveSelectedList]);

    const createList = useCallback(async (listData) => {
        const response = await createListRequest(listData);
        const newList = {
            ...response.data.list,
            items: [],
        };

        setLists((currentLists) => [...currentLists, newList]);
        setSelectedListId(newList.id);
        saveSelectedList(newList.id);

        return newList;
    }, [saveSelectedList]);

    const updateList = useCallback(async (listId, listData) => {
        const response = await updateListRequest(listId, listData);
        const updatedList = response.data.list;

        setLists((currentLists) =>
            currentLists.map((list) =>
                list.id === listId
                    ? { ...list, ...updatedList }
                    : list
            )
        );

        return updatedList;
    }, []);

    const deleteList = useCallback(async (listId) => {
        await deleteListRequest(listId);

        const wasSelected = selectedListId === listId;
        let nextSelectedListId = selectedListId;

        setLists((currentLists) => {
            const remainingLists = currentLists.filter(
                (list) => list.id !== listId
            );

            if (wasSelected) {
                nextSelectedListId = remainingLists[0]?.id ?? null;
            }

            return remainingLists;
        });

        if (wasSelected) {
            setSelectedListId(nextSelectedListId);
            await saveSelectedList(nextSelectedListId);
        }
    }, [selectedListId, saveSelectedList]);

    const createItem = useCallback(async (listId, itemData) => {
        const response = await createItemRequest(listId, itemData);
        const newItem = response.data.item;

        setLists((currentLists) =>
            currentLists.map((list) =>
                list.id === listId
                    ? { ...list, items: [...list.items, newItem] }
                    : list
            )
        );

        return newItem;
    }, []);

    const updateItem = useCallback(async (itemId, itemData) => {
        const response = await updateItemRequest(itemId, itemData);
        const updatedItem = response.data.item;

        setLists((currentLists) =>
            currentLists.map((list) => ({
                ...list,
                items: list.items.map((item) =>
                    item.id === itemId
                        ? { ...item, ...updatedItem }
                        : item
                ),
            }))
        );

        return updatedItem;
    }, []);

    const deleteItem = useCallback(async (listId, itemId) => {
        await deleteItemRequest(itemId);

        setLists((currentLists) =>
            currentLists.map((list) =>
                list.id === listId
                    ? {
                        ...list,
                        items: list.items.filter(
                            (item) => item.id !== itemId
                        ),
                    }
                    : list
            )
        );
    }, []);

    const toggleItemCompletion = useCallback(async (listId, itemId) => {
        const list = lists.find((entry) => entry.id === listId);
        const item = list?.items.find((entry) => entry.id === itemId);

        if (!item) return;

        const previousValue = item.is_completed;
        const nextValue = !previousValue;

        setLists((currentLists) =>
            currentLists.map((entry) =>
                entry.id === listId
                    ? {
                        ...entry,
                        items: entry.items.map((currentItem) =>
                            currentItem.id === itemId
                                ? { ...currentItem, is_completed: nextValue }
                                : currentItem
                        ),
                    }
                    : entry
            )
        );

        try {
            await updateItemCompletion(itemId, nextValue);
        } catch (error) {
            setLists((currentLists) =>
                currentLists.map((entry) =>
                    entry.id === listId
                        ? {
                            ...entry,
                            items: entry.items.map((currentItem) =>
                                currentItem.id === itemId
                                    ? {
                                        ...currentItem,
                                        is_completed: previousValue,
                                    }
                                    : currentItem
                            ),
                        }
                        : entry
                )
            );

            throw error;
        }
    }, [lists]);

    const reorderItems = useCallback(async (listId, itemIds) => {
        const list = lists.find((entry) => entry.id === listId);
        if (!list) return;

        const previousItems = list.items;

        const reorderedItems = itemIds
            .map((id) => previousItems.find((item) => item.id === id))
            .filter(Boolean)
            .map((item, index) => ({
                ...item,
                position: index,
            }));

        setLists((currentLists) =>
            currentLists.map((entry) =>
                entry.id === listId
                    ? { ...entry, items: reorderedItems }
                    : entry
            )
        );

        try {
            await reorderItemsRequest(listId, itemIds);
        } catch (error) {
            setLists((currentLists) =>
                currentLists.map((entry) =>
                    entry.id === listId
                        ? { ...entry, items: previousItems }
                        : entry
                )
            );

            throw error;
        }
    }, [lists]);

    const value = {
        lists,
        selectedList,
        selectedListId,

        isLoadingLists,
        listsError,

        selectList,

        fetchLists,
        createList,
        updateList,
        deleteList,

        createItem,
        updateItem,
        deleteItem,
        toggleItemCompletion,
        reorderItems,
    };

    return (
        <ListContext.Provider value={value}>
            {children}
        </ListContext.Provider>
    );
}

export function useLists() {
    const context = useContext(ListContext);

    if (!context) {
        throw new Error('useLists must be used within a ListProvider.');
    }

    return context;
}