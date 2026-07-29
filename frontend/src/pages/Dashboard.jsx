import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import surveyService from '../services/surveyService.js';
import responseService from '../services/responseService.js';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';

const StatCard = ({ label, value, hint }) => (
  <Card className="flex flex-col gap-1">
    <p className="font-mono text-xs uppercase tracking-widest text-ink-400">{label}</p>
    <p className="font-display text-3xl font-semibold text-ink-800 dark:text-ink-50">{value}</p>
    {hint && <p className="text-xs text-ink-400">{hint}</p>}
  </Card>
);

const AdminDashboard = () => {
  const { setHeader } = usePageHeader();

  const surveysQuery = useQuery({ queryKey: ['surveys', 'mine'], queryFn: surveyService.list });
  const responsesQuery = useQuery({ queryKey: ['responses', 'admin'], queryFn: responseService.listMine });

  useEffect(() => {
    setHeader({ title: 'Dashboard', subtitle: 'Your surveys at a glance.' });
  }, [setHeader]);

  if (surveysQuery.isLoading || responsesQuery.isLoading) return <Spinner label="Loading dashboard…" />;

  const surveys = surveysQuery.data || [];
  const responses = responsesQuery.data || [];

  const published = surveys.filter((s) => s.status === 'published').length;
  const draft = surveys.filter((s) => s.status === 'draft').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total surveys" value={surveys.length} />
        <StatCard label="Published" value={published} />
        <StatCard label="Draft" value={draft} />
        <StatCard label="Total responses" value={responses.length} />
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Recent surveys</h2>
          <Link to="/surveys" className="text-sm font-medium text-signal-600 hover:underline dark:text-signal-300">
            View all
          </Link>
        </div>
        {surveys.length === 0 ? (
          <EmptyState
            icon="▤"
            title="No surveys yet"
            description="Create your first survey to start collecting field data."
            action={
              <Link to="/surveys/new">
                <Button variant="signal">+ New survey</Button>
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-ink-600">
            {surveys.slice(0, 5).map((survey) => (
              <li key={survey._id} className="flex items-center justify-between py-3">
                <div>
                  <Link
                    to={`/surveys/${survey._id}/overview`}
                    className="font-medium text-ink-800 hover:text-signal-600 dark:text-ink-50"
                  >
                    {survey.title}
                  </Link>
                  <p className="text-xs text-ink-400">{survey.fields.length} fields</p>
                </div>
                <Badge tone={survey.status}>{survey.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

const UserDashboard = () => {
  const { setHeader } = usePageHeader();

  const surveysQuery = useQuery({ queryKey: ['surveys', 'available'], queryFn: surveyService.list });
  const responsesQuery = useQuery({ queryKey: ['responses', 'mine'], queryFn: responseService.listMine });

  useEffect(() => {
    setHeader({ title: 'Dashboard', subtitle: 'Surveys waiting for your input.' });
  }, [setHeader]);

  if (surveysQuery.isLoading || responsesQuery.isLoading) return <Spinner label="Loading dashboard…" />;

  const surveys = surveysQuery.data || [];
  const responses = responsesQuery.data || [];
  const completedIds = new Set(responses.map((r) => r.surveyId?._id || r.surveyId));
  const available = surveys.filter((s) => s.settings.allowMultipleResponses || !completedIds.has(s._id));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Available surveys" value={available.length} />
        <StatCard label="Completed surveys" value={responses.length} />
      </div>

      <Card>
        <h2 className="mb-4 font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Available surveys</h2>
        {available.length === 0 ? (
          <EmptyState icon="◍" title="Nothing to fill right now" description="Check back later for new surveys." />
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-ink-600">
            {available.map((survey) => (
              <li key={survey._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-ink-800 dark:text-ink-50">{survey.title}</p>
                  <p className="text-xs text-ink-400">{survey.description || 'No description'}</p>
                </div>
                <Link to={`/surveys/${survey._id}/fill`}>
                  <Button variant="outline" size="sm">
                    Fill out
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

const Dashboard = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <UserDashboard />;
};

export default Dashboard;
