const API_BASE_URL = '/api';

async function apiRequest(endpoint, options = {}) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });
    } catch (cause) {
        console.error('API connection error:', endpoint, cause);

        const error = new Error(
            "Couldn't connect to RoseList."
        );

        error.code = 'NETWORK_ERROR';
        error.cause = cause;

        throw error;
    }

    let data = null;

    if (response.status !== 204) {
        try {
            data = await response.json();
        } catch (cause) {
            console.error(
                'Unexpected API response:',
                endpoint,
                response.status,
                cause
            );

            const error = new Error(
                'RoseList returned an unexpected response.'
            );

            error.status = response.status;
            error.code = 'INVALID_RESPONSE';
            error.cause = cause;

            throw error;
        }
    }

    if (!response.ok) {
        const error = new Error(
            data?.error?.message ||
            data?.message ||
            'Something went wrong.'
        );

        error.status = response.status;
        error.code = data?.error?.code;

        throw error;
    }

    return data;
}

export default apiRequest;