// src/components/Sidebar.jsx
import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, BarChart3, Moon, Dumbbell, Apple,
  Monitor, CalendarCheck, Target, Brain, Bell, Settings, CalendarDays,
  ChevronLeft, ChevronRight, LogOut, User, Zap
} from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { useNotifications } from '@hooks/useNotifications'

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/sleep', label: 'Sleep', icon: Moon },
  { path: '/fitness', label: 'Fitness', icon: Dumbbell },
  { path: '/diet', label: 'Diet', icon: Apple },
  { path: '/screen-time', label: 'Screen Time', icon: Monitor },
  { path: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { path: '/timetable', label: 'Timetable', icon: CalendarDays },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/ai-insights', label: 'AI Insights', icon: Brain },
]

const BOTTOM_ITEMS = [
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ isOpen, collapsed, onCollapse, onClose }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const sidebarVariants = {
    open: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
    closed: { x: '-100%', transition: { type: 'spring', stiffness: 300, damping: 30 } },
  }

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden md:flex fixed left-0 top-0 h-full z-30 flex-col"
        style={{
          background: 'rgba(13, 13, 22, 0.95)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <SidebarContent
          collapsed={collapsed}
          onCollapse={onCollapse}
          user={user}
          unreadCount={unreadCount}
          onLogout={handleLogout}
        />
      </motion.aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial="closed"
            animate="open"
            exit="closed"
            variants={sidebarVariants}
            className="fixed left-0 top-0 h-full w-[260px] z-30 flex flex-col md:hidden"
            style={{
              background: 'rgba(13, 13, 22, 0.98)',
              borderRight: '1px solid rgba(255,255,255,0.06)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <SidebarContent
              collapsed={false}
              user={user}
              unreadCount={unreadCount}
              onLogout={handleLogout}
              onClose={onClose}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}

function SidebarContent({ collapsed, onCollapse, user, unreadCount, onLogout, onClose }) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6170f3, #4d4de8)' }}>
                <Zap size={16} className="text-white" />
              </div>
              <span className="text-white font-display font-semibold text-sm tracking-tight">
                StudentsLifeDash
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {onCollapse && (
          <button
            onClick={onCollapse}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {!collapsed && (
          <p className="text-white/25 text-[10px] font-medium uppercase tracking-widest px-3 mb-3">
            Main
          </p>
        )}
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path}>
            {({ isActive }) => (
              <div
                className={`nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            )}
          </NavLink>
        ))}

        {!collapsed && (
          <p className="text-white/25 text-[10px] font-medium uppercase tracking-widest px-3 mb-3 mt-6">
            Other
          </p>
        )}
        {BOTTOM_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path}>
            {({ isActive }) => (
              <div
                className={`nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''} relative`}
                title={collapsed ? label : undefined}
              >
                <div className="relative flex-shrink-0">
                  <Icon size={18} />
                  {path === '/notifications' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary-500 text-white text-[9px] flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className={`flex items-center gap-3 p-2 rounded-xl ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-primary-600/30 border border-primary-500/30 flex items-center justify-center flex-shrink-0">
            <User size={14} className="text-primary-300" />
          </div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-white text-xs font-medium truncate">{user?.name || 'Student'}</p>
                <p className="text-white/40 text-[10px] truncate">{user?.email || ''}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
