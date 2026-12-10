const VALID_THEMES = [
    'original-light',
    'original-dark',
    'greenRose-light',
    'greenRose-dark',
    'blueRose-light',
    'blueRose-dark',
    'monochrome-light',
    'monochrome-dark',
];

const LAST_USER_KEY = 'roselist:last-user-id';

function getPreferenceKey(userId) {
    return `roselist:preferences:${userId}`;
}

export function getLastUserId() {
    try {
        return localStorage.getItem(LAST_USER_KEY);
    } catch {
        return null;
    }
}

export function setLastUserId(userId) {
    try {
        localStorage.setItem(LAST_USER_KEY, userId);
    } catch (error) {
        console.error(error);
    }
}

export function getCachedPreferences(userId) {
    if (!userId) return null;

    try {
        const cached = localStorage.getItem(getPreferenceKey(userId));

        if (!cached) return null;

        const preferences = JSON.parse(cached);

        if (
            typeof preferences.showCreationDates !== 'boolean' ||
            !VALID_THEMES.includes(preferences.theme)
        ) {
            localStorage.removeItem(getPreferenceKey(userId));
            return null;
        }

        return {
            showCreationDates: preferences.showCreationDates,
            theme: preferences.theme,
        };
    } catch (error) {
        console.error(error);
        return null;
    }
}

export function setCachedPreferences(userId, preferences) {
    if (!userId) return;

    if (
        typeof preferences.showCreationDates !== 'boolean' ||
        !VALID_THEMES.includes(preferences.theme)
    ) {
        return;
    }

    try {
        localStorage.setItem(
            getPreferenceKey(userId),
            JSON.stringify({
                showCreationDates: preferences.showCreationDates,
                theme: preferences.theme,
            })
        );

        setLastUserId(userId);
    } catch (error) {
        console.error(error);
    }
}

export function clearCachedPreferences(userId) {
    if (!userId) return;

    try {
        localStorage.removeItem(getPreferenceKey(userId));
    } catch (error) {
        console.error(error);
    }
}
