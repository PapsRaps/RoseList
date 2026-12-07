const countCharacters = (value) => {
  return [...new Intl.Segmenter().segment(value)].length;
};

export const validateDisplayName = (value) => {
  if (typeof value !== 'string') {
    return 'Display name is required.';
  }

  const name = value.trim();
  const length = countCharacters(name);

  if (length < 1 || length > 32) {
    return 'Display name must be between 1 and 32 characters.';
  }

  return null;
};

export const validateEmail = (value) => {
  if (typeof value !== 'string') {
    return 'Email address is required.';
  }

  const email = value.trim();

  if (email.length > 254) {
    return 'Email address must not exceed 254 characters.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return 'Please enter a valid email address.';
  }

  return null;
};

export const validatePassword = (value) => {
  if (typeof value !== 'string') {
    return 'Password is required.';
  }

  if (countCharacters(value) < 6 || countCharacters(value) > 128) {
    return 'Password must be between 6 and 128 characters.';
  }

  return null;
};

// 4. List Name
export const validateListName = (value) => {
  if (typeof value !== 'string') {
    return 'List name is required.';
  }

  const name = value.trim();
  const length = countCharacters(name);

  if (length < 1 || length > 50) {
    return 'List name must be between 1 and 50 characters.';
  }

  return null;
};

export const validateListDescription = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string') {
    return 'List description must be text.';
  }

  if (countCharacters(value.trim()) > 1000) {
    return 'List description must not exceed 1000 characters.';
  }

  return null;
};

export const validateItemName = (value) => {
  if (typeof value !== 'string') {
    return 'Item name is required.';
  }

  const name = value.trim();
  const length = countCharacters(name);

  if (length < 1 || length > 100) {
    return 'Item name must be between 1 and 100 characters.';
  }

  return null;
};

export const validateItemDescription = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string') {
    return 'Item description must be text.';
  }

  if (countCharacters(value.trim()) > 1000) {
    return 'Item description must not exceed 1000 characters.';
  }

  return null;
};

export const validateDueDate = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return 'Due date must be a valid date and time.';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Due date must be a valid date and time.';
  }

  return null;
};
