import { useState } from 'react';
import { Outlet, useOutletContext } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar.jsx';
import Topbar from '../components/layout/Topbar.jsx';

// Provides `setHeader({title, subtitle, actions})` to child pages via context,
// so each page can control the topbar without prop-drilling.
const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [header, setHeader] = useState({ title: 'Dashboard', subtitle: '', actions: null });

  return (
    <div className="flex h-screen overflow-hidden bg-fieldgrid bg-paper dark:bg-ink-900">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <Sidebar onNavigate={() => setMobileOpen(false)} />
          <button
            className="flex-1 bg-ink-900/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Topbar
          title={header.title}
          subtitle={header.subtitle}
          actions={header.actions}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-8">
          <Outlet context={{ setHeader }} />
        </main>
      </div>
    </div>
  );
};

export const usePageHeader = () => useOutletContext() || { setHeader: () => {} };

export default DashboardLayout;
