/*
 * Reusable InventoryFlow password field.
 *
 * Provides:
 * - Accessible label
 * - Password icon
 * - Show/hide button
 * - Validation error
 * - Correct autocomplete support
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
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="form-label inventory-auth-label"
      >
        {label}
      </label>

      <div className="input-group inventory-auth-input-group">
        <span className="input-group-text">
          <i className="bi bi-lock"></i>
        </span>

        <input
          id={id}
          type={showPassword ? "text" : "password"}
          name={name}
          className={`form-control ${error ? "is-invalid" : ""}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={72}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}Error` : undefined}
        />

        <button
          type="button"
          className="btn inventory-password-toggle"
          onClick={onToggleVisibility}
          disabled={disabled}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          title={showPassword ? "Hide password" : "Show password"}
        >
          <i
            className={
              showPassword
                ? "bi bi-eye-slash"
                : "bi bi-eye"
            }
          ></i>
        </button>
      </div>

      {error && (
        <div
          id={`${id}Error`}
          className="invalid-feedback d-block"
        >
          {error}
        </div>
      )}
    </div>
  );
}

export default PasswordField;