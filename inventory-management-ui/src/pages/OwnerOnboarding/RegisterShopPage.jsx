import {
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import ownerOnboardingService from "../../services/ownerOnboardingService";

import "../../styles/owner-onboarding.css";

const INITIAL_FORM = {
  shopName: "",
  ownerName: "",
  ownerEmail: "",
  phone: "",
  businessType: "",
  address: "",
  message: "",
};

const INITIAL_ERRORS = {
  shopName: "",
  ownerName: "",
  ownerEmail: "",
  phone: "",
  businessType: "",
  address: "",
  message: "",
  general: "",
};

const BUSINESS_TYPES = [
  "Retail",
  "Wholesale",
  "Distribution",
  "Manufacturing",
  "Pharmacy",
  "Grocery",
  "Electronics",
  "Fashion and Apparel",
  "Restaurant and Food",
  "Service Business",
  "Other",
];

function RegisterShopPage() {
  const [form, setForm] =
    useState(INITIAL_FORM);

  const [errors, setErrors] =
    useState(INITIAL_ERRORS);

  const [submitting, setSubmitting] =
    useState(false);

  const [successData, setSuccessData] =
    useState(null);

  const messageLength =
    useMemo(
      () => form.message.length,
      [form.message]
    );

  const updateField = (
    field,
    value
  ) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: "",
      general: "",
    }));
  };

  const validateForm = () => {
    const validationErrors = {
      ...INITIAL_ERRORS,
    };

    const shopName =
      form.shopName.trim();

    const ownerName =
      form.ownerName.trim();

    const ownerEmail =
      form.ownerEmail
        .trim()
        .toLowerCase();

    const phone =
      form.phone.trim();

    const businessType =
      form.businessType.trim();

    const address =
      form.address.trim();

    const message =
      form.message.trim();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const phonePattern =
      /^[0-9+()\-\s]+$/;

    if (shopName.length < 2) {
      validationErrors.shopName =
        "Shop name must contain at least 2 characters.";
    } else if (
      shopName.length > 150
    ) {
      validationErrors.shopName =
        "Shop name must not exceed 150 characters.";
    }

    if (ownerName.length < 2) {
      validationErrors.ownerName =
        "Owner name must contain at least 2 characters.";
    } else if (
      ownerName.length > 100
    ) {
      validationErrors.ownerName =
        "Owner name must not exceed 100 characters.";
    }

    if (!ownerEmail) {
      validationErrors.ownerEmail =
        "Owner email is required.";
    } else if (
      !emailPattern.test(ownerEmail)
    ) {
      validationErrors.ownerEmail =
        "Enter a valid owner email address.";
    } else if (
      ownerEmail.length > 150
    ) {
      validationErrors.ownerEmail =
        "Owner email must not exceed 150 characters.";
    }

    if (phone.length < 7) {
      validationErrors.phone =
        "Phone number must contain at least 7 characters.";
    } else if (
      phone.length > 20
    ) {
      validationErrors.phone =
        "Phone number must not exceed 20 characters.";
    } else if (
      !phonePattern.test(phone)
    ) {
      validationErrors.phone =
        "Use only numbers, spaces, +, -, or parentheses.";
    }

    if (businessType.length < 2) {
      validationErrors.businessType =
        "Select or enter a business type.";
    } else if (
      businessType.length > 100
    ) {
      validationErrors.businessType =
        "Business type must not exceed 100 characters.";
    }

    if (address.length < 5) {
      validationErrors.address =
        "Shop address must contain at least 5 characters.";
    } else if (
      address.length > 500
    ) {
      validationErrors.address =
        "Shop address must not exceed 500 characters.";
    }

    if (message.length > 1000) {
      validationErrors.message =
        "Message must not exceed 1000 characters.";
    }

    setErrors(validationErrors);

    return Object.values(
      validationErrors
    ).every((value) => value === "");
  };

  const applyBackendFieldErrors = (
    backendErrors
  ) => {
    if (
      !backendErrors ||
      typeof backendErrors !== "object"
    ) {
      return false;
    }

    const supportedFields = [
      "shopName",
      "ownerName",
      "ownerEmail",
      "phone",
      "businessType",
      "address",
      "message",
    ];

    let hasMappedError = false;

    setErrors((currentErrors) => {
      const nextErrors = {
        ...currentErrors,
      };

      supportedFields.forEach((field) => {
        if (backendErrors[field]) {
          nextErrors[field] =
            String(
              backendErrors[field]
            );

          hasMappedError = true;
        }
      });

      return nextErrors;
    });

    return hasMappedError;
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      setErrors(INITIAL_ERRORS);

      const response =
        await ownerOnboardingService
          .submitRegistration(form);

      setSuccessData(
        response.data
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      const status =
        error.response?.status;

      const responseData =
        error.response?.data;

      const backendErrors =
        responseData?.errors;

      const mapped =
        applyBackendFieldErrors(
          backendErrors
        );

      if (mapped) {
        setErrors(
          (currentErrors) => ({
            ...currentErrors,
            general:
              "Please correct the highlighted fields.",
          })
        );

        return;
      }

      let message =
        responseData?.message ||
        "Unable to submit the registration request.";

      if (status === 409) {
        message =
          responseData?.message ||
          "A registration request or account already exists for these details.";
      } else if (
        status === 400
      ) {
        message =
          responseData?.message ||
          "Please review the entered registration details.";
      } else if (
        !error.response
      ) {
        message =
          "Unable to connect to the server. Confirm that the backend is running.";
      }

      setErrors(
        (currentErrors) => ({
          ...currentErrors,
          general: message,
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startAnotherRequest = () => {
    setForm(INITIAL_FORM);
    setErrors(INITIAL_ERRORS);
    setSuccessData(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (successData) {
    return (
      <div className="owner-onboarding-page">
        <main className="owner-onboarding-shell owner-onboarding-shell-success">
          <section className="owner-onboarding-success-card">
            <div className="owner-onboarding-success-icon">
              <i className="bi bi-check-lg"></i>
            </div>

            <p className="owner-onboarding-eyebrow">
              Request submitted
            </p>

            <h1>
              Your Shop registration is under review
            </h1>

            <p className="owner-onboarding-success-description">
              InventoryFlow has received your
              business registration request.
              The platform team will review the
              submitted details before creating
              your OWNER account.
            </p>

            <div className="owner-onboarding-reference">
              <span>Request reference</span>

              <strong>
                {successData.requestReference}
              </strong>
            </div>

            <div className="owner-onboarding-success-details">
              <div>
                <span>Status</span>

                <strong>
                  {successData.status ||
                    "PENDING"}
                </strong>
              </div>

              <div>
                <span>Submitted</span>

                <strong>
                  {successData.submittedAt
                    ? new Date(
                        successData.submittedAt
                      ).toLocaleString()
                    : "Just now"}
                </strong>
              </div>
            </div>

            {successData.message && (
              <div className="alert alert-success mb-0">
                {successData.message}
              </div>
            )}

            <div className="owner-onboarding-success-actions">
              <Link
                to="/login"
                className="btn btn-primary"
              >
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Return to login
              </Link>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={
                  startAnotherRequest
                }
              >
                Submit another request
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="owner-onboarding-page">
      <main className="owner-onboarding-shell">
        <section className="owner-onboarding-intro">
          <div className="owner-onboarding-brand">
            <span>
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <div>
              <strong>
                InventoryFlow
              </strong>

              <small>
                SMB Inventory Management
              </small>
            </div>
          </div>

          <div className="owner-onboarding-intro-content">
            <p className="owner-onboarding-eyebrow">
              Shop owner registration
            </p>

            <h1>
              Bring your business inventory
              into one secure workspace.
            </h1>

            <p>
              Submit your Shop details for
              verification. Once approved,
              you will receive a secure email
              invitation to create your OWNER
              password.
            </p>

            <div className="owner-onboarding-steps">
              <div>
                <span>1</span>

                <p>
                  Submit your business and
                  owner information
                </p>
              </div>

              <div>
                <span>2</span>

                <p>
                  InventoryFlow reviews the
                  registration request
                </p>
              </div>

              <div>
                <span>3</span>

                <p>
                  Receive an invitation and
                  activate your OWNER account
                </p>
              </div>
            </div>
          </div>

          <div className="owner-onboarding-security-note">
            <i className="bi bi-shield-check"></i>

            <span>
              Registration does not create
              immediate access. Every Shop is
              reviewed before activation.
            </span>
          </div>
        </section>

        <section className="owner-onboarding-form-panel">
          <div className="owner-onboarding-mobile-brand">
            <span>
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <div>
              <strong>InventoryFlow</strong>
              <small>
                Shop registration
              </small>
            </div>
          </div>

          <div className="owner-onboarding-form-heading">
            <p className="owner-onboarding-eyebrow text-primary">
              Registration request
            </p>

            <h2>
              Tell us about your Shop
            </h2>

            <p>
              Enter accurate business details.
              Fields marked with an asterisk are
              required.
            </p>
          </div>

          {errors.general && (
            <div
              className="alert alert-danger owner-onboarding-alert"
              role="alert"
            >
              <i className="bi bi-exclamation-circle-fill"></i>

              <span>{errors.general}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="owner-onboarding-form-grid">
              <div className="owner-onboarding-field-full">
                <label
                  htmlFor="shopName"
                  className="form-label"
                >
                  Shop name *
                </label>

                <input
                  id="shopName"
                  type="text"
                  className={`form-control ${
                    errors.shopName
                      ? "is-invalid"
                      : ""
                  }`}
                  value={form.shopName}
                  onChange={(event) =>
                    updateField(
                      "shopName",
                      event.target.value
                    )
                  }
                  maxLength={150}
                  disabled={submitting}
                  autoFocus
                  autoComplete="organization"
                />

                {errors.shopName && (
                  <div className="invalid-feedback">
                    {errors.shopName}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="ownerName"
                  className="form-label"
                >
                  Owner name *
                </label>

                <input
                  id="ownerName"
                  type="text"
                  className={`form-control ${
                    errors.ownerName
                      ? "is-invalid"
                      : ""
                  }`}
                  value={form.ownerName}
                  onChange={(event) =>
                    updateField(
                      "ownerName",
                      event.target.value
                    )
                  }
                  maxLength={100}
                  disabled={submitting}
                  autoComplete="name"
                />

                {errors.ownerName && (
                  <div className="invalid-feedback">
                    {errors.ownerName}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="ownerEmail"
                  className="form-label"
                >
                  Owner email *
                </label>

                <input
                  id="ownerEmail"
                  type="email"
                  className={`form-control ${
                    errors.ownerEmail
                      ? "is-invalid"
                      : ""
                  }`}
                  value={form.ownerEmail}
                  onChange={(event) =>
                    updateField(
                      "ownerEmail",
                      event.target.value
                    )
                  }
                  maxLength={150}
                  disabled={submitting}
                  autoComplete="email"
                  inputMode="email"
                />

                {errors.ownerEmail && (
                  <div className="invalid-feedback">
                    {errors.ownerEmail}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="form-label"
                >
                  Phone number *
                </label>

                <input
                  id="phone"
                  type="tel"
                  className={`form-control ${
                    errors.phone
                      ? "is-invalid"
                      : ""
                  }`}
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value
                    )
                  }
                  minLength={7}
                  maxLength={20}
                  disabled={submitting}
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                />

                {errors.phone && (
                  <div className="invalid-feedback">
                    {errors.phone}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="businessType"
                  className="form-label"
                >
                  Business type *
                </label>

                <select
                  id="businessType"
                  className={`form-select ${
                    errors.businessType
                      ? "is-invalid"
                      : ""
                  }`}
                  value={form.businessType}
                  onChange={(event) =>
                    updateField(
                      "businessType",
                      event.target.value
                    )
                  }
                  disabled={submitting}
                >
                  <option value="">
                    Select business type
                  </option>

                  {BUSINESS_TYPES.map(
                    (businessType) => (
                      <option
                        key={businessType}
                        value={businessType}
                      >
                        {businessType}
                      </option>
                    )
                  )}
                </select>

                {errors.businessType && (
                  <div className="invalid-feedback">
                    {errors.businessType}
                  </div>
                )}
              </div>

              <div className="owner-onboarding-field-full">
                <label
                  htmlFor="address"
                  className="form-label"
                >
                  Shop address *
                </label>

                <textarea
                  id="address"
                  className={`form-control ${
                    errors.address
                      ? "is-invalid"
                      : ""
                  }`}
                  rows={3}
                  value={form.address}
                  onChange={(event) =>
                    updateField(
                      "address",
                      event.target.value
                    )
                  }
                  maxLength={500}
                  disabled={submitting}
                  autoComplete="street-address"
                ></textarea>

                <div className="owner-onboarding-field-meta">
                  <span>
                    Full operating address
                  </span>

                  <span>
                    {form.address.length}/500
                  </span>
                </div>

                {errors.address && (
                  <div className="invalid-feedback d-block">
                    {errors.address}
                  </div>
                )}
              </div>

              <div className="owner-onboarding-field-full">
                <label
                  htmlFor="message"
                  className="form-label"
                >
                  Additional message
                </label>

                <textarea
                  id="message"
                  className={`form-control ${
                    errors.message
                      ? "is-invalid"
                      : ""
                  }`}
                  rows={4}
                  value={form.message}
                  onChange={(event) =>
                    updateField(
                      "message",
                      event.target.value
                    )
                  }
                  maxLength={1000}
                  disabled={submitting}
                  placeholder="Optional information about your business or onboarding needs"
                ></textarea>

                <div className="owner-onboarding-field-meta">
                  <span>Optional</span>

                  <span>
                    {messageLength}/1000
                  </span>
                </div>

                {errors.message && (
                  <div className="invalid-feedback d-block">
                    {errors.message}
                  </div>
                )}
              </div>
            </div>

            <div className="owner-onboarding-consent">
              <i className="bi bi-info-circle"></i>

              <p>
                By submitting this request,
                you confirm that the information
                is accurate and that you are
                authorized to register this
                business.
              </p>
            </div>

            <div className="owner-onboarding-actions">
              <Link
                to="/login"
                className="btn btn-outline-secondary"
              >
                Back to login
              </Link>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    ></span>
                    Submitting request...
                  </>
                ) : (
                  <>
                    Submit registration
                    <i className="bi bi-arrow-right ms-2"></i>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default RegisterShopPage;