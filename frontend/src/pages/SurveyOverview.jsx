import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import surveyService from '../services/surveyService.js';
import responseService from '../services/responseService.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Badge from '../components/ui/Badge.jsx';

const SUBSCRIPTION_KEY = 'surveyflow_subscription_enabled';

const getSubscriptionState = () => {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(SUBSCRIPTION_KEY) === 'true';
};

const flattenResponses = (responses = [], survey) => {
  if (!survey) return [];
  const fieldsById = new Map((survey.fields || []).map((f) => [f.id, f]));

  return responses.map((response) => {
    const row = {};
    for (const field of survey.fields || []) {
      const fieldId = field.id;
      const match = response.answers?.find((answer) => answer.fieldId === fieldId);
      let value = match?.value ?? '';

      // Normalize location objects to "lat, lon" string for CSV/export
      if (field.type === 'location' && value && typeof value === 'object') {
        const lat = typeof value.latitude === 'number' ? value.latitude.toFixed(6) : value.latitude;
        const lon = typeof value.longitude === 'number' ? value.longitude.toFixed(6) : value.longitude;
        value = `${lat}, ${lon}`;
      }

      // Arrays -> join with semicolon for CSV friendliness
      if (Array.isArray(value)) {
        value = value.join('; ');
      }

      // Objects (non-location) -> JSON stringify as fallback
      if (value && typeof value === 'object') {
        try {
          value = JSON.stringify(value);
        } catch (e) {
          value = String(value);
        }
      }

      row[fieldId] = value;
    }

    row._submittedAt = response.createdAt;
    row._submittedBy = response.submittedBy?.name || 'Anonymous';
    row._responseId = response._id;
    return row;
  });
};

