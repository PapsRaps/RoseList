const API_BASE_URL = '/api';

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    const data = response.status === 204 ? null : await response.json();

    if (!response.ok) {
        throw new Error(data?.message || 'Something went wrong.');
    }

    return data;
}

export default apiRequest;