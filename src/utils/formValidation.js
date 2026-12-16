/**
 * Shared strict client-side field validators for /login and /checkout forms.
 */

export function validateFullName(value) {
  const raw = String(value || '');
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (!/^[A-Za-z\s]+$/.test(trimmed)) {
    return 'Full name must contain only alphabetic characters and single spaces.';
  }
  if (/\s{2,}/.test(trimmed)) {
    return 'Use only a single space between words.';
  }
  const parts = trimmed.split(' ');
  if (parts.length < 2) {
    return 'Please enter both your first and last name.';
  }
  return '';
}

export function validateIndianMobile(value, { required = true } = {}) {
  const raw = String(value || '');
  if (!raw.trim()) {
    return required ? 'Mobile number is required.' : '';
  }
  if (/\s/.test(raw)) {
    return 'Mobile number must not contain spaces.';
  }
  if (raw.startsWith('+') || /^0/.test(raw)) {
    return 'Enter a 10-digit Indian mobile number without country code or leading 0.';
  }
  if (!/^\d+$/.test(raw)) {
    return 'Mobile number must contain only digits (0–9).';
  }
  if (raw.length !== 10) {
    return 'Mobile number must be exactly 10 digits.';
  }
  if (!/^[6-9]/.test(raw)) {
    return 'Mobile number must start with 6, 7, 8, or 9.';
  }
  return '';
}

export function validateEmail(value) {
  const raw = String(value || '');
  if (!raw.trim()) {
    return 'Email address is required.';
  }
  if (/\s/.test(raw)) {
    return 'Email address must not contain spaces.';
  }
  const atParts = raw.split('@');
  if (atParts.length !== 2) {
    return 'Email address must include a single @ symbol.';
  }
  const [local, domain] = atParts;
  if (!local || !domain) {
    return 'Please enter a valid username and domain (e.g., user@example.com).';
  }
  if (
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !/^[A-Za-z0-9._%+-]+$/.test(local)
  ) {
    return 'Please enter a valid email username.';
  }
  if (
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..') ||
    !domain.includes('.')
  ) {
    return 'Please enter a valid email domain (e.g., example.com).';
  }
  const domainLabels = domain.split('.');
  const extension = domainLabels[domainLabels.length - 1];
  const validLabels = domainLabels.every((label) =>
    /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)
  );
  if (!validLabels || !/^[A-Za-z]{2,}$/.test(extension)) {
    return 'Please enter a domain with a valid extension (e.g., .com, .in).';
  }
  return '';
}
