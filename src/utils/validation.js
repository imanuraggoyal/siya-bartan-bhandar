export const cleanPhoneDigits = (value) => value.replace(/\D/g, '').slice(0, 10);

export const validateName = (value) => {
  const trimmed = value.trim();
  if (trimmed.length < 2 || !/[a-zA-Z]/.test(trimmed)) {
    return 'Please enter a valid name (at least 2 letters).';
  }
  return '';
};

export const validatePhone10 = (value, label = 'Mobile number') => {
  const digits = cleanPhoneDigits(value);
  if (!/^\d{10}$/.test(digits)) {
    return `${label} must be exactly 10 digits.`;
  }
  return '';
};

export const validateAddress = (value) => {
  if (value.trim().length < 8) {
    return 'Please enter a complete address (at least 8 characters with city/area).';
  }
  return '';
};

export const validateEmailOptional = (value) => {
  const trimmed = value.trim();
  if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Please enter a valid email address or leave it blank.';
  }
  return '';
};
