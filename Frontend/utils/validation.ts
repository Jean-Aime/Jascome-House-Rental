/**
 * Input validation utilities for forms.
 * Server-side validation should also be enforced via DB constraints.
 */

export interface ValidationError {
  field: string;
  message: string;
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || !value.trim()) return `${fieldName} is required`;
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email || !email.trim()) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Please enter a valid email address';
  return null;
}

export function validatePhone(phone: string): string | null {
  if (!phone || !phone.trim()) return null; // optional
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (!/^\+?\d{7,15}$/.test(cleaned)) return 'Please enter a valid phone number';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export function validatePrice(price: string | number): string | null {
  const num = typeof price === 'string' ? Number(price) : price;
  if (!num || num <= 0) return 'Please enter a valid price';
  if (num > 100000000000) return 'Price is too high';
  return null;
}

export function validateSlug(slug: string): string | null {
  if (!slug) return null;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return 'Slug can only contain lowercase letters, numbers, and hyphens';
  if (slug.length > 100) return 'Slug is too long';
  return null;
}

export function validateUrl(url: string): string | null {
  if (!url || !url.trim()) return null; // optional
  try {
    new URL(url);
    return null;
  } catch {
    return 'Please enter a valid URL';
  }
}

export function validateFileSize(file: File, maxMb: number): string | null {
  if (file.size > maxMb * 1024 * 1024) return `File must be under ${maxMb}MB`;
  return null;
}

/**
 * Sanitize text input to prevent XSS when rendering.
 * For display in dangerouslySetInnerHTML, use a proper sanitizer.
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Generate a URL slug from text.
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}
