interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  return (
    <header className="header">
      <button
        className="mobile-menu-button"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        ☰
      </button>

      <div className="header-search">
        <span>⌕</span>

        <input
          type="search"
          placeholder="Search documents..."
        />
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Notifications">
          ♢
        </button>

        <div className="header-avatar">NH</div>
      </div>
    </header>
  );
}