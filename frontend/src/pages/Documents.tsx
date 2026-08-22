import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  getDocuments,
  deleteDocument,
} from "../services/documentService";

import type {
  Document,
} from "../types/document";

function formatFileSize(
  bytes: number
): string {
  if (bytes === 0) {
    return "0 Bytes";
  }

  const units = [
    "Bytes",
    "KB",
    "MB",
    "GB",
  ];

  const index = Math.floor(
    Math.log(bytes) /
      Math.log(1024)
  );

  return `${(
    bytes /
    Math.pow(1024, index)
  ).toFixed(1)} ${units[index]}`;
}

function formatDate(
  dateString: string
): string {
  return new Date(
    dateString
  ).toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );
}

function getStatusLabel(
  status: Document["status"]
): string {
  switch (status) {
    case "uploaded":
      return "Uploaded";

    case "processing":
      return "Processing";

    case "processed":
      return "Processed";

    case "failed":
      return "Failed";

    default:
      return status;
  }
}

export default function Documents() {
  const [documents, setDocuments] =
    useState<Document[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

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

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleDelete = async (
    id: string
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this document?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await deleteDocument(id);

      setDocuments(
        (currentDocuments) =>
          currentDocuments.filter(
            (document) =>
              document.id !== id
          )
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <main className="page">
        <div className="page-header">
          <div>
            <h1>Documents</h1>

            <p>
              Loading your documents...
            </p>
          </div>
        </div>

        <div className="loading-state">
          Loading documents...
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Documents</h1>

          <p>
            Manage and analyze your
            uploaded documents.
          </p>
        </div>

        <Link
          to="/upload"
          className="primary-button"
        >
          Upload document
        </Link>
      </div>

      {error && (
        <div
          className="error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="empty-state">
          <h2>
            No documents yet
          </h2>

          <p>
            Upload your first document
            to get started.
          </p>

          <Link
            to="/upload"
            className="primary-button"
          >
            Upload your first document
          </Link>
        </div>
      ) : (
        <div className="documents-table-container">
          <table className="documents-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Status</th>
                <th>Size</th>
                <th>Uploaded</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {documents.map(
                (document) => (
                  <tr
                    key={document.id}
                  >
                    <td>
                      <Link
                        to={`/documents/${document.id}`}
                        className="document-name"
                      >
                        {document.filename}
                      </Link>
                    </td>

                    <td>
                      <span
                        className={`status status-${document.status}`}
                      >
                        {getStatusLabel(
                          document.status
                        )}
                      </span>
                    </td>

                    <td>
                      {formatFileSize(
                        document.fileSize
                      )}
                    </td>

                    <td>
                      {formatDate(
                        document.createdAt
                      )}
                    </td>

                    <td>
                      <div className="document-actions">
                        <Link
                          to={`/documents/${document.id}`}
                          className="secondary-button"
                        >
                          View
                        </Link>

                        <button
                          type="button"
                          className="danger-button"
                          disabled={
                            deletingId ===
                            document.id
                          }
                          onClick={() =>
                            handleDelete(
                              document.id
                            )
                          }
                        >
                          {deletingId ===
                          document.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}