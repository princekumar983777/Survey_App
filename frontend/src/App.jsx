import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import AuthProvider from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SurveyList from './pages/SurveyList.jsx';
import SurveyBuilder from './pages/SurveyBuilder.jsx';
import SurveyOverview from './pages/SurveyOverview.jsx';
import SurveyFill from './pages/SurveyFill.jsx';
import Responses from './pages/Responses.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Landing />} />

            {/* Public survey-filling route (works for anonymous + authenticated) */}
            <Route path="/surveys/:id/fill" element={<SurveyFill />} />

            {/* Auth pages */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Protected dashboard shell */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/surveys" element={<SurveyList />} />
                <Route path="/surveys/:id/overview" element={<SurveyOverview />} />
                <Route path="/responses" element={<Responses />} />
                <Route path="/profile" element={<Profile />} />

                <Route element={<ProtectedRoute roles={['admin']} />}>
                  <Route path="/surveys/new" element={<SurveyBuilder />} />
                  <Route path="/surveys/:id/edit" element={<SurveyBuilder />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
