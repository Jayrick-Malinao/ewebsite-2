"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Input } from "@/components/ui";

type FieldErrors = {
  email?: string[];
  password?: string[];
};

const subscribeToHydration = () => () => {};
const getHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function LoginForm() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const ready = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot
  );

  // Desktop autofocus
  useEffect(() => {
    if (window.innerWidth >= 921 && !emailRef.current?.value) {
      const timer = window.setTimeout(() => emailRef.current?.focus(), 150);
      return () => window.clearTimeout(timer);
    }
  }, []);

  // Browser back / bfcache reset
  useEffect(() => {
    const reset = () => setLoading(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function updateCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setErrors({});

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrors(
          data.errors ?? {
            email: [data.message ?? "Something went wrong. Please try again."],
          }
        );
        setLoading(false);
        return;
      }

      router.push(data.redirect ?? "/dashboard");
      router.refresh();
    } catch {
      setErrors({ email: ["Something went wrong. Please try again."] });
      setLoading(false);
    }
  }

  const allErrors = Array.from(new Set(Object.values(errors).flat()));

  return (
    <>
      {allErrors.length > 0 && (
        <Alert className="cl-errors" tone="error">
          <div className="cl-errors-title">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9"></circle>
              <path d="M12 8v4"></path>
              <path d="M12 16h.01"></path>
            </svg>
            <span>Please review the following:</span>
          </div>

          <ul>
            {allErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </Alert>
      )}

      <form id="loginForm" className="cl-form" onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="cl-field">
          <label className="cl-label" htmlFor="email">
            <span>
              Email Address <span className="cl-required">*</span>
            </span>
          </label>

          <div className="cl-input-wrap">
            <svg
              className="cl-input-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2"></rect>
              <path d="m3 7 9 6 9-6"></path>
            </svg>

            <Input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              placeholder="Enter your email address"
              className="cl-input"
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>

          {errors.email && (
            <p id="email-error" className="cl-field-error">
              {errors.email[0]}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="cl-field">
          <label className="cl-label" htmlFor="password">
            <span>
              Password <span className="cl-required">*</span>
            </span>
          </label>

          <div className="cl-input-wrap">
            <svg
              className="cl-input-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="5" y="10" width="14" height="10" rx="2"></rect>
              <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
            </svg>

            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={updateCapsLock}
              onKeyUp={updateCapsLock}
              onFocus={() => setCapsLock(false)}
              onBlur={() => setCapsLock(false)}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="cl-input cl-password-input"
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "password-error" : undefined}
            />

            <button
              id="passwordToggle"
              className="cl-password-toggle"
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="password"
              hidden={!ready}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 3l18 18M10.6 6.1A11.5 11.5 0 0 1 12 6c6.5 0 10 6 10 6a13.6 13.6 0 0 1-3.1 3.6M6.3 6.3A13.9 13.9 0 0 0 2 12s3.5 6 10 6a10.7 10.7 0 0 0 4-.8"></path>
                  <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>

          {/* Caps Lock */}
          <div
            id="capsLockWarning"
            className={`cl-caps-warning${capsLock ? " visible" : ""}`}
            role="status"
            aria-live="polite"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v13"></path>
              <path d="m7 8 5-5 5 5"></path>
              <path d="M5 21h14"></path>
            </svg>
            <span>Caps Lock is turned on.</span>
          </div>

          {errors.password && (
            <p id="password-error" className="cl-field-error">
              {errors.password[0]}
            </p>
          )}
        </div>

        {/* Remember me */}
        <div className="cl-options">
          <label className="cl-check">
            <input
              type="checkbox"
              name="remember"
              value="1"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          id="loginButton"
          className={`cl-button${loading ? " loading" : ""}`}
          busy={loading}
        >
          <svg
            className="cl-button-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5"></path>
            <path d="M15 12H3"></path>
            <path d="M21 19V5a2 2 0 0 0-2-2h-6"></path>
          </svg>

          <span id="loginButtonText">{loading ? "Signing in..." : "Sign In"}</span>

          <span className="cl-button-spinner" aria-hidden="true"></span>
        </Button>
      </form>
    </>
  );
}