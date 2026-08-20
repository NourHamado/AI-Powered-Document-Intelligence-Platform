interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <p>{title}</p>
          <h3>{value}</h3>
        </div>

        <div className="stat-icon">
          {icon}
        </div>
      </div>

      <span className="stat-description">
        {description}
      </span>
    </div>
  );
}