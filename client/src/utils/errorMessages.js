const ERROR_MESSAGES = {
    INVALID_CREDENTIALS:
        'The email or password you entered is incorrect.',

    EMAIL_ALREADY_EXISTS:
        'This email is already registered. Try signing in instead.',

    INVALID_PASSWORD:
        'Your current password is incorrect.',

    UNAUTHENTICATED:
        'Please sign in to continue.',

    USER_NOT_FOUND:
        "We couldn't find your account. Please try signing in again.",

    LIST_NOT_FOUND:
        'This list is no longer available. Try refreshing the page.',

    ITEM_NOT_FOUND:
        'This item is no longer available. Try refreshing the page.',

    TOO_MANY_FAILED_LOGINS:
        'Too many incorrect sign-in attempts. Please try again later.',

    TOO_MANY_REQUESTS:
        "You've made too many attempts. Please try again later.",

    INVALID_JSON:
        "We couldn't process your request. Please refresh the page and try again.",

    PAYLOAD_TOO_LARGE:
        "That's too much information to send at once. Try reducing the amount of text.",

    ORIGIN_NOT_ALLOWED:
        "We couldn't verify your request. Please open website again and try again.",

    NOT_FOUND:
        "We couldn't find what you're looking for.",

    NETWORK_ERROR:
        "Couldn't connect to RoseList. Check your internet connection and try again.",

    INVALID_RESPONSE:
        'The website is having trouble responding right now. Please try again in a moment.',
};

const VALIDATION_MESSAGES = {
    'Invalid request body.':
        "We couldn't process your request. Please refresh the page and try again.",

    'All registration fields must be text values.':
        'Please check your registration details and try again.',

    'Email and password must be text values.':
        'Please enter your email and password again.',

    'Remember Me must be a boolean value.':
        "We couldn't process your sign-in details. Please refresh the page and try again.",

    'Please provide a valid last selected list ID.':
        "We couldn't save your selected list. Please try again.",

    'Please provide a valid ordered list of item IDs.':
        "We couldn't save the new item order. Try refreshing the page.",

    'The ordered item IDs must include every active item in this list exactly once.':
        'Your list may have changed. Refresh the page before rearranging your items again.',

    'Completion status must be true or false.':
        "We couldn't update this item's completion status. Please try again.",

    'Please provide valid fields to update.':
        "We couldn't save your changes. Please check your details and try again.",

    'Please provide at least one field to update.':
        'Make a change before saving.',

    'Please provide valid preference values.':
        "We couldn't save your preferences. Please try again.",

    'Please provide a valid list type.':
        'Please choose a valid list type.',
};

const RATE_LIMIT_MESSAGES = {
    'Too many login attempts. Please try again later.':
        "You've tried to sign in too many times. Please try again later.",

    'Too many registration attempts. Please try again later.':
        "You've tried to create an account too many times. Please try again later.",

    "You've tried to sign in too many times. Please wait a few minutes before trying again.":
        "You've tried to sign in too many times. Please try again later.",

    "You've tried to create an account too many times. Please wait a few minutes before trying again.":
        "You've tried to create an account too many times. Please try again later.",
};

export function getErrorMessage(
    error,
    fallback = 'Something went wrong. Please try again.'
) {
    if (!error) return fallback;

    if (error.status === 429) {
        if (Object.hasOwn(RATE_LIMIT_MESSAGES, error.message)) {
            return RATE_LIMIT_MESSAGES[error.message];
        }

        if (error.code === 'TOO_MANY_FAILED_LOGINS') {
            return ERROR_MESSAGES.TOO_MANY_FAILED_LOGINS;
        }

        return ERROR_MESSAGES.TOO_MANY_REQUESTS;
    }

    if (Object.hasOwn(ERROR_MESSAGES, error.code)) {
        return ERROR_MESSAGES[error.code];
    }

    if (error.status >= 500) {
        return fallback;
    }

    if (
        error.code === 'VALIDATION_ERROR' ||
        error.code === 'UNSUPPORTED_OPERATION'
    ) {
        if (Object.hasOwn(VALIDATION_MESSAGES, error.message)) {
            return VALIDATION_MESSAGES[error.message];
        }

        return error.message || fallback;
    }

    if (error.status === 401) {
        return 'Please sign in to continue.';
    }

    if (error.status === 403) {
        return "We couldn't verify your request. Please try again.";
    }

    if (error.status === 413) {
        return ERROR_MESSAGES.PAYLOAD_TOO_LARGE;
    }

    if (error.status === 404) {
        return ERROR_MESSAGES.NOT_FOUND;
    }

    return fallback;
}