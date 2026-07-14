import { FIELD_TYPES, fieldTypeHasOptions, createEmptyOption } from '../../utils/fieldTypes.js';

// Editor row for a single field definition inside the Survey Builder.
const FieldEditor = ({ field, index, onChange, onRemove, onMove, total }) => {
  const update = (patch) => onChange({ ...field, ...patch });

  const updateOption = (optIndex, patch) => {
    const options = field.options.map((opt, i) => (i === optIndex ? { ...opt, ...patch } : opt));
    update({ options });
  };

  const addOption = () => update({ options: [...(field.options || []), createEmptyOption()] });
  const removeOption = (optIndex) =>
    update({ options: field.options.filter((_, i) => i !== optIndex) });

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-4 dark:border-ink-600 dark:bg-ink-700">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-xs text-ink-400">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ink-50 dark:bg-ink-600">
            {String(index + 1).padStart(2, '0')}
          </span>
          Field
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            className="grid h-7 w-7 place-items-center rounded-md text-ink-400 hover:bg-ink-50 disabled:opacity-30 dark:hover:bg-ink-600"
            aria-label="Move field up"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            className="grid h-7 w-7 place-items-center rounded-md text-ink-400 hover:bg-ink-50 disabled:opacity-30 dark:hover:bg-ink-600"
            aria-label="Move field down"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="grid h-7 w-7 place-items-center rounded-md text-coral-500 hover:bg-coral-500/10"
            aria-label="Remove field"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-500">Label</label>
          <input
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
            value={field.label}
            onChange={(e) => update({ label: e.target.value })}
            placeholder="e.g. Full name"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-500">Field type</label>
          <select
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
            value={field.type}
            onChange={(e) =>
              update({
                type: e.target.value,
                options: fieldTypeHasOptions(e.target.value) ? field.options?.length ? field.options : [createEmptyOption()] : [],
              })
            }
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {field.type !== 'location' && field.type !== 'checkbox' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-500">Placeholder</label>
            <input
              className="rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
              value={field.placeholder}
              onChange={(e) => update({ placeholder: e.target.value })}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-500">Help text</label>
          <input
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
            value={field.helpText}
            onChange={(e) => update({ helpText: e.target.value })}
          />
        </div>
      </div>

      {fieldTypeHasOptions(field.type) && (
        <div className="mt-3 flex flex-col gap-2">
          <label className="text-xs font-medium text-ink-500">Options</label>
          {(field.options || []).map((opt, optIndex) => (
            <div key={optIndex} className="flex items-center gap-2">
              <input
                className="flex-1 rounded-lg border border-ink-200 px-3 py-1.5 text-sm outline-none focus:border-signal-400 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
                placeholder="Label"
                value={opt.label}
                onChange={(e) =>
                  updateOption(optIndex, {
                    label: e.target.value,
                    value: opt.value || e.target.value.toLowerCase().replace(/\s+/g, '_'),
                  })
                }
              />
              <input
                className="w-32 rounded-lg border border-ink-200 px-3 py-1.5 text-sm font-mono outline-none focus:border-signal-400 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
                placeholder="value"
                value={opt.value}
                onChange={(e) => updateOption(optIndex, { value: e.target.value })}
              />
              <button
                type="button"
                onClick={() => removeOption(optIndex)}
                className="grid h-7 w-7 place-items-center rounded-md text-coral-500 hover:bg-coral-500/10"
                aria-label="Remove option"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addOption}
            className="w-fit text-xs font-medium text-signal-600 hover:underline dark:text-signal-300"
          >
            + Add option
          </button>
        </div>
      )}

      <label className="mt-3 flex items-center gap-2 text-sm text-ink-600 dark:text-ink-100">
        <input
          type="checkbox"
          checked={field.required}
          onChange={(e) => update({ required: e.target.checked })}
          className="h-4 w-4 accent-signal-500"
        />
        Required
      </label>
    </div>
  );
};

export default FieldEditor;
