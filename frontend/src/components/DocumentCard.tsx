import { Link } from "react-router-dom";
import type { Document } from "../types/document";

interface DocumentCardProps {
  document: Document;
}

function formatFileSize(bytes: number) {
  return `${(bytes / 1000000).toFixed(1)} MB`;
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
        {document.type === "PDF" ? "PDF" : "DOC"}
      </div>

      <div className="document-info">
        <h3>{document.name}</h3>

        <p>
          {document.pages} pages ·{" "}
          {formatFileSize(document.size)}
        </p>
      </div>

      <span
        className={`status status-${document.status}`}
      >
        {document.status}
      </span>
    </Link>
  );
}