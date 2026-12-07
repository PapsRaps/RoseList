import apiRequest from './api.js';

export function getItems(listId) {
    return apiRequest(`/lists/${listId}/items`);
}

export function createItem(listId, itemData) {
    return apiRequest(`/lists/${listId}/items`, {
        method: 'POST',
        body: JSON.stringify(itemData),
    });
}

export function updateItem(itemId, itemData) {
    return apiRequest(`/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify(itemData),
    });
}

export function deleteItem(itemId) {
    return apiRequest(`/items/${itemId}`, {
        method: 'DELETE',
    });
}

export function updateItemCompletion(itemId, isCompleted) {
    return apiRequest(`/items/${itemId}/completion`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted }),
    });
}

export function reorderItems(listId, itemIds) {
    return apiRequest(`/lists/${listId}/items/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ itemIds }),
    });
}