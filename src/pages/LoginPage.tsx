import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import ErrorBanner from "../components/ErrorBanner";
import { DEMO_CREDENTIALS } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { EMPTY_LOGIN_FORM, validateLoginForm } from "../utils/loginForm";
import type { LoginFormErrors, LoginFormValues } from "../utils/loginForm";

interface LoginLocationState {
  from?: { pathname: string };
}

export default function LoginPage() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.token !== null);
  const login = useAuthStore((s) => s.login);

  const [values, setValues] = useState<LoginFormValues>(EMPTY_LOGIN_FORM);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Where ProtectedRoute sent the user from (defaults to the home page)
  const redirectTo =
    (location.state as LoginLocationState | null)?.from?.pathname ?? "/";

  function setField<K extends keyof LoginFormValues>(
    field: K,
    value: LoginFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const foundErrors = validateLoginForm(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) {
      // the error keys ("email", "password") match the input ids
      document.getElementById(Object.keys(foundErrors)[0])?.focus();
      return;
    }

    setLoginError(null);
    setIsSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
      // Success: the store now holds a token, so the redirect below takes over.
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Login failed. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  return (
    <div className="form-card form-card-narrow">
      <h1 className="form-title">Log in to AuraTask</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`form-input${errors.email ? " is-invalid" : ""}`}
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p id="email-error" className="form-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={`form-input${errors.password ? " is-invalid" : ""}`}
            value={values.password}
            onChange={(e) => setField("password", e.target.value)}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && (
            <p id="password-error" className="form-error" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <p className="form-hint">
          Demo account: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
        </p>

        {loginError && (
          <ErrorBanner
            message={loginError}
            onDismiss={() => setLoginError(null)}
          />
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in…" : "Log in"}
          </button>
        </div>
      </form>
    </div>
  );
}
