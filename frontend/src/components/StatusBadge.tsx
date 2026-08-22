import type { DocumentStatus } from "../types/document";

interface StatusBadgeProps {
  status: DocumentStatus;
}

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const labels: Record<DocumentStatus, string> = {
    processed: "Processed",
    processing: "Processing",
    uploaded: "Uploaded",
    failed: "Failed",
  };

  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" />
      {labels[status]}
    </span>
  );
}