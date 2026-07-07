/*
 * InventoryFlow common password validation.
 *
 * Used by:
 * - ResetPasswordPage
 * - RegisterPage
 *
 * The backend remains the final validation authority.
 */

export const validateStrongPassword = (
  password,
  fieldName = "Password"
) => {
  if (!password) {
    return `${fieldName} is required.`;
  }

  if (password.length < 8 || password.length > 72) {
    return `${fieldName} must be between 8 and 72 characters.`;
  }

  if (!/[A-Z]/.test(password)) {
    return `${fieldName} must contain at least one uppercase letter.`;
  }

  if (!/[a-z]/.test(password)) {
    return `${fieldName} must contain at least one lowercase letter.`;
  }

  if (!/[0-9]/.test(password)) {
    return `${fieldName} must contain at least one number.`;
  }

  /*
   * Requires at least one non-alphanumeric special character.
   *
   * Examples:
   * @ # $ % & ! *
   */
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return `${fieldName} must contain at least one special character.`;
  }

  return "";
};

export const getPasswordRequirements = () => {
  return [
    "8 to 72 characters",
    "At least one uppercase letter",
    "At least one lowercase letter",
    "At least one number",
    "At least one special character",
  ];
};