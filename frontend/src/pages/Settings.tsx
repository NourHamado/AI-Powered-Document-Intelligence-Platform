import { useState } from "react";
import Button from "../components/Button";

export default function Settings() {
  const [name, setName] =
    useState("Demo User");

  const [email, setEmail] =
    useState("demo@example.com");

  const [saved, setSaved] =
    useState(false);

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>

          <p>
            Manage your account preferences.
          </p>
        </div>
      </div>

      <section className="settings-card">
        <div className="card-heading">
          <h2>Profile</h2>

          <p>
            Update your account information.
          </p>
        </div>

        <form
          className="settings-form"
          onSubmit={handleSubmit}
        >
          <label>
            Full name

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
            />
          </label>

          <label>
            Email address

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
            />
          </label>

          {saved && (
            <div className="success-message">
              Settings saved successfully.
            </div>
          )}

          <div>
            <Button type="submit">
              Save changes
            </Button>
          </div>
        </form>
      </section>

      <section className="settings-card">
        <div className="card-heading">
          <h2>Security</h2>

          <p>
            Manage your password and security
            preferences.
          </p>
        </div>

        <Button variant="secondary">
          Change password
        </Button>
      </section>

      <section className="settings-card danger-card">
        <div className="card-heading">
          <h2>Danger zone</h2>

          <p>
            Permanently delete your account and
            associated documents.
          </p>
        </div>

        <Button variant="danger">
          Delete account
        </Button>
      </section>
    </div>
  );
}