// Single source of truth for field-type metadata used by the Survey Builder
// and the dynamic form renderer.
export const FIELD_TYPES = [
  { value: 'text', label: 'Text', hasOptions: false },
  { value: 'textarea', label: 'Textarea', hasOptions: false },
  { value: 'number', label: 'Number', hasOptions: false },
  { value: 'email', label: 'Email', hasOptions: false },
  { value: 'phone', label: 'Phone', hasOptions: false },
  { value: 'date', label: 'Date', hasOptions: false },
  { value: 'time', label: 'Time', hasOptions: false },
  { value: 'dropdown', label: 'Dropdown', hasOptions: true },
  { value: 'radio', label: 'Radio', hasOptions: true },
  { value: 'checkbox', label: 'Checkbox', hasOptions: false },
  { value: 'multiselect', label: 'Multi Select', hasOptions: true },
  { value: 'location', label: 'Location', hasOptions: false },
];

export const fieldTypeLabel = (value) =>
  FIELD_TYPES.find((f) => f.value === value)?.label || value;

export const fieldTypeHasOptions = (value) =>
  FIELD_TYPES.find((f) => f.value === value)?.hasOptions || false;

export const createEmptyField = () => ({
  id: crypto.randomUUID(),
  label: '',
  type: 'text',
  required: false,
  placeholder: '',
  helpText: '',
  options: [],
});

export const createEmptyOption = () => ({ label: '', value: '' });
