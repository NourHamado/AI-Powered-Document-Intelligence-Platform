import { useState } from "react";
import type { FormEvent } from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  forgotPassword,
} from "../services/authService";

export default function ForgotPassword() {
  const navigate =
    useNavigate();

  const [email, setEmail] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await forgotPassword(
        email
      );

      navigate(
        `/confirm-password?email=${encodeURIComponent(
          email
        )}`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send reset code."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>
        Forgot password
      </h1>

      {error && (
        <p>{error}</p>
      )}

      <form
        onSubmit={handleSubmit}
      >
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          required
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Sending..."
            : "Send reset code"}
        </button>
      </form>
    </div>
  );
}