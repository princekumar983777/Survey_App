import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import useAuth from '../hooks/useAuth.js';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import responseService from '../services/responseService.js';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const formatValue = (answer) => {
  const { type, value } = answer;
  if (value === null || value === undefined || value === '') return '—';
  if (type === 'location' && value) {
    return `${value.latitude?.toFixed(4)}, ${value.longitude?.toFixed(4)} (±${Math.round(value.accuracy || 0)}m)`;
  }
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
};

const Responses = () => {
  const { isAdmin } = useAuth();
  const { setHeader } = usePageHeader();
  const [searchParams] = useSearchParams();
  const surveyId = searchParams.get('surveyId');

  useEffect(() => {
    setHeader({
      title: isAdmin ? 'Responses' : 'My Responses',
      subtitle: isAdmin
        ? 'All responses submitted to your surveys.'
        : 'Surveys you have completed.',
    });
  }, [setHeader, isAdmin]);

  const responsesQuery = useQuery({
    queryKey: ['responses', 'list', surveyId],
    queryFn: responseService.listMine,
  });

  const filtered = useMemo(() => {
    const data = responsesQuery.data || [];
    if (!surveyId) return data;
    return data.filter((r) => (r.surveyId?._id || r.surveyId) === surveyId);
  }, [responsesQuery.data, surveyId]);

  if (responsesQuery.isLoading) return <Spinner label="Loading responses…" />;

  if (filtered.length === 0) {
    return (
      <Card>
        <EmptyState
          icon="◨"
          title="No responses yet"
          description={
            isAdmin ? 'Responses will appear here once people fill out your surveys.' : "You haven't submitted any surveys yet."
          }
        />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {filtered.map((response) => (
        <Card key={response._id}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-display font-semibold text-ink-800 dark:text-ink-50">
                {response.surveyId?.title || 'Survey'}
              </p>
              <p className="text-xs text-ink-400">
                Submitted {new Date(response.submittedAt).toLocaleString()}
                {isAdmin && response.submittedBy && ` · ${response.submittedBy.name} (${response.submittedBy.email})`}
                {isAdmin && !response.submittedBy && ' · Anonymous'}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {response.answers.map((answer, i) => (
              <div key={i} className="rounded-lg bg-ink-50 p-3 dark:bg-ink-800">
                <dt className="font-mono text-[10px] uppercase tracking-wide text-ink-400">{answer.type}</dt>
                <dd className="mt-0.5 text-sm text-ink-700 dark:text-ink-50">{formatValue(answer)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
};

export default Responses;
