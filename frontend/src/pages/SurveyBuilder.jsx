import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import surveyService from '../services/surveyService.js';
import { createEmptyField } from '../utils/fieldTypes.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import FieldEditor from '../components/fields/FieldEditor.jsx';

const emptySettings = {
  loginRequired: false,
  allowMultipleResponses: false,
  startDate: '',
  endDate: '',
  active: true,
  thankYouMessage: 'Thank you for completing this survey!',
};

const getSurveyShareUrl = (surveyId) => {
  if (typeof window === 'undefined' || !surveyId) return '';
  return `${window.location.origin}/surveys/${surveyId}/fill`;
};

const SurveyBuilder = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setHeader } = usePageHeader();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [settings, setSettings] = useState(emptySettings);
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const surveyQuery = useQuery({
    queryKey: ['survey', id],
    queryFn: () => surveyService.get(id),
    enabled: isEditing,
  });

  useEffect(() => {
    setHeader({
      title: isEditing ? 'Edit survey' : 'New survey',
      subtitle: 'Define fields, settings, and visibility.',
    });
  }, [setHeader, isEditing]);

  useEffect(() => {
    if (surveyQuery.data) {
      const s = surveyQuery.data;
      setTitle(s.title);
      setDescription(s.description || '');
      setSettings({
        loginRequired: s.settings.loginRequired,
        allowMultipleResponses: s.settings.allowMultipleResponses,
        startDate: s.settings.startDate ? s.settings.startDate.slice(0, 10) : '',
        endDate: s.settings.endDate ? s.settings.endDate.slice(0, 10) : '',
        active: s.settings.active,
        thankYouMessage: s.settings.thankYouMessage,
      });
      setFields(s.fields.map((f) => ({ ...f, options: f.options || [] })));
    }
  }, [surveyQuery.data]);

  const updateField = (index, updated) =>
    setFields((prev) => prev.map((f, i) => (i === index ? updated : f)));

  const removeField = (index) => setFields((prev) => prev.filter((_, i) => i !== index));

  const moveField = (index, direction) => {
    setFields((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const addField = () => setFields((prev) => [...prev, createEmptyField()]);

  const handleCopyShareLink = async () => {
    const shareUrl = getSurveyShareUrl(id);
    if (!shareUrl) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Share link copied.');
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      toast.error('Unable to copy the share link.');
    }
  };

  const buildPayload = (status) => ({
    title,
    description,
    status,
    settings: {
      ...settings,
      startDate: settings.startDate || null,
      endDate: settings.endDate || null,
    },
    fields: fields.map((f, i) => ({ ...f, order: i })),
  });

  const save = async (status) => {
    if (!title.trim()) {
      toast.error('Give your survey a title first.');
      return;
    }
    if (fields.length === 0) {
      toast.error('Add at least one field.');
      return;
    }
    if (fields.some((f) => !f.label.trim())) {
      toast.error('Every field needs a label.');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(status);
      if (isEditing) {
        await surveyService.update(id, payload);
        toast.success('Survey updated.');
      } else {
        await surveyService.create(payload);
        toast.success(status === 'published' ? 'Survey published.' : 'Survey saved as draft.');
      }
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
      navigate('/surveys');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isEditing && surveyQuery.isLoading) return <Spinner label="Loading survey…" />;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Card>
        <h2 className="mb-4 font-display text-lg font-semibold text-ink-800 dark:text-ink-50">
          Basic information
        </h2>
        <div className="grid grid-cols-1 gap-4">
          <Input id="title" label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink-600 dark:text-ink-100">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Settings</h2>
          {id && (
            <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
              {copied ? 'Copied' : 'Copy share link'}
            </Button>
          )}
        </div>
        {id && (
          <div className="mb-4 rounded-lg border border-ink-200 bg-ink-50 p-3 text-sm dark:border-ink-600 dark:bg-ink-700/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-ink-700 dark:text-ink-50">Form link</p>
                <p className="text-ink-500 dark:text-ink-300">
                  {settings.loginRequired ? 'Only logged-in users can access this form.' : 'Anyone with the link can fill this form.'}
                </p>
              </div>
              <div className="w-full max-w-xl rounded-lg border border-ink-200 bg-white px-3 py-2 font-mono text-xs text-ink-600 dark:border-ink-600 dark:bg-ink-800 dark:text-ink-100">
                {getSurveyShareUrl(id)}
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-100">
            <input
              type="checkbox"
              className="h-4 w-4 accent-signal-500"
              checked={settings.loginRequired}
              onChange={(e) => setSettings((s) => ({ ...s, loginRequired: e.target.checked }))}
            />
            Login required to respond
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-100">
            <input
              type="checkbox"
              className="h-4 w-4 accent-signal-500"
              checked={settings.allowMultipleResponses}
              onChange={(e) => setSettings((s) => ({ ...s, allowMultipleResponses: e.target.checked }))}
            />
            Allow multiple responses per person
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-100">
            <input
              type="checkbox"
              className="h-4 w-4 accent-signal-500"
              checked={settings.active}
              onChange={(e) => setSettings((s) => ({ ...s, active: e.target.checked }))}
            />
            Active (accepting responses)
          </label>
          <Input
            id="startDate"
            label="Start date"
            type="date"
            value={settings.startDate}
            onChange={(e) => setSettings((s) => ({ ...s, startDate: e.target.value }))}
          />
          <Input
            id="endDate"
            label="End date"
            type="date"
            value={settings.endDate}
            onChange={(e) => setSettings((s) => ({ ...s, endDate: e.target.value }))}
          />
          <div className="sm:col-span-2">
            <Input
              id="thankYouMessage"
              label="Thank you message"
              value={settings.thankYouMessage}
              onChange={(e) => setSettings((s) => ({ ...s, thankYouMessage: e.target.value }))}
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Fields</h2>
          <Button variant="outline" size="sm" onClick={addField}>
            + Add field
          </Button>
        </div>

        {fields.length === 0 ? (
          <p className="rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-400 dark:border-ink-600">
            No fields yet. Add your first field to start building the form.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {fields.map((field, index) => (
              <FieldEditor
                key={field.id}
                field={field}
                index={index}
                total={fields.length}
                onChange={(updated) => updateField(index, updated)}
                onRemove={removeField}
                onMove={moveField}
              />
            ))}
          </div>
        )}
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-8 md:left-64 dark:border-ink-600 dark:bg-ink-800/95">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => navigate('/surveys')}>
            Cancel
          </Button>
          <Button variant="outline" isLoading={saving} onClick={() => save('draft')}>
            Save as draft
          </Button>
          <Button variant="signal" isLoading={saving} onClick={() => save('published')}>
            Publish
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SurveyBuilder;
