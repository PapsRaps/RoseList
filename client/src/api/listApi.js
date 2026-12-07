import apiRequest from './api.js';

export function getLists() {
    return apiRequest('/lists');
}

export function getList(listId) {
    return apiRequest(`/lists/${listId}`);
}

export function createList(listData) {
    return apiRequest('/lists', {
        method: 'POST',
        body: JSON.stringify(listData),
    });
}

export function updateList(listId, listData) {
    return apiRequest(`/lists/${listId}`, {
        method: 'PATCH',
        body: JSON.stringify(listData),
    });
}

export function deleteList(listId) {
    return apiRequest(`/lists/${listId}`, {
        method: 'DELETE',
    });
}