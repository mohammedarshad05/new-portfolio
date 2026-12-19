"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "@/lib/components/Contact/ContactForm.module.css";
import monitorStyles from "@/lib/components/monitor/Monitor.module.css";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setPending(true);

    try {
      const res = await fetch("/api/monitor/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Incorrect password.");
        setPending(false);
        return;
      }

      router.replace("/monitor");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  };

  return (
    <div className={`${styles.cardWrap} ${monitorStyles.loginWrap}`}>
      <div
        className={styles.cardBacking}
        style={{
          transform: "translate(14px, 14px)",
          backgroundColor: error ? "#ef4444" : undefined,
        }}
      />
      <div className={styles.contactRight}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              required
              autoFocus
              disabled={pending}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "password-error" : undefined}
              className={styles.input}
            />
            {error && (
              <p className={styles.fieldError} id="password-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <span
            className={
              pending ? `${styles.submitBtnStack} ${styles.disabled}` : styles.submitBtnStack
            }
          >
            <span className={styles.submitBtnBacking} />
            <button type="submit" className={styles.submitBtn} disabled={pending}>
              {pending ? (
                "Checking..."
              ) : (
                <>
                  Sign in
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </span>
        </form>
      </div>
    </div>
  );
}
