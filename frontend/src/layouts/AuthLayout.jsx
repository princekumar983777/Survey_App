import { Outlet } from 'react-router-dom';

const AuthLayout = () => (
  <div className="grid min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_28%),linear-gradient(135deg,#f8fbff_0%,#eef6ff_100%)] lg:grid-cols-[1.05fr_0.95fr] dark:bg-ink-900">
    <div className="hidden flex-col justify-between bg-ink-800 p-12 text-paper lg:flex">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-signal-500 font-mono text-sm font-bold">
          ⬡
        </span>
        <span className="font-display text-lg font-semibold">SurveyFlow</span>
      </div>
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-signal-300">
          share • collect • grow
        </p>
        <h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight">
          Build surveys, share them instantly, and gather better feedback.
        </h2>
        <p className="mt-4 max-w-sm text-sm text-ink-200">
          Create polished forms for public or private audiences, then review every response from a single dashboard.
        </p>
      </div>
      <p className="text-xs text-ink-300">© {new Date().getFullYear()} SurveyFlow</p>
    </div>

    <div className="flex items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-md rounded-[28px] border border-white/70 bg-white/85 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
