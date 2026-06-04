// src/components/Navbar.jsx
import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu, Bell, Search, Sun, Moon, User, ChevronDown,
  Settings, LogOut, Plus
} from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import { useNotifications } from '@hooks/useNotifications'
import { useTheme } from '@hooks/useTheme'

// Map paths to page titles
const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/analytics': 'Analytics',
  '/sleep': 'Sleep Tracker',
  '/fitness': 'Fitness',
  '/diet': 'Diet & Nutrition',
  '/screen-time': 'Screen Time',
  '/attendance': 'Attendance',
  '/goals': 'Goals & Tasks',
  '/ai-insights': 'AI Insights',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
}

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showSearch, setShowSearch] = useState(false)

  const pageTitle = PAGE_TITLES[location.pathname] || 'Dashboard'

  return (
    <header
      className="sticky top-0 z-20 flex items-center gap-4 px-4 md:px-6 h-16"
      style={{
        background: 'rgba(10, 10, 15, 0.85)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/[0.06] transition-all"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-white font-display font-semibold text-lg">{pageTitle}</h1>
        <p className="text-white/30 text-xs hidden sm:block">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Search */}
      <AnimatePresence>
        {showSearch ? (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="relative overflow-hidden"
          >
            <input
              autoFocus
              type="text"
              placeholder="Search..."
              className="input-field py-2 text-sm pr-8"
              onBlur={() => setShowSearch(false)}
            />
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
          </motion.div>
        ) : (
          <button
            onClick={() => setShowSearch(true)}
            className="btn-ghost p-2"
          >
            <Search size={18} />
          </button>
        )}
      </AnimatePresence>

      {/* Quick Log Button */}
      <Link to="/dashboard" className="hidden sm:flex btn-primary py-2 text-sm">
        <Plus size={16} />
        Log Today
      </Link>

      {/* Theme Toggle */}
      <button onClick={toggleTheme} className="btn-ghost p-2">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Notifications */}
      <Link to="/notifications" className="btn-ghost p-2 relative">
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary-500 text-white text-[9px] flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Link>

      {/* User Menu */}
      <div className="relative">
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/[0.06] transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-primary-600/30 border border-primary-500/30 flex items-center justify-center">
            <User size={14} className="text-primary-300" />
          </div>
          <span className="text-white text-sm font-medium hidden sm:block">
            {user?.name?.split(' ')[0] || 'Student'}
          </span>
          <ChevronDown
            size={14}
            className={`text-white/40 transition-transform ${showUserMenu ? 'rotate-180' : ''}`}
          />
        </button>

        <AnimatePresence>
          {showUserMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-48 glass-card p-1 z-50"
            >
              <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                <p className="text-white text-sm font-medium">{user?.name}</p>
                <p className="text-white/40 text-xs truncate">{user?.email}</p>
              </div>
              <Link
                to="/settings"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/[0.06] text-sm transition-all"
              >
                <Settings size={14} />
                Settings
              </Link>
              <button
                onClick={() => { logout(); setShowUserMenu(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-400/10 text-sm transition-all"
              >
                <LogOut size={14} />
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