const buildCsv = (rows, fields) => {
  const headers = [...fields.map((field) => field.label), 'Submitted at', 'Submitted by'];
  const csvRows = [headers.join(',')];

  rows.forEach((row) => {
    const values = fields.map((field) => {
      const value = row[field.id];
      const normalized = String(value ?? '').replace(/"/g, '""');
      return `"${normalized}"`;
    });
    values.push(`"${row._submittedAt || ''}"`);
    values.push(`"${row._submittedBy || ''}"`);
    csvRows.push(values.join(','));
  });

  return csvRows.join('\n');
};

const exportBlob = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

const SurveyOverview = () => {
  const { id } = useParams();
  const { setHeader } = usePageHeader();
  const [subscriptionEnabled, setSubscriptionEnabled] = useState(getSubscriptionState);
  const [analysisField, setAnalysisField] = useState('');

  const surveyQuery = useQuery({
    queryKey: ['survey', id],
    queryFn: () => surveyService.get(id),
    retry: false,
    enabled: Boolean(id),
  });

  const responsesQuery = useQuery({
    queryKey: ['responses', 'survey', id],
    queryFn: () => responseService.listForSurvey(id),
    retry: false,
    enabled: Boolean(id),
  });

  useEffect(() => {
    setHeader({
      title: surveyQuery.data?.title || 'Survey overview',
      subtitle: 'Manage exports, download responses, and explore insights.',
    });
  }, [setHeader, surveyQuery.data?.title]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SUBSCRIPTION_KEY, String(subscriptionEnabled));
    }
  }, [subscriptionEnabled]);

  useEffect(() => {
    if (surveyQuery.data?.fields?.length) {
      setAnalysisField((current) => current || surveyQuery.data.fields[0].id);
    }
  }, [surveyQuery.data]);

  const survey = surveyQuery.data;
  const responses = responsesQuery.data || [];
  const fields = survey?.fields || [];

  const flattenedResponses = useMemo(() => flattenResponses(responses, survey), [responses, survey]);

  const chartData = useMemo(() => {
    if (!analysisField) return [];

    const counts = {};
    flattenedResponses.forEach((row) => {
      const value = row[analysisField];
      const label = value === '' || value === null || value === undefined ? 'Empty' : String(value);
      counts[label] = (counts[label] || 0) + 1;
    });

    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [analysisField, flattenedResponses]);

  const downloadCsv = () => {
    const content = buildCsv(flattenedResponses, fields);
    exportBlob(content, `${survey?.title || 'survey'}-responses.csv`, 'text/csv;charset=utf-8;');
    toast.success('CSV exported.');
  };

  const downloadJson = () => {
    const payload = {
      survey: survey?.title || '',
      exportedAt: new Date().toISOString(),
      responses: flattenedResponses,
    };
    exportBlob(JSON.stringify(payload, null, 2), `${survey?.title || 'survey'}-responses.json`, 'application/json;charset=utf-8;');
    toast.success('JSON exported.');
  };

  if (surveyQuery.isLoading || responsesQuery.isLoading) {
    return <Spinner label="Loading survey overview…" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-semibold text-ink-800 dark:text-ink-50">{survey?.title}</h2>
            <Badge tone={survey?.status}>{survey?.status}</Badge>
            <Badge tone="published">{survey?.settings?.loginRequired ? 'Login required' : 'Public access'}</Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-ink-500 dark:text-ink-300">
            {survey?.description || 'Use this workspace to export responses and review analysis-ready summaries.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/surveys/${id}/edit`}>
            <Button variant="outline">Edit form</Button>
          </Link>
          <Button variant="outline" onClick={downloadCsv}>
            Download CSV
          </Button>
          <Button variant="outline" onClick={downloadJson}>
            Download JSON
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-400">Responses</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink-800 dark:text-ink-50">{responses.length}</p>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Collected submissions for this survey.</p>
        </Card>
        <Card>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-400">Fields</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink-800 dark:text-ink-50">{fields.length}</p>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Questions available in the form.</p>
        </Card>
        <Card>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-400">Analysis access</p>
          <div className="mt-2 flex items-center justify-between rounded-lg border border-ink-100 bg-ink-50 p-3 dark:border-ink-600 dark:bg-ink-700">
            <span className="text-sm font-medium text-ink-700 dark:text-ink-100">
              {subscriptionEnabled ? 'Enabled' : 'Locked'}
            </span>
            <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-100">
              <input
                type="checkbox"
                checked={subscriptionEnabled}
                onChange={(event) => setSubscriptionEnabled(event.target.checked)}
                className="h-4 w-4 accent-signal-500"
              />
              Premium
            </label>
          </div>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">
            Toggle this to preview the paid analysis section.
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Basic analysis</h3>
            <p className="text-sm text-ink-500 dark:text-ink-300">
              Create a simple plot from your survey data when analysis access is enabled.
            </p>
          </div>
          {!subscriptionEnabled && (
            <Badge tone="published">Enable premium access to unlock plots</Badge>
          )}
        </div>

        {subscriptionEnabled ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink-600 dark:text-ink-100">Choose a field for the chart</label>
              <select
                value={analysisField}
                onChange={(event) => setAnalysisField(event.target.value)}
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
              >
                {fields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.label}
                  </option>
                ))}
              </select>
              <p className="text-sm text-ink-500 dark:text-ink-300">
                The chart uses the current response values for the selected survey column.
              </p>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4 dark:border-ink-600 dark:bg-ink-700">
              {chartData.length === 0 ? (
                <div className="py-10 text-center text-sm text-ink-500 dark:text-ink-300">No response values to plot yet.</div>
              ) : (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="font-medium text-ink-800 dark:text-ink-50">Distribution for {fields.find((field) => field.id === analysisField)?.label || 'selected field'}</h4>
                    <span className="text-xs uppercase tracking-widest text-ink-400">Bar chart</span>
                  </div>
                  <div className="flex h-56 items-end gap-3 overflow-x-auto rounded-xl border border-white/70 bg-white p-4 dark:border-ink-600 dark:bg-ink-800">
                    {chartData.map((item) => (
                      <div key={item.label} className="flex min-w-[72px] flex-1 flex-col items-center gap-2">
                        <div className="flex h-40 w-full items-end rounded-lg bg-signal-100 p-1 dark:bg-signal-900/40">
                          <div
                            className="w-full rounded-md bg-signal-500"
                            style={{ height: `${Math.max(12, (item.count / Math.max(...chartData.map((entry) => entry.count))) * 100)}%` }}
                          />
                        </div>
                        <div className="text-center text-xs text-ink-500 dark:text-ink-300">
                          <p className="font-medium text-ink-700 dark:text-ink-50">{item.count}</p>
                          <p className="max-w-[72px] truncate">{item.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500 dark:border-ink-600 dark:text-ink-300">
            Turn on premium analysis for a simple chart preview built from the current survey response data.
          </div>
        )}
      </Card>
    </div>
  );
};

export default SurveyOverview;
