/**
 * @typedef {Object} PasswordValidationResult
 * @property {boolean} isValid
 * @property {boolean} hasMinLength
 * @property {boolean} hasUppercase
 * @property {boolean} hasLowercase
 * @property {string} [message]
 */

/**
 * @param {string} password
 * @returns {PasswordValidationResult}
 */
export function validatePassword(password) {
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const isValid = hasMinLength && hasUppercase && hasLowercase;

  if (isValid) {
    return {
      isValid: true,
      hasMinLength,
      hasUppercase,
      hasLowercase,
    };
  }

  const missing = [];
  if (!hasMinLength) missing.push("at least 6 characters");
  if (!hasUppercase) missing.push("one uppercase letter");
  if (!hasLowercase) missing.push("one lowercase letter");

  return {
    isValid: false,
    hasMinLength,
    hasUppercase,
    hasLowercase,
    message: `Password must contain ${missing.join(", ")}.`,
  };
}
