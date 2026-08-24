import {
  useEffect,
  useState,
} from "react";

import { useAuth } from "../hooks/useAuth";

export default function Settings() {
  const {
    user,
    logout,
  } = useAuth();

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name || "");
    setEmail(user.email || "");
  }, [user]);

  if (!user) {
    return (
      <div className="page">
        <div className="page-loading">
          Loading account...
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>

          <p>
            Manage your account
            information and preferences.
          </p>
        </div>
      </div>

      <section className="settings-card card">
        <div className="card-heading">
          <h2>Profile</h2>

          <p>
            Your account information.
          </p>
        </div>

        <div className="settings-form">
          <label>
            Full name

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(
                  event.target.value
                )
              }
              placeholder="Your name"
            />
          </label>

          <label>
            Email address

            <input
              type="email"
              value={email}
              disabled
            />
          </label>

          <div className="settings-account-info">
            <span>
              Account ID
            </span>

            <strong>
              {user.sub}
            </strong>
          </div>

          <p className="settings-note">
            Your email address is associated
            with your authenticated account.
          </p>
        </div>
      </section>

      <section className="settings-card card danger-card">
        <div className="card-heading">
          <h2>Account</h2>

          <p>
            Sign out of your current account.
          </p>
        </div>

        <button
          type="button"
          className="danger-button"
          onClick={logout}
        >
          Log out
        </button>
      </section>
    </div>
  );
}