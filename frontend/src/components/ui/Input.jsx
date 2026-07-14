const Input = ({ label, error, helpText, className = '', id, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label htmlFor={id} className="text-sm font-medium text-ink-600 dark:text-ink-100">
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full rounded-lg border px-3 py-2 text-sm text-ink-800 outline-none transition-colors
        placeholder:text-ink-300 focus:border-signal-400 focus:ring-2 focus:ring-signal-100
        dark:bg-ink-800 dark:text-ink-50 dark:placeholder:text-ink-400
        ${error ? 'border-coral-400' : 'border-ink-200 dark:border-ink-500'} ${className}`}
      {...props}
    />
    {helpText && !error && <p className="text-xs text-ink-400">{helpText}</p>}
    {error && <p className="text-xs font-medium text-coral-500">{error}</p>}
  </div>
);

export default Input;
