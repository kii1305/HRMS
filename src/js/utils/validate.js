/**
 * Form Validation Utilities
 */

export function isRequired(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function isValidName(name) {
  if (!name) return false;
  // Only letters, spaces, dots, commas, apostrophes, dashes (NO numbers, NO special symbols)
  const re = /^[a-zA-Z\s\.,'\-]{2,100}$/;
  return re.test(String(name).trim());
}

export function isValidEmail(email) {
  if (!email) return false;
  // Strict standard email format (must have domain extension like .com, .co.id, etc.)
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).trim().toLowerCase());
}

export function isValidPhone(phone) {
  if (!phone) return false;
  // Only numbers, spaces, hyphens, optional leading + or 0 (NO letters)
  const re = /^(\+62|62|0)[0-9\s\-]{8,15}$/;
  return re.test(String(phone).trim());
}

export function minLength(val, min) {
  if (!val) return false;
  return String(val).length >= min;
}

export function validateForm(fields, values) {
  const errors = {};
  for (const [key, rules] of Object.entries(fields)) {
    const val = values[key];
    if (rules.required && !isRequired(val)) {
      errors[key] = rules.requiredMsg || `${key} wajib diisi`;
      continue;
    }
    if (rules.name && val && !isValidName(val)) {
      errors[key] = rules.nameMsg || 'Nama lengkap hanya boleh berisi huruf (tanpa angka atau simbol)';
      continue;
    }
    if (rules.email && val && !isValidEmail(val)) {
      errors[key] = rules.emailMsg || 'Format email tidak valid (contoh: demo-user@example.invalid)';
      continue;
    }
    if (rules.phone && val && !isValidPhone(val)) {
      errors[key] = rules.phoneMsg || 'Nomor telepon hanya boleh berisi angka (contoh: 0000000000)';
      continue;
    }
    if (rules.minLength && val && !minLength(val, rules.minLength)) {
      errors[key] = rules.minLengthMsg || `Minimal ${rules.minLength} karakter`;
      continue;
    }
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
