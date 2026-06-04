import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import DashboardLayout from '@/layouts/DashboardLayout'
import AuthLayout from '@/layouts/AuthLayout'
import LoadingSpinner from '@components/Common/LoadingSpinner'

// Lazy load pages for code splitting
const Home = lazy(() => import('@pages/Home'))
const Login = lazy(() => import('@pages/Login'))
const Register = lazy(() => import('@pages/Register'))
const ForgotPassword = lazy(() => import('@pages/ForgotPassword'))
const Dashboard = lazy(() => import('@pages/Dashboard'))
const Analytics = lazy(() => import('@pages/Analytics'))
const Goals = lazy(() => import('@pages/Goals'))
const SleepTracker = lazy(() => import('@pages/SleepTracker'))
const ScreenTime = lazy(() => import('@pages/ScreenTime'))
const DietTracker = lazy(() => import('@pages/DietTracker'))
const Fitness = lazy(() => import('@pages/Fitness'))
const Attendance = lazy(() => import('@pages/Attendance'))
const Notifications = lazy(() => import('@pages/Notifications'))
const AIInsights = lazy(() => import('@pages/AIInsights'))
const Timetable = lazy(() => import('@pages/Timetable'))
const Settings = lazy(() => import('@pages/Settings'))
const NotFound = lazy(() => import('@pages/NotFound'))

// Route guards
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<Home />} />

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />
      </Route>

      {/* Protected Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/sleep" element={<SleepTracker />} />
        <Route path="/screen-time" element={<ScreenTime />} />
        <Route path="/diet" element={<DietTracker />} />
        <Route path="/fitness" element={<Fitness />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/ai-insights" element={<AIInsights />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
