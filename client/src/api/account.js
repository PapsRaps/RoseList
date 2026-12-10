import apiRequest from './api.js';

export function updateDisplayName(displayName) {
    return apiRequest('/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ displayName }),
    });
}

export function updatePreferences(preferences) {
    return apiRequest('/account/preferences', {
        method: 'PATCH',
        body: JSON.stringify(preferences),
    });
}

export function updatePassword(passwordData) {
    return apiRequest('/account/password', {
        method: 'PATCH',
        body: JSON.stringify(passwordData),
    });
}

export function deleteAccount(currentPassword) {
    return apiRequest('/account', {
        method: 'DELETE',
        body: JSON.stringify({ currentPassword }),
    });
}