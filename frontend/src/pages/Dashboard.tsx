import { Link } from "react-router-dom";
import DocumentCard from "../components/DocumentCard";
import StatCard from "../components/StatCard";
import { useDocuments } from "../hooks/useDocuments";

export default function Dashboard() {
  const {
    documents,
    loading,
    error,
  } = useDocuments();

  const processedDocuments = documents.filter(
    (document) => document.status === "processed"
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Overview</p>

          <h1>Welcome back, Nour</h1>

          <p>
            Manage and analyze your documents with AI.
          </p>
        </div>

        <Link
          to="/upload"
          className="primary-button"
        >
          + Upload document
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard
          title="Total Documents"
          value="24"
          description="+4 this month"
          icon="▤"
        />

        <StatCard
          title="Processed"
          value="21"
          description="87.5% complete"
          icon="✓"
        />

        <StatCard
          title="Storage Used"
          value="1.8 GB"
          description="of 10 GB"
          icon="◈"
        />

        <StatCard
          title="AI Queries"
          value="142"
          description="+18 this week"
          icon="✦"
        />
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <h2>Recent documents</h2>
            <p>
              Your latest uploaded documents
            </p>
          </div>

          <Link to="/documents">
            View all
          </Link>
        </div>

        {loading && (
          <div className="empty-state">
            Loading documents...
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="document-list">
            {processedDocuments
              .slice(0, 3)
              .map((document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                />
              ))}
          </div>
        )}
      </section>
    </div>
  );
}