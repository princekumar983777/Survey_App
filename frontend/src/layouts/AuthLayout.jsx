import { Outlet } from 'react-router-dom';

const AuthLayout = () => (
  <div className="grid min-h-screen bg-fieldgrid bg-paper lg:grid-cols-2 dark:bg-ink-900">
    <div className="hidden flex-col justify-between bg-ink-800 p-12 text-paper lg:flex">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-signal-500 font-mono text-sm font-bold">
          ⬡
        </span>
        <span className="font-display text-lg font-semibold">Fieldnote</span>
      </div>
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-signal-300">
          lat 12.9716° · lng 77.5946°
        </p>
        <h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight">
          Build surveys. Collect responses. Map them to the ground truth.
        </h2>
        <p className="mt-4 max-w-sm text-sm text-ink-200">
          A research platform for teams who need dynamic forms, role-based access,
          and location-aware field data — without the overhead.
        </p>
      </div>
      <p className="text-xs text-ink-300">© {new Date().getFullYear()} Fieldnote Survey Platform</p>
    </div>

    <div className="flex items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
