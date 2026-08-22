interface EmptyStateProps {
  title: string;
  description: string;
}

export default function EmptyState({
  title,
  description,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        📄
      </div>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );
}