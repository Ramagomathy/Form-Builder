export const validationPatterns = {
  email: {
    pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
    message: 'Please enter a valid email address',
  },
  url: {
    pattern: '^(https?:\\/\\/)?(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)$',
    message: 'Please enter a valid URL',
  },
  phone: {
    pattern: '^[0-9]{10,15}$',
    message: 'Please enter a valid phone number (10-15 digits)',
  },
  number: {
    pattern: '^-?[0-9]+(\\.[0-9]+)?$',
    message: 'Please enter a valid number',
  },
  password: {
    pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$',
    message: 'Password must be at least 8 characters with uppercase, lowercase, number and special character',
  },
};

export const getValidationPattern = (type: string): { pattern: string; message: string } | null => {
  return validationPatterns[type as keyof typeof validationPatterns] || null;
};

