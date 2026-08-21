import { useState } from "react";
import type { FormEvent } from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  confirmPassword,
} from "../services/authService";

export default function ConfirmPassword() {
  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const email =
    searchParams.get("email") || "";

  const [code, setCode] =
    useState("");

  const [newPassword, setNewPassword] =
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
      await confirmPassword(
        email,
        code,
        newPassword
      );

      navigate("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>
        Reset password
      </h1>

      {error && (
        <p>{error}</p>
      )}

      <form
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Reset code"
          value={code}
          onChange={(event) =>
            setCode(event.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(event) =>
            setNewPassword(
              event.target.value
            )
          }
          required
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Resetting..."
            : "Reset password"}
        </button>
      </form>
    </div>
  );
}