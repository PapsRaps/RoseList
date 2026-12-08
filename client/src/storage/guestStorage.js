const GUEST_ITEMS_KEY = 'roselist-guest-items';

export function loadGuestItems() {
  try {
    const savedItems = localStorage.getItem(GUEST_ITEMS_KEY);

    return savedItems ? JSON.parse(savedItems) : [];
  } catch (error) {
    console.error('Failed to load guest items:', error);
    return [];
  }
}

export function saveGuestItems(items) {
  try {
    localStorage.setItem(GUEST_ITEMS_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to save guest items:', error);
  }
}
