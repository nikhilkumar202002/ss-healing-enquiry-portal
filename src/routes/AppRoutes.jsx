import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from './ProtectedRoute'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import Login from '../pages/auth/Login'
import { CardSkeleton } from '../component/common/LoadingSkeleton'

// Pages load on demand so the login screen doesn't download the chart library.
const Dashboard = lazy(() => import('../pages/dashboard/Dashboard'))
const Enquiries = lazy(() => import('../pages/enquiries/Enquiries'))
const EnquiryDetails = lazy(() => import('../pages/enquiries/EnquiryDetails'))
const FollowUps = lazy(() => import('../pages/followups/FollowUps'))
const Services = lazy(() => import('../pages/services/Services'))
const Profile = lazy(() => import('../pages/profile/Profile'))
const ChangePassword = lazy(() => import('../pages/profile/ChangePassword'))
const NotFound = lazy(() => import('../pages/errors/NotFound'))

const page = (element) => <Suspense fallback={<CardSkeleton lines={5} />}>{element}</Suspense>

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={page(<Dashboard />)} />
          <Route path="/enquiries" element={page(<Enquiries />)} />
          <Route path="/enquiries/:id" element={page(<EnquiryDetails />)} />
          <Route path="/follow-ups" element={page(<FollowUps />)} />
          <Route path="/services" element={page(<Services />)} />
          <Route path="/profile" element={page(<Profile />)} />
          <Route path="/profile/change-password" element={page(<ChangePassword />)} />
        </Route>
      </Route>

      <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
    </Routes>
  )
}
