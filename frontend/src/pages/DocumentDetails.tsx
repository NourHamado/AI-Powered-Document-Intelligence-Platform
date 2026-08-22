import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  getDocumentById,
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
  ).toLocaleString();
}

export default function DocumentDetails() {
  const { id } = useParams<{
    id: string;
  }>();

  const [document, setDocument] =
    useState<Document | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!id) {
      setError(
        "Document ID is missing."
      );

      setIsLoading(false);

      return;
    }

    const loadDocument =
      async () => {
        try {
          setIsLoading(true);
          setError("");

          const data =
            await getDocumentById(id);

          setDocument(data);
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load document."
          );
        } finally {
          setIsLoading(false);
        }
      };

    loadDocument();
  }, [id]);

  if (isLoading) {
    return (
      <main className="page">
        <div className="loading-state">
          Loading document...
        </div>
      </main>
    );
  }

  if (error || !document) {
    return (
      <main className="page">
        <div className="error-message">
          {error ||
            "Document not found."}
        </div>

        <Link
          to="/documents"
          className="secondary-button"
        >
          Back to documents
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <Link to="/documents">
            ← Back to documents
          </Link>

          <h1>
            {document.filename}
          </h1>

          <p>
            Document details and AI
            analysis.
          </p>
        </div>
      </div>

      <section className="document-details-card">
        <h2>Document information</h2>

        <dl>
          <div>
            <dt>Filename</dt>
            <dd>
              {document.filename}
            </dd>
          </div>

          <div>
            <dt>Status</dt>
            <dd>
              {document.status}
            </dd>
          </div>

          <div>
            <dt>File size</dt>
            <dd>
              {formatFileSize(
                document.fileSize
              )}
            </dd>
          </div>

          <div>
            <dt>Uploaded</dt>
            <dd>
              {formatDate(
                document.createdAt
              )}
            </dd>
          </div>

          <div>
            <dt>Last updated</dt>
            <dd>
              {formatDate(
                document.updatedAt
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="document-details-card">
        <h2>AI Analysis</h2>

        <p>
          AI processing will be
          connected in a later phase.
        </p>

        <button
          type="button"
          disabled
        >
          Ask AI
        </button>
      </section>
    </main>
  );
}