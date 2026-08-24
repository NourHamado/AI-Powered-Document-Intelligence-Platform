import { Link } from "react-router-dom";
import type { Document } from "../types/document";
import StatusBadge from "./StatusBadge";

interface DocumentCardProps {
  document: Document;
}

function formatFileSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);

  return `${megabytes.toFixed(1)} MB`;
}

export default function DocumentCard({
  document,
}: DocumentCardProps) {
  return (
    <Link
      to={`/documents/${document.id}`}
      className="document-card"
    >
      <div className="document-icon">
        PDF
      </div>

      <div className="document-card-content">
        <div className="document-card-header">
          <h3>{document.filename}</h3>

          <StatusBadge status={document.status} />
        </div>

        <div className="document-meta">
          <span>{formatFileSize(document.fileSize)}</span>
          {typeof document.pages === "number" && (
            <>
              <span>•</span>
              <span>{document.pages} pages</span>
            </>
          )}
          <span>•</span>
          <span>
            {new Date(
              document.createdAt
            ).toLocaleDateString()}
          </span>
        </div>
      </div>

      <span className="document-arrow">
        →
      </span>
    </Link>
  );
}