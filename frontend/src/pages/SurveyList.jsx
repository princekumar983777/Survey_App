import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import surveyService from '../services/surveyService.js';
import responseService from '../services/responseService.js';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const getSurveyShareUrl = (surveyId) => {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/surveys/${surveyId}/fill`;
};

const AdminSurveyRow = ({ survey, onDelete, onToggleStatus }) => {
  const handleCopyShareLink = async () => {
    const shareUrl = getSurveyShareUrl(survey._id);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Share link copied.');
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      toast.error('Unable to copy the share link.');
    }
  };

  return (
  <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <Link
          to={`/surveys/${survey._id}/edit`}
          className="truncate font-medium text-ink-800 hover:text-signal-600 dark:text-ink-50"
        >
          {survey.title}
        </Link>
        <Badge tone={survey.status}>{survey.status}</Badge>
      </div>
      <p className="truncate text-sm text-ink-400">{survey.description || 'No description'}</p>
      <p className="mt-1 font-mono text-xs text-ink-300">
        {survey.fields.length} fields · {survey.settings.loginRequired ? 'login required' : 'public'}
      </p>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
        Share link
      </Button>
      <Link to={`/surveys/${survey._id}/overview`}>
        <Button variant="ghost" size="sm">
          Overview
        </Button>
      </Link>
      <Link to={`/responses?surveyId=${survey._id}`}>
        <Button variant="ghost" size="sm">
          Responses
        </Button>
      </Link>
      <Link to={`/surveys/${survey._id}/edit`}>
        <Button variant="outline" size="sm">
          Edit
        </Button>
      </Link>
      {survey.status !== 'published' ? (
        <Button variant="signal" size="sm" onClick={() => onToggleStatus(survey, 'published')}>
          Publish
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => onToggleStatus(survey, 'closed')}>
          Close
        </Button>
      )}
      <Button variant="danger" size="sm" onClick={() => onDelete(survey)}>
        Delete
      </Button>
    </div>
  </li>
  );
};

const UserSurveyRow = ({ survey, completed }) => (
  <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <p className="truncate font-medium text-ink-800 dark:text-ink-50">{survey.title}</p>
      <p className="truncate text-sm text-ink-400">{survey.description || 'No description'}</p>
    </div>
    <div className="flex items-center gap-2">
      {completed && !survey.settings.allowMultipleResponses ? (
        <Badge tone="published">Completed</Badge>
      ) : (
        <Link to={`/surveys/${survey._id}/fill`}>
          <Button variant="signal" size="sm">
            Fill out
          </Button>
        </Link>
      )}
    </div>
  </li>
);

const SurveyList = () => {
  const { isAdmin } = useAuth();
  const { setHeader } = usePageHeader();
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const surveysQuery = useQuery({ queryKey: ['surveys', isAdmin ? 'mine' : 'available'], queryFn: surveyService.list });
  const responsesQuery = useQuery({
    queryKey: ['responses', 'mine'],
    queryFn: responseService.listMine,
    enabled: !isAdmin,
  });

  useEffect(() => {
    setHeader({
      title: isAdmin ? 'Surveys' : 'Available Surveys',
      subtitle: isAdmin ? 'Create, publish, and manage your surveys.' : 'Surveys you can fill out right now.',
      actions: isAdmin ? (
        <Link to="/surveys/new">
          <Button variant="signal">+ New survey</Button>
        </Link>
      ) : null,
    });
  }, [setHeader, isAdmin]);

  const handleToggleStatus = async (survey, status) => {
    try {
      await surveyService.updateStatus(survey._id, status);
      toast.success(`Survey ${status}.`);
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await surveyService.remove(pendingDelete._id);
      toast.success('Survey deleted.');
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
      setPendingDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (surveysQuery.isLoading) return <Spinner label="Loading surveys…" />;

  const surveys = surveysQuery.data || [];
  const completedIds = new Set((responsesQuery.data || []).map((r) => r.surveyId?._id || r.surveyId));

  return (
    <>
      <Card>
        {surveys.length === 0 ? (
          <EmptyState
            icon="▤"
            title={isAdmin ? 'No surveys yet' : 'No surveys available'}
            description={
              isAdmin
                ? 'Create your first survey to start collecting field data.'
                : 'Check back later — new surveys will appear here.'
            }
            action={
              isAdmin ? (
                <Link to="/surveys/new">
                  <Button variant="signal">+ New survey</Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-ink-600">
            {surveys.map((survey) =>
              isAdmin ? (
                <AdminSurveyRow
                  key={survey._id}
                  survey={survey}
                  onDelete={setPendingDelete}
                  onToggleStatus={handleToggleStatus}
                />
              ) : (
                <UserSurveyRow key={survey._id} survey={survey} completed={completedIds.has(survey._id)} />
              )
            )}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this survey?"
        description={`"${pendingDelete?.title}" and all of its responses will be permanently removed.`}
        confirmLabel="Delete"
        danger
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
};

export default SurveyList;
