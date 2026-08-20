import { useState } from "react";

export default function Settings() {
  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [aiSuggestions, setAiSuggestions] =
    useState(true);

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Account</p>

          <h1>Settings</h1>

          <p>
            Manage your account and application preferences.
          </p>
        </div>
      </div>

      <div className="settings-container">
        <section className="settings-section">
          <h2>Profile</h2>

          <div className="form-group">
            <label htmlFor="name">
              Full name
            </label>

            <input
              id="name"
              defaultValue="Nour Hamado"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              type="email"
              defaultValue="nour@example.com"
            />
          </div>

          <button className="primary-button">
            Save changes
          </button>
        </section>

        <section className="settings-section">
          <h2>Preferences</h2>

          <label className="setting-toggle">
            <div>
              <strong>Email notifications</strong>

              <span>
                Receive notifications about document processing.
              </span>
            </div>

            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(event) =>
                setEmailNotifications(
                  event.target.checked
                )
              }
            />
          </label>

          <label className="setting-toggle">
            <div>
              <strong>AI suggestions</strong>

              <span>
                Show suggested questions for your documents.
              </span>
            </div>

            <input
              type="checkbox"
              checked={aiSuggestions}
              onChange={(event) =>
                setAiSuggestions(
                  event.target.checked
                )
              }
            />
          </label>
        </section>

        <section className="settings-section danger-zone">
          <h2>Danger zone</h2>

          <p>
            Deleting your account permanently removes
            your documents and account data.
          </p>

          <button className="danger-button">
            Delete account
          </button>
        </section>
      </div>
    </div>
  );
}