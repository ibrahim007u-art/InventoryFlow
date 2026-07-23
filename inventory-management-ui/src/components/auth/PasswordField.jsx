/*
 * Reusable InventoryFlow password field.
 *
 * Provides:
 * - Accessible label
 * - Password icon
 * - Show/hide button
 * - Validation error
 * - Correct autocomplete support
 * - Optional styling overrides for different public and
 *   authenticated page layouts
 */

function PasswordField({
  id,
  label,
  name,
  value,
  onChange,
  showPassword,
  onToggleVisibility,
  error = "",
  disabled = false,
  placeholder = "Enter password",
  autoComplete = "new-password",
  iconClassName = "bi bi-lock",
  wrapperClassName = "",
  labelClassName = "inventory-auth-label",
  inputGroupClassName = "inventory-auth-input-group",
  toggleClassName = "inventory-password-toggle",
}) {
  const errorId =
    `${id}Error`;

  const wrapperClasses = [
    wrapperClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const labelClasses = [
    "form-label",
    labelClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const inputGroupClasses = [
    "input-group",
    inputGroupClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const toggleClasses = [
    "btn",
    toggleClassName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses || undefined}>
      <label
        htmlFor={id}
        className={labelClasses}
      >
        {label}
      </label>

      <div className={inputGroupClasses}>
        <span
          className="input-group-text"
          aria-hidden="true"
        >
          <i className={iconClassName}></i>
        </span>

        <input
          id={id}
          type={
            showPassword
              ? "text"
              : "password"
          }
          name={name}
          className={`form-control ${
            error
              ? "is-invalid"
              : ""
          }`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={72}
          aria-invalid={
            Boolean(error)
          }
          aria-describedby={
            error
              ? errorId
              : undefined
          }
        />

        <button
          type="button"
          className={toggleClasses}
          onClick={
            onToggleVisibility
          }
          disabled={disabled}
          aria-label={
            showPassword
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-pressed={
            showPassword
          }
          title={
            showPassword
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
        >
          <i
            className={
              showPassword
                ? "bi bi-eye-slash"
                : "bi bi-eye"
            }
            aria-hidden="true"
          ></i>
        </button>
      </div>

      {error && (
        <div
          id={errorId}
          className="invalid-feedback d-block"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
}

export default PasswordField;