const EmptyState = ({ icon = '◌', title, description, action }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-xl2 border border-dashed border-ink-200 bg-white/50 px-6 py-16 text-center dark:border-ink-600 dark:bg-ink-700/30">
    <span className="text-3xl text-signal-500" aria-hidden="true">{icon}</span>
    <h3 className="font-display text-lg font-semibold text-ink-700 dark:text-ink-50">{title}</h3>
    {description && <p className="max-w-sm text-sm text-ink-400">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default EmptyState;
