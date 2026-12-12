const countCharacters = (value) => {
  return [...new Intl.Segmenter().segment(value)].length;
};

export const validateListName = (value) => {
  if (typeof value !== 'string') {
    return 'Please enter a name for your list.';
  }

  const name = value.trim();
  const length = countCharacters(name);

  if (length < 1 || length > 50) {
    return 'Please enter a list name between 1 and 50 characters.';
  }

  return null;
};

export const validateListDescription = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string') {
    return 'Please enter a valid description for your list.';
  }

  if (countCharacters(value.trim()) > 1000) {
    return 'Please keep your list description within 1,000 characters.';
  }

  return null;
};

export const validateItemName = (value) => {
  if (typeof value !== 'string') {
    return 'Please enter a name for your item.';
  }

  const name = value.trim();
  const length = countCharacters(name);

  if (length < 1 || length > 100) {
    return 'Please enter an item name between 1 and 100 characters.';
  }

  return null;
};

export const validateItemDescription = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string') {
    return 'Please enter a valid description for your item.';
  }

  if (countCharacters(value.trim()) > 1000) {
    return 'Please keep your item description within 1,000 characters.';
  }

  return null;
};

export const validateDueDate = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return 'Please choose a valid date and time.';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Please choose a valid date and time.';
  }

  return null;
};

export const validateDisplayName = (value) => {
    if (typeof value !== 'string') {
        return 'Please enter your display name.';
    }

    const name = value.trim();
    const length = countCharacters(name);

    if (length < 1 || length > 32) {
        return 'Your display name must be between 1 and 32 characters.';
    }

    return null;
};

export const validateEmail = (value) => {
    if (typeof value !== 'string') {
        return 'Please enter your email address.';
    }

    const email = value.trim();

    if (email.length > 254) {
        return 'Your email address is too long. Use no more than 254 characters.';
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

    const length = countCharacters(value);

    if (length < 6 || length > 128) {
        return 'Your password must be between 6 and 128 characters.';
    }

    return null;
};

export const validateConfirmPassword = (password, confirmPassword) => {
    if (typeof confirmPassword !== 'string' || confirmPassword === '') {
        return 'Please confirm your password.';
    }

    if (password !== confirmPassword) {
        return 'Passwords do not match.';
    }

    return null;
};

export const createValidationError = (message, field) => {
  if (!message) return null;

  return {
    code: 'VALIDATION_ERROR',
    message,
    field,
  };
};