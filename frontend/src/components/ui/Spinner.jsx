const Spinner = ({ label = 'Loading…', className = '' }) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-12 text-ink-400 ${className}`}>
    <svg className="h-8 w-8 animate-spin text-signal-500" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
    <span className="text-sm font-mono">{label}</span>
  </div>
);

export default Spinner;
