import { useState } from "react";
import { Link } from "react-router-dom";
import DocumentCard from "../components/DocumentCard";
import { useDocuments } from "../hooks/useDocuments";

export default function Documents() {
  const {
    documents,
    loading,
    error,
  } = useDocuments();

  const [search, setSearch] = useState("");

  const filteredDocuments = documents.filter(
    (document) =>
      document.name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Library</p>

          <h1>Documents</h1>

          <p>
            Browse, manage, and analyze your documents.
          </p>
        </div>

        <Link
          to="/upload"
          className="primary-button"
        >
          + Upload document
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search documents..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <select defaultValue="all">
          <option value="all">
            All documents
          </option>

          <option value="processed">
            Processed
          </option>

          <option value="processing">
            Processing
          </option>
        </select>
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
          {filteredDocuments.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
            />
          ))}

          {filteredDocuments.length === 0 && (
            <div className="empty-state">
              No documents found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}