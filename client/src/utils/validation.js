const countCharacters = (value) => {
  return [...new Intl.Segmenter().segment(value)].length;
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

    const length = countCharacters(value);

    if (length < 6 || length > 128) {
        return 'Password must be between 6 and 128 characters.';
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