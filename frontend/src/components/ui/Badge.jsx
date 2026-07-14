const STYLES = {
  draft: 'bg-ink-100 text-ink-600 dark:bg-ink-600 dark:text-ink-100',
  published: 'bg-signal-100 text-signal-700 dark:bg-signal-800 dark:text-signal-100',
  closed: 'bg-amber-100 text-amber-600',
  admin: 'bg-ink-700 text-paper',
  user: 'bg-ink-100 text-ink-600 dark:bg-ink-600 dark:text-ink-100',
};

const Badge = ({ tone = 'draft', children }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
      STYLES[tone] || STYLES.draft
    }`}
  >
    {children}
  </span>
);

export default Badge;
