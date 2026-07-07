// Import React state for controlled form handling.
import { useState } from "react";

// Import navigation for handling authorization errors.
import { useNavigate } from "react-router-dom";

// Import the authentication service.
import authService from "../../services/authService";

// Define the initial form values.
const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "STAFF",
};

// Define the initial validation-error values.
const INITIAL_ERRORS = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "",
  general: "",
};

function RegisterPage() {
  // Create the router navigation function.
  const navigate = useNavigate();

  // Store the register-user form values.
  const [formData, setFormData] =
    useState(INITIAL_FORM);

  // Store field-level and general validation messages.
  const [errors, setErrors] =
    useState(INITIAL_ERRORS);

  // Store the successfully registered-user information.
  const [registeredUser, setRegisteredUser] =
    useState(null);

  // Prevent duplicate requests while registration is running.
  const [loading, setLoading] = useState(false);

  // Control the main password visibility.
  const [showPassword, setShowPassword] =
    useState(false);

  // Control the confirmation-password visibility.
  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  // Validate the password against the current frontend policy.
  const validatePassword = (password) => {
    if (!password) {
      return "Password is required.";
    }

    if (
      password.length < 8 ||
      password.length > 72
    ) {
      return "Password must be between 8 and 72 characters.";
    }

    if (!/[A-Z]/.test(password)) {
      return "Password must contain an uppercase letter.";
    }

    if (!/[a-z]/.test(password)) {
      return "Password must contain a lowercase letter.";
    }

    if (!/[0-9]/.test(password)) {
      return "Password must contain a number.";
    }

    if (!/[^A-Za-z0-9\s]/.test(password)) {
      return "Password must contain a special character.";
    }

    return "";
  };

  // Update one form field and clear its previous error.
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
      general: "",
    }));

    setRegisteredUser(null);
  };

  // Validate all form fields before calling the backend.
  const validateForm = () => {
    const validationErrors = {
      ...INITIAL_ERRORS,
    };

    const normalizedName =
      formData.name.trim();

    const normalizedEmail =
      formData.email.trim().toLowerCase();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedName) {
      validationErrors.name =
        "Full name is required.";
    } else if (normalizedName.length < 2) {
      validationErrors.name =
        "Full name must contain at least 2 characters.";
    } else if (normalizedName.length > 100) {
      validationErrors.name =
        "Full name must not exceed 100 characters.";
    }

    if (!normalizedEmail) {
      validationErrors.email =
        "Email address is required.";
    } else if (
      !emailPattern.test(normalizedEmail)
    ) {
      validationErrors.email =
        "Enter a valid email address.";
    } else if (normalizedEmail.length > 150) {
      validationErrors.email =
        "Email address must not exceed 150 characters.";
    }

    validationErrors.password =
      validatePassword(formData.password);

    if (!formData.confirmPassword) {
      validationErrors.confirmPassword =
        "Confirm password is required.";
    } else if (
      formData.password !==
      formData.confirmPassword
    ) {
      validationErrors.confirmPassword =
        "Passwords do not match.";
    }

    if (
      !["ADMIN", "STAFF"].includes(
        formData.role
      )
    ) {
      validationErrors.role =
        "Role must be ADMIN or STAFF.";
    }

    setErrors(validationErrors);

    return Object.values(validationErrors).every(
      (message) => message === ""
    );
  };

  // Send the ADMIN-authorized registration request.
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Stop duplicate submissions.
    if (loading) {
      return;
    }

    // Stop the API request when validation fails.
    if (!validateForm()) {
      return;
    }

    try {
      // Start the loading state.
      setLoading(true);

      // Clear previous errors and success information.
      setErrors(INITIAL_ERRORS);
      setRegisteredUser(null);

      // Call POST /api/auth/register with the ADMIN token.
      const response =
        await authService.registerUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        });

      // Store the successful backend response.
      setRegisteredUser({
        ...response.data,
        name:
          response.data?.name ||
          formData.name.trim(),
        email:
          response.data?.email ||
          formData.email.trim().toLowerCase(),
        role:
          response.data?.role ||
          formData.role,
      });

      // Clear the form after successful registration.
      setFormData(INITIAL_FORM);

      // Hide both password fields after success.
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (requestError) {
      // Read the backend HTTP status.
      const status =
        requestError.response?.status;

      // Read the backend response body safely.
      const responseData =
        requestError.response?.data;

      // Send expired or invalid sessions to login.
      if (status === 401) {
        navigate("/login", {
          replace: true,
        });

        return;
      }

      // Send STAFF or unauthorized roles to access denied.
      if (status === 403) {
        navigate("/access-denied", {
          replace: true,
        });

        return;
      }

      // Read backend field-validation messages when available.
      const backendFieldErrors =
        responseData?.fieldErrors || {};

      // Display backend field errors and the general message.
      setErrors((currentErrors) => ({
        ...currentErrors,
        ...backendFieldErrors,
        general:
          responseData?.message ||
          (!requestError.response
            ? "Unable to connect to the backend server."
            : "Unable to register the user."),
      }));
    } finally {
      // Finish the loading state.
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      {/* Display the page title and security badge. */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            Register User
          </h2>

          <p className="text-muted mb-0">
            Create a new ADMIN or STAFF account.
          </p>
        </div>

        <span className="badge text-bg-primary align-self-start px-3 py-2">
          <i className="bi bi-shield-check me-2"></i>
          ADMIN Only
        </span>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          {/* Display the registration form card. */}
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              {/* Display successful registration information. */}
              {registeredUser && (
                <div
                  className="alert alert-success"
                  role="status"
                >
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-check-circle-fill mt-1"></i>

                    <div>
                      <strong>
                        User registered successfully
                      </strong>

                      <div className="small mt-1">
                        {registeredUser.name} —{" "}
                        {registeredUser.email} —{" "}
                        {registeredUser.role}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Display the general API error. */}
              {errors.general && (
                <div
                  className="alert alert-danger"
                  role="alert"
                >
                  <i className="bi bi-exclamation-circle-fill me-2"></i>
                  {errors.general}
                </div>
              )}

              {/* Submit the controlled registration form. */}
              <form
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="row g-3">
                  {/* Full-name field. */}
                  <div className="col-12 col-md-6">
                    <label
                      htmlFor="registerName"
                      className="form-label fw-semibold"
                    >
                      Full name
                    </label>

                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-person"></i>
                      </span>

                      <input
                        id="registerName"
                        type="text"
                        name="name"
                        className={`form-control ${
                          errors.name
                            ? "is-invalid"
                            : ""
                        }`}
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Example: Cashier User"
                        disabled={loading}
                        maxLength={100}
                        autoComplete="name"
                      />
                    </div>

                    {errors.name && (
                      <div className="invalid-feedback d-block">
                        {errors.name}
                      </div>
                    )}
                  </div>

                  {/* Email-address field. */}
                  <div className="col-12 col-md-6">
                    <label
                      htmlFor="registerEmail"
                      className="form-label fw-semibold"
                    >
                      Email address
                    </label>

                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-envelope"></i>
                      </span>

                      <input
                        id="registerEmail"
                        type="email"
                        name="email"
                        className={`form-control ${
                          errors.email
                            ? "is-invalid"
                            : ""
                        }`}
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="cashier@example.com"
                        disabled={loading}
                        maxLength={150}
                        autoComplete="email"
                      />
                    </div>

                    {errors.email && (
                      <div className="invalid-feedback d-block">
                        {errors.email}
                      </div>
                    )}
                  </div>

                  {/* Password field. */}
                  <div className="col-12 col-md-6">
                    <label
                      htmlFor="registerPassword"
                      className="form-label fw-semibold"
                    >
                      Password
                    </label>

                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-lock"></i>
                      </span>

                      <input
                        id="registerPassword"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        name="password"
                        className={`form-control ${
                          errors.password
                            ? "is-invalid"
                            : ""
                        }`}
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Create a strong password"
                        disabled={loading}
                        maxLength={72}
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() =>
                          setShowPassword(
                            (currentValue) =>
                              !currentValue
                          )
                        }
                        disabled={loading}
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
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

                    {errors.password && (
                      <div className="invalid-feedback d-block">
                        {errors.password}
                      </div>
                    )}
                  </div>

                  {/* Confirm-password field. */}
                  <div className="col-12 col-md-6">
                    <label
                      htmlFor="registerConfirmPassword"
                      className="form-label fw-semibold"
                    >
                      Confirm password
                    </label>

                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-lock-fill"></i>
                      </span>

                      <input
                        id="registerConfirmPassword"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        name="confirmPassword"
                        className={`form-control ${
                          errors.confirmPassword
                            ? "is-invalid"
                            : ""
                        }`}
                        value={
                          formData.confirmPassword
                        }
                        onChange={handleInputChange}
                        placeholder="Confirm the password"
                        disabled={loading}
                        maxLength={72}
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() =>
                          setShowConfirmPassword(
                            (currentValue) =>
                              !currentValue
                          )
                        }
                        disabled={loading}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                      >
                        <i
                          className={
                            showConfirmPassword
                              ? "bi bi-eye-slash"
                              : "bi bi-eye"
                          }
                        ></i>
                      </button>
                    </div>

                    {errors.confirmPassword && (
                      <div className="invalid-feedback d-block">
                        {errors.confirmPassword}
                      </div>
                    )}
                  </div>

                  {/* Role-selection field. */}
                  <div className="col-12">
                    <label
                      htmlFor="registerRole"
                      className="form-label fw-semibold"
                    >
                      User role
                    </label>

                    <select
                      id="registerRole"
                      name="role"
                      className={`form-select ${
                        errors.role
                          ? "is-invalid"
                          : ""
                      }`}
                      value={formData.role}
                      onChange={handleInputChange}
                      disabled={loading}
                    >
                      <option value="STAFF">
                        STAFF
                      </option>

                      <option value="ADMIN">
                        ADMIN
                      </option>
                    </select>

                    {errors.role && (
                      <div className="invalid-feedback">
                        {errors.role}
                      </div>
                    )}
                  </div>
                </div>

                {/* Display the password requirements. */}
                <div className="register-password-rules mt-4">
                  <strong className="d-block mb-2">
                    Password requirements
                  </strong>

                  <div className="row g-2 small text-muted">
                    <div className="col-12 col-md-6">
                      <i className="bi bi-check2 me-1"></i>
                      8 to 72 characters
                    </div>

                    <div className="col-12 col-md-6">
                      <i className="bi bi-check2 me-1"></i>
                      One uppercase letter
                    </div>

                    <div className="col-12 col-md-6">
                      <i className="bi bi-check2 me-1"></i>
                      One lowercase letter
                    </div>

                    <div className="col-12 col-md-6">
                      <i className="bi bi-check2 me-1"></i>
                      One number and special character
                    </div>
                  </div>
                </div>

                {/* Display the register button. */}
                <div className="d-flex justify-content-end mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Registering...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-person-plus-fill me-2"></i>
                        Register User
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          {/* Explain the current user-management rules. */}
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">
                Registration Rules
              </h5>

              <div className="d-flex gap-3 mb-3">
                <i className="bi bi-shield-check text-primary fs-4"></i>

                <div>
                  <strong className="d-block">
                    ADMIN protected
                  </strong>

                  <small className="text-muted">
                    Only logged-in ADMIN users can
                    register accounts.
                  </small>
                </div>
              </div>

              <div className="d-flex gap-3 mb-3">
                <i className="bi bi-person-badge text-success fs-4"></i>

                <div>
                  <strong className="d-block">
                    STAFF role
                  </strong>

                  <small className="text-muted">
                    Suitable for normal operational
                    employees.
                  </small>
                </div>
              </div>

              <div className="d-flex gap-3">
                <i className="bi bi-person-gear text-warning fs-4"></i>

                <div>
                  <strong className="d-block">
                    ADMIN role
                  </strong>

                  <small className="text-muted">
                    Receives management permissions,
                    so assign carefully.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;