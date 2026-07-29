import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import surveyService from '../services/surveyService.js';
import responseService from '../services/responseService.js';
import useAuth from '../hooks/useAuth.js';
import FieldRenderer from '../components/fields/FieldRenderer.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const isValueEmpty = (value) =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

const SurveyFill = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [alreadySubmittedLocal, setAlreadySubmittedLocal] = useState(() => {
    try {
      if (typeof window === 'undefined') return false;
      return window.localStorage.getItem(`survey_submitted_${id}`) === 'true';
    } catch (e) {
      return false;
    }
  });

  const surveyQuery = useQuery({
    queryKey: ['survey', 'fill', id],
    queryFn: () => surveyService.get(id),
    retry: false,
  });

  const sortedFields = useMemo(
    () => [...(surveyQuery.data?.fields || [])].sort((a, b) => a.order - b.order),
    [surveyQuery.data]
  );

  const setAnswer = (fieldId, value) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    setErrors((prev) => ({ ...prev, [fieldId]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    for (const field of sortedFields) {
      if (field.required && isValueEmpty(answers[field.id])) {
        nextErrors[field.id] = `${field.label} is required.`;
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    // Prevent anonymous duplicate submissions when survey disallows multiple responses
    if (!isAuthenticated && survey?.settings && survey.settings.allowMultipleResponses === false) {
      if (alreadySubmittedLocal) {
        toast.error('You have already submitted this survey from this browser.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        surveyId: id,
        answers: sortedFields.map((field) => ({
          fieldId: field.id,
          type: field.type,
          value: answers[field.id] ?? null,
        })),
      };
      const result = await responseService.submit(payload);
      // mark as submitted locally for anonymous users when multiple responses are not allowed
      try {
        if (typeof window !== 'undefined' && !isAuthenticated && survey?.settings && survey.settings.allowMultipleResponses === false) {
          window.localStorage.setItem(`survey_submitted_${id}`, 'true');
          setAlreadySubmittedLocal(true);
        }
      } catch (e) {
        // ignore localStorage failures
      }
      setSubmitted(result.thankYouMessage);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (surveyQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fieldgrid bg-paper dark:bg-ink-900">
        <Spinner label="Loading survey…" />
      </div>
    );
  }

  if (surveyQuery.isError) {
    const status = surveyQuery.error?.status;
    return (
      <div className="flex min-h-screen items-center justify-center bg-fieldgrid bg-paper px-4 dark:bg-ink-900">
        <div className="max-w-sm rounded-xl2 border border-ink-100 bg-white p-8 text-center shadow-soft dark:border-ink-600 dark:bg-ink-700">
          <p className="text-3xl">🔒</p>
          <h1 className="mt-3 font-display text-lg font-semibold text-ink-800 dark:text-ink-50">
            {status === 401 ? 'Log in required' : 'Survey unavailable'}
          </h1>
          <p className="mt-2 text-sm text-ink-400">{surveyQuery.error.message}</p>
          {status === 401 && !isAuthenticated && (
            <Link to="/login" state={{ from: `/surveys/${id}/fill` }} className="mt-4 inline-block">
              <Button variant="signal">Log in</Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fieldgrid bg-paper px-4 dark:bg-ink-900">
        <div className="max-w-sm rounded-xl2 border border-signal-200 bg-white p-8 text-center shadow-soft dark:border-signal-700 dark:bg-ink-700">
          <p className="text-3xl">✅</p>
          <h1 className="mt-3 font-display text-lg font-semibold text-ink-800 dark:text-ink-50">
            Response submitted
          </h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-200">{submitted}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}>
            {isAuthenticated ? 'Back to dashboard' : 'Done'}
          </Button>
        </div>
      </div>
    );
  }

  // If anonymous visitor already submitted and multiple responses aren't allowed,
  // show an informational screen instead of the form.
  if (
    !isAuthenticated &&
    surveyQuery.data &&
    surveyQuery.data.settings &&
    surveyQuery.data.settings.allowMultipleResponses === false &&
    alreadySubmittedLocal
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fieldgrid bg-paper px-4 dark:bg-ink-900">
        <div className="max-w-sm rounded-xl2 border border-ink-100 bg-white p-8 text-center shadow-soft dark:border-ink-600 dark:bg-ink-700">
          <p className="text-3xl">✅</p>
          <h1 className="mt-3 font-display text-lg font-semibold text-ink-800 dark:text-ink-50">Already submitted</h1>
          <p className="mt-2 text-sm text-ink-400">Our records show this browser has already submitted this survey and multiple responses are not allowed.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="outline" onClick={() => navigate('/')}>Back</Button>
            <Button variant="ghost" onClick={() => {
              // allow clearing local flag for testing/demo purposes
              try { window.localStorage.removeItem(`survey_submitted_${id}`); setAlreadySubmittedLocal(false); toast.success('Local submission record cleared. You can submit again.'); } catch(e) {}
            }}>Clear</Button>
          </div>
        </div>
      </div>
    );
  }

  const survey = surveyQuery.data;

  return (
    <div className="min-h-screen bg-fieldgrid bg-paper py-10 dark:bg-ink-900">
      <div className="mx-auto max-w-2xl px-4">
        <div className="mb-6 rounded-xl2 border border-ink-100 bg-white p-6 shadow-soft dark:border-ink-600 dark:bg-ink-700">
          <p className="font-mono text-xs uppercase tracking-widest text-signal-500">Survey</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink-800 dark:text-ink-50">
            {survey.title}
          </h1>
          {survey.description && <p className="mt-2 text-sm text-ink-500 dark:text-ink-200">{survey.description}</p>}
          {isAuthenticated && (
            <p className="mt-2 text-xs text-ink-400">Signed in as {user.name}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {sortedFields.map((field) => (
            <div
              key={field.id}
              className="rounded-xl2 border border-ink-100 bg-white p-5 shadow-soft dark:border-ink-600 dark:bg-ink-700"
            >
              <label className="mb-2 block text-sm font-medium text-ink-700 dark:text-ink-50">
                {field.label} {field.required && <span className="text-coral-500">*</span>}
              </label>
              {field.helpText && <p className="mb-2 text-xs text-ink-400">{field.helpText}</p>}
              <FieldRenderer
                field={field}
                value={answers[field.id]}
                onChange={(value) => setAnswer(field.id, value)}
                error={errors[field.id]}
              />
              {errors[field.id] && field.type !== 'location' && (
                <p className="mt-1 text-xs font-medium text-coral-500">{errors[field.id]}</p>
              )}
            </div>
          ))}

          <Button type="submit" variant="signal" size="lg" isLoading={submitting} className="mt-2">
            Submit response
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SurveyFill;
