const APP_MODE_KEY = 'appMode';

export function getAppMode() {
    const savedMode = localStorage.getItem(APP_MODE_KEY);

    return savedMode === 'account' ? 'account' : 'guest';
}

export function saveAppMode(mode) {
    if (mode !== 'guest' && mode !== 'account') {
        throw new Error('Invalid app mode.');
    }

    localStorage.setItem(APP_MODE_KEY, mode);
}