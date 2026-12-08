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
        const error = new Error( data?.error?.message || data?.message || 'Something went wrong.' );

        error.status = response.status;
        error.code = data?.error?.code;

        throw error;
    }

    return data;
}

export default apiRequest;