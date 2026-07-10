import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import DashboardPlaceholderPage from '../pages/DashboardPlaceholderPage';
import SessionExpiredPage from '../pages/SessionExpiredPage';
import NotFoundPage from '../pages/NotFoundPage';
import CalendarYearListPage from '../pages/calendar/CalendarYearListPage';
import CreateCalendarYearPage from '../pages/calendar/CreateCalendarYearPage';
import MappingStudioPage from '../pages/calendar/MappingStudioPage';
import ManageSubscriptionsPage from '../pages/ManageSubscriptionsPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPlaceholderPage />} />
        <Route path="/calendar" element={<CalendarYearListPage />} />
        <Route path="/calendar/new" element={<CreateCalendarYearPage />} />
        <Route path="/calendar/:yearId/studio" element={<MappingStudioPage />} />
        <Route path="/subscriptions" element={<ManageSubscriptionsPage />} />
      </Route>

      <Route path="/session-expired" element={<SessionExpiredPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
