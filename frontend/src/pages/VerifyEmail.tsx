import { useState } from "react";
import type { FormEvent } from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  confirmSignUp,
} from "../services/authService";

export default function VerifyEmail() {
  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const email =
    searchParams.get("email") || "";

  const [code, setCode] =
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
      await confirmSignUp(
        email,
        code
      );

      navigate("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Verification failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>
        Verify your email
      </h1>

      <p>
        Enter the verification
        code sent to:
      </p>

      <strong>{email}</strong>

      {error && (
        <p>{error}</p>
      )}

      <form
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Verification code"
          value={code}
          onChange={(event) =>
            setCode(event.target.value)
          }
          required
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Verifying..."
            : "Verify email"}
        </button>
      </form>
    </div>
  );
}