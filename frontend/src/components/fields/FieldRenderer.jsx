import LocationField from './LocationField.jsx';

const baseInputClasses =
  'w-full rounded-lg border px-3 py-2 text-sm text-ink-800 outline-none transition-colors placeholder:text-ink-300 focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:bg-ink-800 dark:text-ink-50 dark:placeholder:text-ink-400';

// Renders a single dynamic form field based on its `type`, fully controlled
// by the parent (value + onChange), so the Survey Fill page owns all state.
const FieldRenderer = ({ field, value, onChange, error }) => {
  const errorClasses = error ? 'border-coral-400' : 'border-ink-200 dark:border-ink-500';

  switch (field.type) {
    case 'textarea':
      return (
        <textarea
          rows={4}
          className={`${baseInputClasses} ${errorClasses}`}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'number':
      return (
        <input
          type="number"
          className={`${baseInputClasses} ${errorClasses}`}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        />
      );

    case 'email':
      return (
        <input
          type="email"
          className={`${baseInputClasses} ${errorClasses}`}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'phone':
      return (
        <input
          type="tel"
          className={`${baseInputClasses} ${errorClasses}`}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'date':
      return (
        <input
          type="date"
          className={`${baseInputClasses} ${errorClasses}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'time':
      return (
        <input
          type="time"
          className={`${baseInputClasses} ${errorClasses}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'dropdown':
      return (
        <select
          className={`${baseInputClasses} ${errorClasses}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>
            Select an option…
          </option>
          {(field.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );

    case 'radio':
      return (
        <div className="flex flex-col gap-2">
          {(field.options || []).map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 rounded-lg border border-ink-100 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-50 dark:hover:bg-ink-700"
            >
              <input
                type="radio"
                name={field.id}
                value={opt.value}
                checked={value === opt.value}
                onChange={(e) => onChange(e.target.value)}
                className="h-4 w-4 accent-signal-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      );

    case 'checkbox':
      return (
        <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-50">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 accent-signal-500"
          />
          {field.placeholder || 'Yes'}
        </label>
      );

    case 'multiselect': {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (optValue) => {
        if (selected.includes(optValue)) {
          onChange(selected.filter((v) => v !== optValue));
        } else {
          onChange([...selected, optValue]);
        }
      };
      return (
        <div className="flex flex-col gap-2">
          {(field.options || []).map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 rounded-lg border border-ink-100 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-50 dark:hover:bg-ink-700"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                className="h-4 w-4 accent-signal-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      );
    }

    case 'location':
      return <LocationField value={value} onChange={onChange} error={error} />;

    case 'text':
    default:
      return (
        <input
          type="text"
          className={`${baseInputClasses} ${errorClasses}`}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
};

export default FieldRenderer;
