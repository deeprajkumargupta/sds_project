import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';

import { LoginPage } from '../modules/auth/pages/LoginPage';
import { RegisterPage } from '../modules/auth/pages/RegisterPage';
import { ProfilePage } from '../modules/auth/pages/ProfilePage';

import { ExploreEventsPage } from '../modules/events/pages/ExploreEventsPage';
import { EventDetailsPage } from '../modules/events/pages/EventDetailsPage';
import { StudentDashboardPage } from '../modules/events/pages/StudentDashboardPage';
import { AdminEventsPage } from '../modules/events/pages/AdminEventsPage';
import { AdminCategoriesPage } from '../modules/events/pages/AdminCategoriesPage';

import { MyEventsPage } from '../modules/registrations/pages/MyEventsPage';
import { EventParticipantsPage } from '../modules/registrations/pages/EventParticipantsPage';

import { AdminAttendancePage } from '../modules/attendance/pages/AdminAttendancePage';

import { NotificationsPage } from '../modules/notifications/pages/NotificationsPage';
import { AdminAnnouncementsPage } from '../modules/notifications/pages/AdminAnnouncementsPage';

import { AdminDashboardPage } from '../modules/analytics/pages/AdminDashboardPage';
import { AdminUsersPage } from '../modules/analytics/pages/AdminUsersPage';

import { AdminCertificatesPage } from '../modules/certificates/pages/AdminCertificatesPage';
import { MyCertificatesPage } from '../modules/certificates/pages/MyCertificatesPage';
import { VerifyCertificatePage } from '../modules/certificates/pages/VerifyCertificatePage';

export const AppRoutes = () => (
  <Routes>
    {/* Public routes */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route path="/events" element={<ExploreEventsPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify/:certificateId" element={<VerifyCertificatePage />} />
    </Route>

    {/* Authenticated shared routes */}
    <Route
      element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/profile" element={<ProfilePage />} />
    </Route>

    {/* Student routes */}
    <Route
      element={
        <ProtectedRoute allowedRoles={['student']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/student/dashboard" element={<StudentDashboardPage />} />
      <Route path="/student/my-events" element={<MyEventsPage />} />
      <Route path="/student/certificates" element={<MyCertificatesPage />} />
      <Route path="/student/notifications" element={<NotificationsPage />} />
    </Route>

    {/* Admin routes */}
    <Route
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      <Route path="/admin/events" element={<AdminEventsPage />} />
      <Route path="/admin/events/:eventId/participants" element={<EventParticipantsPage />} />
      <Route path="/admin/categories" element={<AdminCategoriesPage />} />
      <Route path="/admin/attendance" element={<AdminAttendancePage />} />
      <Route path="/admin/certificates" element={<AdminCertificatesPage />} />
      <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
      <Route path="/admin/users" element={<AdminUsersPage />} />
    </Route>

    <Route path="*" element={<Navigate to="/events" replace />} />
  </Routes>
);
