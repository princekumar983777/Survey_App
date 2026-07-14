import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-fieldgrid bg-paper px-4 text-center dark:bg-ink-900">
    <p className="font-mono text-sm uppercase tracking-widest text-signal-500">404</p>
    <h1 className="font-display text-3xl font-semibold text-ink-800 dark:text-ink-50">Page not found</h1>
    <p className="text-sm text-ink-400">The page you're looking for doesn't exist or was moved.</p>
    <Link to="/">
      <Button variant="signal">Go home</Button>
    </Link>
  </div>
);

export default NotFound;
