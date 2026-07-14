const Topbar = ({ title, subtitle, onMenuClick, actions }) => (
  <header className="flex items-center justify-between border-b border-ink-100 bg-paper/80 px-4 py-4 backdrop-blur dark:border-ink-600 dark:bg-ink-800/80 sm:px-8">
    <div className="flex items-center gap-3">
      <button
        onClick={onMenuClick}
        className="grid h-9 w-9 place-items-center rounded-lg border border-ink-200 text-ink-600 md:hidden dark:border-ink-500 dark:text-ink-100"
        aria-label="Open menu"
      >
        ☰
      </button>
      <div>
        <h1 className="font-display text-xl font-semibold text-ink-800 dark:text-ink-50">{title}</h1>
        {subtitle && <p className="text-sm text-ink-400">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </header>
);

export default Topbar;
