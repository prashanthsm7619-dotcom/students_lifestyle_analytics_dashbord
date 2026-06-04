import React, { Suspense } from 'react'
import { Toaster } from 'react-hot-toast'
import AppRoutes from './routes/AppRoutes'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'
import LoadingSpinner from './components/Common/LoadingSpinner'

// Ambient background component
const AmbientBackground = () => (
  <>
    <div className="ambient-glow ambient-glow-1" />
    <div className="ambient-glow ambient-glow-2" />
  </>
)

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          {/* Global ambient effects */}
          <AmbientBackground />

          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'rgba(15, 15, 26, 0.95)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                backdropFilter: 'blur(20px)',
                fontFamily: '"DM Sans", sans-serif',
              },
              success: {
                iconTheme: { primary: '#22c55e', secondary: '#0a0a0f' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#0a0a0f' },
              },
            }}
          />

          {/* Main routes */}
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <AppRoutes />
          </Suspense>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
