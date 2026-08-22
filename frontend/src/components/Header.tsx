import { Link } from "react-router-dom";

interface HeaderProps {
  title: string;
  description?: string;
}

export default function Header({
  title,
  description,
}: HeaderProps) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>

        {description && (
          <p>{description}</p>
        )}
      </div>

      <Link
        to="/upload"
        className="button button-primary"
      >
        + Upload document
      </Link>
    </header>
  );
}