import apiRequest from './api.js';

export function getAppData() {
    return apiRequest('/account/app-data');
}

export function updateAppData(appData) {
    return apiRequest('/account/app-data', {
        method: 'PATCH',
        body: JSON.stringify(appData),
    });
}