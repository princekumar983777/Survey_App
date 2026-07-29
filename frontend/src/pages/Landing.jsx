import { Navigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import useAuth from '../hooks/useAuth.js';
import surveyService from '../services/surveyService.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const features = [
  {
    title: 'Build in minutes',
    description: 'Create polished forms with custom fields, logic, and a clean editor that feels effortless.',
  },
  {
    title: 'Share anywhere',
    description: 'Send a direct link to your survey and let users fill it from any device, with or without login.',
  },
  {
    title: 'Collect insights fast',
    description: 'Gather answers in one place, review submissions, and turn feedback into clear next steps.',
  },
];

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const surveysQuery = useQuery({
    queryKey: ['surveys', 'landing'],
    queryFn: () => surveyService.list(),
    retry: false,
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const surveys = surveysQuery.data || [];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.12),_transparent_32%),linear-gradient(135deg,#f8fbff_0%,#eef6ff_100%)] text-ink-800 dark:bg-ink-900 dark:text-ink-50">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <Link to="/" className="font-display text-xl font-semibold tracking-tight text-ink-800 dark:text-ink-50">
          SurveyFlow
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link to="/register">
            <Button variant="signal">Create account</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-6 pb-16 lg:px-8">
        <section className="grid items-center gap-8 rounded-[32px] border border-white/70 bg-white/80 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:grid-cols-[1.15fr_0.85fr] lg:p-12">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex rounded-full border border-signal-200 bg-signal-50 px-3 py-1 text-sm font-medium text-signal-700">
              Create, share, and collect responses in one place
            </div>
            <h1 className="font-display text-4xl font-semibold leading-tight text-ink-900 sm:text-5xl">
              A smarter way to run surveys and gather feedback.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-ink-600 dark:text-ink-300">
              Launch polished forms, share them with a single link, and let respondents complete them with a smooth experience.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="signal" size="lg">
                  Start free
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Sign in
                </Button>
              </Link>
            </div>
          </div>

          <Card className="border-signal-100 bg-signal-50/70 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-signal-600">Quick preview</p>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-ink-700">Customer satisfaction survey</p>
                <p className="mt-1 text-sm text-ink-500">Perfect for onboarding feedback and quick pulse checks.</p>
              </div>
              <div className="rounded-2xl border border-white bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-ink-700">Event registration form</p>
                <p className="mt-1 text-sm text-ink-500">Open it for anyone or require login depending on your audience.</p>
              </div>
            </div>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="h-full">
              <h2 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">{feature.title}</h2>
              <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{feature.description}</p>
            </Card>
          ))}
        </section>

        <section className="rounded-[28px] border border-ink-100 bg-white/80 p-8 shadow-soft backdrop-blur">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-signal-600">Public surveys</p>
              <h2 className="font-display text-2xl font-semibold text-ink-800 dark:text-ink-50">
                Respond to a live survey right away
              </h2>
            </div>
            <Link to="/login" className="text-sm font-medium text-signal-600 hover:underline dark:text-signal-300">
              Sign in to manage your own forms
            </Link>
          </div>

          {surveysQuery.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner label="Loading surveys…" />
            </div>
          ) : surveys.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
              There are no public surveys available right now. Check back soon.
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {surveys.slice(0, 4).map((survey) => (
                <div key={survey._id} className="rounded-2xl border border-ink-100 bg-ink-50 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-ink-800 dark:text-ink-50">{survey.title}</h3>
                      <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">
                        {survey.description || 'A ready-to-fill survey for quick feedback.'}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-ink-500">
                      {survey.settings?.loginRequired ? 'Login required' : 'Open'}
                    </span>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Link to={`/surveys/${survey._id}/fill`}>
                      <Button variant="outline" size="sm">
                        Fill out
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Landing;
