// src/pages/Notifications.jsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Brain, AlertTriangle, CheckCircle, Info, Trash2, CheckCheck } from 'lucide-react'
import { useNotifications } from '@hooks/useNotifications'
import { timeAgo } from '@utils/helpers'

const MOCK_NOTIFS = [
  { id: 1, type: 'ai', title: 'Burnout Risk Detected', message: 'Your sleep average has dropped to 5.8h this week. Consider adjusting your study schedule.', created_at: new Date(Date.now() - 3600000).toISOString(), read_at: null },
  { id: 2, type: 'reminder', title: 'Assignment Deadline', message: 'OS Lab Assignment due in 2 days. You have completed 60% of it.', created_at: new Date(Date.now() - 7200000).toISOString(), read_at: null },
  { id: 3, type: 'success', title: 'Study Streak — 7 Days! 🔥', message: 'You\'ve maintained a 7-day study streak. Keep going!', created_at: new Date(Date.now() - 86400000).toISOString(), read_at: new Date().toISOString() },
  { id: 4, type: 'info', title: 'Water Intake Reminder', message: 'You\'ve had only 1000ml today. Aim for 2500ml for optimal focus.', created_at: new Date(Date.now() - 10800000).toISOString(), read_at: null },
  { id: 5, type: 'warning', title: 'Low Attendance Alert', message: 'Your Software Engineering attendance is at 73.3%, below the 75% requirement.', created_at: new Date(Date.now() - 172800000).toISOString(), read_at: new Date().toISOString() },
  { id: 6, type: 'ai', title: 'Sleep Pattern Improved', message: 'Your average sleep increased by 0.8 hours this week. Great progress!', created_at: new Date(Date.now() - 259200000).toISOString(), read_at: new Date().toISOString() },
]

const TYPE_CONFIG = {
  ai: { icon: Brain, color: 'text-purple-400', bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.2)' },
  warning: { icon: AlertTriangle, color: 'text-orange-400', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.2)' },
  success: { icon: CheckCircle, color: 'text-green-400', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  info: { icon: Info, color: 'text-cyan-400', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.2)' },
  reminder: { icon: Bell, color: 'text-primary-400', bg: 'rgba(97,112,243,0.1)', border: 'rgba(97,112,243,0.2)' },
}

export default function Notifications() {
  const { markAsRead, markAllAsRead, deleteNotification } = useNotifications()
  const [notifs, setNotifs] = React.useState(MOCK_NOTIFS)

  const unread = notifs.filter(n => !n.read_at).length

  const handleMarkRead = (id) => {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    markAsRead(id)
  }
  const handleMarkAll = () => {
    setNotifs(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })))
    markAllAsRead()
  }
  const handleDelete = (id) => {
    setNotifs(prev => prev.filter(n => n.id !== id))
    deleteNotification(id)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="section-title">Notifications</h2>
          <p className="section-subtitle">{unread > 0 ? `${unread} unread notifications` : 'All caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAll} className="btn-secondary text-sm py-2 px-3 gap-2">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {notifs.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info
            const Icon = cfg.icon
            return (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`relative glass-card p-4 flex gap-4 cursor-pointer transition-all ${!n.read_at ? 'border-white/[0.1]' : 'opacity-60'}`}
                onClick={() => !n.read_at && handleMarkRead(n.id)}
              >
                {/* Unread dot */}
                {!n.read_at && (
                  <div className="absolute top-4 right-12 w-2 h-2 rounded-full bg-primary-500" />
                )}

                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                  <Icon size={18} className={cfg.color} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-white text-sm font-semibold">{n.title}</h4>
                    <span className="text-white/30 text-xs flex-shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  <p className="text-white/55 text-xs mt-1 leading-relaxed">{n.message}</p>
                  {!n.read_at && <span className="badge-primary text-[10px] mt-1.5 inline-block">New</span>}
                </div>

                <button
                  onClick={e => { e.stopPropagation(); handleDelete(n.id) }}
                  className="text-white/20 hover:text-red-400 transition-colors p-1 flex-shrink-0 self-start"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {notifs.length === 0 && (
          <div className="glass-card p-12 text-center">
            <Bell size={32} className="text-white/20 mx-auto mb-3" />
            <p className="text-white/40">No notifications</p>
          </div>
        )}
      </div>
    </div>
  )
}
