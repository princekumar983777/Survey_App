const VARIANTS = {
  primary: 'bg-ink-700 text-paper hover:bg-ink-600 focus-visible:ring-ink-700',
  signal: 'bg-signal-500 text-paper hover:bg-signal-600 focus-visible:ring-signal-500',
  ghost: 'bg-transparent text-ink-600 hover:bg-ink-50 dark:text-ink-100 dark:hover:bg-ink-700',
  outline: 'border border-ink-200 text-ink-700 hover:bg-ink-50 dark:border-ink-500 dark:text-ink-50',
  danger: 'bg-coral-500 text-paper hover:bg-coral-400 focus-visible:ring-coral-500',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled = false,
  children,
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
      disabled:cursor-not-allowed disabled:opacity-60
      ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    disabled={disabled || isLoading}
    {...props}
  >
    {isLoading && (
      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
      </svg>
    )}
    {children}
  </button>
);

export default Button;
