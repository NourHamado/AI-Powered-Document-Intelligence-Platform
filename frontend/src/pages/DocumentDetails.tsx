import { Link, useParams } from "react-router-dom";
import ChatPanel from "../components/ChatPanel";
import { useEffect, useState } from "react";
import type { Document } from "../types/document";
import { getDocumentById } from "../services/documentService";

export default function DocumentDetails() {
  const { id } = useParams();

  const [document, setDocument] =
    useState<Document | undefined>();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDocument() {
      if (!id) {
        setLoading(false);
        return;
      }

      const data = await getDocumentById(id);

      setDocument(data);
      setLoading(false);
    }

    loadDocument();
  }, [id]);

  if (loading) {
    return (
      <div className="empty-state">
        Loading document...
      </div>
    );
  }

  if (!document) {
    return (
      <div className="empty-state">
        <h2>Document not found</h2>

        <Link to="/documents">
          Back to documents
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/documents"
        className="back-link"
      >
        ← Back to documents
      </Link>

      <div className="document-detail-header">
        <div>
          <p className="eyebrow">
            Document
          </p>

          <h1>{document.name}</h1>

          <p>
            {document.pages} pages ·{" "}
            {document.type}
          </p>
        </div>

        <span
          className={`status status-${document.status}`}
        >
          {document.status}
        </span>
      </div>

      <div className="detail-grid">
        <section className="document-preview">
          <div className="preview-toolbar">
            <span>Document preview</span>

            <button className="secondary-button">
              Download
            </button>
          </div>

          <div className="document-page">
            <h2>{document.name}</h2>

            <p>
              This is a placeholder document preview.
              In a later phase, the actual document
              stored in Amazon S3 will be displayed here.
            </p>

            <p>
              {document.summary}
            </p>
          </div>
        </section>

        <ChatPanel documentName={document.name} />
      </div>
    </div>
  );
}