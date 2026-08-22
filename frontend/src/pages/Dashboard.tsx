import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import Header from "../components/Header";
import DocumentCard from "../components/DocumentCard";

import {
  getDocuments,
  calculateDocumentStats,
} from "../services/documentService";

import type {
  Document,
} from "../types/document";

import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [documents, setDocuments] =
    useState<Document[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const loadDocuments =
      async () => {
        try {
          setIsLoading(true);
          setError("");

          const data =
            await getDocuments();

          setDocuments(data);
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load documents."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadDocuments();
  }, []);

  const stats =
    calculateDocumentStats(
      documents
    );

  const recentDocuments =
    documents.slice(0, 3);

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <div className="page">
      <Header
        title="Dashboard"
        description="Manage and analyze your documents."
      />

      <section className="welcome-banner">
        <div>
          <span className="eyebrow">
            DOCUMENT INTELLIGENCE
          </span>

          <h2>
            Welcome, {user?.name}
          </h2>

          <p>
            Turn your documents into
            actionable insights.
          </p>

          <p>
            Upload PDFs, ask questions, and
            let AI help you understand your
            documents.
          </p>
        </div>

        <div>
          <Link
            to="/upload"
            className="button button-primary"
          >
            Upload a document
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="button"
          >
            Log out
          </button>
        </div>
      </section>

      {error && (
        <div
          className="auth-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <section className="stats-grid">
        <div className="stat-card">
          <span>Total documents</span>

          <strong>
            {isLoading
              ? "..."
              : stats.total}
          </strong>
        </div>

        <div className="stat-card">
          <span>Processed</span>

          <strong>
            {isLoading
              ? "..."
              : stats.processed}
          </strong>
        </div>

        <div className="stat-card">
          <span>Processing</span>

          <strong>
            {isLoading
              ? "..."
              : stats.processing}
          </strong>
        </div>

        <div className="stat-card">
          <span>Failed</span>

          <strong>
            {isLoading
              ? "..."
              : stats.failed}
          </strong>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <h2>Recent documents</h2>

            <p>
              Your most recently added documents.
            </p>
          </div>

          <Link to="/documents">
            View all
          </Link>
        </div>

        {isLoading ? (
          <p>Loading documents...</p>
        ) : recentDocuments.length === 0 ? (
          <p>
            You haven't uploaded any documents yet.
          </p>
        ) : (
          <div className="document-list">
            {recentDocuments.map(
              (document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                />
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}