import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";

export default function ForgotPassword() {
  const [email, setEmail] =
    useState("");

  const [submitted, setSubmitted] =
    useState(false);

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSubmitted(true);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="logo-mark">
            D
          </div>

          <h1>DocIntel</h1>
        </div>

        <div className="auth-heading">
          <h2>Reset your password</h2>

          <p>
            Enter your email and we'll send
            instructions to reset your password.
          </p>
        </div>

        {submitted ? (
          <div className="success-message">
            If an account exists for{" "}
            <strong>{email}</strong>, password
            reset instructions would be sent here.
          </div>
        ) : (
          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            <label>
              Email address

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                required
              />
            </label>

            <Button type="submit">
              Send reset instructions
            </Button>
          </form>
        )}

        <p className="auth-footer">
          <Link to="/login">
            ← Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}