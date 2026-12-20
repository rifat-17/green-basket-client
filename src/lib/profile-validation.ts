export const MAX_PHONE_LENGTH = 30;

const PHONE_CHARACTER_PATTERN = /^[0-9+\-().\s]+$/;

export interface ValidatePhoneOptions {
  required?: boolean;
  label?: string;
}

/**
 * Validates a phone number using the same length, character, and digit-count
 * rules enforced by the GreenBasket backend profile endpoint.
 */
export function validatePhoneNumber(
  value: string,
  { required = false, label = "Phone" }: ValidatePhoneOptions = {}
): string | undefined {
  const phone = value.trim();

  if (!phone) {
    return required ? `${label} is required.` : undefined;
  }

  if (phone.length > MAX_PHONE_LENGTH) {
    return `${label} must not exceed ${MAX_PHONE_LENGTH} characters.`;
  }

  if (!PHONE_CHARACTER_PATTERN.test(phone)) {
    return `${label} can only contain numbers, spaces, +, -, parentheses, and periods.`;
  }

  const digitCount = (phone.match(/\d/g) || []).length;

  if (digitCount < 6 || digitCount > 15) {
    return `${label} must contain between 6 and 15 digits.`;
  }

  return undefined;
}
