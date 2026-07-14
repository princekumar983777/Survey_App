import { useEffect } from 'react';
import useAuth from '../hooks/useAuth.js';
import { usePageHeader } from '../layouts/DashboardLayout.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';

const Profile = () => {
  const { user } = useAuth();
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: 'Profile', subtitle: 'Your account details.' });
  }, [setHeader]);

  return (
    <Card className="max-w-lg">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-ink-100 font-display text-2xl font-semibold text-ink-600 dark:bg-ink-600 dark:text-ink-100">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">{user?.name}</p>
          <p className="text-sm text-ink-400">{user?.email}</p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ink-100 pt-4 dark:border-ink-600">
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-400">Role</dt>
          <dd className="mt-1">
            <Badge tone={user?.role}>{user?.role}</Badge>
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-400">Member since</dt>
          <dd className="mt-1 text-sm font-mono text-ink-700 dark:text-ink-50">
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
          </dd>
        </div>
      </dl>
    </Card>
  );
};

export default Profile;
